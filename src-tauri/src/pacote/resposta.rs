//! A resposta de uma importação (ver `pacote.rs`): o pacote com os tons instalados e o que foi recusado.

use super::tipos::{Importacao, Recusada};
use super::{Destino, disco};
use crate::hinario::{Hinario, Pacote};
use std::collections::BTreeMap;

/// A resposta da importação: o pacote com os tons instalados (os outros, lidos ANTES da troca, mais o tom importado se tem algum hino)
/// e o que foi recusado. Depois da troca não se relê o disco (uma falha de leitura aqui devolveria erro com as partituras novas já no lugar).
pub(super) fn responder(
    (destino, hinario, mut instaladas): (Destino, Hinario, BTreeMap<String, Vec<u32>>),
    (aceitas, recusadas): (Vec<u32>, Vec<Recusada>),
) -> Result<Importacao, String> {
    let hinos = hinos_do_tom(destino, (&hinario.hinario.id, &aceitas))?;
    instaladas.extend((!hinos.is_empty()).then(|| (destino.tom.to_string(), hinos)));
    Ok(Importacao {
        partituras: aceitas.len() as u32,
        pacote: Pacote {
            hinario,
            exemplo: false,
            partituras: instaladas,
            partituras_erro: None,
        },
        recusadas,
    })
}

/// Os hinos do tom importado, em ordem. Se nenhuma partitura foi aceita, nada foi trocado e o que o tom já tinha continua no disco.
fn hinos_do_tom(destino: Destino, (id, aceitas): (&str, &[u32])) -> Result<Vec<u32>, String> {
    let mut hinos = aceitas.to_vec();
    hinos.sort_unstable();
    if hinos.is_empty() {
        hinos = disco::numeros(destino, id)?;
    }
    Ok(hinos)
}
