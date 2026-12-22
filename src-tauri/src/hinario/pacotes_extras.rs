//! Pacotes extras de hinos (docs/FORMATO.md, "Pacotes extras de hinos"): cada um mora numa pasta autônoma `<dir>/pacotes/<id>/`, com a mesma estrutura do
//! conteúdo principal (`hinario.json` e `partituras/`). Por isso instalar, atualizar e remover um pacote nunca toca o hinário principal, as partituras por
//! tom dele nem os outros pacotes: as funções do conteúdo principal (`importar`, `alinhar`, `instaladas`) rodam aqui com a pasta do pacote como `dir`.

use super::gravacao::importar_com_tranca;
use super::pacotes_instalados::listar;
use super::{Hinario, Pacote, erro, importar, trancar, validar};
use std::path::{Path, PathBuf};

/// O hinário principal usa os números de 1 a 999; cada pacote extra, um bloco `[k*1000+1, k*1000+999]` com `k >= 1`.
const BLOCO: u32 = 1000;
/// O tom em que as partituras de um pacote extra são instaladas.
pub const TOM_DO_PACOTE: &str = "do";

/// `^[a-z0-9][a-z0-9-]{1,31}$`, fora os ids reservados: o único texto que vira nome de pasta.
pub fn conferir_id(id: &str) -> Result<(), String> {
    let letra = |c: char| c.is_ascii_lowercase() || c.is_ascii_digit();
    let ok = (2..=32).contains(&id.len())
        && id.starts_with(letra)
        && id.chars().all(|c| letra(c) || c == '-')
        && !matches!(id, "exemplo" | "principal");
    ok.then_some(())
        .ok_or_else(|| erro("pacote_id_invalido", &[id.chars().take(40).collect()]))
}

/// A pasta de um pacote extra: `<dir>/pacotes/<id>` (o `id` já conferido).
pub fn pasta_do_pacote(dir: &Path, id: &str) -> Result<PathBuf, String> {
    conferir_id(id)?;
    Ok(dir.join("pacotes").join(id))
}

/// A faixa de números do pacote (`hinario.faixa`) é obrigatória e cai num bloco: `inicio = k*1000+1` (k >= 1) e `inicio <= fim <= inicio+998`.
fn faixa_do_pacote(h: &Hinario) -> Result<[u32; 2], String> {
    match h.hinario.faixa {
        Some([a, b]) if a > BLOCO && (a - 1) % BLOCO == 0 && b >= a && cabe_no_bloco(a, b) => {
            Ok([a, b])
        }
        _ => Err(erro("faixa_invalida", std::slice::from_ref(&h.hinario.id))),
    }
}

/// `fim` não passa do fim do bloco que começa em `inicio` (`inicio + 998`, sem estourar o `u32`: o valor vem de dado externo).
fn cabe_no_bloco(inicio: u32, fim: u32) -> bool {
    inicio.checked_add(BLOCO - 2).is_some_and(|max| fim <= max)
}

/// Todo hino do pacote tem número dentro da faixa dele (`fora_da_faixa` com o número).
fn conferir_hinos([a, b]: [u32; 2], h: &Hinario) -> Result<(), String> {
    match h.hinos.iter().find(|x| x.numero < a || x.numero > b) {
        Some(x) => Err(erro("fora_da_faixa", &[x.numero.to_string()])),
        None => Ok(()),
    }
}

/// A faixa já pertence a outro pacote instalado (`faixa_ocupada` com o `id` dele); o próprio `id` (atualização) não conta.
fn conferir_ocupacao(dir: &Path, (id, faixa): (&str, [u32; 2])) -> Result<(), String> {
    let ocupa = |[a, b]: [u32; 2]| faixa[0] <= b && a <= faixa[1];
    let de_outro = listar(dir).into_iter().find(|e| {
        let f = e.pacote.as_ref().and_then(|p| p.hinario.hinario.faixa);
        e.id != id && f.is_some_and(ocupa)
    });
    match de_outro {
        Some(e) => Err(erro("faixa_ocupada", &[e.id])),
        None => Ok(()),
    }
}

/// Valida e instala (ou atualiza) o pacote extra `id` a partir do `hinario.json`: o `hinario.id` é o `id`, a faixa vale, os hinos cabem nela e ela não é de
/// outro pacote. A gravação é a do hinário principal (atômica); as partituras do pacote só ficam se o `hinario.id` for o mesmo.
pub fn importar_extra(dir: &Path, (id, json): (&str, &str)) -> Result<Pacote, String> {
    let pasta = pasta_do_pacote(dir, id)?;
    let h = validar(json)?;
    if h.hinario.id != id {
        return Err(erro("pacote_id_diferente", &[id.to_string(), h.hinario.id]));
    }
    let faixa = faixa_do_pacote(&h)?;
    conferir_hinos(faixa, &h)?;
    let _tranca = trancar(); // a conferência da faixa e a gravação são um passo só: dois pacotes ao mesmo tempo não disputam a mesma faixa
    conferir_ocupacao(dir, (id, faixa))?;
    importar_com_tranca(&pasta, json)
}

/// Os números a partir daqui são reservados aos pacotes extras: o hinário principal só usa de 1 a 999.
const PRIMEIRO_NUMERO_RESERVADO: u32 = BLOCO;

/// Como `importar`, para o hinário principal: recusa hino com número reservado aos pacotes extras (`numero_reservado`).
pub fn importar_principal(dir: &Path, json: &str) -> Result<Pacote, String> {
    let h = validar(json)?;
    match h
        .hinos
        .iter()
        .find(|x| x.numero >= PRIMEIRO_NUMERO_RESERVADO)
    {
        Some(x) => Err(erro("numero_reservado", &[x.numero.to_string()])),
        None => importar(dir, json),
    }
}

/// Remove só a pasta do pacote extra `id` (hinário e partituras dele). O hinário principal, as partituras por tom e os outros pacotes não são tocados.
pub fn remover_extra(dir: &Path, id: &str) -> Result<(), String> {
    let pasta = pasta_do_pacote(dir, id)?;
    let _tranca = trancar();
    match std::fs::remove_dir_all(&pasta) {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound => {
            Err(erro("remover", &[e.to_string()]))
        }
        _ => {
            std::fs::remove_dir(dir.join("pacotes")).ok(); // sem pacotes, a pasta-mãe não fica à toa (falha se ainda há outro: aí é para ficar)
            Ok(())
        }
    }
}
