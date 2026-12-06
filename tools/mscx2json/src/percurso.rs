//! O percurso dos elementos de um compasso: acordes, pausas, sílabas, respirações e marcadores de introdução.

use crate::xml::numero;
use roxmltree::Node;
use std::collections::BTreeMap;

mod acordes;
mod marcadores;

use acordes::{acorde, pausa};
#[cfg(test)]
pub(crate) use marcadores::fecha_asteriscos_na_respiracao;
use marcadores::marcador;

/// Um acorde lido da partitura: notas como (midi, termina_ligadura, começa_ligadura). Sem notas, é uma PAUSA escrita da camada.
#[derive(Clone)]
pub(crate) struct Acorde {
    pub(crate) inicio: f64,
    pub(crate) dur: f64,
    pub(crate) notas: Vec<(u8, bool, bool)>,
}

/// Sílaba da letra com o instante (em batidas) da nota a que pertence.
#[derive(Clone)]
pub(crate) struct Silaba {
    pub(crate) t: f64,
    pub(crate) voz: usize,
    pub(crate) verso: u32,
    pub(crate) continua: bool, // "begin"/"middle": a palavra segue na próxima sílaba
    pub(crate) quebra_antes: bool, // pedido no arquivo de correções: começa uma linha nova aqui (dois versos colados)
    pub(crate) texto: String,
}

pub(crate) struct Estado<'a> {
    /// Instante, em batidas, em que o percurso está.
    pub(crate) t: f64,
    pub(crate) andamento: Option<u32>,
    pub(crate) tuplos: Vec<f64>,
    pub(crate) compasso: f64,
    /// MuseScore 2: vozes soltas no compasso, separadas por <tick> e <track>.
    pub(crate) plano: bool,
    /// Voz de quem está sendo lido (ignorado quando `plano`).
    pub(crate) voz_base: usize,
    /// Ticks por semínima (<Division>).
    pub(crate) divisao: f64,
    /// Acordes por voz da pauta atual.
    pub(crate) saida: &'a mut BTreeMap<usize, Vec<Acorde>>,
    /// Sílabas e respirações (instantes) da pauta atual.
    pub(crate) silabas: &'a mut Vec<Silaba>,
    pub(crate) respiracoes: &'a mut Vec<f64>,
    /// Instantes (em batidas) em que a introdução termina: o fim do acorde (ou da pausa) que leva o texto de pauta "*". O "*" é escrito sobre a
    /// ÚLTIMA nota da introdução, que o autor fecha com a respiração (em 413 dos 480 hinos do Dó vem "*", acorde, respiração): a introdução vai até o
    /// fim dessa nota, e não até o começo dela.
    pub(crate) asteriscos: &'a mut Vec<f64>,
    /// Posições, em `asteriscos`, dos "*" que ainda esperam o acorde ou a pausa que marcam. É uma lista (pode haver mais de um "*" antes da mesma nota,
    /// por exemplo um texto de pauta e uma cifra). Vale só dentro do compasso e da voz: um "*" que fica sem nota depois dele (no fim do compasso) marca o fim
    /// da nota anterior, que é o instante em que foi lido.
    pub(crate) asteriscos_pendentes: &'a mut Vec<usize>,
}

pub(crate) fn voz_do(c: Node, est: &Estado) -> usize {
    if est.plano {
        numero::<usize>(c, "track").map_or(0, |t| t % 4)
    } else {
        est.voz_base
    }
}

fn andamento(c: Node, est: &mut Estado) {
    if let Some(v) = numero::<f64>(c, "tempo") {
        est.andamento = Some((v * 60.0).round() as u32);
    }
}

fn tuplo(c: Node, est: &mut Estado) -> Result<(), String> {
    let normal: f64 = numero(c, "normalNotes").unwrap_or(2.0);
    let real: f64 = numero(c, "actualNotes").unwrap_or(3.0);
    est.tuplos.push(normal / real);
    // Formato aninhado: os acordes ficam dentro de <Tuplet>.
    if c.children()
        .any(|x| x.has_tag_name("Chord") || x.has_tag_name("Rest"))
    {
        percorrer(c, est)?;
        est.tuplos.pop();
    }
    Ok(())
}

/// O instante, em batidas, que um `<tick>` (MuseScore 2) marca, se o texto dele é um número.
fn instante_do_tick(c: Node, divisao: f64) -> Option<f64> {
    let ticks: f64 = c.text()?.trim().parse().ok()?;
    Some(ticks / divisao)
}

/// O tempo e o ritmo: andamento, tercinas e o `tick` do MuseScore 2.
fn ritmo(c: Node, est: &mut Estado) -> Result<(), String> {
    match c.tag_name().name() {
        "Tempo" if est.andamento.is_none() => andamento(c, est),
        "Tuplet" => tuplo(c, est)?,
        "tick" if est.plano => est.t = instante_do_tick(c, est.divisao).unwrap_or(est.t),
        "endTuplet" => {
            est.tuplos.pop();
        }
        _ => {}
    }
    Ok(())
}

/// Um elemento do compasso: o ritmo, um marcador, uma pausa ou um acorde (o resto é ignorado).
fn elemento(c: Node, est: &mut Estado) -> Result<(), String> {
    match c.tag_name().name() {
        "Tempo" | "Tuplet" | "tick" | "endTuplet" => ritmo(c, est)?,
        "Breath" | "StaffText" | "Harmony" => marcador(c, est),
        "Rest" => pausa(c, est)?,
        "Chord" => acorde(c, est)?,
        _ => {}
    }
    Ok(())
}

pub(crate) fn percorrer(no: Node, est: &mut Estado) -> Result<(), String> {
    for c in no.children().filter(|c| c.is_element()) {
        elemento(c, est)?;
    }
    Ok(())
}
