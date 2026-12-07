//! Os testes de `svg.rs`: o que a limpeza aceita e reescreve (texto, aspas, tempo da nota).

use super::apoio::*;
use crate::svg::*;

#[test]
fn aceita_o_formato_do_verovio_e_reescreve() {
    let s = limpar(VEROVIO).unwrap();
    // O raiz perde o overflow do pacote ("visible") e sai com "hidden", sempre por último.
    assert!(
        s.starts_with(
            r#"<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 100 100" color="black" overflow="hidden">"#
        ),
        "{s}"
    );
    assert!(!s.contains("<?xml") && !s.contains("xlink"), "{s}");
    // id e href ganham o prefixo do app
    assert!(
        s.contains(r##"<use href="#bm-p-E050-1" x="1" y="2" height="720px" width="720px"></use>"##),
        "{s}"
    );
    assert!(
        s.contains(r#"<path id="bm-p-E050-1""#) && s.contains(r#"<g id="bm-p-x""#),
        "{s}"
    );
    assert!(s.contains(r#"xml:lang="pt""#));
    // o CSS do pacote é descartado
    assert!(
        !s.contains("<style") && !s.contains("font-style:italic"),
        "{s}"
    );
    assert!(
        !s.contains("\n  <g") && !s.contains("\n  <defs"),
        "o espaço entre os elementos soltos some"
    );
}

#[test]
fn reescrever_de_novo_nao_muda_nada() {
    let uma = limpar(VEROVIO).unwrap();
    assert_eq!(limpar(&uma).unwrap(), uma);
}

#[test]
fn texto_e_espaco_dentro_de_text_e_tspan_sao_mantidos() {
    let s = limpar(&svg("<text>a <tspan> b </tspan>\n</text>")).unwrap();
    assert!(s.contains("<text>a <tspan> b </tspan>\n</text>"), "{s}");
}

#[test]
fn texto_que_parece_tag_continua_texto() {
    let s = limpar(&svg(
        "<text>&lt;img src=x onerror=alert(1)&gt; &amp; fim</text>",
    ))
    .unwrap();
    assert!(
        s.contains("&lt;img src=x onerror=alert(1)&gt; &amp; fim"),
        "{s}"
    );
    assert!(!s.contains("<img"), "{s}");
}

#[test]
fn aspas_no_valor_do_atributo_sao_escapadas() {
    let s = limpar(&svg(r#"<g class='a"b&amp;c'/>"#)).unwrap();
    assert!(s.contains(r#"class="a&quot;b&amp;c""#), "{s}");
}

#[test]
fn aceita_use_que_aponta_para_symbol_sem_use() {
    let ok = svg(
        "<defs><symbol id=\"a\"><path d=\"M0 0\"/></symbol></defs><use href=\"#a\"/><use href=\"#a\"/>",
    );
    assert!(limpar(&ok).is_ok());
}

#[test]
fn deixa_passar_o_tempo_da_nota_e_recusa_o_que_nao_e_numero() {
    let boa = limpar(&svg(r#"<g class="note" data-t="1.5" data-f="12.3333"/>"#)).unwrap();
    assert!(
        boa.contains(r#"data-t="1.5""#) && boa.contains(r#"data-f="12.3333""#),
        "{boa}"
    );
    for ruim in [
        "",
        "-1",
        "1e3",
        "1.",
        ".5",
        "1.2.3",
        " 1",
        "1 ",
        "NaN",
        "1234567890123",
        "0x10",
        "1,5",
        "&lt;",
    ] {
        let r = limpar(&svg(&format!(r#"<g class="note" data-t="{ruim}"/>"#)));
        assert!(r.is_err(), "devia recusar data-t={ruim:?}: {r:?}");
    }
    // outro data-* continua não permitido
    assert!(limpar(&svg(r#"<g data-x="1"/>"#)).is_err());
}
