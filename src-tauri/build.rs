use std::path::{Path, PathBuf};
use std::{env, fs};

/// Lê o pacote de conteúdo opcional que `BM_PACOTE` aponta (vazio sem a variável).
fn ler_pacote() -> Result<String, String> {
    match env::var("BM_PACOTE") {
        Ok(caminho) if !caminho.trim().is_empty() => {
            println!("cargo:rerun-if-changed={caminho}");
            fs::read_to_string(&caminho)
                .map_err(|e| format!("BM_PACOTE: não foi possível ler {caminho}: {e}"))
        }
        _ => Ok(String::new()),
    }
}

/// Grava o pacote em `OUT_DIR/pacote_incluso.json`, de onde o binário o inclui.
fn gravar_pacote() -> Result<(), String> {
    let conteudo = ler_pacote()?;
    let pasta = env::var("OUT_DIR").map_err(|e| format!("OUT_DIR: {e}"))?;
    let saida = PathBuf::from(pasta).join("pacote_incluso.json");
    fs::write(saida, conteudo).map_err(|e| format!("gravar pacote_incluso.json: {e}"))
}

/// Os SVG de `pasta`, em ordem de nome (a ordem fixa faz o zip sair igual a cada build).
fn listar_svgs(pasta: &Path) -> Result<Vec<PathBuf>, String> {
    let mut nomes: Vec<PathBuf> = fs::read_dir(pasta)
        .map_err(|e| format!("ler {}: {e}", pasta.display()))?
        .map(|e| {
            e.map(|e| e.path())
                .map_err(|e| format!("ler {}: {e}", pasta.display()))
        })
        .collect::<Result<Vec<_>, _>>()?
        .into_iter()
        .filter(|p| p.extension().is_some_and(|x| x == "svg"))
        .collect();
    nomes.sort();
    Ok(nomes)
}

/// Um zip com os arquivos dados, cada um pelo nome, comprimido (deflate nível 9) e com data fixa: a mesma entrada dá os mesmos bytes.
fn zip_comprimido(arquivos: &[PathBuf]) -> Result<Vec<u8>, String> {
    use std::io::Write;
    let opcoes = zip::write::SimpleFileOptions::default()
        .compression_method(zip::CompressionMethod::Deflated)
        .compression_level(Some(9))
        .last_modified_time(zip::DateTime::default());
    let mut zip = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
    for caminho in arquivos {
        let nome = caminho
            .file_name()
            .and_then(|n| n.to_str())
            .ok_or("nome de SVG inválido")?;
        let conteudo = fs::read(caminho).map_err(|e| format!("ler {nome}: {e}"))?;
        zip.start_file(nome, opcoes)
            .and_then(|()| Ok(zip.write_all(&conteudo)?))
            .map_err(|e| format!("zip {nome}: {e}"))?;
    }
    Ok(zip.finish().map_err(|e| format!("zip: {e}"))?.into_inner())
}

/// Os SVG do pacote de exemplo (`exemplo/partituras/`) num zip comprimido em `OUT_DIR/exemplo_partituras.zip`, que `exemplo.rs` inclui
/// (I-45): em texto puro eles ocupavam ~0,87 MB por arquitetura no APK, que guarda a biblioteca nativa sem compressão.
fn gravar_partituras_do_exemplo() -> Result<(), String> {
    let pasta = Path::new("exemplo/partituras");
    println!("cargo:rerun-if-changed={}", pasta.display());
    let bytes = zip_comprimido(&listar_svgs(pasta)?)?;
    let saida = PathBuf::from(env::var("OUT_DIR").map_err(|e| format!("OUT_DIR: {e}"))?);
    fs::write(saida.join("exemplo_partituras.zip"), bytes)
        .map_err(|e| format!("gravar exemplo_partituras.zip: {e}"))
}

fn main() {
    // Pacote de conteúdo opcional que o build leva DENTRO do binário (para APKs de teste fechado).
    // Uso: BM_PACOTE=/caminho/hinario.json npm run tauri android build ...
    // O arquivo nunca entra no Git: só o caminho é informado na hora do build. Sem a variável, o app
    // não leva conteúdo nenhum além do pacote de exemplo fictício.
    println!("cargo:rerun-if-env-changed=BM_PACOTE");
    if let Err(e) = gravar_pacote().and_then(|()| gravar_partituras_do_exemplo()) {
        eprintln!("{e}");
        std::process::exit(1);
    }
    tauri_build::build()
}
