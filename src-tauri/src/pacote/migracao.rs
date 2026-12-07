//! A migração das partituras do formato antigo (ver `pacote.rs`).

use super::disco::sem_erro_se_nao_existe;
use super::tipos::TOM_PADRAO;
use crate::hinario::erro;
use std::path::Path;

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
    if !migrando.is_dir() {
        return Ok(());
    }
    concluir(&pasta, &migrando).map_err(falha)
}

/// O fim da migração: a pasta antiga (`migrando`) vira o tom Dó, ou é descartada se esse tom já foi instalado depois.
fn concluir(pasta: &Path, migrando: &Path) -> std::io::Result<()> {
    std::fs::create_dir_all(pasta)?;
    let destino = pasta.join(TOM_PADRAO);
    if destino.exists() {
        // O tom Dó novo já foi instalado depois: o que sobrou da pasta antiga não vale mais.
        return sem_erro_se_nao_existe(std::fs::remove_dir_all(migrando));
    }
    std::fs::rename(migrando, destino)
}
