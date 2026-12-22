//! A limpeza dos extras do hino na leitura: o que vem malformado é descartado, sem recusar o hinário.

use super::Hinario;
use super::Hino;
use super::creditos::licenca_do_pacote;
use super::extras::formula_valida;

/// Os extras do hino (sincronia, títulos por idioma, compassos, fórmula, créditos): o que vem malformado é descartado.
pub(super) fn limpar_extras(hino: &mut Hino) {
    limpar_tempo(hino);
    limpar_titulos(hino);
    limpar_creditos(hino);
}

/// Os extras de tempo (sincronia, compassos, fórmula): malformados, somem.
fn limpar_tempo(hino: &mut Hino) {
    if hino.sincronia.as_ref().is_some_and(|s| !s.valida()) {
        hino.sincronia = None;
    }
    if hino.compassos.as_ref().is_some_and(|c| !c.valida()) {
        hino.compassos = None;
    }
    if hino.formula.is_some_and(|f| !formula_valida(f)) {
        hino.formula = None;
    }
}

/// `creditos` fica só com o que serve; se nada sobrar, some.
fn limpar_creditos(hino: &mut Hino) {
    if hino.creditos.as_mut().is_some_and(|c| c.limpar()) {
        hino.creditos = None;
    }
}

/// Os extras do cabeçalho: a licença do pacote (aparada, até 300 caracteres) e a faixa (`inicio >= 1`, `inicio <= fim`).
pub(super) fn limpar_cabecalho(h: &mut Hinario) {
    h.hinario.licenca = licenca_do_pacote(h.hinario.licenca.take());
    if h.hinario.faixa.is_some_and(|[a, b]| a == 0 || a > b) {
        h.hinario.faixa = None;
    }
}

/// Os idiomas da interface que podem ter título próprio (`titulos`).
const IDIOMAS_DO_TITULO: [&str; 3] = ["pt", "en", "es"];

/// `titulos` é um extra: fica só o que serve (idioma conhecido, texto não vazio) e some se nada sobrar; o hino nunca é recusado por causa dele.
fn limpar_titulos(hino: &mut Hino) {
    if let Some(t) = hino.titulos.as_mut() {
        t.retain(|k, v| IDIOMAS_DO_TITULO.contains(&k.as_str()) && !v.trim().is_empty());
    }
    if hino.titulos.as_ref().is_some_and(|t| t.is_empty()) {
        hino.titulos = None;
    }
}
