//! Apoio dos testes de `hinario.rs`: o que mais de um grupo de testes usa.

/// O erro decodificado: `[codigo, arg, ...]`.
pub(super) fn args(e: &str) -> Vec<String> {
    serde_json::from_str(e).unwrap_or_else(|_| panic!("erro não é um JSON de códigos: {e}"))
}

pub(super) fn dir_teste(nome: &str) -> std::path::PathBuf {
    let d = std::env::temp_dir().join(format!("bm_{nome}_{}", std::process::id()));
    std::fs::remove_dir_all(&d).ok();
    d
}

/// Um hino só com número e título não tem o extra (`vazio` o confere) e a chave `chave` não aparece no JSON dele.
pub(super) fn sem_o_extra(vazio: impl Fn(&super::Hino) -> bool, chave: &str) {
    let json =
        r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[{"numero":1,"titulo":"T"}]}"#;
    let hino = super::ler(json).unwrap().hinos.remove(0);
    assert!(vazio(&hino));
    assert!(!serde_json::to_string(&hino).unwrap().contains(chave));
}
