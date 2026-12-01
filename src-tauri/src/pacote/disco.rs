//! O que já está no disco (ver `pacote.rs`): a marca do hinário, os números instalados, o alinhamento, a remoção e a leitura de cada partitura.

use super::entradas::classificar;
use super::tipos::{Entrada, Limites, MIB, TOM_PADRAO, TONS, Variante, conferir_tom};
use crate::hinario::{self, erro};
use crate::svg;
use std::collections::BTreeMap;
use std::io::Read;
use std::path::Path;

pub(super) fn sem_erro_se_nao_existe(r: std::io::Result<()>) -> std::io::Result<()> {
    match r {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
        outro => outro,
    }
}

/// A marca que diz a que hinário a pasta de partituras pertence (o `id`, em JSON, para comparar exatamente).
pub(super) fn marca(id: &str) -> String {
    serde_json::to_string(id).unwrap_or_default()
}

/// A marca de `partituras/` (o `id` do hinário a que pertencem), ou `None` se não há marca. **Só** a falta do arquivo é "sem
/// marca": qualquer outra falha de leitura (permissão, erro de E/S) é um erro, e quem decide apagar algo não pode confundi-la
/// com "é de outro hinário".
pub(super) fn ler_marca(pasta: &Path) -> Result<Option<String>, String> {
    let arquivo = pasta.join(".hinario");
    match std::fs::read_to_string(&arquivo) {
        Ok(t) => Ok(Some(t)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(erro(
            "partituras_ler",
            &[format!("{}: {e}", hinario::nome_de(&arquivo))],
        )),
    }
}

/// A pasta de um tom: `partituras/<tom>/` (o `tom` já conferido por `conferir_tom`).
pub(super) fn pasta_do_tom(dir: &Path, tom: &str) -> std::path::PathBuf {
    dir.join("partituras").join(tom)
}

/// Números dos hinos com partitura instalada no tom, em ordem; vazio se a pasta não pertence ao hinário `id`. Uma pasta que não
/// pode ser lida é um erro, e não uma lista vazia (a tela mostraria "sem partitura" sem dizer por quê).
pub fn numeros(dir: &Path, id: &str, tom: &str) -> Result<Vec<u32>, String> {
    let pasta = pasta_do_tom(dir, tom);
    if ler_marca(&pasta)?.as_deref() != Some(marca(id).as_str()) {
        return Ok(Vec::new());
    }
    let falha = |e: std::io::Error| {
        erro(
            "partituras_ler",
            &[format!("{}: {e}", hinario::nome_de(&pasta))],
        )
    };
    let mut v = Vec::new();
    for entrada in std::fs::read_dir(&pasta).map_err(falha)? {
        let nome = entrada.map_err(falha)?.file_name();
        if let Some(Entrada::Svg(n, Variante::Retrato)) =
            classificar(&format!("partituras/{}", nome.to_string_lossy()))
        {
            v.push(n);
        }
    }
    v.sort_unstable();
    v.dedup();
    Ok(v)
}

/// Os tons instalados (os que têm pasta) e os hinos de cada um, só dos que pertencem ao hinário `id`. Migra antes a pasta plana antiga.
pub fn instaladas(dir: &Path, id: &str) -> Result<BTreeMap<String, Vec<u32>>, String> {
    instaladas_sem(dir, id, "")
}

/// Como `instaladas`, sem ler o tom `sem` (o que está sendo importado: se a pasta dele estiver ilegível, reinstalá-lo é justamente o conserto).
pub fn instaladas_sem(
    dir: &Path,
    id: &str,
    sem: &str,
) -> Result<BTreeMap<String, Vec<u32>>, String> {
    migrar(dir)?;
    let mut mapa = BTreeMap::new();
    for tom in TONS.into_iter().filter(|t| *t != sem) {
        if pasta_do_tom(dir, tom).is_dir() {
            let v = numeros(dir, id, tom)?;
            if !v.is_empty() {
                mapa.insert(tom.to_string(), v);
            }
        }
    }
    Ok(mapa)
}

/// As partituras de antes da escolha do tom ficavam soltas em `partituras/` (a marca `.hinario` direto nela). Passam a ser o tom Dó:
/// `partituras/` → `partituras/do/`. Idempotente, e se for interrompida no meio (a app fechou entre os passos) a próxima chamada termina.
pub fn migrar(dir: &Path) -> Result<(), String> {
    // Duas chamadas ao mesmo tempo (os comandos do app rodam em paralelo) não podem renomear a mesma pasta: uma trava só da migração
    // (a ordem é sempre a trava do conteúdo e depois esta, sem risco de deadlock).
    static MIGRACAO: std::sync::Mutex<()> = std::sync::Mutex::new(());
    let _migracao = MIGRACAO.lock().unwrap_or_else(|e| e.into_inner());
    let pasta = dir.join("partituras");
    let migrando = dir.join("partituras.migrando");
    let antigo_novo = dir.join("partituras.novo"); // sobra de uma importação interrompida do formato antigo
    let falha = |e: std::io::Error| erro("partituras_gravar", &[e.to_string()]);
    sem_erro_se_nao_existe(std::fs::remove_dir_all(&antigo_novo)).map_err(falha)?;
    if pasta.join(".hinario").is_file() && !migrando.exists() {
        std::fs::rename(&pasta, &migrando).map_err(falha)?;
    }
    if migrando.is_dir() {
        std::fs::create_dir_all(&pasta).map_err(falha)?;
        let destino = pasta.join(TOM_PADRAO);
        if destino.exists() {
            // O tom Dó novo já foi instalado depois: o que sobrou da pasta antiga não vale mais.
            sem_erro_se_nao_existe(std::fs::remove_dir_all(&migrando)).map_err(falha)?;
        } else {
            std::fs::rename(&migrando, &destino).map_err(falha)?;
        }
    }
    Ok(())
}

/// Depois de importar um `hinario.json` sozinho: as partituras só ficam se forem do mesmo hinário (`id`). Cada tom é conferido à parte; se
/// a marca de um não puder ser lida, nada é apagado e o erro sobe.
pub fn alinhar(dir: &Path, id: &str) -> Result<(), String> {
    migrar(dir)?;
    // Lê TODAS as marcas antes de apagar qualquer coisa: uma marca ilegível não pode deixar o disco meio alterado.
    let esperada = marca(id);
    let mut a_remover = Vec::new();
    for tom in TONS {
        let pasta = pasta_do_tom(dir, tom);
        if pasta.exists() && ler_marca(&pasta)?.as_deref() != Some(esperada.as_str()) {
            a_remover.push(tom);
        }
    }
    for tom in a_remover {
        remover_partituras(dir, tom)?;
    }
    Ok(())
}

/// Apaga as partituras de um tom (e a pasta de preparo de uma importação interrompida dele).
pub fn remover_partituras(dir: &Path, tom: &str) -> Result<(), String> {
    for pasta in [tom.to_string(), format!("{tom}.novo")] {
        sem_erro_se_nao_existe(std::fs::remove_dir_all(dir.join("partituras").join(pasta)))
            .map_err(|e| erro("partituras_remover", &[e.to_string()]))?;
    }
    // Sem nenhum tom, a pasta-mãe não fica vazia à toa (falha se ainda houver outro tom; aí é para ficar).
    std::fs::remove_dir(dir.join("partituras")).ok();
    Ok(())
}

/// Apaga as partituras de todos os tons (e as sobras do formato antigo): quando o hinário inteiro sai.
pub fn remover_todas(dir: &Path) -> Result<(), String> {
    for pasta in ["partituras", "partituras.novo", "partituras.migrando"] {
        sem_erro_se_nao_existe(std::fs::remove_dir_all(dir.join(pasta)))
            .map_err(|e| erro("partituras_remover", &[e.to_string()]))?;
    }
    Ok(())
}

/// As versões a tentar, em ordem: a de paisagem cai no retrato se faltar ou for recusada; o retrato não tem para onde cair.
fn ordem_de_leitura(paisagem: bool) -> &'static [Variante] {
    if paisagem {
        &[Variante::Paisagem, Variante::Retrato]
    } else {
        &[Variante::Retrato]
    }
}

