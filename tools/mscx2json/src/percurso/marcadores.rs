//! Os marcadores do compasso (ver `percurso.rs`): respirações e "*" que fecham a introdução.

use super::Estado;
use crate::xml::{filho, texto_completo};
use roxmltree::Node;

/// Uma respiração em `t` fecha os "*" que esperavam uma nota e não tiveram nenhuma antes dela: a introdução termina onde a respiração está.
pub(crate) fn fecha_asteriscos_na_respiracao(
    (asteriscos, pendentes): (&mut [f64], &mut Vec<usize>),
    t: f64,
) {
    pendentes.retain(|&i| {
        let fecha = asteriscos[i] <= t + 1e-6;
        fecha.then(|| asteriscos[i] = t);
        !fecha
    });
}

/// O "*" marca a nota que o segue: a introdução termina no fim dela. O começo é `est.t` e `dur` é a duração da nota que acabou de ser lida, em batidas. Fecha TODOS os "*"
/// pendentes que estão no começo dessa nota ou antes dele; um "*" depois do começo da nota (a nota é de outra voz, que começa antes) continua esperando.
pub(crate) fn fecha_asterisco(est: &mut Estado, dur: f64) {
    let (inicio, fim) = (est.t, est.t + dur);
    let asteriscos = &mut *est.asteriscos;
    est.asteriscos_pendentes.retain(|&i| {
        let fecha = inicio >= asteriscos[i] - 1e-6;
        fecha.then(|| asteriscos[i] = fim);
        !fecha
    });
}

/// O "*" aparece como texto de pauta (<StaffText><text>) ou como cifra (<Harmony><name>), conforme a partitura.
pub(super) fn asterisco(c: Node, est: &mut Estado) {
    let rotulo = if c.has_tag_name("Harmony") {
        "name"
    } else {
        "text"
    };
    if filho(c, rotulo)
        .map(texto_completo)
        .as_deref()
        .map(str::trim)
        == Some("*")
    {
        est.asteriscos.push(est.t); // provisório: vira o fim da nota que vem a seguir (ver `fecha_asterisco`)
        est.asteriscos_pendentes.push(est.asteriscos.len() - 1);
    }
}

/// As respirações e os "*" que marcam o fim da introdução.
pub(super) fn marcador(c: Node, est: &mut Estado) {
    if c.has_tag_name("Breath") {
        est.respiracoes.push(est.t);
        // "*" logo antes da respiração, sem nota no meio: a introdução termina onde a respiração está (no 250, o "*" fica em 11 e a respiração em 12,
        // depois de um `tick`; parar no "*" deixava uma batida de fora).
        fecha_asteriscos_na_respiracao((est.asteriscos, est.asteriscos_pendentes), est.t);
    } else {
        asterisco(c, est);
    }
}
