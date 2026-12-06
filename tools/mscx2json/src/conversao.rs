//! A conversão de um arquivo `.mscx` para o hino.

use crate::correcoes::Correcao;
use crate::leitura::{Leitura, PartesDasPautas};
use crate::modelo::Hino;
use crate::xml::{filho, texto};
use roxmltree::{Document, Node};

#[cfg(test)]
pub fn converter(xml: &str, numero_hino: u32) -> Result<Hino, String> {
    converter_com(xml, Entrada::new(numero_hino, &[]))
}

/// O nome da parte de cada pauta: id da pauta -> (nome, posição na parte, total de pautas).
fn partes_das_pautas<'a>(score: Node<'a, '_>) -> PartesDasPautas<'a> {
    let mut info = PartesDasPautas::new();
    for parte in score.children().filter(|c| c.has_tag_name("Part")) {
        registrar_pautas_da_parte(&mut info, parte);
    }
    info
}

/// Põe em `info` as pautas de uma parte, com o nome dela.
fn registrar_pautas_da_parte<'a>(info: &mut PartesDasPautas<'a>, parte: Node<'a, '_>) {
    let nome = texto(parte, "trackName")
        .filter(|s| !s.is_empty())
        .or_else(|| filho(parte, "Instrument").and_then(|i| texto(i, "longName")))
        .unwrap_or("")
        .to_string();
    let pautas: Vec<_> = parte
        .children()
        .filter(|c| c.has_tag_name("Staff"))
        .collect();
    let com_id = pautas
        .iter()
        .enumerate()
        .filter_map(|(i, p)| Some((p.attribute("id")?, i + 1)));
    for (id, posicao) in com_id {
        info.insert(id, (nome.clone(), posicao, pautas.len()));
    }
}

/// As pautas que têm ao menos um compasso.
fn pautas_com_compassos<'a, 'i>(score: Node<'a, 'i>) -> impl Iterator<Item = Node<'a, 'i>> {
    score
        .children()
        .filter(|c| c.has_tag_name("Staff") && c.children().any(|m| m.has_tag_name("Measure")))
}

/// Ticks por semínima (`<Division>`; 480 se faltar).
fn ler_divisao(score: Node) -> f64 {
    filho(score, "Division")
        .and_then(|d| d.text())
        .and_then(|t| t.trim().parse().ok())
        .unwrap_or(480.0)
}

/// O hino a converter: o número e as correções da letra dele (arquivo de correções; ver `correcoes.rs`).
#[derive(Clone, Copy)]
pub struct Entrada<'a> {
    pub numero_hino: u32,
    pub ajustes: &'a [Correcao],
}

impl<'a> Entrada<'a> {
    #[cfg(test)]
    pub fn new(numero_hino: u32, ajustes: &'a [Correcao]) -> Self {
        Entrada {
            numero_hino,
            ajustes,
        }
    }
}

/// Como `converter`, aplicando antes as correções da letra desse hino.
pub fn converter_com(xml: &str, entrada: Entrada) -> Result<Hino, String> {
    let Entrada {
        numero_hino,
        ajustes,
    } = entrada;
    let doc = Document::parse(xml).map_err(|e| format!("XML inválido: {e}"))?;
    let score = doc
        .descendants()
        .find(|n| n.has_tag_name("Score"))
        .ok_or("não parece um arquivo MuseScore (.mscx): falta <Score>")?;
    let mut leitura =
        Leitura::nova(partes_das_pautas(score), ajustes).do_hino(numero_hino, ler_divisao(score));
    for (idx_pauta, pauta) in pautas_com_compassos(score).enumerate() {
        leitura.ler_pauta(idx_pauta, pauta)?;
    }
    leitura.concluir(&doc)
}
