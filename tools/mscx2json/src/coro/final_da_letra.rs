//! O texto do final (ver `coro.rs`): o que o autor escreveu sob a estrofe 1 e é cantado só na última vez.

use super::{EPS, FINAL};
use crate::percurso::Silaba;
use std::collections::BTreeSet;

/// O instante da última sílaba da estrofe `verso`.
fn fim_da_estrofe(silabas: &[Silaba], verso: u32) -> f64 {
    silabas
        .iter()
        .filter(|s| s.verso == verso)
        .map(|s| s.t)
        .fold(f64::NEG_INFINITY, f64::max)
}

/// O que não passa para o bloco FINAL fica na última estrofe.
fn verso_do_fecho(vira_final: bool, ultima: u32) -> u32 {
    if vira_final { FINAL } else { ultima }
}

/// O texto escolhido por `escolhida` está todo sob UMA estrofe?
fn de_uma_estrofe_so(silabas: &[Silaba], escolhida: impl Fn(&Silaba) -> bool) -> bool {
    let origem: BTreeSet<u32> = silabas
        .iter()
        .filter(|s| escolhida(s))
        .map(|s| s.verso)
        .collect();
    origem.len() == 1
}

/// Num hino com final, o texto do trecho final (cantado só na última vez, depois da última estrofe) costuma vir escrito pelo
/// autor sob a estrofe 1, que é a camada que ele já tinha aberta. No hinário impresso ele vem DEPOIS da última estrofe, em bloco à parte.
/// `t_final` é o início da 2ª casa, e a 2ª casa também traz o FIM da última estrofe (a última palavra, por exemplo), que o autor também pode ter escrito
/// sob a estrofe 1. Então, do que está sob uma estrofe que não é a última a partir de `t_final`: o que cai até a última sílaba da própria última estrofe
/// passa para ela (é o fecho dela); o que vem depois vira o bloco FINAL, logo depois da última estrofe.
/// Só se mexe quando esse texto está todo sob UMA estrofe: com mais de uma, não há como saber a qual cada trecho pertence. Devolve quantas sílabas viraram o final.
pub(crate) fn separar_o_final(silabas: &mut [Silaba], t_final: f64) -> usize {
    let Some(ultima) = silabas.iter().map(|s| s.verso).max() else {
        return 0;
    };
    let da_segunda_casa = |s: &Silaba| s.t >= t_final - EPS && s.verso != ultima;
    if !de_uma_estrofe_so(silabas, da_segunda_casa) {
        return 0;
    }
    // a última sílaba da própria última estrofe: até ela o texto da 2ª casa é o fecho dessa estrofe
    let fim_da_ultima = fim_da_estrofe(silabas, ultima);
    let mut no_final = 0;
    for sil in silabas.iter_mut().filter(|s| da_segunda_casa(s)) {
        let vira_final = sil.t > fim_da_ultima + EPS;
        sil.verso = verso_do_fecho(vira_final, ultima);
        no_final += usize::from(vira_final);
    }
    no_final
}
