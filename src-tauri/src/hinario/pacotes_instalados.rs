//! Os pacotes extras de hinos que estão no disco (ver `pacotes_extras.rs`): a leitura de cada um e a lista deles.

use super::pacotes_extras::{conferir_id, pasta_do_pacote};
use super::{Pacote, instalado, nome_de};
use serde::Serialize;
use std::path::Path;

/// Um pacote extra instalado: o conteúdo, ou o motivo de não ter podido ser lido (um pacote ruim não esconde os outros).
#[derive(Debug, Serialize)]
pub struct Extra {
    pub id: String,
    pub pacote: Option<Pacote>,
    pub erro: Option<String>,
}

/// O pacote extra `id` como está no disco; `None` se não está instalado.
pub fn carregar_extra(dir: &Path, id: &str) -> Result<Option<Pacote>, String> {
    let pasta = pasta_do_pacote(dir, id)?;
    let Some(h) = instalado(&pasta)? else {
        return Ok(None);
    };
    crate::pacote::varrer_preparos(&pasta);
    let (partituras, partituras_erro) = match crate::pacote::instaladas(&pasta, &h.hinario.id) {
        Ok(v) => (v, None),
        Err(e) => (Default::default(), Some(e)),
    };
    Ok(Some(Pacote {
        hinario: h,
        exemplo: false,
        partituras,
        partituras_erro,
    }))
}

/// Os pacotes extras instalados (as pastas de `<dir>/pacotes/` com `hinario.json`), em ordem de `id`. Pasta de nome inválido é ignorada; pacote ilegível vem
/// com o `erro`, sem derrubar os outros.
pub fn listar(dir: &Path) -> Vec<Extra> {
    let Ok(pastas) = std::fs::read_dir(dir.join("pacotes")) else {
        return Vec::new();
    };
    let mut ids: Vec<String> = pastas
        .filter_map(|e| e.ok())
        .map(|e| nome_de(&e.path()))
        .filter(|n| conferir_id(n).is_ok())
        .collect();
    ids.sort();
    ids.into_iter()
        .filter_map(|id| ler_extra(dir, id))
        .collect()
}

fn ler_extra(dir: &Path, id: String) -> Option<Extra> {
    match carregar_extra(dir, &id) {
        Ok(p) => p.map(|p| Extra {
            id,
            pacote: Some(p),
            erro: None,
        }),
        Err(e) => Some(Extra {
            id,
            pacote: None,
            erro: Some(e),
        }),
    }
}