/// O SVG (já limpo na importação, e limpo de novo aqui: o arquivo fica numa pasta que o app não é o único a poder tocar) do hino
/// `numero`, na versão da tela: `paisagem` pede a versão larga, e se o pacote não a trouxe, ou se ela não passa na conferência (grande demais, não
/// é UTF-8, SVG recusado), vale a de retrato (o motivo vai ao log: a tela larga é um extra, e sem ela o hino ainda abre). O retrato recusado é erro.
/// O arquivo é aberto uma vez e lido só até o limite (nada de olhar o tamanho e ler depois: ele pode mudar entre as duas coisas).
pub fn ler_partitura(dir: &Path, numero: u32, paisagem: bool, tom: &str) -> Result<String, String> {
    conferir_tom(tom)?;
    migrar(dir)?;
    let mut recusada: Option<String> = None;
    for variante in ordem_de_leitura(paisagem) {
        match ler_variante(dir, numero, *variante, tom)? {
            None => continue,
            Some(Ok(svg)) => return Ok(svg),
            Some(Err(motivo)) if *variante == Variante::Paisagem => {
                eprintln!(
                    "partitura {numero}: a versão de paisagem foi recusada ({motivo}); usando o retrato"
                );
                recusada = Some(motivo);
            }
            Some(Err(motivo)) => {
                return Err(erro("partitura_invalida", &[numero.to_string(), motivo]));
            }
        }
    }
    // Só a paisagem existia e foi recusada: sem retrato para cair, o motivo é o erro.
    match recusada {
        Some(motivo) => Err(erro("partitura_invalida", &[numero.to_string(), motivo])),
        None => Err(erro("sem_partitura", &[numero.to_string()])),
    }
}

