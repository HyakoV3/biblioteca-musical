//! Leitura do pacote de conteúdo (ver docs/FORMATO.md).
//! O repositório só traz um pacote de exemplo, com 5 hinos de domínio público (procedência em docs/licencas-de-terceiros.md).

mod creditos;
mod extras;
mod incluso;
mod leitura;
mod limpeza;
pub mod pacotes_extras;
pub mod pacotes_instalados;
mod tipos;
mod tranca;

#[cfg(test)]
pub use extras::*;
use incluso::dir_instalado;
#[cfg(test)]
use incluso::semear;
pub use leitura::ler;
pub(crate) use leitura::validar;
pub use tipos::*;
pub(crate) use tranca::{tentar_trancar, trancar};

use std::path::Path;

const EXEMPLO: &str = include_str!("../exemplo/hinario.json");

/// Erro que a interface traduz: um JSON `["codigo", "arg", ...]` (ver `src/lib/erros.ts`). JSON, e não texto separado por
/// delimitador, porque os argumentos podem vir de dados importados (nomes de voz) e conter qualquer caractere.
pub(crate) fn erro(codigo: &str, args: &[String]) -> String {
    let mut v = vec![codigo.to_string()];
    v.extend_from_slice(args);
    serde_json::to_string(&v).unwrap_or_else(|_| codigo.to_string())
}

/// Só o nome do arquivo ou da pasta, para o detalhe de um erro: o caminho absoluto da pasta de dados do app não vai à tela.
pub(crate) fn nome_de(caminho: &Path) -> String {
    caminho
        .file_name()
        .map(|n| n.to_string_lossy().into_owned())
        .unwrap_or_default()
}

/// Carrega `<dir>/hinario.json`; se não existir, usa o pacote de exemplo.
/// Se existir mas estiver inválido, devolve o erro (não esconde com o exemplo).
pub fn carregar(dir: Option<&Path>) -> Result<Pacote, String> {
    if let Some(dir) = dir_instalado(dir)? {
        return carregar_instalado(dir);
    }
    Ok(Pacote {
        hinario: ler(EXEMPLO)?,
        exemplo: true,
        partituras: crate::exemplo::por_tom(),
        partituras_erro: None,
    })
}

/// O hinário importado em `dir` (o `hinario.json` existe) e as partituras que ele tem.
fn carregar_instalado(dir: &Path) -> Result<Pacote, String> {
    let arquivo = dir.join("hinario.json");
    let texto = std::fs::read_to_string(&arquivo)
        .map_err(|e| erro("ler", &[format!("{}: {e}", nome_de(&arquivo))]))?;
    let hinario = ler(&texto)?;
    crate::pacote::varrer_preparos(dir); // sobra de uma instalação interrompida (`partituras/<tom>.novo`); não falha nem espera
    // Uma pasta `partituras/` ilegível não derruba o hinário: ele abre sem partituras e o motivo vai à parte.
    let (partituras, partituras_erro) = match crate::pacote::instaladas(dir, &hinario.hinario.id) {
        Ok(v) => (v, None),
        Err(e) => (Default::default(), Some(e)),
    };
    Ok(Pacote {
        hinario,
        exemplo: false,
        partituras,
        partituras_erro,
    })
}

/// Valida e grava o JSON como `<dir>/hinario.json`. A gravação é atômica
/// (arquivo temporário + rename): um arquivo inválido nunca substitui o atual.
/// As partituras já importadas só ficam se forem do mesmo hinário (mesmo `id`): senão os números de hino não combinariam.
pub fn importar(dir: &Path, json: &str) -> Result<Pacote, String> {
    let _tranca = trancar();
    let h = validar(json)?;
    std::fs::create_dir_all(dir)
        .map_err(|e| erro("gravar", &[format!("{}: {e}", nome_de(dir))]))?;
    let tmp = dir.join("hinario.json.tmp");
    std::fs::write(&tmp, json).map_err(|e| erro("gravar", &[e.to_string()]))?;
    std::fs::rename(&tmp, dir.join("hinario.json"))
        .map_err(|e| erro("gravar", &[e.to_string()]))?;
    crate::pacote::alinhar(dir, &h.hinario.id)?;
    let partituras = crate::pacote::instaladas(dir, &h.hinario.id)?;
    Ok(Pacote {
        hinario: h,
        exemplo: false,
        partituras,
        partituras_erro: None,
    })
}

/// O hinário instalado (o `hinario.json` de `dir`), sem semear nem carregar o exemplo: `None` se não há arquivo. Não pega a tranca
/// (quem importa partituras já a tem e não pode pedi-la de novo).
pub(crate) fn instalado(dir: &Path) -> Result<Option<Hinario>, String> {
    let arquivo = dir.join("hinario.json");
    match std::fs::read_to_string(&arquivo) {
        Ok(texto) => ler(&texto).map(Some),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(erro("ler", &[format!("{}: {e}", nome_de(&arquivo))])),
    }
}

/// Remove só as partituras importadas do tom; o hinário e os outros tons ficam.
pub fn remover_partituras(dir: &Path, tom: &str) -> Result<Pacote, String> {
    crate::pacote::conferir_tom(tom)?;
    {
        let _tranca = trancar(); // solta antes do `carregar`, que pode importar (semear) e pegá-la
        crate::pacote::remover_partituras(dir, tom)?;
    }
    carregar(Some(dir))
}

/// Remove o conteúdo importado (o hinário e as partituras); o app volta a mostrar o pacote de exemplo.
pub fn remover(dir: &Path) -> Result<Pacote, String> {
    apagar_conteudo(dir)?; // a tranca já foi solta: o `carregar` pode importar (semear) e pegá-la
    carregar(Some(dir))
}

/// Apaga o `hinario.json` e as partituras, com a tranca do conteúdo.
fn apagar_conteudo(dir: &Path) -> Result<(), String> {
    let _tranca = trancar();
    let arquivo = dir.join("hinario.json");
    if arquivo.is_file() {
        std::fs::remove_file(&arquivo).map_err(|e| erro("remover", &[e.to_string()]))?;
    }
    crate::pacote::remover_todas(dir)
}

#[cfg(test)]
mod testes_apoio;
#[cfg(test)]
mod testes_disco;
#[cfg(test)]
mod testes_extras;
#[cfg(test)]
mod testes_leitura;
#[cfg(test)]
mod testes_pacotes_extras;
#[cfg(test)]
mod testes_vozes;
