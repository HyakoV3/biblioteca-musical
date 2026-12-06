//! A linha de comando: argumentos, arquivos, relatório de avisos.

use crate::correcoes;
use crate::correcoes::Correcoes;
use crate::modelo::Hino;
use crate::saida::{cabecalho, para_json};
use arquivos::{
    Conversao, Resultado, avisar_correcoes_sem_hino, converter_arquivos, listar_arquivos,
};
use opcoes::Opcoes;
use serde_json::{Value, json};
use std::path::{Path, PathBuf};

mod arquivos;
mod opcoes;

pub(crate) use opcoes::AJUDA;

pub(crate) fn numero_do_arquivo(p: &Path) -> Option<u32> {
    p.file_stem()?.to_str()?.strip_prefix("hino-")?.parse().ok()
}

/// Roda a conversão. Se `--avisos` foi pedido e a conversão falha, o erro vai para o relatório (que não fica velho nem vazio).
pub(crate) fn executar(args: Vec<String>) -> Result<(), String> {
    let relatorio = args
        .windows(2)
        .find(|w| w[0] == "--avisos")
        .map(|w| PathBuf::from(&w[1]))
        .filter(|c| {
            !c.to_string_lossy().starts_with("--") && c.extension().is_none_or(|x| x != "mscx")
        });
    let resultado = executar_conversao(args);
    if let (Err(e), Some(c)) = (&resultado, relatorio) {
        let _ = std::fs::write(c, format!("erro: {e}\n"));
    }
    resultado
}

fn carregar_correcoes(arquivo: &Option<PathBuf>) -> Result<Correcoes, String> {
    let Some(c) = arquivo else {
        return Ok(Correcoes::new());
    };
    let texto = std::fs::read_to_string(c).map_err(|e| format!("{}: {e}", c.display()))?;
    correcoes::ler(&texto).map_err(|e| format!("{}: {e}", c.display()))
}

/// O hinário em JSON (texto) a partir dos hinos convertidos. Dois hinos com o mesmo número são um erro.
fn montar_json(cabecalho: Value, hinos: &[Hino]) -> Result<String, String> {
    if let Some(p) = hinos.windows(2).find(|p| p[0].numero == p[1].numero) {
        return Err(format!("número de hino repetido: {}", p[0].numero));
    }
    let saida = json!({
        "versao": 1,
        "hinario": cabecalho,
        "hinos": hinos.iter().map(para_json).collect::<Vec<_>>(),
    });
    serde_json::to_string(&saida).map_err(|e| e.to_string())
}

pub(crate) fn executar_conversao(args: Vec<String>) -> Result<(), String> {
    let Some(opcoes) = Opcoes::ler(args)? else {
        return Ok(());
    };
    let id = opcoes.id.clone().ok_or(AJUDA)?;
    let nome = opcoes.nome.clone().ok_or(AJUDA)?;
    let correcoes = carregar_correcoes(&opcoes.arquivo_correcoes)?;
    let arquivos = arquivos_da_conversao(&opcoes)?;
    let mut resultado = converter_arquivos(arquivos, conversao_de(&opcoes, &correcoes))?;
    avisar_correcoes_sem_hino(&correcoes, &mut resultado);
    let json = montar_json(
        cabecalho((&id, &nome), opcoes.idioma.as_deref()),
        &resultado.hinos,
    )?;
    emitir(&opcoes, (&resultado, &json))
}

/// O que vale para todos os arquivos: as correções e se os nomes das vozes são renomeados.
fn conversao_de<'a>(opcoes: &Opcoes, correcoes: &'a Correcoes) -> Conversao<'a> {
    Conversao {
        correcoes,
        renomear: opcoes.renomear,
    }
}

/// Os arquivos a converter; nenhum é um pedido errado (a ajuda sai como erro).
fn arquivos_da_conversao(opcoes: &Opcoes) -> Result<Vec<PathBuf>, String> {
    let arquivos = listar_arquivos(opcoes.entradas.clone())?;
    if arquivos.is_empty() {
        return Err(AJUDA.into());
    }
    Ok(arquivos)
}

/// O relatório sai ANTES do JSON: se não der para gravá-lo, o erro vem sem que o stdout já tenha recebido uma saída "boa".
fn emitir(opcoes: &Opcoes, (resultado, json): (&Resultado, &str)) -> Result<(), String> {
    if let Some(c) = &opcoes.arquivo_avisos {
        gravar_relatorio(c, resultado)?;
    }
    println!("{json}");
    Ok(())
}

/// Grava o relatório dos avisos no arquivo pedido por `--avisos`.
fn gravar_relatorio(arquivo: &Path, resultado: &Resultado) -> Result<(), String> {
    std::fs::write(arquivo, relatorio_de_avisos(&resultado.avisos_por_arquivo))
        .map_err(|e| format!("{}: {e}", arquivo.display()))
}

/// O relatório dos avisos da conversão, um bloco por hino (só os que têm avisos), para guardar ao lado da saída: no `stderr` eles se perdem
/// quando a conversão roda de um script.
pub(crate) fn relatorio_de_avisos(por_arquivo: &[(PathBuf, Vec<String>)]) -> String {
    let mut saida = String::new();
    for (arq, avisos) in por_arquivo.iter().filter(|(_, a)| !a.is_empty()) {
        saida.push_str(&bloco_de_avisos(arq, avisos));
    }
    if saida.is_empty() {
        saida.push_str("sem avisos\n");
    }
    saida
}

/// O bloco de um hino no relatório: o arquivo e um item por aviso.
fn bloco_de_avisos(arq: &Path, avisos: &[String]) -> String {
    let itens: String = avisos.iter().map(|a| format!("  - {a}\n")).collect();
    format!("{}\n{itens}", arq.display())
}
