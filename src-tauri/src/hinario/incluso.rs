//! O conteúdo opcional levado dentro do binário (ver `build.rs`): semeado no app uma vez por versão.

use super::{erro, importar, nome_de};
use std::path::Path;

/// Conteúdo opcional levado dentro do binário por `BM_PACOTE` na hora do build (ver build.rs). Vazio no
/// build comum. Não vai para o Git: o repositório só traz o pacote de exemplo (domínio público).
const INCLUSO: &str = include_str!(concat!(env!("OUT_DIR"), "/pacote_incluso.json"));

/// Semeia o conteúdo incluso e devolve `dir` se há um hinário importado nele (o `hinario.json` existe).
pub(super) fn dir_instalado(dir: Option<&Path>) -> Result<Option<&Path>, String> {
    let Some(dir) = dir else { return Ok(None) };
    semear(dir, INCLUSO)?;
    Ok(dir.join("hinario.json").is_file().then_some(dir))
}

/// Impressão digital simples (FNV-1a de 64 bits + tamanho) para saber se o conteúdo incluso mudou.
fn impressao(texto: &str) -> String {
    let mut h: u64 = 0xcbf29ce484222325;
    for b in texto.bytes() {
        h ^= u64::from(b);
        h = h.wrapping_mul(0x100000001b3);
    }
    format!("{h:016x}-{}", texto.len())
}

/// Grava o conteúdo incluso no app como se a pessoa o tivesse importado, uma vez por versão do conteúdo:
///  - sem conteúdo incluso, não faz nada;
///  - se esta versão já foi aplicada (marca `.incluso`), não repete, mesmo que a pessoa tenha removido o conteúdo;
///  - se já existe um hinário e nunca houve marca, é uma importação da própria pessoa: não é sobrescrita.
pub(super) fn semear(dir: &Path, incluso: &str) -> Result<(), String> {
    if incluso.trim().is_empty() {
        return Ok(());
    }
    let marca = dir.join(".incluso");
    let atual = std::fs::read_to_string(&marca).ok();
    let nova = impressao(incluso);
    if atual.as_deref().map(str::trim) == Some(nova.as_str()) {
        return Ok(());
    }
    if atual.is_none() && dir.join("hinario.json").is_file() {
        return Ok(());
    }
    importar(dir, incluso)?;
    std::fs::write(&marca, &nova)
        .map_err(|e| erro("gravar", &[format!("{}: {e}", nome_de(&marca))]))
}
