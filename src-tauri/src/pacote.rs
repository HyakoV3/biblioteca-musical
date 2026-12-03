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
mod leitura;
mod preparo;
mod tipos;

use crate::hinario::{self, Pacote, erro};
use base64::{Engine, engine::general_purpose::STANDARD};
use disco::{marca, pasta_do_tom, sem_erro_se_nao_existe};
use entradas::{Svg, abrir_zip, listar_svgs};
use preparo::{Preparo, preparar};
use std::collections::{BTreeMap, HashSet};
use std::io::Cursor;
use std::path::Path;
use tipos::{gravar, invalido};
use zip::ZipArchive;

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
    importar_base64_com_progresso(
        Destino {
            dir,
            tom: TOM_PADRAO,
        },
        texto,
        lim,
        &mut |_, _| {},
    )
}

/// Como `importar_base64`, avisando o andamento: `progresso(feito, total)` conta as partituras já tratadas (a limpeza de cada SVG é a parte lenta).
pub fn importar_base64_progresso(
    dir: &Path,
    texto: &str,
    tom: &str,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    importar_base64_com_progresso(Destino { dir, tom }, texto, &Limites::default(), progresso)
}

/// Onde as partituras de um tom entram: a pasta do conteúdo e o tom (a pasta `partituras/<tom>/`).
#[derive(Clone, Copy)]
struct Destino<'a> {
    dir: &'a Path,
    tom: &'a str,
}

fn importar_base64_com_progresso(
    destino: Destino,
    texto: &str,
    lim: &Limites,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    conferir_tom(destino.tom)?;
    // A cada 3 bytes, 4 caracteres: o tamanho do texto já diz se o zip passaria do limite, antes de alocar os bytes.
    if texto.len() > lim.zip.div_ceil(3) * 4 + 4 {
        return Err(erro("zip_grande_demais", &[]));
    }
    let bytes = STANDARD
        .decode(texto.trim())
        .map_err(|e| invalido(format!("base64: {e}")))?;
    importar_zip_com_progresso(destino, &bytes, lim, progresso)
}

/// Só os testes entram por aqui (com os bytes já prontos); o app entra por `importar_base64_progresso`.
#[cfg(test)]
pub fn importar_zip(dir: &Path, bytes: &[u8]) -> Result<Importacao, String> {
    importar_zip_com(dir, bytes, &Limites::default())
}

#[cfg(test)]
pub fn importar_zip_com(dir: &Path, bytes: &[u8], lim: &Limites) -> Result<Importacao, String> {
    importar_zip_com_progresso(
        Destino {
            dir,
            tom: TOM_PADRAO,
        },
        bytes,
        lim,
        &mut |_, _| {},
    )
}

