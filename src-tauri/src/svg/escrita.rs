//! A reescrita do SVG já conferido (ver `svg.rs`): cada elemento, atributo e texto passa pela lista de permitidos e sai montado pelo app.

use super::listas::{ATRIBUTOS, COM_TEXTO, ELEMENTOS};
use super::valores::{escapar, valor_final};
use super::{LIMITE_PROFUNDIDADE, NS_SVG, NS_XML};
use crate::hinario::erro;
use roxmltree::{Attribute, Node, NodeType};

pub(super) fn escrever(no: Node, (nivel, saida): (usize, &mut String)) -> Result<(), String> {
    let nome = conferir_elemento(no, nivel)?;
    saida.push('<');
    saida.push_str(nome);
    if nivel == 0 {
        saida.push_str(&format!(" xmlns=\"{NS_SVG}\""));
    }
    saida.push_str(&escrever_atributos(no, Posicao { nome, nivel })?);
    if nivel == 0 {
        saida.push_str(" overflow=\"hidden\"");
    }
    saida.push('>');
    escrever_filhos(no, (Posicao { nome, nivel }, saida))?;
    saida.push_str("</");
    saida.push_str(nome);
    saida.push('>');
    Ok(())
}

/// Profundidade, espaço de nomes e lista de elementos permitidos. Devolve o nome do elemento.
fn conferir_elemento<'a>(no: Node<'a, '_>, nivel: usize) -> Result<&'a str, String> {
    if nivel > LIMITE_PROFUNDIDADE {
        return Err(erro("svg_fundo", &[]));
    }
    let nome = no.tag_name().name();
    if no.tag_name().namespace() != Some(NS_SVG) {
        return Err(erro("svg_espaco", &[nome.to_string()]));
    }
    if !ELEMENTOS.contains(&nome) {
        return Err(erro("svg_elemento", &[nome.to_string()]));
    }
    Ok(nome)
}

/// Onde está o elemento que se escreve: o nome dele e a profundidade (0 é o `<svg>` raiz).
#[derive(Clone, Copy)]
struct Posicao<'a> {
    nome: &'a str,
    nivel: usize,
}

fn escrever_atributos(no: Node, pos: Posicao) -> Result<String, String> {
    let mut saida = String::new();
    for a in no.attributes() {
        saida.push_str(&atributo_escrito(&a, pos)?);
    }
    Ok(saida)
}

/// O atributo como sai (` nome="valor"`); vazio quando o app o descarta (o `overflow` do `<svg>` raiz).
fn atributo_escrito(a: &Attribute, pos: Posicao) -> Result<String, String> {
    let Posicao { nome, nivel } = pos;
    let completo = nome_do_atributo(a, nome)?;
    if !ATRIBUTOS.contains(&completo.as_str()) {
        return Err(erro("svg_atributo", &[completo, nome.to_string()]));
    }
    if nivel == 0 && !atributo_do_raiz(&completo)? {
        return Ok(String::new());
    }
    let valor = valor_final(&completo, a.value())
        .map_err(|m| erro("svg_valor", &[completo.clone(), nome.to_string(), m]))?;
    Ok(format!(" {completo}=\"{}\"", escapar(&valor, true)))
}

/// O nome do atributo como sai na página: sem espaço de nomes, ou `xml:...`. Outro espaço de nomes é recusado.
fn nome_do_atributo(a: &Attribute, elemento: &str) -> Result<String, String> {
    match a.namespace() {
        None => Ok(a.name().to_string()),
        Some(NS_XML) => Ok(format!("xml:{}", a.name())),
        Some(_) => Err(erro(
            "svg_atributo_espaco",
            &[a.name().to_string(), elemento.to_string()],
        )),
    }
}

/// Regras do `<svg>` raiz: `overflow` é decidido pelo app (falso: pula o atributo), `class` e `transform` são recusados.
fn atributo_do_raiz(completo: &str) -> Result<bool, String> {
    match completo {
        "overflow" => Ok(false),
        "class" | "transform" => Err(erro("svg_atributo_raiz", &[completo.to_string()])),
        _ => Ok(true),
    }
}

fn escrever_filhos(no: Node, (pos, saida): (Posicao, &mut String)) -> Result<(), String> {
    for filho in no.children() {
        escrever_filho(filho, (pos, saida))?;
    }
    Ok(())
}

/// Escreve um filho do elemento: elemento (um nível abaixo), texto, ou recusa o que não pode (comentário, instrução).
fn escrever_filho(filho: Node, (pos, saida): (Posicao, &mut String)) -> Result<(), String> {
    let Posicao { nome, nivel } = pos;
    match filho.node_type() {
        // O CSS do pacote é descartado (ver o cabeçalho): quem o escreveu não decide nada na página.
        NodeType::Element if is_style(filho) => {}
        NodeType::Element => escrever(filho, (nivel + 1, saida))?,
        NodeType::Text => saida.push_str(&escrever_texto(filho.text().unwrap_or(""), nome)?),
        NodeType::Comment => return Err(erro("svg_comentario", &[])),
        NodeType::PI => return Err(erro("svg_instrucao", &[])),
        NodeType::Root => {}
    }
    Ok(())
}

/// Em `<text>` e `<tspan>` o espaço entre os filhos é mantido (faz parte de como o texto é desenhado); nos demais, só pode haver espaço.
fn escrever_texto(texto: &str, nome: &str) -> Result<String, String> {
    if COM_TEXTO.contains(&nome) {
        Ok(escapar(texto, false))
    } else if texto.trim().is_empty() {
        Ok(String::new())
    } else {
        Err(erro("svg_texto", &[nome.to_string()]))
    }
}

/// `<style>` do espaço de nomes do SVG (um `<style>` de outro espaço de nomes não é descartado: é recusado em `escrever`).
fn is_style(no: Node) -> bool {
    no.tag_name().name() == "style" && no.tag_name().namespace() == Some(NS_SVG)
}
