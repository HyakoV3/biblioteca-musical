//! Limpeza do SVG da partitura (I-08).
//!
//! O SVG vem de um pacote importado e é **embutido na página** (para seguir o tema escuro e o alto contraste): um SVG malicioso
//! poderia executar script. A CSP do app (`tauri.conf.json`) é a segunda camada; esta limpeza é a primeira. O arquivo não é copiado como veio. Ele é lido por um
//! parser XML, conferido contra uma **lista de permitidos** (elementos, atributos e valores) e **reescrito** pelo app, que é
//! quem decide cada byte do que a página vai receber (assim, diferenças entre o parser XML e o do navegador não ajudam quem
//! ataca). O que não está na lista faz o arquivo ser **recusado**, com o motivo, e não "consertado".
//!
//! A lista cobre o que o Verovio gera (ver `tools/gerar-partituras.py` do repositório de pacotes): formas e texto. Fica de fora tudo o que executa ou
//! busca algo: `script`, `foreignObject`, `image`, `a`, animações, `iframe`, `use` com endereço de fora, `url(...)` em
//! qualquer valor, `@import`, atributos `on*`, `xlink:href`, DOCTYPE, comentários e instruções.
//!
//! **CSS.** Um `<style>` dentro de um SVG embutido na página vale para o **documento inteiro**, não só para o SVG: um pacote
//! malicioso poderia esconder ou falsificar botões do app (`.botao{position:fixed;...}`). Por isso nenhum CSS do pacote entra:
//! o `<style>` do Verovio é **descartado** (só tem negrito, itálico e `stroke:currentColor`, que o app traz no seu CSS, escopado
//! à partitura: ver docs/FORMATO.md) e o atributo `style` é recusado.
//!
//! **O que mais um SVG embutido poderia afetar da página**, e como é barrado:
//!  - `id` e `href="#..."` ganham o prefixo `bm-p-` (um `id` igual ao de um elemento do app não o confunde);
//!  - o `<svg>` raiz, que é o que o layout da página enxerga, não pode ter `class` (puxaria uma regra do app, por exemplo
//!    `position:fixed`) nem `transform`, e sai sempre com `overflow="hidden"` (o desenho não passa por cima da interface).

mod escrita;
mod listas;
mod valores;

use crate::hinario::erro;
use escrita::escrever;
use roxmltree::{Document, Node, NodeType, ParsingOptions};
use std::collections::HashMap;

/// Nós (elementos, textos...) que um SVG pode ter. Um hino grande do Verovio tem cerca de 20 mil.
pub const LIMITE_NOS: u32 = 300_000;
const LIMITE_PROFUNDIDADE: usize = 40;
const NS_SVG: &str = "http://www.w3.org/2000/svg";
const NS_XML: &str = "http://www.w3.org/XML/1998/namespace";

/// Confere o SVG e devolve a versão reescrita, ou o motivo de recusar. O motivo é um erro codificado (`["svg_elemento", "script"]`, ver
/// `hinario::erro`): a interface o traduz no idioma da pessoa, e o detalhe (o nome do elemento ou do atributo) segue como argumento.
pub fn limpar(texto: &str) -> Result<String, String> {
    limpar_com(texto, LIMITE_NOS)
}

fn limpar_com(texto: &str, limite_nos: u32) -> Result<String, String> {
    let opcoes = ParsingOptions {
        allow_dtd: false,
        nodes_limit: limite_nos,
        ..ParsingOptions::default()
    };
    let doc = Document::parse_with_options(texto, opcoes)
        .map_err(|e| erro("svg_xml", &[e.to_string()]))?;
    sem_comentario_na_raiz(&doc)?;
    let raiz = doc.root_element();
    if raiz.tag_name().name() != "svg" {
        return Err(erro("svg_raiz", &[raiz.tag_name().name().to_string()]));
    }
    sem_use_encadeado(&doc)?;
    let mut saida = String::with_capacity(texto.len());
    escrever(raiz, (0, &mut saida))?;
    Ok(saida)
}

fn e_use(no: &Node) -> bool {
    no.is_element() && no.tag_name().name() == "use"
}

/// O primeiro elemento de cada `id` do documento.
fn elementos_por_id<'a, 'i>(doc: &'a Document<'i>) -> HashMap<&'a str, Node<'a, 'i>> {
    let mut por_id = HashMap::new();
    for (id, n) in doc
        .descendants()
        .filter_map(|n| Some((n.attribute("id")?, n)))
    {
        por_id.entry(id).or_insert(n);
    }
    por_id
}

/// Comentário e instrução de processamento fora do elemento raiz: recusados.
fn sem_comentario_na_raiz(doc: &Document) -> Result<(), String> {
    doc.root()
        .children()
        .try_for_each(|no| match no.node_type() {
            NodeType::Comment => Err(erro("svg_comentario", &[])),
            NodeType::PI => Err(erro("svg_instrucao", &[])),
            _ => Ok(()),
        })
}

/// Recusa o `<use>` cujo alvo é, ou contém, outro `<use>`. O navegador resolve cada `<use>` copiando o alvo; um alvo que também usa
/// outros alvos faz o desenho crescer em cadeia (a conta explode com poucos nós) e trava a página. Os SVGs do Verovio só apontam
/// para `<symbol>` ou `<g>` sem `<use>` dentro.
fn sem_use_encadeado(doc: &Document) -> Result<(), String> {
    let por_id = elementos_por_id(doc);
    let encadeado = doc
        .descendants()
        .filter(e_use)
        .filter_map(|uso| uso.attribute("href")?.strip_prefix('#'))
        .find(|id| {
            por_id
                .get(id)
                .is_some_and(|alvo| alvo.descendants().any(|n| e_use(&n)))
        });
    match encadeado {
        Some(id) => Err(erro("svg_use_encadeado", &[id.to_string()])),
        None => Ok(()),
    }
}

#[cfg(test)]
mod testes;
