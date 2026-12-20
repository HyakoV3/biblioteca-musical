//! A leitura do `hinario.json` (ver `hinario.rs` e docs/FORMATO.md): confere a versão, as notas, o andamento e as vozes, e descarta os extras malformados.

use super::{Hinario, Hino, Voz, erro};

const VERSAO_SUPORTADA: u32 = 1;
/// Faixa de andamento aceita (batidas por minuto): o conversor (`tools/mscx2json`) confere a mesma.
const ANDAMENTO_MIN: u32 = 20;
const ANDAMENTO_MAX: u32 = 300;

const LIMITE_BYTES: usize = 20 * 1024 * 1024;

/// Confere um `hinario.json`: tamanho, estrutura, ao menos um hino e números sem repetição.
pub(crate) fn validar(json: &str) -> Result<Hinario, String> {
    if json.len() > LIMITE_BYTES {
        return Err(erro("grande_demais", &[]));
    }
    let h = ler(json)?;
    if h.hinos.is_empty() {
        return Err(erro("vazio", &[]));
    }
    let mut numeros: Vec<u32> = h.hinos.iter().map(|x| x.numero).collect();
    numeros.sort_unstable();
    if let Some(par) = numeros.windows(2).find(|p| p[0] == p[1]) {
        return Err(erro("repetido", &[par[0].to_string()]));
    }
    Ok(h)
}

pub fn ler(json: &str) -> Result<Hinario, String> {
    let mut h: Hinario =
        serde_json::from_str(json).map_err(|e| erro("json_invalido", &[e.to_string()]))?;
    conferir_versao(&h)?;
    conferir_faixas(&h)?;
    // O karaokê e o destaque do compasso na partitura são extras: sincronia e compassos malformados são descartados, sem recusar o hino.
    for hino in &mut h.hinos {
        limpar_extras(hino);
    }
    // O final e a introdução precisam ter as mesmas vozes da passada normal, na mesma ordem (a interface as junta por posição).
    for hino in &h.hinos {
        conferir_vozes(hino)?;
    }
    Ok(h)
}

/// PERS-003: faixa inválida recusa o hinário (diferente da sincronia e dos compassos, que são extras): uma nota com tempo negativo ou infinito,
/// duração zero ou negativa, ou MIDI fora de 0 a 127 deixaria o sintetizador agendando lixo, e um andamento fora de 20 a 300 quebraria a conta de tempo.
fn conferir_faixas(h: &Hinario) -> Result<(), String> {
    for hino in &h.hinos {
        conferir_andamento(hino)?;
        conferir_notas(hino)?;
    }
    Ok(())
}

fn conferir_versao(h: &Hinario) -> Result<(), String> {
    if h.versao == VERSAO_SUPORTADA {
        return Ok(());
    }
    Err(erro(
        "versao",
        &[h.versao.to_string(), VERSAO_SUPORTADA.to_string()],
    ))
}

/// O andamento do hino, quando tem, fica entre `ANDAMENTO_MIN` e `ANDAMENTO_MAX`.
fn conferir_andamento(hino: &Hino) -> Result<(), String> {
    match hino.andamento {
        Some(a) if !(ANDAMENTO_MIN..=ANDAMENTO_MAX).contains(&a) => Err(erro(
            "andamento_invalido",
            &[hino.numero.to_string(), a.to_string()],
        )),
        _ => Ok(()),
    }
}

/// Toda nota das vozes (da passada normal, do final e da introdução) tem tempo, duração e MIDI válidos.
fn conferir_notas(hino: &Hino) -> Result<(), String> {
    let faixas = std::iter::once(&hino.vozes)
        .chain(hino.passada_final.iter().map(|f| &f.vozes))
        .chain(hino.introducao.iter().map(|i| &i.vozes));
    match faixas
        .flatten()
        .find(|v| v.notas.iter().any(|n| !n.valida()))
    {
        Some(voz) => Err(erro(
            "nota_invalida",
            &[hino.numero.to_string(), voz.nome.clone()],
        )),
        None => Ok(()),
    }
}

/// Os extras do hino (sincronia, títulos por idioma, compassos): o que vem malformado é descartado.
fn limpar_extras(hino: &mut Hino) {
    if hino.sincronia.as_ref().is_some_and(|s| !s.valida()) {
        hino.sincronia = None;
    }
    limpar_titulos(hino);
    if hino.compassos.as_ref().is_some_and(|c| !c.valida()) {
        hino.compassos = None;
    }
    if hino
        .formula
        .is_some_and(|f| !super::tipos::formula_valida(f))
    {
        hino.formula = None;
    }
}

/// O final e a introdução, quando existem, têm os mesmos nomes de voz, na mesma ordem, que a passada normal.
fn conferir_vozes(hino: &Hino) -> Result<(), String> {
    let finais = (hino.passada_final.iter())
        .filter_map(|f| vozes_diferentes(hino, &f.vozes).map(|a| erro("vozes_final", &a)));
    let intros = (hino.introducao.iter())
        .filter_map(|i| vozes_diferentes(hino, &i.vozes).map(|a| erro("vozes_intro", &a)));
    match finais.chain(intros).next() {
        Some(e) => Err(e),
        None => Ok(()),
    }
}

/// Os argumentos do erro (hino, vozes de fora, vozes da passada normal) se os nomes das vozes de `outras` diferem dos da passada normal.
fn vozes_diferentes(hino: &Hino, outras: &[Voz]) -> Option<[String; 3]> {
    let normal = nomes_das_vozes(&hino.vozes);
    let outras = nomes_das_vozes(outras);
    (normal != outras).then(|| {
        [
            hino.numero.to_string(),
            outras.join(", "),
            normal.join(", "),
        ]
    })
}

fn nomes_das_vozes(vozes: &[Voz]) -> Vec<&str> {
    vozes.iter().map(|v| v.nome.as_str()).collect()
}

/// Os idiomas da interface que podem ter título próprio (`titulos`).
const IDIOMAS_DO_TITULO: [&str; 3] = ["pt", "en", "es"];

/// `titulos` é um extra: fica só o que serve (idioma conhecido, texto não vazio) e some se nada sobrar; o hino nunca é recusado por causa dele.
fn limpar_titulos(hino: &mut Hino) {
    if let Some(t) = hino.titulos.as_mut() {
        t.retain(|k, v| IDIOMAS_DO_TITULO.contains(&k.as_str()) && !v.trim().is_empty());
    }
    if hino.titulos.as_ref().is_some_and(|t| t.is_empty()) {
        hino.titulos = None;
    }
}
