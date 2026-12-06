//! Aplicação das correções às sílabas de um hino.

use super::{Acao, Correcao};
use crate::conversao::Entrada;
use crate::{Silaba, sem_numero_inicial};

const EPS: f64 = 1e-6;

/// A sílaba é a mesma da anterior, só que vinda de outra camada (mesmo instante e mesmo texto).
fn copia_de_outra_camada(a: &Silaba, b: &Silaba) -> bool {
    (a.t - b.t).abs() < EPS && a.voz != b.voz && a.texto == b.texto
}

/// Os índices das sílabas de uma estrofe, em ordem de tempo (e de voz, no mesmo instante).
fn indices_por_tempo(silabas: &[Silaba], verso: u32) -> Vec<usize> {
    let mut idx: Vec<usize> = (0..silabas.len())
        .filter(|&i| silabas[i].verso == verso)
        .collect();
    idx.sort_by(|&a, &b| {
        silabas[a]
            .t
            .total_cmp(&silabas[b].t)
            .then(silabas[a].voz.cmp(&silabas[b].voz))
    });
    idx
}

/// Os índices das sílabas de uma estrofe, em ordem de tempo e sem a cópia da mesma sílaba vinda de outra camada
/// (como `montar_letra` faz).
fn sequencia(silabas: &[Silaba], verso: u32) -> Vec<usize> {
    let mut seq = indices_por_tempo(silabas, verso);
    seq.dedup_by(|i, u| copia_de_outra_camada(&silabas[*i], &silabas[*u]));
    seq
}

/// As sílabas que a correção procura e a descrição dela para o aviso.
fn procurado_e_descricao(acao: &Acao) -> (&[String], String) {
    match acao {
        Acao::Trocar { de, por } => (
            de,
            format!("trocar \"{}\" por \"{}\"", de.join(" "), por.join(" ")),
        ),
        Acao::Juntar(p) => (p, format!("juntar \"{}\"", p.join(" "))),
        Acao::Separar(p) => (p, format!("separar \"{}\"", p.join(" "))),
        Acao::QuebrarAntes(p) => (p, format!("quebrar antes de \"{}\"", p.join(" "))),
    }
}

/// As sílabas de um hino, onde as correções dele se aplicam.
struct Aplicacao<'a> {
    silabas: &'a mut [Silaba],
    numero: u32,
}

/// O que uma correção procurou: as sílabas, a ocorrência pedida e quantas achou.
struct Busca<'a> {
    procurado: &'a [String],
    pedida: usize,
    achadas: usize,
}

impl Busca<'_> {
    /// O aviso de uma correção que não achou onde se aplicar: nenhuma ocorrência, ou menos do que a pedida.
    fn aviso_de_falha(&self, quem: &str) -> String {
        let Busca {
            procurado,
            pedida,
            achadas,
        } = self;
        let texto = procurado.join(" ");
        if *achadas == 0 {
            format!(
                "correção NÃO aplicada ({quem}): não achei as sílabas \"{texto}\"; confira o texto no arquivo de partitura (é o texto da sílaba, antes de qualquer conserto)"
            )
        } else {
            format!(
                "correção NÃO aplicada ({quem}): pedi a ocorrência {pedida} de \"{texto}\", mas há só {achadas}"
            )
        }
    }
}

impl Aplicacao<'_> {
    /// As posições (em `seq`) onde as sílabas procuradas aparecem em sequência.
    fn achar(&self, seq: &[usize], procurado: &[String]) -> Vec<usize> {
        let n = procurado.len();
        (0..(seq.len() + 1).saturating_sub(n))
            .filter(|&p| self.casa_com(&seq[p..p + n], procurado))
            .collect()
    }

    /// As sílabas dos índices `trecho` têm, uma a uma, os textos de `procurado`?
    fn casa_com(&self, trecho: &[usize], procurado: &[String]) -> bool {
        let texto = |i: usize| sem_numero_inicial(&self.silabas[i].texto).trim();
        trecho.iter().zip(procurado).all(|(&i, p)| texto(i) == p)
    }

    fn ligar(&mut self, indices: &[usize], continua: bool) {
        for &i in indices {
            self.silabas[i].continua = continua;
        }
    }

    /// Faz a mudança da correção a partir da posição `inicio` de `seq`.
    fn efetivar(&mut self, seq: &[usize], (inicio, acao): (usize, &Acao)) {
        match acao {
            Acao::Trocar { por, .. } => {
                let alvos = seq[inicio..].iter().zip(por);
                alvos.for_each(|(&i, texto)| self.silabas[i].texto = texto.clone());
            }
            Acao::Juntar(p) => self.ligar(&seq[inicio..inicio + p.len() - 1], true),
            Acao::Separar(p) => self.ligar(&seq[inicio..inicio + p.len() - 1], false),
            Acao::QuebrarAntes(_) => self.silabas[seq[inicio]].quebra_antes = true,
        }
    }

    /// Aplica UMA correção e devolve o aviso dela (aplicada ou não).
    fn aplicar_uma(&mut self, c: &Correcao) -> String {
        let seq = sequencia(self.silabas, c.estrofe - 1);
        let (procurado, descricao) = procurado_e_descricao(&c.acao);
        let achados = self.achar(&seq, procurado);
        let quem = format!("hino {}, estrofe {}", self.numero, c.estrofe);
        let escolhida = c.ocorrencia.unwrap_or(1);
        let Some(&inicio) = escolhida.checked_sub(1).and_then(|i| achados.get(i)) else {
            let busca = Busca {
                procurado,
                pedida: escolhida,
                achadas: achados.len(),
            };
            return busca.aviso_de_falha(&quem);
        };
        self.efetivar(&seq, (inicio, &c.acao));
        let extra = aviso_do_primeiro(c, achados.len());
        format!("correção aplicada ({quem}): {descricao}{extra}")
    }
}

/// Sem `ocorrencia` e com mais de um lugar possível, vale o primeiro e o aviso diz isso.
fn aviso_do_primeiro(c: &Correcao, achados: usize) -> String {
    if c.ocorrencia.is_none() && achados > 1 {
        format!("; havia {achados} lugares e valeu o primeiro (use \"ocorrencia\" para escolher)")
    } else {
        String::new()
    }
}

/// Aplica as correções de UM hino (`entrada`) às sílabas dele e devolve os avisos (um por correção, aplicada ou não). As estrofes são as do
/// arquivo de partitura, antes de qualquer reordenação do conversor; o texto procurado é o da sílaba como está no `.mscx`
/// (sem o "N." do começo da estrofe).
pub fn aplicar(silabas: &mut [Silaba], entrada: Entrada) -> Vec<String> {
    let mut aplicacao = Aplicacao {
        silabas,
        numero: entrada.numero_hino,
    };
    entrada
        .ajustes
        .iter()
        .map(|c| aplicacao.aplicar_uma(c))
        .collect()
}
