//! As formas curtas que só os testes usam (tom Dó, limites padrão): o app sempre diz o tom e os limites.

use super::{
    Destino, Importar, TOM_PADRAO, disco, importar_base64_com_progresso,
    importar_zip_com_progresso, leitura,
};
use super::{Importacao, Limites};
use std::path::Path;

/// Os hinos com partitura do tom Dó (forma curta usada pelos testes).
pub fn numeros(dir: &Path, id: &str) -> Result<Vec<u32>, String> {
    disco::numeros(
        Destino {
            dir,
            tom: TOM_PADRAO,
        },
        id,
    )
}

/// A partitura do hino no tom Dó (forma curta usada pelos testes).
pub fn ler_partitura_do(dir: &Path, (numero, paisagem): (u32, bool)) -> Result<String, String> {
    let destino = Destino {
        dir,
        tom: TOM_PADRAO,
    };
    leitura::ler_partitura(destino, (numero, paisagem))
}

/// Importa o pacote que a interface manda como **texto base64**. Os bytes não podem ir como corpo binário da chamada: no Android o
/// `InvokeBody::Raw` **não existe** (o WebView não entrega o corpo de uma requisição ao protocolo customizado, e o Tauri usa só o
/// `postMessage`, que é texto), e o comando recebia sempre "a chamada não trouxe os bytes do arquivo". Texto base64 vale em todas as
/// plataformas, e é a forma que a própria documentação do Tauri indica para bytes no Android.
pub fn importar_base64(dir: &Path, texto: &str) -> Result<Importacao, String> {
    importar_base64_com(dir, (texto, &Limites::default()))
}

pub fn importar_base64_com(
    dir: &Path,
    (texto, lim): (&str, &Limites),
) -> Result<Importacao, String> {
    let destino = Destino {
        dir,
        tom: TOM_PADRAO,
    };
    importar_base64_com_progresso((Importar { destino, lim }, texto), &mut |_, _| {})
}

/// Só os testes entram por aqui (com os bytes já prontos); o app entra por `importar_base64_progresso`.
pub fn importar_zip(dir: &Path, bytes: &[u8]) -> Result<Importacao, String> {
    importar_zip_com(dir, (bytes, &Limites::default()))
}

pub fn importar_zip_com(dir: &Path, (bytes, lim): (&[u8], &Limites)) -> Result<Importacao, String> {
    let destino = Destino {
        dir,
        tom: TOM_PADRAO,
    };
    importar_zip_com_progresso((Importar { destino, lim }, bytes), &mut |_, _| {})
}
