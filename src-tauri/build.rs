use std::{env, fs, path::PathBuf};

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

fn main() {
    // Pacote de conteúdo opcional que o build leva DENTRO do binário (para APKs de teste fechado).
    // Uso: BM_PACOTE=/caminho/hinario.json npm run tauri android build ...
    // O arquivo nunca entra no Git: só o caminho é informado na hora do build. Sem a variável, o app
    // não leva conteúdo nenhum além do pacote de exemplo fictício.
    println!("cargo:rerun-if-env-changed=BM_PACOTE");
    if let Err(e) = gravar_pacote() {
        eprintln!("{e}");
        std::process::exit(1);
    }
    tauri_build::build()
}
