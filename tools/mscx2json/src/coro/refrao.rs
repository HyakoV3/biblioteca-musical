//! O refrão com estrofe trocada (ver `coro.rs`): o resto depois das estrofes passa todo para uma estrofe só.

use super::{EPS, com_letra, ultimo_instante_com_estrofes_juntas};
use crate::percurso::Silaba;
use std::collections::BTreeMap;

/// Quantas sílabas com letra cada estrofe tem depois de `corte`.
fn contar_o_resto(silabas: &[Silaba], corte: f64) -> BTreeMap<u32, usize> {
    let mut contagem: BTreeMap<u32, usize> = BTreeMap::new();
    for s in silabas.iter().filter(|s| s.t > corte + EPS && com_letra(s)) {
        *contagem.entry(s.verso).or_insert(0) += 1;
    }
    contagem
}

/// Refrão (coro) escrito depois das estrofes, numa camada só, mas com o número de estrofe errado nas primeiras sílabas (visto nos hinos
/// 5, 7, 10, 16 e 28 do hinário 5: "A Ro cha" marcado como estrofe 2 e o resto do refrão como estrofe 1). Depois do ÚLTIMO instante em
/// que mais de uma estrofe canta ao mesmo tempo, não há mais estrofes: o que sobra é refrão e é de uma estrofe só. Se esse resto
/// aparece com mais de um número de estrofe, todo ele passa para o que tem mais sílabas (empate: o menor número). Se o resto já está
/// sob uma estrofe só, ou se não há instante com estrofes juntas, nada muda. Devolve quantas sílabas mudaram de estrofe.
pub(crate) fn refrao_com_estrofe_trocada(silabas: &mut [Silaba]) -> usize {
    let Some(corte) = ultimo_instante_com_estrofes_juntas(silabas) else {
        return 0;
    };
    let contagem = contar_o_resto(silabas, corte);
    if contagem.len() < 2 {
        return 0;
    }
    let alvo = estrofe_com_mais_silabas(&contagem);
    let mut mudaram = 0;
    for s in silabas
        .iter_mut()
        .filter(|s| s.t > corte + EPS && s.verso != alvo)
    {
        s.verso = alvo;
        mudaram += 1;
    }
    mudaram
}

/// A estrofe com mais sílabas (empate: o menor número).
fn estrofe_com_mais_silabas(contagem: &BTreeMap<u32, usize>) -> u32 {
    let (alvo, _) = contagem.iter().fold(
        (0, 0),
        |(av, ac), (&v, &c)| if c > ac { (v, c) } else { (av, ac) },
    );
    alvo
}
