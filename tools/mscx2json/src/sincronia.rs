//! A sincronia da letra (karaokê): o instante de cada marca na régua de cada passada.

use crate::coro::{CORO, FINAL};
use crate::modelo::{EstrofeSinc, Marca, Trecho, arredondar};
use std::collections::BTreeMap;

const EPS: f64 = 1e-6;

/// A régua de uma passada: os compassos que ela toca (`segmentos`, intervalos de compassos) e onde cada compasso começa na partitura.
pub(crate) struct Regua<'a> {
    pub(crate) segmentos: &'a [(usize, usize)],
    pub(crate) inicios: &'a [f64],
}

impl Regua<'_> {
    /// Instante da partitura na régua da passada (as notas dela, sem buracos), ou `None` se esse trecho não toca nela.
    fn instante(&self, t: f64) -> Option<f64> {
        let mut acumulado = 0.0;
        self.segmentos.iter().find_map(|&(de, ate)| {
            let (t0, t1) = (self.inicios[de], self.inicios[ate]);
            let dentro = t >= t0 - EPS && t < t1 - EPS;
            let instante = dentro.then_some(t - t0 + acumulado);
            acumulado += t1 - t0;
            instante
        })
    }

    /// Agrupa as marcas por estrofe e linha, com o tempo na régua da passada. Estrofes sem nenhum trecho nessa passada
    /// ficam de fora; linhas sem trecho ficam vazias (o índice continua o da letra).
    pub(crate) fn estrofes(&self, marcas: &[Marca]) -> Vec<EstrofeSinc> {
        linhas_por_verso(marcas)
            .into_iter()
            .filter_map(|estrofe| self.estrofe(marcas, estrofe))
            .collect()
    }

    /// A estrofe `(verso, número de linhas)` na régua da passada, ou `None` se nenhuma marca dela toca nessa passada.
    fn estrofe(&self, marcas: &[Marca], (verso, n_linhas): (u32, usize)) -> Option<EstrofeSinc> {
        let mut linhas: Vec<Vec<Trecho>> = vec![vec![]; n_linhas];
        let tocadas = marcas
            .iter()
            .filter(|m| m.verso == verso)
            .filter_map(|m| Some((m, self.instante(m.t)?)));
        for (m, t) in tocadas {
            linhas[m.linha].push((arredondar(t), m.de, m.ate));
        }
        linhas.iter().any(|l| !l.is_empty()).then(|| EstrofeSinc {
            estrofe: if verso == CORO || verso == FINAL {
                0
            } else {
                verso + 1
            },
            linhas,
        })
    }
}

/// Quantas linhas cada estrofe (verso) tem, em ordem de verso.
fn linhas_por_verso(marcas: &[Marca]) -> BTreeMap<u32, usize> {
    let mut linhas_por_verso: BTreeMap<u32, usize> = BTreeMap::new();
    for m in marcas {
        let n = linhas_por_verso.entry(m.verso).or_insert(0);
        *n = (*n).max(m.linha + 1);
    }
    linhas_por_verso
}
