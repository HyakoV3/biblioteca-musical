//! A leitura de uma partitura já instalada (ver `pacote.rs`): a versão da tela, com a conferência de cada arquivo.

use super::Destino;
use super::disco::{migrar, pasta_do_tom};
use super::tipos::{Limites, MIB, Variante, conferir_tom};
use crate::hinario::{self, erro};
use crate::svg;
use std::io::Read;

/// As versões a tentar, em ordem: a de paisagem cai no retrato se faltar ou for recusada; o retrato não tem para onde cair.
fn ordem_de_leitura(paisagem: bool) -> &'static [Variante] {
    if paisagem {
        &[Variante::Paisagem, Variante::Retrato]
    } else {
        &[Variante::Retrato]
    }
}

/// O SVG (já limpo na importação, e limpo de novo aqui: o arquivo fica numa pasta que o app não é o único a poder tocar) do hino
/// `numero`, na versão da tela: `paisagem` pede a versão larga, e se o pacote não a trouxe, ou se ela não passa na conferência (grande demais, não
/// é UTF-8, SVG recusado), vale a de retrato (o motivo vai ao log: a tela larga é um extra, e sem ela o hino ainda abre). O retrato recusado é erro.
/// O arquivo é aberto uma vez e lido só até o limite (nada de olhar o tamanho e ler depois: ele pode mudar entre as duas coisas).
pub fn ler_partitura(destino: Destino, (numero, paisagem): (u32, bool)) -> Result<String, String> {
    conferir_tom(destino.tom)?;
    migrar(destino.dir)?;
    let mut recusada: Option<String> = None;
    let achada = ordem_de_leitura(paisagem)
        .iter()
        .find_map(|v| tentar((destino, numero, *v), &mut recusada).transpose());
    // Só a paisagem existia e foi recusada: sem retrato para cair, o motivo é o erro.
    achada.unwrap_or_else(|| match recusada {
        Some(motivo) => Err(erro("partitura_invalida", &[numero.to_string(), motivo])),
        None => Err(erro("sem_partitura", &[numero.to_string()])),
    })
}

/// Tenta uma versão: `Some(svg)` se serve, `None` se falta ou foi recusada (a de paisagem recusada deixa o motivo em `recusada`).
fn tentar(
    (destino, numero, variante): (Destino, u32, Variante),
    recusada: &mut Option<String>,
) -> Result<Option<String>, String> {
    match ler_variante(destino, (numero, variante))? {
        None => Ok(None),
        Some(Ok(svg)) => Ok(Some(svg)),
        Some(Err(motivo)) => {
            *recusada = Some(recusar(numero, (variante, motivo))?);
            Ok(None)
        }
    }
}

/// Uma versão foi recusada: a de paisagem cai no retrato (o motivo vai ao log e é guardado); a de retrato é erro.
fn recusar(numero: u32, (variante, motivo): (Variante, String)) -> Result<String, String> {
    if variante != Variante::Paisagem {
        return Err(erro("partitura_invalida", &[numero.to_string(), motivo]));
    }
    eprintln!("partitura {numero}: a versão de paisagem foi recusada ({motivo}); usando o retrato");
    Ok(motivo)
}

/// Lê uma versão da partitura: `Ok(None)` se o arquivo não existe, `Ok(Some(Ok(svg)))` se passou na conferência, `Ok(Some(Err(motivo)))` se foi
/// recusada, e `Err` se o disco falhou (esse erro não é "recusada": não cai em outra versão).
fn ler_variante(
    destino: Destino,
    (numero, variante): (u32, Variante),
) -> Result<Option<Result<String, String>>, String> {
    let arquivo = pasta_do_tom(destino.dir, destino.tom).join(variante.arquivo(numero));
    let falha = |e: std::io::Error| {
        erro(
            "partituras_ler",
            &[format!("{}: {e}", hinario::nome_de(&arquivo))],
        )
    };
    let aberto = match std::fs::File::open(&arquivo) {
        Ok(f) => f,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(e) => return Err(falha(e)),
    };
    let bytes = ler_ate_o_limite(aberto, Limites::default().svg).map_err(falha)?;
    Ok(Some(conferir_svg(bytes)))
}

/// Lê no máximo `limite + 1` bytes: um a mais que o limite é o sinal de que o arquivo passou dele.
fn ler_ate_o_limite(arquivo: std::fs::File, limite: u64) -> std::io::Result<Vec<u8>> {
    let mut bytes = Vec::new();
    arquivo.take(limite + 1).read_to_end(&mut bytes)?;
    Ok(bytes)
}

/// A conferência de uma partitura lida do disco: dentro do limite, UTF-8 e aceita pela limpeza.
fn conferir_svg(bytes: Vec<u8>) -> Result<String, String> {
    let limite = Limites::default().svg;
    if bytes.len() as u64 > limite {
        return Err(erro("pacote_svg_grande", &[(limite / MIB).to_string()]));
    }
    match String::from_utf8(bytes) {
        Ok(texto) => svg::limpar(&texto),
        Err(_) => Err(erro("pacote_utf8", &[])),
    }
}
