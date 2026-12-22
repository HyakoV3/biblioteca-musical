//! A gravação de um `hinario.json` no disco (ver `hinario.rs`): a do hinário principal e a de cada pacote extra (que a chama já com a tranca).

use super::{Pacote, erro, nome_de, trancar, validar};
use std::path::Path;

/// Valida e grava o JSON como `<dir>/hinario.json`. A gravação é atômica
/// (arquivo temporário + rename): um arquivo inválido nunca substitui o atual.
/// As partituras já importadas só ficam se forem do mesmo hinário (mesmo `id`): senão os números de hino não combinariam.
pub fn importar(dir: &Path, json: &str) -> Result<Pacote, String> {
    let _tranca = trancar();
    importar_com_tranca(dir, json)
}

/// Como `importar`, para quem já está com a tranca do conteúdo (ela não é reentrante): o pacote extra confere a faixa e grava sob a mesma tranca.
pub(super) fn importar_com_tranca(dir: &Path, json: &str) -> Result<Pacote, String> {
    let h = validar(json)?;
    std::fs::create_dir_all(dir)
        .map_err(|e| erro("gravar", &[format!("{}: {e}", nome_de(dir))]))?;
    let tmp = dir.join("hinario.json.tmp");
    std::fs::write(&tmp, json).map_err(|e| erro("gravar", &[e.to_string()]))?;
    std::fs::rename(&tmp, dir.join("hinario.json"))
        .map_err(|e| erro("gravar", &[e.to_string()]))?;
    crate::pacote::alinhar(dir, &h.hinario.id)?;
    let partituras = crate::pacote::instaladas(dir, &h.hinario.id)?;
    Ok(Pacote {
        hinario: h,
        exemplo: false,
        partituras,
        partituras_erro: None,
    })
}
