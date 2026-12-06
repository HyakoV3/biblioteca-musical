//! A instalação de um tom (ver `pacote.rs`): grava os SVG numa pasta de preparo e a troca pela pasta do tom.

use super::Destino;
use super::disco::{pasta_do_tom, sem_erro_se_nao_existe};
use super::entradas::Svg;
use super::preparo::{Preparo, preparar};
use super::tipos::{Limites, Recusada, TONS, gravar};
use crate::hinario;
use std::collections::HashSet;
use std::io::Cursor;
use std::path::{Path, PathBuf};
use zip::ZipArchive;

/// O zip aberto e a função que recebe o andamento (`feito`, `total`).
type ZipAberto<'a> = ZipArchive<Cursor<&'a [u8]>>;
type Progresso<'a> = &'a mut dyn FnMut(u32, u32);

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
    (zip, progresso): (&mut ZipAberto, Progresso),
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
    // Se a preparação falhar, a pasta de preparo não fica para trás, nem a pasta-mãe se ficou vazia (falha se há outro tom: aí fica).
    let (aceitas, recusadas) = preparar((zip, &preparo), progresso).inspect_err(|_| {
        std::fs::remove_dir_all(&novo).ok();
        std::fs::remove_dir(destino.dir.join("partituras")).ok();
    })?;
    trocar_pastas(destino, (&novo, !aceitas.is_empty()))?;
    Ok((aceitas, recusadas))
}

/// Apaga as pastas de preparo órfãs (`partituras/<tom>.novo`): sobra de uma instalação que o app não terminou (foi fechado ou morreu no meio). Só varre com a tranca do
/// conteúdo livre: uma instalação em andamento a segura, e a pasta de preparo dela não é sobra; ocupada, desiste (a próxima carga varre). Não falha: o carregamento do
/// hinário não pode depender de uma limpeza (um erro ao apagar só vai para o log). **Não apaga a pasta-mãe `partituras/`**: a migração do formato antigo (`migrar`) roda
/// sem esta tranca e a deixa vazia por um instante, entre dois `rename`; uma pasta vazia não faz mal. Como o resto do módulo (importar e remover), a tranca vale por
/// processo e supõe uma instância só do app: no Android é sempre assim; no desktop de desenvolvimento, não abra duas.
pub fn varrer_preparos(dir: &Path) {
    let Some(_tranca) = hinario::tentar_trancar() else {
        return;
    };
    for tom in TONS {
        apagar_sobra(&dir.join("partituras").join(format!("{tom}.novo")));
    }
}

/// Apaga uma pasta de preparo órfã; a ausência não é erro, e qualquer outra falha só é registrada (a causa não fica invisível).
fn apagar_sobra(novo: &Path) {
    if let Err(e) = sem_erro_se_nao_existe(std::fs::remove_dir_all(novo)) {
        eprintln!(
            "não foi possível apagar a sobra de preparo {}: {e}",
            novo.display()
        );
    }
}

/// `partituras/<tom>.novo`: onde as partituras do tom são montadas antes da troca.
fn pasta_de_preparo(destino: Destino) -> PathBuf {
    (destino.dir.join("partituras")).join(format!("{}.novo", destino.tom))
}

/// Troca: o que já havia no tom só sai agora que tudo o que vai entrar está pronto. Se nenhuma partitura foi aceita (todas recusadas), as
/// que já estavam instaladas ficam como estão.
fn trocar_pastas(destino: Destino, (novo, ha_aceitas): (&Path, bool)) -> Result<(), String> {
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
