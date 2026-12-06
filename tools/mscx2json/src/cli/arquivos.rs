//! Os arquivos de uma conversão (ver `cli.rs`): lista os `.mscx`, converte cada um e junta os avisos.

use super::numero_do_arquivo;
use crate::conversao::{Entrada, converter_com};
use crate::correcoes::Correcoes;
use crate::modelo::Hino;
use crate::partes::nomes_satb;
use crate::validacao::validar;
use std::path::{Path, PathBuf};

/// Os arquivos a converter: as entradas, com cada pasta trocada pelos `.mscx` que há dentro (em ordem).
pub(super) fn listar_arquivos(entradas: Vec<PathBuf>) -> Result<Vec<PathBuf>, String> {
    let mut arquivos = vec![];
    for e in entradas {
        arquivos.extend(arquivos_da_entrada(e)?);
    }
    Ok(arquivos)
}

/// Uma entrada vira ela mesma, ou os `.mscx` de dentro quando é uma pasta.
fn arquivos_da_entrada(entrada: PathBuf) -> Result<Vec<PathBuf>, String> {
    if entrada.is_dir() {
        return mscx_da_pasta(&entrada);
    }
    Ok(vec![entrada])
}

/// Os `.mscx` de uma pasta, em ordem. Uma entrada que não pode ser lida é um erro (o hino sumiria do hinário sem aviso).
pub(super) fn mscx_da_pasta(pasta: &Path) -> Result<Vec<PathBuf>, String> {
    let falha = |x: std::io::Error| format!("{}: {x}", pasta.display());
    let mut dentro = std::fs::read_dir(pasta)
        .map_err(falha)?
        .map(|x| x.map(|x| x.path()).map_err(falha))
        .collect::<Result<Vec<_>, String>>()?;
    dentro.retain(|p| p.extension().is_some_and(|x| x == "mscx"));
    dentro.sort();
    Ok(dentro)
}

/// Os hinos convertidos e os avisos de cada arquivo (inclusive os dos ignorados).
#[derive(Default)]
pub(super) struct Resultado {
    pub hinos: Vec<Hino>,
    pub avisos_por_arquivo: Vec<(PathBuf, Vec<String>)>,
}

impl Resultado {
    pub(super) fn avisar(&mut self, arquivo: PathBuf, avisos: Vec<String>) {
        self.avisos_por_arquivo.push((arquivo, avisos));
    }

    /// Converte o arquivo; um nome fora do padrão `hino-<número>.mscx` é só ignorado, com um aviso.
    fn converter_ou_ignorar(&mut self, arq: PathBuf, conversao: Conversao) -> Result<(), String> {
        let Some(n) = numero_do_arquivo(&arq) else {
            eprintln!(
                "aviso: {} ignorado (nome fora do padrão hino-<número>.mscx)",
                arq.display()
            );
            let aviso = "ignorado (nome fora do padrão hino-<número>.mscx)".to_string();
            self.avisar(arq, vec![aviso]);
            return Ok(());
        };
        let h = conversao.converter_arquivo(&arq, n)?;
        self.avisar(arq, h.avisos.clone());
        self.hinos.push(h);
        Ok(())
    }
}

/// O que vale para todos os arquivos de uma conversão: as correções da letra e se os nomes das vozes são renomeados.
#[derive(Clone, Copy)]
pub(super) struct Conversao<'a> {
    pub correcoes: &'a Correcoes,
    pub renomear: bool,
}

impl Conversao<'_> {
    pub(super) fn converter_arquivo(self, arq: &Path, n: u32) -> Result<Hino, String> {
        let xml = std::fs::read_to_string(arq).map_err(|e| format!("{}: {e}", arq.display()))?;
        let ajustes = self.correcoes.get(&n).map(Vec::as_slice).unwrap_or(&[]);
        let entrada = Entrada {
            numero_hino: n,
            ajustes,
        };
        let mut h = converter_com(&xml, entrada).map_err(|e| format!("{}: {e}", arq.display()))?;
        validar(&h).map_err(|e| format!("{}: {e}", arq.display()))?;
        if self.renomear {
            nomes_satb(&mut h);
        }
        for a in &h.avisos {
            eprintln!("aviso: {}: {a}", arq.display());
        }
        Ok(h)
    }
}

pub(super) fn converter_arquivos(
    arquivos: Vec<PathBuf>,
    conversao: Conversao,
) -> Result<Resultado, String> {
    let mut resultado = Resultado::default();
    for arq in arquivos {
        resultado.converter_ou_ignorar(arq, conversao)?;
    }
    resultado.hinos.sort_by_key(|h| h.numero);
    Ok(resultado)
}

/// Avisa das correções que são de um hino que não está nesta conversão.
pub(super) fn avisar_correcoes_sem_hino(correcoes: &Correcoes, resultado: &mut Resultado) {
    let sem_hino: Vec<u32> = correcoes
        .keys()
        .filter(|n| !resultado.hinos.iter().any(|h| h.numero == **n))
        .copied()
        .collect();
    for n in sem_hino {
        eprintln!(
            "aviso: há correções para o hino {n}, mas não há arquivo hino-{n}.mscx nesta conversão"
        );
        resultado.avisar(
            PathBuf::from(format!("hino-{n}.mscx")),
            vec!["há correções para este hino, mas não há arquivo nesta conversão".to_string()],
        );
    }
}
