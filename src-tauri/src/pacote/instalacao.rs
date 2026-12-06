//! A instalação de um tom (ver `pacote.rs`): grava os SVG numa pasta de preparo e a troca pela pasta do tom.

use super::Destino;
use super::disco::{pasta_do_tom, sem_erro_se_nao_existe};
use super::entradas::Svg;
use super::preparo::{Preparo, preparar};
use super::tipos::{Limites, Recusada, gravar};
use std::collections::HashSet;
use std::io::Cursor;
use std::path::{Path, PathBuf};
use zip::ZipArchive;

/// O que `instalar_tom` precisa saber do pacote já lido: o destino, os SVG do zip, os hinos aceitos, a marca e os limites.
pub(super) struct Material<'a> {
    pub destino: Destino<'a>,
    pub svgs: &'a [Svg],
    pub hinos: &'a HashSet<u32>,
    pub marca: &'a str,
    pub lim: &'a Limites,
}

/// Limpa e grava os SVG numa pasta de preparo (`partituras/<tom>.novo`) e a troca pela do tom. Devolve as partituras aceitas e as recusadas.
pub(super) fn instalar_tom(
    material: &Material,
    zip: &mut ZipArchive<Cursor<&[u8]>>,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<(Vec<u32>, Vec<Recusada>), String> {
    let destino = material.destino;
    std::fs::create_dir_all(destino.dir.join("partituras")).map_err(gravar)?;
    let novo = pasta_de_preparo(destino);
    let preparo = Preparo {
        svgs: material.svgs,
        hinos: material.hinos,
        novo: &novo,
        marca: material.marca,
        lim: material.lim,
    };
    let (aceitas, recusadas) = preparar_ou_limpar(zip, &preparo, progresso).inspect_err(|_| {
        std::fs::remove_dir(destino.dir.join("partituras")).ok(); // a pasta-mãe, se ficou vazia (falha se há outro tom: aí fica)
    })?;
    trocar_pastas(destino, &novo, !aceitas.is_empty())?;
    Ok((aceitas, recusadas))
}

/// `partituras/<tom>.novo`: onde as partituras do tom são montadas antes da troca.
fn pasta_de_preparo(destino: Destino) -> PathBuf {
    (destino.dir.join("partituras")).join(format!("{}.novo", destino.tom))
}

/// Prepara as partituras; se falhar, a pasta de preparo não fica para trás.
fn preparar_ou_limpar(
    zip: &mut ZipArchive<Cursor<&[u8]>>,
    preparo: &Preparo,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<(Vec<u32>, Vec<Recusada>), String> {
    preparar(zip, preparo, progresso).inspect_err(|_| {
        std::fs::remove_dir_all(preparo.novo).ok();
    })
}

/// Troca: o que já havia no tom só sai agora que tudo o que vai entrar está pronto. Se nenhuma partitura foi aceita (todas recusadas), as
/// que já estavam instaladas ficam como estão.
fn trocar_pastas(destino: Destino, novo: &Path, ha_aceitas: bool) -> Result<(), String> {
    let Destino { dir, tom } = destino;
    if !ha_aceitas {
        let r = sem_erro_se_nao_existe(std::fs::remove_dir_all(novo)).map_err(gravar);
        std::fs::remove_dir(dir.join("partituras")).ok(); // sem nenhum tom, a pasta-mãe não fica vazia à toa
        return r;
    }
    let troca = sem_erro_se_nao_existe(std::fs::remove_dir_all(pasta_do_tom(dir, tom)))
        .and_then(|()| std::fs::rename(novo, pasta_do_tom(dir, tom)))
        .map_err(gravar);
    if troca.is_err() {
        std::fs::remove_dir_all(novo).ok();
    }
    troca
}
