//! Os testes de `svg.rs`: o `<style>` descartado, o prefixo dos `id` e o `<svg>` raiz.

use super::apoio::*;
use crate::svg::*;

#[test]
fn o_style_do_pacote_e_descartado_com_tudo_o_que_ha_dentro() {
    // Um <style> no SVG embutido valeria para a página inteira (".botao{position:fixed}"): nada dele chega à saída, nem o
    // que parece inofensivo, nem o que tem marcação escondida em CDATA.
    for css in [
        "#a g.b {font-weight:bold;} #a rect {stroke:currentColor}",
        "body{display:none}",
        "*{visibility:hidden}",
        ".botao{position:fixed;inset:0;z-index:9}",
        "@import url(https://evil/x.css);",
        "a{background:url(https://evil/x)}",
        "/* c */ a{b:\\75rl(x)}",
        "<![CDATA[</style><img src=x onerror=alert(1)>]]>",
    ] {
        let s = limpar(&svg(&format!(
            r#"<style type="text/css">{css}</style><g/>"#
        )))
        .unwrap();
        assert!(
            !s.contains("style") && !s.contains("CDATA") && !s.contains("onerror"),
            "{css} -> {s}"
        );
        assert!(s.ends_with("<g></g></svg>"), "o resto continua: {s}");
    }
    // com filhos e sem type, e dentro de outro elemento
    let s = limpar(&svg(r#"<g><style><g id="x"/></style></g>"#)).unwrap();
    assert!(s.ends_with("<g></g></svg>"), "{s}");
}

#[test]
fn style_de_outro_espaco_de_nomes_nao_e_descartado_e_sim_recusado() {
    recusa(&svg(
        r#"<style xmlns="http://www.w3.org/1999/xhtml">body{display:none}</style>"#,
    ));
}

#[test]
fn atributo_style_e_type_sao_recusados() {
    recusa_atributos(&[
        r#"style="fill:red""#,
        r#"style="position:fixed;inset:0""#,
        r#"style="background:url(x)""#,
        r#"style="""#,
        r#"type="text/css""#,
    ]);
}

#[test]
fn id_e_href_ganham_o_prefixo_do_app_e_isso_e_idempotente() {
    let uma = limpar(&svg(r##"<defs><path id="app"/></defs><use href="#app"/>"##)).unwrap();
    assert!(uma.contains(r#"<path id="bm-p-app">"#), "{uma}");
    assert!(uma.contains(r##"<use href="#bm-p-app">"##), "{uma}");
    assert_eq!(
        limpar(&uma).unwrap(),
        uma,
        "limpar de novo não prefixa outra vez"
    );
    // quem já escreve com o prefixo continua no espaço do app
    let ja = limpar(&svg(r#"<g id="bm-p-x"/>"#)).unwrap();
    assert!(
        ja.contains(r#"id="bm-p-x""#) && !ja.contains("bm-p-bm-p-"),
        "{ja}"
    );
}

#[test]
fn id_com_caracteres_estranhos_e_recusado() {
    for id in [
        "", "a b", "a\"b", "a<b", "a'b", "a/b", "a#b", "a)b", "é", "a\n",
    ] {
        let motivo = recusa(&svg(&format!(
            r#"<g id="{}"/>"#,
            id.replace('"', "&quot;").replace('<', "&lt;")
        )));
        assert!(
            motivo.contains("svg_valor") && motivo.contains("svg_valor_id"),
            "{id:?} -> {motivo}"
        );
    }
}

#[test]
fn o_svg_raiz_nao_pode_ter_class_nem_transform_mas_os_de_dentro_podem() {
    for attr in [
        r#"class="miniplayer""#,
        r#"transform="translate(-500 -500)""#,
    ] {
        let motivo = recusa(&format!(
            r#"<svg xmlns="http://www.w3.org/2000/svg" {attr}/>"#
        ));
        assert!(motivo.contains("svg_atributo_raiz"), "{attr} -> {motivo}");
    }
    // o <svg> de dentro (o do Verovio, "definition-scale") e os outros elementos seguem com os dois
    let s = limpar(&svg(r#"<svg class="definition-scale" viewBox="0 0 1 1"><g class="a" transform="scale(2)"/></svg>"#)).unwrap();
    assert!(
        s.contains(r#"<svg class="definition-scale""#)
            && s.contains(r#"<g class="a" transform="scale(2)">"#),
        "{s}"
    );
}

#[test]
fn o_overflow_do_raiz_e_sempre_hidden() {
    for entrada in [
        r#"<svg xmlns="http://www.w3.org/2000/svg" overflow="visible"/>"#,
        r#"<svg xmlns="http://www.w3.org/2000/svg" overflow="hidden"/>"#,
        r#"<svg xmlns="http://www.w3.org/2000/svg" overflow="auto"/>"#,
        r#"<svg xmlns="http://www.w3.org/2000/svg"/>"#,
    ] {
        let s = limpar(entrada).unwrap();
        assert_eq!(
            s, r#"<svg xmlns="http://www.w3.org/2000/svg" overflow="hidden"></svg>"#,
            "{entrada}"
        );
    }
    // um elemento de dentro mantém o que o pacote escreveu (o raiz o recorta)
    let s = limpar(&svg(r#"<svg overflow="visible"/>"#)).unwrap();
    assert!(s.contains(r#"<svg overflow="visible">"#), "{s}");
}
