//! Os testes de `svg.rs` sobre os SVG gerados de verdade (fora do Git).

use crate::svg::*;

/// Limpa um SVG gerado: `Some(motivo)` se foi recusado; o aceito tem de ser estável (limpar de novo não muda nada).
fn conferir_gerado(p: &std::path::Path) -> Option<String> {
    let texto = std::fs::read_to_string(p).unwrap();
    let limpo = match limpar(&texto) {
        Ok(limpo) => limpo,
        Err(m) => return Some(format!("{}: {m}", p.display())),
    };
    assert_eq!(
        limpar(&limpo).unwrap(),
        limpo,
        "{} não é estável",
        p.display()
    );
    // Opcional: grava a versão limpa para comparar o desenho com o original (BM_SVGS_LIMPOS=pasta).
    if let Ok(destino) = std::env::var("BM_SVGS_LIMPOS") {
        std::fs::create_dir_all(&destino).unwrap();
        std::fs::write(
            std::path::Path::new(&destino).join(p.file_name().unwrap()),
            limpo,
        )
        .unwrap();
    }
    None
}

/// Confere os SVG gerados de verdade: `BM_SVGS=pasta cargo test -- --ignored svgs_gerados`. Não roda no CI (as partituras
/// ficam fora do Git); serve para ver se um lote novo passa na limpeza antes de empacotar.
#[test]
#[ignore = "precisa de BM_SVGS=pasta com hino-N.svg"]
fn svgs_gerados_passam_na_limpeza() {
    let pasta = std::env::var("BM_SVGS").expect("defina BM_SVGS");
    let arquivos: Vec<_> = (std::fs::read_dir(&pasta).unwrap())
        .map(|e| e.unwrap().path())
        .filter(|p| p.extension().is_some_and(|x| x == "svg"))
        .collect();
    let total = arquivos.len();
    let recusados: Vec<String> = arquivos.iter().filter_map(|p| conferir_gerado(p)).collect();
    assert!(total > 0, "nenhum .svg em {pasta}");
    assert!(
        recusados.is_empty(),
        "{} de {total} recusados:\n{}",
        recusados.len(),
        recusados.join("\n")
    );
}
