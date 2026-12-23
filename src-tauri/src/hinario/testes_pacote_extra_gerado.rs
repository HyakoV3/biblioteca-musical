//! O leitor REAL aceita o `hinario.json` que o repositório de pacotes gera para um pacote extra (faixa, licença e créditos por hino).
//!
//! A fixture `pacote-extra-gerado.json` é a saída de `tools/gerar-pacote-extra.py tradicionais` (repositório de pacotes), copiada como está: ela só prova o leitor e
//! envelhece sem problema (os hinos do pacote publicado mudam; o formato é o que importa). Para conferir o pacote de verdade antes de publicar:
//! `BM_AMOSTRA_EXTRA=caminho/hinario.json cargo test --manifest-path src-tauri/Cargo.toml -- --ignored pacote_extra_real_e_aceito`.

use super::pacotes_extras::importar_extra;
use super::testes_apoio::dir_teste;
use super::*;

const GERADO: &str = include_str!("../../tests/fixtures/pacote-extra-gerado.json");

/// Instala o pacote na pasta temporária e confere o que o formato promete: faixa do bloco, hinos dentro dela, licença e crédito com risco em todo hino.
fn aceito(json: &str, nome_da_pasta: &str) -> Pacote {
    let id = serde_json::from_str::<serde_json::Value>(json).unwrap()["hinario"]["id"]
        .as_str()
        .unwrap()
        .to_string();
    let d = dir_teste(nome_da_pasta);
    let instalado = importar_extra(&d, (&id, json));
    std::fs::remove_dir_all(&d).ok(); // antes das conferências: um assert que falha não deixa a pasta em temp_dir()
    let p = instalado.unwrap();
    let [inicio, fim] = p.hinario.hinario.faixa.expect("pacote extra tem faixa");
    assert_eq!((inicio - 1) % 1000, 0);
    assert!(fim <= inicio + 998);
    assert!(p.hinario.hinario.licenca.is_some());
    for h in &p.hinario.hinos {
        assert!((inicio..=fim).contains(&h.numero), "hino {}", h.numero);
        assert!(!h.vozes.is_empty());
        let c = h
            .creditos
            .as_ref()
            .unwrap_or_else(|| panic!("hino {} sem créditos", h.numero));
        assert!(c.risco.is_some() && c.letra.is_some() && c.musica.is_some());
    }
    p
}

#[test]
fn pacote_extra_gerado_pelo_repositorio_de_pacotes_e_aceito() {
    let p = aceito(GERADO, "extra_gerado");
    assert_eq!(p.hinario.hinario.id, "tradicionais");
    assert_eq!(p.hinario.hinario.faixa, Some([1001, 1999]));
    assert_eq!(p.hinario.hinos.len(), 2);
}

/// Valida um pacote extra real (não versionado): BM_AMOSTRA_EXTRA=caminho cargo test -- --ignored
#[test]
#[ignore = "defina BM_AMOSTRA_EXTRA=caminho/para/hinario.json"]
fn pacote_extra_real_e_aceito() {
    let caminho = std::env::var("BM_AMOSTRA_EXTRA").expect("defina BM_AMOSTRA_EXTRA");
    let texto = std::fs::read_to_string(caminho).unwrap();
    let p = aceito(&texto, "extra_amostra");
    println!("{} hinos aceitos", p.hinario.hinos.len());
}
