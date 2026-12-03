//! Pacote `.zip` com as partituras (I-08): importa o `hinario.json` e os `partituras/hino-N.svg`, e entrega cada partitura
//! à interface. O formato está em docs/FORMATO.md.
//!
//! O zip vem de fora, então nada dele é confiado:
//!  - **nomes exatos:** só `hinario.json`, a pasta `partituras/`, `partituras/hino-<número>.svg` (retrato, obrigatório) e
//!    `partituras/hino-<número>-paisagem.svg` (opcional); qualquer outro nome (`..`, caminho absoluto, subpasta, maiúscula, zero à
//!    esquerda) recusa o pacote. Nenhum nome do zip vira caminho no disco: o arquivo gravado é sempre `partituras/hino-<número>.svg`
//!    ou `-paisagem.svg`, montado aqui;
//!  - **limites** de tamanho do zip, de arquivos, do total descompactado e de cada arquivo, valendo também para o que o
//!    cabeçalho do zip declara errado (a leitura é cortada no limite);
//!  - **cada SVG é limpo** por `svg::limpar` (lista de permitidos, reescrito); o que não passa é **recusado** e informado, e
//!    o resto do pacote importa;
//!  - **tudo ou nada:** o que não pode ser lido de fora (nomes, JSON, limites) recusa o pacote inteiro, sem tocar no conteúdo
//!    atual. A gravação é feita numa pasta de preparo e só então troca o que havia.
//!
//! As partituras são lidas pelo **número do hino**, nunca por um caminho do JSON (o campo `partitura` do hino é só informativo).
//! Há um pacote por **tom** (instrumento): cada um mora em `partituras/<tom>/` e leva a marca `.hinario` com o `id` do hinário a que pertence: se o hinário
//! trocar, ela não vale. Dentro do zip os nomes são sempre os mesmos (`partituras/hino-N.svg`); o tom só diz em que pasta o app os instala.

mod disco;
mod entradas;
mod instalacao;
mod leitura;
mod preparo;
mod tipos;

use crate::hinario::{self, Pacote, erro};
use base64::{Engine, engine::general_purpose::STANDARD};
use disco::marca;
use entradas::{abrir_zip, listar_svgs};
use instalacao::{Material, instalar_tom};
use std::collections::{BTreeMap, HashSet};
use std::path::Path;
use tipos::invalido;

pub use disco::{alinhar, instaladas, remover_partituras, remover_todas};
pub use leitura::ler_partitura;
pub use tipos::{Importacao, Limites, TOM_PADRAO, conferir_tom};
// Só os testes usam estas formas curtas (tom Dó): o app sempre diz o tom.

/// Os hinos com partitura do tom Dó (forma curta usada pelos testes).
#[cfg(test)]
pub fn numeros(dir: &Path, id: &str) -> Result<Vec<u32>, String> {
    disco::numeros(dir, id, TOM_PADRAO)
}

/// A partitura do hino no tom Dó (forma curta usada pelos testes).
#[cfg(test)]
pub fn ler_partitura_do(dir: &Path, numero: u32, paisagem: bool) -> Result<String, String> {
    leitura::ler_partitura(dir, numero, paisagem, TOM_PADRAO)
}

/// Importa o pacote que a interface manda como **texto base64**. Os bytes não podem ir como corpo binário da chamada: no Android o
/// `InvokeBody::Raw` **não existe** (o WebView não entrega o corpo de uma requisição ao protocolo customizado, e o Tauri usa só o
/// `postMessage`, que é texto), e o comando recebia sempre "a chamada não trouxe os bytes do arquivo". Texto base64 vale em todas as
/// plataformas, e é a forma que a própria documentação do Tauri indica para bytes no Android.
#[cfg(test)]
pub fn importar_base64(dir: &Path, texto: &str) -> Result<Importacao, String> {
    importar_base64_com(dir, texto, &Limites::default())
}

#[cfg(test)]
pub fn importar_base64_com(dir: &Path, texto: &str, lim: &Limites) -> Result<Importacao, String> {
    let destino = Destino {
        dir,
        tom: TOM_PADRAO,
    };
    importar_base64_com_progresso(Importar { destino, lim }, texto, &mut |_, _| {})
}

/// Como `importar_base64`, avisando o andamento: `progresso(feito, total)` conta as partituras já tratadas (a limpeza de cada SVG é a parte lenta).
pub fn importar_base64_progresso(
    destino: Destino,
    texto: &str,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let lim = Limites::default();
    importar_base64_com_progresso(Importar { destino, lim: &lim }, texto, progresso)
}

/// Onde as partituras de um tom entram: a pasta do conteúdo e o tom (a pasta `partituras/<tom>/`).
#[derive(Clone, Copy)]
pub struct Destino<'a> {
    pub dir: &'a Path,
    pub tom: &'a str,
}

