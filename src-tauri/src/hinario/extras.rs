//! Os extras opcionais do hino (fórmula de compasso, compassos e sincronia da letra) e a validação deles: o que vem malformado é descartado na leitura.

use serde::{Deserialize, Serialize};

/// Fórmula utilizável: numerador de 1 a 32 e denominador potência de 2 de 1 a 16.
pub(super) fn formula_valida([n, d]: [u32; 2]) -> bool {
    (1..=32).contains(&n) && (1..=16).contains(&d) && d.is_power_of_two()
}

/// Instante em que um compasso começa a tocar: `[inicio_em_batidas, indice_do_compasso]`. O índice conta os compassos ESCRITOS da
/// partitura, a partir de 0, que é também a ordem dos `g.measure` do SVG.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct InicioDeCompasso(pub f32, pub u32);

/// Os compassos de cada fluxo de notas do hino; o tempo está na régua do próprio fluxo (a mesma das notas): `normal` vale para as vezes
/// normais, `final` para a última vez (só em hino com final) e `introducao` para a introdução.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Compassos {
    pub normal: Vec<InicioDeCompasso>,
    #[serde(rename = "final", default, skip_serializing_if = "Option::is_none")]
    pub passada_final: Option<Vec<InicioDeCompasso>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub introducao: Option<Vec<InicioDeCompasso>>,
}

/// Lista utilizável: não vazia, com tempos finitos e não negativos em ordem estritamente crescente (um compasso começa depois do anterior).
fn compassos_validos(c: &[InicioDeCompasso]) -> bool {
    !c.is_empty()
        && c.iter()
            .all(|InicioDeCompasso(t, _)| t.is_finite() && *t >= 0.0)
        && c.windows(2).all(|w| w[0].0 < w[1].0)
}

impl Compassos {
    pub(super) fn valida(&self) -> bool {
        compassos_validos(&self.normal)
            && self.passada_final.as_deref().is_none_or(compassos_validos)
            && self.introducao.as_deref().is_none_or(compassos_validos)
    }
}

/// Trecho da letra: `[inicio_em_batidas, de, ate]`. `de..ate` são posições, em unidades UTF-16 (as do JavaScript),
/// dentro da linha da letra sem o "N. " do começo da estrofe.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Trecho(pub f32, pub u32, pub u32);

/// Os trechos de cada linha de uma estrofe. A linha `i` é a `i`-ésima linha da estrofe na `letra`; uma linha sem
/// trecho naquela passada fica vazia.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct EstrofeSinc {
    /// Número da estrofe como aparece na letra ("1." é 1); 0 é o coro ("Coro. ...").
    pub estrofe: u32,
    pub linhas: Vec<Vec<Trecho>>,
}

/// Sincronia da letra em cada passada; o tempo de cada trecho está na régua daquela passada (a mesma das notas).
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Sincronia {
    pub normal: Vec<EstrofeSinc>,
    #[serde(rename = "final", default, skip_serializing_if = "Option::is_none")]
    pub passada_final: Option<Vec<EstrofeSinc>>,
}

fn estrofes_validas(estrofes: &[EstrofeSinc]) -> bool {
    estrofes.iter().all(|e| {
        e.linhas
            .iter()
            .flatten()
            .all(|Trecho(t, de, ate)| t.is_finite() && *t >= 0.0 && de < ate)
    })
}

impl Sincronia {
    /// Estrutura utilizável: tempos finitos e não negativos, e cada trecho com `de < ate`.
    pub(super) fn valida(&self) -> bool {
        estrofes_validas(&self.normal) && self.passada_final.as_deref().is_none_or(estrofes_validas)
    }
}
