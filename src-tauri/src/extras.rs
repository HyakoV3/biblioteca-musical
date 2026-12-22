//! Os comandos dos pacotes extras de hinos (ver `hinario/pacotes_extras.rs` e docs/FORMATO.md): listar, instalar e remover um pacote por `id`, e a pasta
//! (e o tom) de onde as partituras de um pacote são lidas e gravadas.

use crate::{hinario, pasta_conteudo};
use std::path::{Path, PathBuf};

/// Os pacotes extras instalados (cada um com o hinário e as partituras dele, ou o erro de não ter podido ser lido).
#[tauri::command]
pub async fn listar_pacotes_extras(
    app: tauri::AppHandle,
) -> Result<Vec<hinario::pacotes_instalados::Extra>, String> {
    Ok(hinario::pacotes_instalados::listar(&pasta_conteudo(&app)?))
}

/// O que instalar: o `id` do pacote e o texto do `hinario.json` baixado e conferido.
#[derive(serde::Deserialize)]
pub struct PedidoExtra {
    id: String,
    json: String,
}

/// Valida e instala (ou atualiza) um pacote extra; o hinário principal e os outros pacotes não mudam.
#[tauri::command]
pub async fn importar_pacote_extra(
    app: tauri::AppHandle,
    pedido: PedidoExtra,
) -> Result<hinario::Pacote, String> {
    let dir = pasta_conteudo(&app)?;
    hinario::pacotes_extras::importar_extra(&dir, (&pedido.id, &pedido.json))
}

/// Apaga só o pacote extra `id` (hinário e partituras dele) e devolve os que restam.
#[tauri::command]
pub async fn remover_pacote_extra(
    app: tauri::AppHandle,
    id: String,
) -> Result<Vec<hinario::pacotes_instalados::Extra>, String> {
    let dir = pasta_conteudo(&app)?;
    hinario::pacotes_extras::remover_extra(&dir, &id)?;
    Ok(hinario::pacotes_instalados::listar(&dir))
}

/// A pasta e o tom das partituras: as do pacote extra `pacote` ficam na pasta dele, no tom Dó; sem `pacote`, são as do hinário principal (`dir`, `tom`).
pub fn destino_das_partituras(
    dir: &Path,
    (pacote, tom): (Option<&str>, &str),
) -> Result<(PathBuf, String), String> {
    match pacote {
        Some(id) => Ok((
            hinario::pacotes_extras::pasta_do_pacote(dir, id)?,
            hinario::pacotes_extras::TOM_DO_PACOTE.to_string(),
        )),
        None => Ok((dir.to_path_buf(), tom.to_string())),
    }
}
