//! O que já está no disco (ver `pacote.rs`): a marca do hinário, os números instalados, o alinhamento e a remoção (a leitura de cada partitura é de `leitura.rs`).

use super::entradas::classificar;
use super::tipos::{Entrada, TOM_PADRAO, TONS, Variante};
use crate::hinario::{self, erro};
use std::collections::BTreeMap;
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
    let mut v = numeros_da_pasta(&pasta)?;
    v.sort_unstable();
    v.dedup();
    Ok(v)
}

/// Os números dos SVG de retrato que a pasta do tom tem (fora de ordem); falha de leitura é erro.
fn numeros_da_pasta(pasta: &Path) -> Result<Vec<u32>, String> {
    let falha = |e: std::io::Error| {
        erro(
            "partituras_ler",
            &[format!("{}: {e}", hinario::nome_de(pasta))],
        )
    };
    let mut v = Vec::new();
    for entrada in std::fs::read_dir(pasta).map_err(falha)? {
        let nome = entrada.map_err(falha)?.file_name();
        v.extend(numero_do_retrato(&nome.to_string_lossy()));
    }
    Ok(v)
}

/// O número do hino, se o nome do arquivo (em `partituras/`) é o de um SVG de retrato.
fn numero_do_retrato(nome: &str) -> Option<u32> {
    match classificar(&format!("partituras/{nome}")) {
        Some(Entrada::Svg(n, Variante::Retrato)) => Some(n),
        _ => None,
    }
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
    let instalados = TONS
        .into_iter()
        .filter(|t| *t != sem && pasta_do_tom(dir, t).is_dir());
    for tom in instalados {
        let v = numeros(dir, id, tom)?;
        mapa.extend((!v.is_empty()).then(|| (tom.to_string(), v)));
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
    sem_erro_se_nao_existe(std::fs::remove_dir_all(&antigo_novo)).map_err(falha_ao_gravar)?;
    if pasta.join(".hinario").is_file() && !migrando.exists() {
        std::fs::rename(&pasta, &migrando).map_err(falha_ao_gravar)?;
    }
    if !migrando.is_dir() {
        return Ok(());
    }
    mover_para_o_tom_padrao(&pasta, &migrando)
}

fn falha_ao_gravar(e: std::io::Error) -> String {
    erro("partituras_gravar", &[e.to_string()])
}

/// A pasta antiga (`migrando`) vira o tom Dó dentro de `pasta`.
fn mover_para_o_tom_padrao(pasta: &Path, migrando: &Path) -> Result<(), String> {
    std::fs::create_dir_all(pasta).map_err(falha_ao_gravar)?;
    let destino = pasta.join(TOM_PADRAO);
    if destino.exists() {
        // O tom Dó novo já foi instalado depois: o que sobrou da pasta antiga não vale mais.
        return sem_erro_se_nao_existe(std::fs::remove_dir_all(migrando)).map_err(falha_ao_gravar);
    }
    std::fs::rename(migrando, &destino).map_err(falha_ao_gravar)
}

/// Depois de importar um `hinario.json` sozinho: as partituras só ficam se forem do mesmo hinário (`id`). Cada tom é conferido à parte; se
/// a marca de um não puder ser lida, nada é apagado e o erro sobe.
pub fn alinhar(dir: &Path, id: &str) -> Result<(), String> {
    migrar(dir)?;
    // Lê TODAS as marcas antes de apagar qualquer coisa: uma marca ilegível não pode deixar o disco meio alterado.
    let esperada = marca(id);
    let a_remover = TONS
        .into_iter()
        .filter_map(|tom| {
            let outro = de_outro_hinario(&pasta_do_tom(dir, tom), &esperada);
            outro.map(|o| o.then_some(tom)).transpose()
        })
        .collect::<Result<Vec<_>, _>>()?;
    for tom in a_remover {
        remover_partituras(dir, tom)?;
    }
    Ok(())
}

/// A pasta existe e a marca dela não é a `esperada` (nem a falta de marca serve): é de outro hinário, ou de nenhum.
fn de_outro_hinario(pasta: &Path, esperada: &str) -> Result<bool, String> {
    Ok(pasta.exists() && ler_marca(pasta)?.as_deref() != Some(esperada))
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