/// O que uma importação precisa além dos bytes: onde as partituras entram e os limites a respeitar.
#[derive(Clone, Copy)]
struct Importar<'a> {
    destino: Destino<'a>,
    lim: &'a Limites,
}

fn importar_base64_com_progresso(
    imp: Importar,
    texto: &str,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let Importar { destino, lim } = imp;
    conferir_tom(destino.tom)?;
    // A cada 3 bytes, 4 caracteres: o tamanho do texto já diz se o zip passaria do limite, antes de alocar os bytes.
    if texto.len() > lim.zip.div_ceil(3) * 4 + 4 {
        return Err(erro("zip_grande_demais", &[]));
    }
    let bytes = STANDARD
        .decode(texto.trim())
        .map_err(|e| invalido(format!("base64: {e}")))?;
    importar_zip_com_progresso(imp, &bytes, progresso)
}

/// Só os testes entram por aqui (com os bytes já prontos); o app entra por `importar_base64_progresso`.
#[cfg(test)]
pub fn importar_zip(dir: &Path, bytes: &[u8]) -> Result<Importacao, String> {
    importar_zip_com(dir, bytes, &Limites::default())
}

#[cfg(test)]
pub fn importar_zip_com(dir: &Path, bytes: &[u8], lim: &Limites) -> Result<Importacao, String> {
    let destino = Destino {
        dir,
        tom: TOM_PADRAO,
    };
    importar_zip_com_progresso(Importar { destino, lim }, bytes, &mut |_, _| {})
}

fn importar_zip_com_progresso(
    imp: Importar,
    bytes: &[u8],
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let Importar { destino, lim } = imp;
    let _tranca = hinario::trancar();
    let mut zip = abrir_zip(bytes, lim)?;
    let svgs = listar_svgs(&mut zip, lim)?;

    let (hinario, hinos) = hinario_instalado(destino.dir)?;

    // Os outros tons já instalados, lidos ANTES da troca: se a leitura falhar, nada mudou no disco (depois da troca não se relê).
    let instaladas = disco::instaladas_sem(destino.dir, &hinario.hinario.id, destino.tom)?;
    let marca = marca(&hinario.hinario.id);
    let material = Material {
        destino,
        svgs: &svgs,
        hinos: &hinos,
        marca: &marca,
        lim,
    };
    let (aceitas, recusadas) = instalar_tom(&material, &mut zip, progresso)?;
    // O 100% só sai agora: a limpeza, a gravação da marca e a troca da pasta já terminaram. Nos caminhos de erro nenhum 100% é enviado.
    let tratadas = svgs.len() as u32;
    progresso(tratadas, tratadas);
    let hinos_do_tom = hinos_do_tom(destino, &hinario.hinario.id, &aceitas)?;
    let pacote = montar_pacote(hinario, instaladas, (destino.tom, hinos_do_tom));
    Ok(resultado(pacote, aceitas.len() as u32, recusadas))
}

/// O hinário já instalado (as partituras valem para ele: é dele que vêm a marca da pasta) e os números de hino que ele aceita.
fn hinario_instalado(dir: &Path) -> Result<(hinario::Hinario, HashSet<u32>), String> {
    let hinario = hinario::instalado(dir)?.ok_or_else(|| erro("partituras_sem_hinario", &[]))?;
    let hinos = hinario.hinos.iter().map(|h| h.numero).collect();
    Ok((hinario, hinos))
}

/// Os hinos do tom importado, em ordem. Se nenhuma partitura foi aceita, nada foi trocado e o que o tom já tinha continua no disco.
fn hinos_do_tom(destino: Destino, id: &str, aceitas: &[u32]) -> Result<Vec<u32>, String> {
    let mut hinos = aceitas.to_vec();
    hinos.sort_unstable();
    if hinos.is_empty() {
        hinos = disco::numeros(destino.dir, id, destino.tom)?;
    }
    Ok(hinos)
}

/// O pacote da resposta: os outros tons (lidos antes da troca) mais o tom importado (um tom sem nenhum hino não entra).
fn montar_pacote(
    hinario: hinario::Hinario,
    mut instaladas: BTreeMap<String, Vec<u32>>,
    (tom, hinos): (&str, Vec<u32>),
) -> Pacote {
    if !hinos.is_empty() {
        instaladas.insert(tom.to_string(), hinos);
    }
    Pacote {
        hinario,
        exemplo: false,
        partituras: instaladas,
        partituras_erro: None,
    }
}

/// A resposta da importação: o pacote com os tons instalados e o que foi recusado. Depois da troca, o que está instalado é o que foi lido ANTES dela mais
/// o que foi aceito: não se relê o disco (uma falha de leitura aqui devolveria erro com as partituras novas já no lugar).
fn resultado(pacote: Pacote, quantas: u32, recusadas: Vec<tipos::Recusada>) -> Importacao {
    Importacao {
        partituras: quantas,
        pacote,
        recusadas,
    }
}

#[cfg(test)]
mod testes;
