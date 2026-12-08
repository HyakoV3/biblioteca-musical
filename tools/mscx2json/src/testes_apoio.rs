//! Peças que os testes do conversor dividem: o que vem dos módulos e os documentos de teste.

#![allow(unused_imports)]

pub(crate) use crate::cli::*;
pub(crate) use crate::conserto::*;
pub(crate) use crate::conversao::*;
pub(crate) use crate::coro::*;
pub(crate) use crate::correcoes;
pub(crate) use crate::estrutura::*;
pub(crate) use crate::modelo::*;
pub(crate) use crate::montagem::*;
pub(crate) use crate::partes::*;
pub(crate) use crate::percurso::*;
pub(crate) use crate::recortes::*;
pub(crate) use crate::saida::*;
pub(crate) use crate::sincronia::*;
pub(crate) use crate::tonalidade::*;
pub(crate) use crate::validacao::*;
pub(crate) use crate::versos::*;
pub(crate) use crate::vozes::*;
pub(crate) use crate::xml::*;
pub(crate) use roxmltree::{Document, Node};
pub(crate) use serde_json::{Map, Value, json};
pub(crate) use std::collections::{BTreeMap, BTreeSet, HashMap};
pub(crate) use std::path::{Path, PathBuf};

pub(crate) fn parte(id: u32, nome: &str) -> String {
    format!(r#"<Part><Staff id="{id}"/><trackName>{nome}</trackName></Part>"#)
}

/// Converte o hino 1 de uma pauta só, de uma parte chamada "S"; `pauta_xml` é o conteúdo da pauta (os compassos).
pub(crate) fn converter_pauta_s(pauta_xml: &str) -> Hino {
    converter(&doc(&parte(1, "S"), &pauta(1, pauta_xml)), 1).unwrap()
}

pub(crate) fn doc(partes: &str, pautas: &str) -> String {
    format!(
        r#"<?xml version="1.0"?><museScore version="3.02"><Score><Division>480</Division>
        <metaTag name="workTitle">Título fictício</metaTag>{partes}{pautas}</Score></museScore>"#
    )
}

pub(crate) fn acorde(tipo: &str, pitch: u8) -> String {
    format!("<Chord><durationType>{tipo}</durationType><Note><pitch>{pitch}</pitch></Note></Chord>")
}

pub(crate) fn pauta(id: u32, compassos: &str) -> String {
    format!(r#"<Staff id="{id}">{compassos}</Staff>"#)
}

pub(crate) fn compasso(corpo: &str) -> String {
    format!("<Measure><voice>{corpo}</voice></Measure>")
}

pub(crate) const C44: &str = "<TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig>";

pub(crate) fn notas(h: &Hino, voz: usize) -> Vec<(f64, f64, u8)> {
    h.vozes[voz]
        .notas
        .iter()
        .map(|n| (n.inicio, n.dur, n.midi))
        .collect()
}

pub(crate) fn compasso_ms2(corpo: &str, extra_voz: &str) -> String {
    format!("<Measure>{corpo}{extra_voz}</Measure>")
}

// --- Quebra de linha por VERSO (a partitura respira também no meio do verso). Tudo com texto fictício. ---

pub(crate) fn silaba_de((t, texto): (f64, &str), continua: bool) -> Silaba {
    Silaba {
        t,
        voz: 0,
        verso: 0,
        continua,
        quebra_antes: false,
        texto: texto.to_string(),
    }
}

/// Sílabas de uma estrofe, de 1 em 1 batida, e as respirações logo antes das palavras de índice `antes` (em batidas - 0,5).
pub(crate) fn estrofe_com_respiracoes(
    palavras: &[&str],
    antes: &[usize],
) -> (Vec<Silaba>, Vec<f64>) {
    let silabas = palavras
        .iter()
        .enumerate()
        .map(|(i, w)| silaba_de((i as f64, w), false))
        .collect();
    (silabas, antes.iter().map(|&i| i as f64 - 0.5).collect())
}

pub(crate) fn texto_moldura(estilo: &str, t: &str) -> String {
    format!("<Text><style>{estilo}</style><text>{t}</text></Text>")
}

/// Documento sem metaTag, só com a moldura informada e uma nota (para testar título e autoria).
pub(crate) fn doc_com_moldura(moldura: &str) -> String {
    let nota = format!("{C44}{}", acorde("whole", 60));
    format!(
        r#"<?xml version="1.0"?><museScore version="2.06"><Score><Division>480</Division>{moldura}{}{}</Score></museScore>"#,
        parte(1, "S"),
        pauta(1, &compasso(&nota))
    )
}

/// Compasso de uma semibreve em 4/4 (4 batidas) com marcas extras de repetição/volta.
pub(crate) fn comp_marcado(extra: &str, pitch: u8) -> String {
    format!(
        "<Measure>{extra}<voice>{C44}{}</voice></Measure>",
        acorde("whole", pitch)
    )
}

/// Mesma estrutura do hino 457: repetição do compasso 1, fim de repetição + 1ª casa no 3, 2ª casa no 4
/// e trecho final (5 e 6).
pub(crate) fn hino_com_final() -> String {
    let medidas = [
        comp_marcado("<startRepeat/>", 60),
        comp_marcado("", 62),
        comp_marcado(
            r#"<endRepeat>2</endRepeat><Volta id="1"><endings>2</endings></Volta>"#,
            64,
        ),
        comp_marcado(
            r#"<endSpanner id="1"/><Volta id="2"><endings>3</endings></Volta>"#,
            65,
        ),
        comp_marcado(r#"<endSpanner id="2"/>"#, 67),
        comp_marcado("", 69),
    ]
    .concat();
    doc(&parte(1, "S"), &pauta(1, &medidas))
}

pub(crate) fn notas_de(vozes: &[Voz], i: usize) -> Vec<(f64, f64, u8)> {
    vozes[i]
        .notas
        .iter()
        .map(|n| (n.inicio, n.dur, n.midi))
        .collect()
}

/// Dois compassos de 4/4; no 2º, uma mínima, o texto de pauta "*" e outra mínima (o "*" é escrito sobre a 2ª mínima, a última nota da introdução).
pub(crate) fn hino_com_asterisco() -> String {
    let marca = "<StaffText><text>*</text></StaffText>";
    let m1 = comp_marcado("", 60);
    let m2 = format!(
        "<Measure><voice>{C44}{}{marca}{}</voice></Measure>",
        acorde("half", 62),
        acorde("half", 64)
    );
    doc(&parte(1, "S"), &pauta(1, &[m1, m2].concat()))
}

/// Sílaba como no MuseScore 2; `texto_xml` pode ter formatação interna (ex.: `<sym>`).
pub(crate) fn sil(sy: &str, texto_xml: &str) -> String {
    let sy = if sy.is_empty() {
        String::new()
    } else {
        format!("<syllabic>{sy}</syllabic>")
    };
    format!("<Lyrics>{sy}<text>{texto_xml}</text></Lyrics>")
}

pub(crate) fn acorde_letra(pitch: u8, letras: &str) -> String {
    format!(
        "<Chord><durationType>quarter</durationType>{letras}<Note><pitch>{pitch}</pitch></Note></Chord>"
    )
}

/// Letra montada de uma estrofe de palavras de 1 em 1 batida, com respirações antes das palavras de índice `antes`.
pub(crate) fn letra_da_estrofe(palavras: &[&str], antes: &[usize]) -> Vec<String> {
    let (silabas, respiracoes) = estrofe_com_respiracoes(palavras, antes);
    montar_letra(silabas, respiracoes).0
}

/// Letra montada de sílabas de 1 em 1 batida (texto, continua) e respirações dadas em batidas.
pub(crate) fn letra_de_silabas(pares: &[(&str, bool)], respiracoes: Vec<f64>) -> Vec<String> {
    let silabas = pares
        .iter()
        .enumerate()
        .map(|(i, (t, c))| silaba_de((i as f64, t), *c))
        .collect();
    montar_letra(silabas, respiracoes).0
}

/// Converte o hino 1 de uma pauta "S" com um compasso de corpo `c`.
pub(crate) fn hino_de(c: &str) -> Hino {
    converter(&doc(&parte(1, "S"), &pauta(1, &compasso(c))), 1).unwrap()
}

/// Igual a `hino_de`, no formato do MuseScore 2 (sem `<voice>` em volta do corpo).
pub(crate) fn hino_de_ms2(c: &str) -> Hino {
    converter(&doc(&parte(1, "S"), &pauta(1, &compasso_ms2(c, ""))), 1).unwrap()
}

/// Texto de pauta "*" que marca o fim da introdução.
pub(crate) const ASTERISCO: &str = "<StaffText><text>*</text></StaffText>";

/// Converte o hino 1 de uma pauta "S" cujo conteúdo (compassos prontos) é `medidas`.
pub(crate) fn hino_da_medida(medidas: &str) -> Hino {
    converter(&doc(&parte(1, "S"), &pauta(1, medidas)), 1).unwrap()
}

/// Notas da introdução do hino de um compasso 4/4 com o corpo `corpo`.
pub(crate) fn intro_de(corpo: &str) -> Vec<(f64, f64, u8)> {
    let m = format!("<Measure><voice>{C44}{corpo}</voice></Measure>");
    notas_de(
        hino_da_medida(&m).introducao.as_ref().expect("introdução"),
        0,
    )
}

/// Confere a letra montada de uma estrofe `(palavras, antes)` contra as linhas esperadas.
pub(crate) fn confere_estrofe(estrofe: (&[&str], &[usize]), esperado: &[&str]) {
    assert_eq!(letra_da_estrofe(estrofe.0, estrofe.1), esperado);
}

/// Confere que sílabas `(texto, continua)` sem respirações montam uma letra de uma só linha.
pub(crate) fn confere_silabas(pares: &[(&str, bool)], esperado: &str) {
    assert_eq!(letra_de_silabas(pares, vec![]), [esperado]);
}

/// Seminima com uma sílaba simples e, antes da duração, um marcador extra (ex.: `<track>1</track>`).
pub(crate) fn acorde_com_letra(texto: &str, altura_e_extra: (u8, &str)) -> String {
    let (p, extra) = altura_e_extra;
    format!(
        "<Chord>{extra}<durationType>quarter</durationType><Lyrics><text>{texto}</text></Lyrics><Note><pitch>{p}</pitch></Note></Chord>"
    )
}

/// Nota de altura 60 com a duração e um marcador (ligadura, fim de spanner...) dentro de `<Note>`.
pub(crate) fn nota_60(tipo: &str, marca: &str) -> String {
    format!(
        "<Chord><durationType>{tipo}</durationType><Note>{marca}<pitch>60</pitch></Note></Chord>"
    )
}

/// Nomes das vozes do hino, na ordem.
pub(crate) fn nomes_das_vozes(h: &Hino) -> Vec<&str> {
    h.vozes.iter().map(|v| v.nome.as_str()).collect()
}

/// Uma `<Lyrics>`: (`syllabic` vazio se não há, `<no>` da estrofe se há, texto).
fn letra_xml((sy, no, t): &(&str, Option<u32>, &str)) -> String {
    let no = no.map(|n| format!("<no>{n}</no>")).unwrap_or_default();
    let sy = if sy.is_empty() {
        String::new()
    } else {
        format!("<syllabic>{sy}</syllabic>")
    };
    format!("<Lyrics>{no}{sy}<text>{t}</text></Lyrics>")
}

/// Um acorde de semínima com as letras dadas.
pub(crate) fn acorde_de_quarta(sil: &[(&str, Option<u32>, &str)], pitch: u8) -> String {
    let ls: String = sil.iter().map(letra_xml).collect();
    format!(
        "<Chord><durationType>quarter</durationType>{ls}<Note><pitch>{pitch}</pitch></Note></Chord>"
    )
}

/// Três semínimas com duas estrofes de letra ("ba-la um" e "la lá dois") e uma respiração antes da 3ª, no formato do
/// MuseScore 2. Confere a letra montada antes de devolver o hino (os testes da letra e da sincronia partem dela).
pub(crate) fn hino_de_duas_estrofes() -> Hino {
    let c = format!(
        "{C44}{}{}<Breath/>{}",
        acorde_de_quarta(&[("begin", None, "ba"), ("", Some(1), "la")], 60),
        acorde_de_quarta(&[("end", None, "la"), ("", Some(1), "lá")], 62),
        acorde_de_quarta(&[("", None, "um"), ("", Some(1), "dois")], 64),
    );
    let h = hino_de_ms2(&c);
    assert_eq!(h.letra, vec!["1. bala", "um", "", "2. la lá", "dois"]);
    h
}
