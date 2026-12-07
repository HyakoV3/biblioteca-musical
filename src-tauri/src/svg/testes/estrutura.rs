//! Os testes de `svg.rs`: a estrutura do XML, a raiz, o `use` encadeado e os limites.

use super::apoio::*;
use crate::svg::*;

#[test]
fn recusa_doctype_entidades_comentarios_e_instrucoes() {
    recusa(r#"<!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg"/>"#);
    recusa(
        r#"<!DOCTYPE svg [<!ENTITY a "x">]><svg xmlns="http://www.w3.org/2000/svg"><text>&a;</text></svg>"#,
    );
    assert!(
        recusa(r#"<!-- x --><svg xmlns="http://www.w3.org/2000/svg"/>"#).contains("svg_comentario")
    );
    assert!(recusa(&svg("<g><!-- x --></g>")).contains("svg_comentario"));
    assert!(
        recusa(r#"<svg xmlns="http://www.w3.org/2000/svg"/><?pi x?>"#).contains("svg_instrucao")
    );
    assert!(recusa(&svg("<g><?pi x?></g>")).contains("svg_instrucao"));
    // a declaração <?xml ...?> do começo é normal e não conta como instrução
    assert!(limpar(r#"<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"/>"#).is_ok());
}

#[test]
fn recusa_raiz_e_espaco_de_nomes_errados() {
    assert!(recusa(r#"<html xmlns="http://www.w3.org/1999/xhtml"/>"#).contains("svg_raiz"));
    assert!(recusa("<svg/>").contains("svg_espaco"));
    assert!(recusa(r#"<svg xmlns="http://evil/ns"/>"#).contains("svg_espaco"));
    assert!(recusa(&svg(r#"<body xmlns="http://www.w3.org/1999/xhtml"/>"#)).contains("svg_espaco"));
    assert!(
        recusa(&svg(
            r#"<svg xmlns="http://www.w3.org/2000/svg"><g xmlns="http://evil/ns"/></svg>"#
        ))
        .contains("svg_espaco")
    );
}

#[test]
fn recusa_use_que_aponta_para_alvo_com_outro_use() {
    // use -> g que contém use (encadeado) e use -> use (o alvo é ele mesmo um <use>)
    let encadeado = svg(
        "<defs><symbol id=\"a\"><path d=\"M0 0\"/></symbol><g id=\"b\"><use href=\"#a\"/></g></defs><use href=\"#b\"/>",
    );
    assert!(
        recusa(&encadeado).contains("svg_use_encadeado"),
        "{}",
        recusa(&encadeado)
    );
    let direto = svg(
        "<defs><symbol id=\"a\"><path d=\"M0 0\"/></symbol><use id=\"b\" href=\"#a\"/></defs><use href=\"#b\"/>",
    );
    assert!(recusa(&direto).contains("svg_use_encadeado"));
}

#[test]
fn recusa_texto_solto_fora_de_text() {
    assert!(recusa(&svg("<g>oi</g>")).contains("svg_texto"));
    assert!(limpar(&svg("<g>  \n </g>")).is_ok());
}

#[test]
fn recusa_xml_invalido_e_vazio() {
    for t in [
        "",
        "não é xml",
        "<svg xmlns=\"http://www.w3.org/2000/svg\">",
        "<svg xmlns=\"http://www.w3.org/2000/svg\"></g>",
    ] {
        assert!(recusa(t).contains("svg_xml"), "{t}");
    }
}

#[test]
fn limita_a_profundidade() {
    let fundo = |n: usize| svg(&format!("{}{}", "<g>".repeat(n), "</g>".repeat(n)));
    assert!(limpar(&fundo(LIMITE_PROFUNDIDADE)).is_ok());
    assert!(recusa(&fundo(LIMITE_PROFUNDIDADE + 1)).contains("svg_fundo"));
}

#[test]
fn limita_a_quantidade_de_nos() {
    let tres = svg("<g/><g/>");
    assert!(limpar_com(&tres, 100).is_ok());
    assert!(recusa_com(&tres, 2).contains("svg_xml"));
}
