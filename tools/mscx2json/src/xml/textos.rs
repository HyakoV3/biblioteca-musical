//! Os textos do MuseScore (ver `xml.rs`): o texto rico, o número de estrofe no começo e os textos de moldura.

use super::{filho, texto};
use roxmltree::{Document, Node};

/// O texto de um nó de texto, a não ser que seja o nome de um `<sym>`.
fn texto_solto(d: Node) -> String {
    let nome_de_simbolo = d.parent().is_some_and(|p| p.has_tag_name("sym"));
    if nome_de_simbolo {
        String::new()
    } else {
        d.text().unwrap_or("").to_string()
    }
}

/// O que um nó dentro do texto rico contribui: o texto (menos o nome de um `<sym>`), um espaço para a elisão, ou nada.
fn trecho_do_texto(d: Node) -> String {
    if d.is_text() {
        return texto_solto(d);
    }
    let elisao = d.has_tag_name("sym")
        && d.text()
            .is_some_and(|t| t.trim().starts_with("lyricsElision"));
    if elisao { " ".into() } else { String::new() }
}

/// Todo o texto dentro de um elemento, sem espaços repetidos. Entende o texto rico do MuseScore:
/// - trechos com formatação (`<i>`, `<b>`...) entram inteiros;
/// - o símbolo de **elisão** (`<sym>lyricsElision...</sym>`, duas palavras cantadas numa nota só,
///   como "go‿es") vira um espaço: "go es";
/// - o nome de qualquer outro símbolo (`<sym>...</sym>`) é ignorado, para não vazar no texto.
pub(crate) fn texto_completo(n: Node) -> String {
    let s: String = n.descendants().map(trecho_do_texto).collect();
    s.split_whitespace().collect::<Vec<_>>().join(" ")
}

/// Tira um número de estrofe escrito no começo do texto ("1. Pa" -> "Pa"): o app já numera as estrofes.
pub(crate) fn sem_numero_inicial(s: &str) -> &str {
    let t = s.trim_start();
    let digitos = t.chars().take_while(|c| c.is_ascii_digit()).count();
    match t[digitos..].strip_prefix('.') {
        Some(resto) if digitos > 0 => resto.trim_start(),
        _ => s,
    }
}

/// Textos de moldura (`<Text>` com `<style>` igual a um dos estilos pedidos), na ordem do arquivo.
pub(crate) fn texto_de_estilo(doc: &Document, estilos: &[&str]) -> Vec<String> {
    // O texto da moldura e a posição do estilo dela entre os pedidos; fora se o estilo não foi pedido ou o texto é vazio.
    let da_moldura = |n: Node| -> Option<(usize, String)> {
        let estilo = texto(n, "style")?;
        let pos = estilos.iter().position(|e| *e == estilo)?;
        let t = texto_completo(filho(n, "text")?);
        (!t.is_empty()).then_some((pos, t))
    };
    let mut achados: Vec<(usize, String)> = doc
        .descendants()
        .filter(|n| n.has_tag_name("Text"))
        .filter_map(da_moldura)
        .collect();
    // Primeiro por ordem dos estilos pedidos (ex.: letrista antes de compositor), mantendo a do arquivo.
    achados.sort_by_key(|(pos, _)| *pos);
    achados.into_iter().map(|(_, t)| t).collect()
}
