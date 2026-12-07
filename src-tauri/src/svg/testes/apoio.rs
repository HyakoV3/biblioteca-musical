//! O que os testes da limpeza do SVG compartilham: o SVG do Verovio e os montadores.

use crate::svg::*;

/// Um SVG no formato do Verovio (com `svgRemoveXlink`), pequeno.
pub(super) const VEROVIO: &str = r##"<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" viewBox="0 0 100 100" overflow="visible" color="black">
  <desc>Engraved by Verovio 6.4.1</desc>
  <defs>
<path id="E050-1" d="M0 0 L10 10 Z" transform="scale(0.5)"/>
  </defs>
  <style type="text/css">#x g.dir, #x g.dynam {font-style:italic;} #x path {stroke:currentColor}</style>
  <g id="x" class="definition-scale">
<use href="#E050-1" x="1" y="2" height="720px" width="720px"/>
<text x="1" y="2" font-size="0px" text-anchor="middle" xml:lang="pt">
  <tspan class="text">
    <tspan font-size="405px">em</tspan>
  </tspan>
</text>
<rect x="1" y="2" width="3" height="4"/>
<ellipse cx="1" cy="2" rx="3" ry="4"/>
  </g>
</svg>"##;

/// Embrulha um trecho no SVG mínimo, para testar um elemento ou atributo por vez.
pub(super) fn svg(miolo: &str) -> String {
    format!(r#"<svg xmlns="http://www.w3.org/2000/svg">{miolo}</svg>"#)
}

pub(super) fn recusa(texto: &str) -> String {
    match limpar(texto) {
        Ok(s) => panic!("devia recusar, mas passou: {s}"),
        Err(e) => e,
    }
}

pub(super) fn recusa_com(texto: &str, limite: u32) -> String {
    limpar_com(texto, limite).expect_err("devia recusar")
}

/// Cada atributo, num `<g>`, é recusado com o motivo `svg_atributo`.
pub(super) fn recusa_atributos(atributos: &[&str]) {
    for attr in atributos {
        let motivo = recusa(&svg(&format!("<g {attr}/>")));
        assert!(motivo.contains("svg_atributo"), "{attr} -> {motivo}");
    }
}
