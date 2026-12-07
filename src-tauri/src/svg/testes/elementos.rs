//! Os testes de `svg.rs`: elementos, atributos, `href` e valores que a limpeza recusa.

use super::apoio::*;
use crate::svg::*;

#[test]
fn recusa_elementos_que_executam_ou_buscam_coisas() {
    for el in [
        "<script>alert(1)</script>",
        "<script/>",
        "<foreignObject><div/></foreignObject>",
        "<foreignObject/>", // vazio: o que o barra é o próprio elemento, não o que há dentro
        r#"<image href="x.png"/>"#,
        "<image/>",
        r##"<a href="#x"><g/></a>"##,
        "<a/>",
        r#"<animate attributeName="href" to="javascript:alert(1)"/>"#,
        r#"<set attributeName="href" to="x"/>"#,
        r#"<iframe src="x"/>"#,
        r#"<filter id="f"/>"#,
        r#"<linearGradient id="g"/>"#,
        r#"<mask id="m"/>"#,
    ] {
        let motivo = recusa(&svg(el));
        assert!(
            motivo.contains("svg_elemento") || motivo.contains("svg_espaco"),
            "{el} -> {motivo}"
        );
    }
}

#[test]
fn recusa_atributos_de_evento_e_desconhecidos() {
    recusa_atributos(&[
        r#"onload="x()""#,
        r#"onclick="x()""#,
        r#"onerror="x()""#,
        r#"onmouseover="x()""#,
        r#"src="x""#,
        r#"srcset="x""#,
        r#"formaction="x""#,
        r#"filter="x""#,
        r#"clip-path="x""#,
        r#"mask="x""#,
        r#"contenteditable="true""#,
        r#"tabindex="0""#,
    ]);
}

#[test]
fn href_so_aponta_para_dentro() {
    assert!(limpar(&svg(r##"<use href="#abc_1.2-x:y"/>"##)).is_ok());
    for href in [
        "",
        "#",
        "x.svg#a",
        "https://evil/x.svg#a",
        "javascript:alert(1)",
        "data:image/svg+xml;base64,AAAA",
        "//evil/x",
        "#a b",
        "#a\"b",
        "#a<b",
        "#a'b",
        "#a)b",
    ] {
        let motivo = recusa(&svg(&format!(
            r#"<use href="{}"/>"#,
            href.replace('"', "&quot;").replace('<', "&lt;")
        )));
        assert!(motivo.contains("href"), "{href} -> {motivo}");
    }
}

#[test]
fn recusa_xlink_href() {
    let motivo = recusa(
        r##"<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><use xlink:href="#a"/></svg>"##,
    );
    assert!(motivo.contains("svg_atributo_espaco"), "{motivo}");
}

#[test]
fn recusa_url_e_afins_em_qualquer_valor() {
    for v in [
        "url(#g)",
        "URL(#g)",
        "url(https://evil/x)",
        "javascript:x",
        "JavaScript:x",
        "data:text/html,x",
        "expression(x)",
        "\\75rl(x)",
        "a<b",
        "@import",
    ] {
        let motivo = recusa(&svg(&format!(r#"<g fill="{}"/>"#, v.replace('<', "&lt;"))));
        assert!(motivo.contains("fill"), "{v} -> {motivo}");
    }
    // entidade que vira "url(" depois de lida
    recusa(&svg(r#"<g fill="&#117;rl(#g)"/>"#));
}