fn importar_zip_com_progresso(
    destino: Destino,
    bytes: &[u8],
    lim: &Limites,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<Importacao, String> {
    let _tranca = hinario::trancar();
    let mut zip = abrir_zip(bytes, lim)?;
    let svgs = listar_svgs(&mut zip, lim)?;

    // As partituras valem para o hinário que já está instalado: é dele que vêm os números de hino aceitos e a marca da pasta.
    let hinario =
        hinario::instalado(destino.dir)?.ok_or_else(|| erro("partituras_sem_hinario", &[]))?;
    let hinos: HashSet<u32> = hinario.hinos.iter().map(|h| h.numero).collect();

    // Os outros tons já instalados, lidos ANTES da troca: se a leitura falhar, nada mudou no disco (depois da troca não se relê).
    let mut instaladas = disco::instaladas_sem(destino.dir, &hinario.hinario.id, destino.tom)?;
    let marca = marca(&hinario.hinario.id);
    let (mut aceitas, recusadas) =
        instalar_tom(destino, &mut zip, (&svgs, &hinos, &marca, lim), progresso)?;
    // O 100% só sai agora: a limpeza, a gravação da marca e a troca da pasta já terminaram. Nos caminhos de erro nenhum 100% é enviado.
    let tratadas = svgs.len() as u32;
    progresso(tratadas, tratadas);
    aceitas.sort_unstable();
    let quantas = aceitas.len() as u32;
    if aceitas.is_empty() {
        // Nada foi trocado: o que o tom já tinha continua no disco.
        aceitas = disco::numeros(destino.dir, &hinario.hinario.id, destino.tom)?;
    }
    if !aceitas.is_empty() {
        instaladas.insert(destino.tom.to_string(), aceitas);
    }
    Ok(resultado(hinario, instaladas, quantas, recusadas))
}

/// Limpa e grava os SVG numa pasta de preparo (`partituras/<tom>.novo`) e a troca pela do tom. Devolve as partituras aceitas e as recusadas.
fn instalar_tom(
    destino: Destino,
    zip: &mut ZipArchive<Cursor<&[u8]>>,
    (svgs, hinos, marca, lim): (&[Svg], &HashSet<u32>, &str, &Limites),
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<(Vec<u32>, Vec<tipos::Recusada>), String> {
    std::fs::create_dir_all(destino.dir.join("partituras")).map_err(gravar)?;
    let novo = destino
        .dir
        .join("partituras")
        .join(format!("{}.novo", destino.tom));
    let preparo = Preparo {
        svgs,
        hinos,
        novo: &novo,
        marca,
        lim,
    };
    let (aceitas, recusadas) = preparar_ou_limpar(zip, &preparo, progresso).inspect_err(|_| {
        std::fs::remove_dir(destino.dir.join("partituras")).ok(); // a pasta-mãe, se ficou vazia (falha se há outro tom: aí fica)
    })?;
    trocar_pastas(destino.dir, destino.tom, &novo, !aceitas.is_empty())?;
    Ok((aceitas, recusadas))
}

/// Prepara as partituras; se falhar, a pasta de preparo não fica para trás.
fn preparar_ou_limpar(
    zip: &mut ZipArchive<Cursor<&[u8]>>,
    preparo: &Preparo,
    progresso: &mut dyn FnMut(u32, u32),
) -> Result<(Vec<u32>, Vec<tipos::Recusada>), String> {
    preparar(zip, preparo, progresso).inspect_err(|_| {
        std::fs::remove_dir_all(preparo.novo).ok();
    })
}

/// A resposta da importação: o pacote com os tons instalados e o que foi recusado. Depois da troca, o que está instalado é o que foi lido ANTES dela mais
/// o que foi aceito: não se relê o disco (uma falha de leitura aqui devolveria erro com as partituras novas já no lugar).
fn resultado(
    hinario: hinario::Hinario,
    instaladas: BTreeMap<String, Vec<u32>>,
    quantas: u32,
    recusadas: Vec<tipos::Recusada>,
) -> Importacao {
    Importacao {
        partituras: quantas,
        pacote: Pacote {
            hinario,
            exemplo: false,
            partituras: instaladas,
            partituras_erro: None,
        },
        recusadas,
    }
}

/// Troca: o que já havia no tom só sai agora que tudo o que vai entrar está pronto. Se nenhuma partitura foi aceita (todas recusadas), as
/// que já estavam instaladas ficam como estão.
fn trocar_pastas(dir: &Path, tom: &str, novo: &Path, ha_aceitas: bool) -> Result<(), String> {
    if !ha_aceitas {
        let r = sem_erro_se_nao_existe(std::fs::remove_dir_all(novo)).map_err(gravar);
        std::fs::remove_dir(dir.join("partituras")).ok(); // sem nenhum tom, a pasta-mãe não fica vazia à toa
        return r;
    }
    let troca = sem_erro_se_nao_existe(std::fs::remove_dir_all(pasta_do_tom(dir, tom)))
        .and_then(|()| std::fs::rename(novo, pasta_do_tom(dir, tom)))
        .map_err(gravar);
    if troca.is_err() {
        std::fs::remove_dir_all(novo).ok();
    }
    troca
}

#[cfg(test)]
mod testes;