/// Lê uma versão da partitura: `Ok(None)` se o arquivo não existe, `Ok(Some(Ok(svg)))` se passou na conferência, `Ok(Some(Err(motivo)))` se foi
/// recusada, e `Err` se o disco falhou (esse erro não é "recusada": não cai em outra versão).
fn ler_variante(
    dir: &Path,
    numero: u32,
    variante: Variante,
    tom: &str,
) -> Result<Option<Result<String, String>>, String> {
    let arquivo = pasta_do_tom(dir, tom).join(variante.arquivo(numero));
    let falha = |e: std::io::Error| {
        erro(
            "partituras_ler",
            &[format!("{}: {e}", hinario::nome_de(&arquivo))],
        )
    };
    let aberto = match std::fs::File::open(&arquivo) {
        Ok(f) => f,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(e) => return Err(falha(e)),
    };
    let bytes = ler_ate_o_limite(aberto, Limites::default().svg).map_err(falha)?;
    Ok(Some(conferir_svg(bytes)))
}

/// Lê no máximo `limite + 1` bytes: um a mais que o limite é o sinal de que o arquivo passou dele.
fn ler_ate_o_limite(arquivo: std::fs::File, limite: u64) -> std::io::Result<Vec<u8>> {
    let mut bytes = Vec::new();
    arquivo.take(limite + 1).read_to_end(&mut bytes)?;
    Ok(bytes)
}

/// A conferência de uma partitura lida do disco: dentro do limite, UTF-8 e aceita pela limpeza.
fn conferir_svg(bytes: Vec<u8>) -> Result<String, String> {
    let limite = Limites::default().svg;
    if bytes.len() as u64 > limite {
        return Err(erro("pacote_svg_grande", &[(limite / MIB).to_string()]));
    }
    match String::from_utf8(bytes) {
        Ok(texto) => svg::limpar(&texto),
        Err(_) => Err(erro("pacote_utf8", &[])),
    }
}
