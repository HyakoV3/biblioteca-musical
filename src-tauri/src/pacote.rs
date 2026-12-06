//! Pacote `.zip` com as partituras (I-08): importa o `hinario.json` e os `partituras/hino-N.svg`, e entrega cada partitura
//! à interface. O formato está em docs/FORMATO.md.
//!
//! O zip vem de fora, então nada dele é confiado:
//!  - **nomes exatos:** só `hinario.json`, a pasta `partituras/`, `partituras/hino-<número>.svg` (retrato, obrigatório) e
//!    `partituras/hino-<número>-paisagem.svg` (opcional); qualquer outro nome (`..`, caminho absoluto, subpasta, maiúscula, zero à
//!    esquerda) recusa o pacote. Nenhum nome do zip vira caminho no disco: o arquivo gravado é sempre `partituras/hino-<número>.svg`
//!    ou `-paisagem.svg`, montado aqui;
//!  - **limites** de tamanho do zip, de arquivos, do total descompactado e de cada arquivo, valendo também para o que o
//!    cabeçalho do zip declara errado (a leitura é cortada no limite);
//!  - **cada SVG é limpo** por `svg::limpar` (lista de permitidos, reescrito); o que não passa é **recusado** e informado, e
//!    o resto do pacote importa;
//!  - **tudo ou nada:** o que não pode ser lido de fora (nomes, JSON, limites) recusa o pacote inteiro, sem tocar no conteúdo
//!    atual. A gravação é feita numa pasta de preparo e só então troca o que havia.
//!
//! As partituras são lidas pelo **número do hino**, nunca por um caminho do JSON (o campo `partitura` do hino é só informativo).
//! Há um pacote por **tom** (instrumento): cada um mora em `partituras/<tom>/` e leva a marca `.hinario` com o `id` do hinário a que pertence: se o hinário
//! trocar, ela não vale. Dentro do zip os nomes são sempre os mesmos (`partituras/hino-N.svg`); o tom só diz em que pasta o app os instala.

#[cfg(test)]
mod atalhos;
mod disco;
mod entradas;
mod instalacao;
mod leitura;
mod preparo;
mod tipos;

use crate::hinario::{self, Pacote, erro};
use base64::{Engine, engine::general_purpose::STANDARD};
use disco::marca;
use entradas::{abrir_zip, listar_svgs};
use instalacao::{Material, instalar_tom};
use std::collections::{BTreeMap, HashSet};
use std::path::Path;
use tipos::invalido;

#[cfg(test)]
pub use atalhos::*;
pub use disco::{alinhar, instaladas, remover_partituras, remover_todas};
pub use instalacao::varrer_preparos;
pub use leitura::ler_partitura;
pub use tipos::{Importacao, Limites, TOM_PADRAO, conferir_tom};

/// Como `importar_base64`, avisando o andamento: `progresso(feito, total)` conta as partituras já tratadas (a limpeza de cada SVG é a parte lenta).
pub fn importar_base64_progresso(
    (destino, texto): (Destino, &str),
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let lim = Limites::default();
    importar_base64_com_progresso((Importar { destino, lim: &lim }, texto), progresso)
}

/// Onde as partituras de um tom entram: a pasta do conteúdo e o tom (a pasta `partituras/<tom>/`).
#[derive(Clone, Copy)]
pub struct Destino<'a> {
    pub dir: &'a Path,
    pub tom: &'a str,
}

/// O que uma importação precisa além dos bytes: onde as partituras entram e os limites a respeitar.
#[derive(Clone, Copy)]
struct Importar<'a> {
    destino: Destino<'a>,
    lim: &'a Limites,
}

fn importar_base64_com_progresso(
    (imp, texto): (Importar, &str),
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let Importar { destino, lim } = imp;
    conferir_tom(destino.tom)?;
    // A cada 3 bytes, 4 caracteres: o tamanho do texto já diz se o zip passaria do limite, antes de alocar os bytes.
    if texto.len() > lim.zip.div_ceil(3) * 4 + 4 {
        return Err(erro("zip_grande_demais", &[]));
    }
    let bytes = STANDARD
        .decode(texto.trim())
        .map_err(|e| invalido(format!("base64: {e}")))?;
    importar_zip_com_progresso((imp, &bytes), progresso)
}

fn importar_zip_com_progresso(
    (imp, bytes): (Importar, &[u8]),
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let Importar { destino, lim } = imp;
    let _tranca = hinario::trancar();
    let mut zip = abrir_zip(bytes, lim)?;
    let svgs = listar_svgs(&mut zip, lim)?;
    let (hinario, hinos) = hinario_instalado(destino.dir)?;

    // Os outros tons já instalados, lidos ANTES da troca: se a leitura falhar, nada mudou no disco (depois da troca não se relê).
    let mut instaladas = disco::instaladas_sem(destino.dir, &hinario.hinario.id, destino.tom)?;
    let material = Material {
        destino,
        svgs: &svgs,
        hinos: &hinos,
        marca: &marca(&hinario.hinario.id),
        lim,
    };
    let (aceitas, recusadas) = instalar_tom(&material, (&mut zip, progresso))?;
    // O 100% só sai agora: a limpeza, a gravação da marca e a troca da pasta já terminaram. Nos caminhos de erro nenhum 100% é enviado.
    progresso(svgs.len() as u32, svgs.len() as u32);
    let hinos_do_tom = hinos_do_tom(destino, (&hinario.hinario.id, &aceitas))?;
    instaladas.extend((!hinos_do_tom.is_empty()).then(|| (destino.tom.to_string(), hinos_do_tom)));
    let pacote = montar_pacote(hinario, instaladas);
    Ok(resultado(pacote, (aceitas.len() as u32, recusadas)))
}

/// O hinário já instalado (as partituras valem para ele: é dele que vêm a marca da pasta) e os números de hino que ele aceita.
fn hinario_instalado(dir: &Path) -> Result<(hinario::Hinario, HashSet<u32>), String> {
    let hinario = hinario::instalado(dir)?.ok_or_else(|| erro("partituras_sem_hinario", &[]))?;
    let hinos = hinario.hinos.iter().map(|h| h.numero).collect();
    Ok((hinario, hinos))
}

/// Os hinos do tom importado, em ordem. Se nenhuma partitura foi aceita, nada foi trocado e o que o tom já tinha continua no disco.
fn hinos_do_tom(destino: Destino, (id, aceitas): (&str, &[u32])) -> Result<Vec<u32>, String> {
    let mut hinos = aceitas.to_vec();
    hinos.sort_unstable();
    if hinos.is_empty() {
        hinos = disco::numeros(destino.dir, id, destino.tom)?;
    }
    Ok(hinos)
}

/// O pacote da resposta, com os tons instalados (os outros, lidos antes da troca, mais o tom importado se tem algum hino).
fn montar_pacote(hinario: hinario::Hinario, instaladas: BTreeMap<String, Vec<u32>>) -> Pacote {
    Pacote {
        hinario,
        exemplo: false,
        partituras: instaladas,
        partituras_erro: None,
    }
}

/// A resposta da importação: o pacote com os tons instalados e o que foi recusado. Depois da troca, o que está instalado é o que foi lido ANTES dela mais
/// o que foi aceito: não se relê o disco (uma falha de leitura aqui devolveria erro com as partituras novas já no lugar).
fn resultado(pacote: Pacote, (quantas, recusadas): (u32, Vec<tipos::Recusada>)) -> Importacao {
    Importacao {
        partituras: quantas,
        pacote,
        recusadas,
    }
}

#[cfg(test)]
mod testes;
