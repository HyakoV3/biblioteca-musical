//! Conferência da saída antes de gravar.

use crate::modelo::{Evento, Hino, Voz};

fn validar_andamento(h: &Hino) -> Result<(), String> {
    match h.andamento {
        Some(a) if !(20..=300).contains(&a) => {
            Err(format!("hino {}: andamento {a} fora de 20 a 300", h.numero))
        }
        _ => Ok(()),
    }
}

/// Por que a nota é inválida (tempo, duração ou MIDI), ou `None` se está boa.
fn defeito_da_nota(e: &Evento) -> Option<String> {
    if !e.inicio.is_finite() || e.inicio < 0.0 {
        return Some(format!("tempo inválido ({})", e.inicio));
    }
    if !e.dur.is_finite() || e.dur <= 0.0 {
        return Some(format!("duração inválida ({})", e.dur));
    }
    (e.midi > 127).then(|| format!("MIDI {} fora de 0 a 127", e.midi))
}

/// Onde as notas conferidas estão: o hino e a faixa (vozes, passada do final ou introdução).
struct Local<'a> {
    hino: u32,
    onde: &'a str,
}

impl Local<'_> {
    fn conferir_voz(&self, voz: &Voz) -> Result<(), String> {
        let primeiro = (voz.notas.iter().enumerate())
            .find_map(|(i, e)| defeito_da_nota(e).map(|defeito| (i, defeito)));
        primeiro.map_or(Ok(()), |(i, defeito)| {
            Err(format!(
                "hino {}, {}, \"{}\", nota {i}: {defeito}",
                self.hino, self.onde, voz.nome
            ))
        })
    }
}

fn validar_vozes(h: &Hino) -> Result<(), String> {
    let faixas = [
        ("vozes", Some(&h.vozes)),
        ("passada do final", h.passada_final.as_ref()),
        ("introdução", h.introducao.as_ref()),
    ];
    for (onde, vozes) in faixas {
        let local = Local {
            hino: h.numero,
            onde,
        };
        vozes
            .into_iter()
            .flatten()
            .try_for_each(|voz| local.conferir_voz(voz))?;
    }
    Ok(())
}

/// Os tempos da sincronia da letra e dos compassos.
fn tempos_de_sincronia_e_compassos(h: &Hino) -> Vec<f64> {
    let da_letra = (h.sincronia.iter())
        .flat_map(|s| s.normal.iter().chain(s.passada_final.iter().flatten()))
        .flat_map(|e| e.linhas.iter().flatten())
        .map(|t| t.0);
    let dos_compassos = (h.compassos.iter())
        .flat_map(|c| {
            [
                Some(&c.normal),
                c.passada_final.as_ref(),
                c.introducao.as_ref(),
            ]
        })
        .flat_map(|lista| lista.into_iter().flatten())
        .map(|x| x.0);
    da_letra.chain(dos_compassos).collect()
}

/// MSCX-007: confere a saída ANTES de gravar. Todo tempo e toda duração têm de ser finitos (tempo >= 0, duração > 0), todo MIDI de 0 a 127 e o
/// andamento de 20 a 300: o leitor do app recusa o hinário inteiro por qualquer um desses (ver `hinario.rs`), então é melhor falhar aqui, com o
/// nome do hino, a voz e a nota, do que publicar um pacote que o app não abre.
pub fn validar(h: &Hino) -> Result<(), String> {
    validar_andamento(h)?;
    validar_vozes(h)?;
    let tempos = tempos_de_sincronia_e_compassos(h);
    if let Some(t) = tempos.iter().find(|t| !t.is_finite() || **t < 0.0) {
        return Err(format!(
            "hino {}: tempo inválido na sincronia ou nos compassos ({t})",
            h.numero
        ));
    }
    Ok(())
}
