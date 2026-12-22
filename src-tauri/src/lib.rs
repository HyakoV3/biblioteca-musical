mod exemplo;
mod extras;
mod hinario;
mod pacote;
mod svg;

use std::path::PathBuf;
use tauri::Manager;

pub(crate) fn pasta_conteudo(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|d| d.join("content"))
        .map_err(|e| format!("pasta de dados indisponível: {e}"))
}

/// Carrega o hinário de `<app_data>/content/hinario.json` ou o pacote de exemplo.
#[tauri::command]
async fn carregar_hinario(app: tauri::AppHandle) -> Result<hinario::Pacote, String> {
    hinario::carregar(pasta_conteudo(&app).ok().as_deref())
}

/// Valida e importa o conteúdo de um `hinario.json` escolhido pelo usuário.
#[tauri::command]
async fn importar_hinario(app: tauri::AppHandle, json: String) -> Result<hinario::Pacote, String> {
    hinario::pacotes_extras::importar_principal(&pasta_conteudo(&app)?, &json)
}

/// O andamento da instalação das partituras, que o Rust manda à interface por um canal: `feito` de `total` partituras tratadas.
#[derive(Clone, serde::Serialize)]
struct ProgressoInstalacao {
    feito: u32,
    total: u32,
}

/// Os dados da importação das partituras: o zip em base64, o tom de destino e o canal de progresso (que a interface cria e o Rust liga à janela).
#[derive(serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct PedidoImportacao {
    zip: String,
    tom: String,
    #[serde(default)]
    pacote: Option<String>, // o pacote extra a que as partituras pertencem (pasta dele, tom Dó); sem ele, o hinário principal
    ao_progresso: tauri::ipc::JavaScriptChannelId,
}

/// Importa o pacote de partituras (`.zip` só com `partituras/hino-N.svg`, que o app baixou) que a interface manda em **base64**
/// (`zip`), para o hinário já instalado. Não pode ser corpo binário: no Android o Tauri não entrega `InvokeBody::Raw` (ver
/// `pacote::importar_base64_progresso`). É `async` para rodar fora da thread da interface.
#[tauri::command]
async fn importar_partituras(
    janela: tauri::Webview,
    pedido: PedidoImportacao,
) -> Result<pacote::Importacao, String> {
    let dir = pasta_conteudo(janela.app_handle())?;
    let ao_progresso: tauri::ipc::Channel<ProgressoInstalacao> =
        pedido.ao_progresso.channel_on(janela.clone());
    let (pasta, tom) =
        extras::destino_das_partituras(&dir, (pedido.pacote.as_deref(), &pedido.tom))?;
    let destino = pacote::Destino {
        dir: &pasta,
        tom: &tom,
    };
    pacote::importar_base64_progresso((destino, &pedido.zip), &mut |feito, total| {
        // Se a interface já não escuta, o aviso se perde sem problema: a importação segue.
        let _ = ao_progresso.send(ProgressoInstalacao { feito, total });
    })
}

/// Apaga só as partituras importadas de um tom (o hinário e os outros tons ficam).
#[tauri::command]
async fn remover_partituras(app: tauri::AppHandle, tom: String) -> Result<hinario::Pacote, String> {
    hinario::remover_partituras(&pasta_conteudo(&app)?, &tom)
}

/// Qual partitura ler: o hino, a versão (`paisagem` pede a larga) e o tom.
#[derive(serde::Deserialize)]
struct PedidoLeitura {
    numero: u32,
    paisagem: bool,
    tom: String,
    #[serde(default)]
    pacote: Option<String>, // o pacote extra de onde ler (pasta dele, tom Dó); sem ele, o hinário principal ou o exemplo
}

/// O SVG da partitura do hino `numero` (já conferido pela limpeza de `svg.rs`), na versão para a tela: `paisagem` pede a larga.
#[tauri::command]
async fn ler_partitura(app: tauri::AppHandle, pedido: PedidoLeitura) -> Result<String, String> {
    let dir = pasta_conteudo(&app)?;
    let (pasta, tom) =
        extras::destino_das_partituras(&dir, (pedido.pacote.as_deref(), &pedido.tom))?;
    let destino = pacote::Destino {
        dir: &pasta,
        tom: &tom,
    };
    let hino = (pedido.numero, pedido.paisagem);
    match pedido.pacote {
        Some(_) => pacote::ler_partitura(destino, hino),
        None => exemplo::ler_partitura_do_app(destino, hino),
    }
}

/// Apaga o conteúdo importado e volta ao pacote de exemplo.
#[tauri::command]
async fn remover_conteudo(app: tauri::AppHandle) -> Result<hinario::Pacote, String> {
    hinario::remover(&pasta_conteudo(&app)?)
}

/// A página do app só pode navegar dentro da própria origem (o esquema `tauri` e o host `tauri.localhost` que o Tauri serve) e, em compilação de
/// desenvolvimento, o servidor do Vite. O resto (um link ou um redirecionamento para fora) é recusado: a janela tem pontes nativas
/// (`BmServico`, `BmCompartilhar`) e o microfone, e não deve exibir uma página de terceiros. O app não tem links externos.
fn navegacao_permitida(url: &tauri::Url) -> bool {
    match url.scheme() {
        "tauri" => true,
        "http" | "https" => {
            url.host_str() == Some("tauri.localhost")
                || (cfg!(debug_assertions)
                    && matches!(url.host_str(), Some("localhost" | "127.0.0.1")))
        }
        _ => false,
    }
}

fn plugin_de_navegacao() -> tauri::plugin::TauriPlugin<tauri::Wry> {
    tauri::plugin::Builder::new("navegacao")
        .on_navigation(|_, url| navegacao_permitida(url))
        .build()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(plugin_de_navegacao())
        .plugin(tauri_plugin_http::init())
        .invoke_handler(tauri::generate_handler![
            carregar_hinario,
            importar_hinario,
            extras::listar_pacotes_extras,
            extras::importar_pacote_extra,
            extras::remover_pacote_extra,
            importar_partituras,
            remover_partituras,
            ler_partitura,
            remover_conteudo
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod testes_de_navegacao {
    use super::navegacao_permitida;

    fn url(s: &str) -> tauri::Url {
        s.parse().unwrap()
    }

    #[test]
    fn aceita_a_origem_do_app() {
        assert!(navegacao_permitida(&url("tauri://localhost/")));
        assert!(navegacao_permitida(&url("http://tauri.localhost/hino/1")));
        assert!(navegacao_permitida(&url("https://tauri.localhost/")));
    }

    #[test]
    fn recusa_o_resto() {
        for fora in [
            "https://example.com/",
            "http://tauri.localhost.example.com/",
            "https://exemplo.com/tauri.localhost",
            "file:///etc/passwd",
            "javascript:alert(1)",
            "data:text/html,oi",
            "intent://exemplo#Intent;end",
        ] {
            assert!(
                !navegacao_permitida(&url(fora)),
                "{fora} devia ser recusada"
            );
        }
    }
}
