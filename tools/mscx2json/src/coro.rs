//! Separação do coro, do final e do refrão com estrofe trocada nas sílabas da letra.

use crate::percurso::Silaba;
use std::collections::BTreeSet;

mod final_da_letra;
mod refrao;

pub(crate) use final_da_letra::separar_o_final;
pub(crate) use refrao::refrao_com_estrofe_trocada;

const EPS: f64 = 1e-6;

/// Marcador interno do coro (refrão): não é número de estrofe. Na letra vira o parágrafo "Coro. ..." e na sincronia, a estrofe 0.
pub(crate) const CORO: u32 = u32::MAX - 1;
/// Marcador interno do final (o texto cantado só na última vez, num hino com final): na letra vira o parágrafo "Final. ..." depois da última
/// estrofe e, na sincronia, a estrofe 0 (um hino não tem coro e final juntos: o coro do hino com final é o próprio final).
pub(crate) const FINAL: u32 = u32::MAX - 2;
/// Com menos sílabas que isto depois das estrofes, o resto não é refrão: é o fim de uma estrofe escrito só uma vez (hinos 61, 62, 189...).
pub(crate) const SILABAS_MINIMAS_DO_CORO: usize = 6;

fn com_letra(s: &Silaba) -> bool {
    s.texto.chars().any(char::is_alphabetic)
}

/// O último instante em que mais de uma estrofe canta ao mesmo tempo (`None` se nunca). Depois dele não há mais estrofes: o que
/// sobra é refrão. Sílaba sem nenhuma letra (um "'" solto, por exemplo) não conta como estrofe cantando.
pub(crate) fn ultimo_instante_com_estrofes_juntas(silabas: &[Silaba]) -> Option<f64> {
    let com_letra = |s: &&Silaba| com_letra(s);
    silabas
        .iter()
        .filter(com_letra)
        .filter(|a| {
            silabas
                .iter()
                .filter(com_letra)
                .any(|b| b.verso != a.verso && (a.t - b.t).abs() < EPS)
        })
        .map(|s| s.t)
        .fold(None, |m: Option<f64>, t| Some(m.map_or(t, |x| x.max(t))))
}

/// Quantas sílabas há, contando uma vez só a mesma sílaba escrita em duas vozes (mesmo instante e texto), como na letra pronta.
fn silabas_distintas<'a>(silabas: impl Iterator<Item = &'a Silaba>) -> usize {
    silabas
        .map(|s| (s.t.to_bits(), s.texto.as_str()))
        .collect::<BTreeSet<(u64, &str)>>()
        .len()
}

/// A estrofe dona do resto cantado depois de `corte`, se esse resto é um coro: sílabas bastantes, todas sob UMA estrofe
/// e que não é a de maior número (aí seria só a última estrofe, mais longa que as outras).
fn dona_do_resto(silabas: &[Silaba], corte: f64) -> Option<u32> {
    let do_resto = |s: &&Silaba| s.t > corte + EPS && com_letra(s);
    if silabas_distintas(silabas.iter().filter(do_resto)) < SILABAS_MINIMAS_DO_CORO {
        return None;
    }
    let donos: BTreeSet<u32> = silabas.iter().filter(do_resto).map(|s| s.verso).collect();
    let maior = silabas
        .iter()
        .filter(|s| com_letra(s))
        .map(|s| s.verso)
        .max();
    let dono = donos.first().copied();
    if donos.len() != 1 || dono == maior {
        return None;
    }
    dono
}

/// O instante em que o coro começa na estrofe `dono`: o primeiro depois de `corte`, ou o seguinte se o corte cai no meio de uma palavra
/// (a sílaba anterior "continua": o pedaço que falta fica na estrofe).
fn instante_do_coro(silabas: &[Silaba], (dono, corte): (u32, f64)) -> Option<f64> {
    let mut daestrofe: Vec<usize> = (0..silabas.len())
        .filter(|&i| silabas[i].verso == dono && com_letra(&silabas[i]))
        .collect();
    daestrofe.sort_by(|&a, &b| silabas[a].t.total_cmp(&silabas[b].t));
    let inicio = daestrofe.iter().position(|&i| silabas[i].t > corte + EPS)?;
    let k = (inicio..daestrofe.len()).find(|&k| k == 0 || !silabas[daestrofe[k - 1]].continua)?;
    Some(silabas[daestrofe[k]].t)
}

/// Quantas sílabas com letra da estrofe `dono` caem do instante `t_inicio` em diante.
fn silabas_do_coro(silabas: &[Silaba], (dono, t_inicio): (u32, f64)) -> usize {
    silabas
        .iter()
        .filter(|s| s.t >= t_inicio - EPS && s.verso == dono && com_letra(s))
        .count()
}

/// Separa o refrão: tudo o que é cantado depois do último instante com estrofes juntas vira o **coro**, um bloco à parte da
/// estrofe 1, como no hinário impresso. Só vale com pelo menos `SILABAS_MINIMAS_DO_CORO` sílabas com letra. Devolve quantas.
pub(crate) fn separar_o_coro(silabas: &mut [Silaba]) -> usize {
    let Some(corte) = ultimo_instante_com_estrofes_juntas(silabas) else {
        return 0;
    };
    let Some(dono) = dona_do_resto(silabas, corte) else {
        return 0;
    };
    let Some(t_inicio) = instante_do_coro(silabas, (dono, corte)) else {
        return 0;
    };
    let n = silabas_do_coro(silabas, (dono, t_inicio));
    if n < SILABAS_MINIMAS_DO_CORO {
        return 0;
    }
    for s in silabas.iter_mut().filter(|s| s.t >= t_inicio - EPS) {
        s.verso = CORO;
    }
    n
}

/// A letra de uma partitura sem o plano de final: o refrão com estrofe trocada e o coro depois das estrofes, cada um com o seu aviso.
pub(crate) fn separar_sem_plano(silabas: &mut [Silaba], avisos: &mut Vec<String>) {
    let n = refrao_com_estrofe_trocada(silabas);
    let coro = separar_o_coro(silabas);
    if coro > 0 {
        avisos.push(format!(
            "coro separado: {coro} sílabas depois das estrofes viraram o bloco \"Coro\""
        ));
    }
    if n > 0 && coro == 0 {
        avisos.push(format!(
            "refrão com estrofe trocada: {n} sílabas do refrão (depois das estrofes) passaram para a estrofe do restante do refrão"
        ));
    }
}
