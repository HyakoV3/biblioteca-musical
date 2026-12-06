//! Arquivo de correções da letra (I-05): trocas EXPLÍCITAS, escritas pelo responsável, aplicadas às sílabas lidas do `.mscx` antes de
//! montar as linhas (assim as marcas do karaokê já nascem do texto certo). Nada é corrigido por heurística: o texto de um hino nunca muda
//! sem estar listado aqui, e cada correção aplicada (ou que não achou o que procurava) vira um aviso.
//!
//! Formato (ver `docs/correcoes-da-letra.md`):
//! ```json
//! { "versao": 1,
//!   "hinos": { "7": [ { "estrofe": 1, "juntar": "al fa" },
//!                     { "estrofe": 2, "trocar": "bta", "por": "beta" },
//!                     { "estrofe": 2, "quebrar_antes": "gama delta" } ] } }
//! ```

mod aplicacao;
mod leitura;

pub use aplicacao::aplicar;
pub use leitura::ler;

#[cfg(test)]
use super::Silaba;
use std::collections::BTreeMap;

#[derive(Debug, PartialEq)]
pub enum Acao {
    /// Troca o texto de cada sílaba (mesmo número de sílabas antes e depois).
    Trocar { de: Vec<String>, por: Vec<String> },
    /// Faz as sílabas formarem uma palavra só (falta o marcador de continuação no arquivo do autor).
    Juntar(Vec<String>),
    /// O contrário: as sílabas viram palavras separadas (o autor marcou continuação onde não devia).
    Separar(Vec<String>),
    /// Força uma quebra de linha antes das sílabas (dois versos colados, sem respiração na partitura).
    QuebrarAntes(Vec<String>),
}

#[derive(Debug, PartialEq)]
pub struct Correcao {
    /// Número da estrofe como no arquivo de partitura (1 = a primeira, o `<no>` 0 do MuseScore).
    pub estrofe: u32,
    pub acao: Acao,
    /// Qual das ocorrências do texto na estrofe (1 = a primeira). Sem isso, vale a primeira e, se houver mais de uma, avisa.
    pub ocorrencia: Option<usize>,
}

/// Correções por número de hino.
pub type Correcoes = BTreeMap<u32, Vec<Correcao>>;

#[cfg(test)]
mod testes;
