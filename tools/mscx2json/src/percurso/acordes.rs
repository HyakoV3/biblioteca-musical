//! Os acordes e as pausas do compasso (ver `percurso.rs`): notas, ligaduras, sílabas e duração.

use super::marcadores::fecha_asterisco;
use super::{Acorde, Estado, Silaba, voz_do};
use crate::coro::FINAL;
use crate::xml::{
    duracao, e_apojatura, filho, liga_fim, liga_inicio, numero, texto, texto_completo,
};
use roxmltree::Node;

/// A duração da nota ou da pausa, já com as tercinas abertas.
pub(super) fn duracao_real(c: Node, est: &Estado) -> Result<f64, String> {
    Ok(duracao(c, est.compasso)? * est.tuplos.iter().product::<f64>())
}

pub(super) fn pausa(c: Node, t: &mut f64, est: &mut Estado) -> Result<(), String> {
    let dur = duracao_real(c, est)?;
    fecha_asterisco(est, *t, *t + dur);
    // MUS-003: a pausa escrita fica registrada como um acorde SEM notas. Quem divide as camadas em vozes (`dividir_em_vozes`) a usa para
    // não repetir a nota da outra camada na voz que a partitura manda calar.
    let voz = voz_do(c, est);
    est.saida.entry(voz).or_default().push(Acorde {
        inicio: *t,
        dur,
        notas: vec![],
    });
    *t += dur;
    Ok(())
}

/// As notas de um acorde como (midi, termina_ligadura, começa_ligadura), sem as que não tocam.
pub(super) fn notas_do_acorde(c: Node) -> Result<Vec<(u8, bool, bool)>, String> {
    let mut notas = vec![];
    for nota in c.children().filter(|n| n.has_tag_name("Note")) {
        if texto(nota, "play") == Some("0") {
            continue;
        }
        let midi: u8 = numero(nota, "pitch").ok_or("nota sem <pitch> válido")?;
        notas.push((midi, liga_fim(nota), liga_inicio(nota)));
    }
    Ok(notas)
}

/// As sílabas da letra que o acorde carrega, cantadas no instante `t`.
pub(super) fn silabas_do_acorde(c: Node, t: f64, est: &mut Estado) {
    let voz = voz_do(c, est);
    for l in c.children().filter(|x| x.has_tag_name("Lyrics")) {
        let sil = filho(l, "text")
            .map(texto_completo)
            .filter(|t| !t.is_empty());
        if let Some(sil) = sil {
            est.silabas.push(Silaba {
                t,
                voz,
                verso: numero(l, "no").filter(|&v| v < FINAL).unwrap_or(0),
                continua: matches!(texto(l, "syllabic"), Some("begin" | "middle")),
                quebra_antes: false,
                texto: sil,
            });
        }
    }
}

pub(super) fn acorde(c: Node, t: &mut f64, est: &mut Estado) -> Result<(), String> {
    if e_apojatura(c) {
        return Ok(());
    }
    let dur = duracao_real(c, est)?;
    fecha_asterisco(est, *t, *t + dur);
    let notas = notas_do_acorde(c)?;
    silabas_do_acorde(c, *t, est);
    if !notas.is_empty() {
        let voz = voz_do(c, est);
        est.saida.entry(voz).or_default().push(Acorde {
            inicio: *t,
            dur,
            notas,
        });
    }
    *t += dur;
    Ok(())
}
