//! Testes do conversor sobre a quebra de linha da letra por verso (nomes reverenciais).

use crate::testes_apoio::*;

#[test]
fn respiracao_no_meio_do_verso_nao_quebra_a_linha() {
    // "Alfa beta | gama delta;" é um verso só; "Épsilon zeta | eta teta." é outro. As respirações antes de "gama" e de "eta"
    // seguem minúscula (continuam o verso); a antes de "Épsilon" e a antes de "Iota" seguem maiúscula (verso novo).
    confere_estrofe(
        (
            &[
                "Alfa", "beta", "gama", "delta;", "Épsilon", "zeta", "eta", "teta.", "Iota", "kapa",
            ],
            &[2, 4, 6, 8],
        ),
        &[
            "1. Alfa beta gama delta;",
            "Épsilon zeta eta teta.",
            "Iota kapa",
        ],
    );
}

/// Cada caso: o que mostra, as palavras, as respirações (antes de qual sílaba) e as linhas esperadas.
type Caso<'a> = (&'a str, &'a [&'a str], &'a [usize], &'a [&'a str]);

const CASOS_DE_VERSO: [Caso; 5] = [
    (
        // "Jesus" é maiúsculo por reverência, e o trecho anterior não tem pontuação.
        "nome reverencial sem pontuação antes continua o verso",
        &[
            "Alfa", "beta;", "Gama", "delta", "Jesus", "eta;", "Teta", "iota.",
        ],
        &[2, 4, 6],
        &["1. Alfa beta;", "Gama delta Jesus eta;", "Teta iota."],
    ),
    (
        // O trecho anterior termina em vírgula, então "Rei" abre um verso novo.
        "nome reverencial depois de pontuação começa verso",
        &["Alfa", "beta,", "Rei", "gama,", "Delta", "eta."],
        &[2, 4],
        &["1. Alfa beta,", "Rei gama,", "Delta eta."],
    ),
    (
        // O autor escreveu tudo em minúscula: não há pista, e fica o comportamento de sempre.
        "sem maiúscula depois das respirações vale a quebra em toda respiração",
        &["alfa", "beta", "gama", "delta", "eta", "teta"],
        &[2, 4],
        &["1. alfa beta", "gama delta", "eta teta"],
    ),
    (
        // Duas respirações antes de nomes reverenciais (sem pontuação antes): não há pista de verso, e não é uma linha só.
        "nome reverencial não conta como pista para ligar a regra",
        &[
            "alfa", "beta", "Jesus", "gama", "delta", "Senhor", "eta", "teta",
        ],
        &[2, 5],
        &["1. alfa beta", "Jesus gama delta", "Senhor eta teta"],
    ),
    (
        "outros nomes reverenciais também continuam o verso",
        &[
            "Alfa", "beta;", "Gama", "delta", "Filho", "eta;", "Teta", "iota", "Jeová", "kapa.",
        ],
        &[2, 4, 6, 8],
        &[
            "1. Alfa beta;",
            "Gama delta Filho eta;",
            "Teta iota Jeová kapa.",
        ],
    ),
];

#[test]
fn nomes_reverenciais_e_maiusculas_decidem_onde_o_verso_quebra() {
    for (caso, palavras, respiracoes, esperado) in CASOS_DE_VERSO {
        assert_eq!(letra_da_estrofe(palavras, respiracoes), esperado, "{caso}");
    }
}

#[test]
fn palavra_reverencial_em_varias_silabas_tambem_vale() {
    // "Je" + "sus": a palavra inteira é que decide, não a primeira sílaba.
    let pares = [
        ("Alfa", false),
        ("beta", false),
        ("Gama", false),
        ("delta", false),
        ("Je", true),
        ("sus", false),
        ("eta;", false),
        ("Teta", false),
        ("iota.", false),
    ];
    let letra = letra_de_silabas(&pares, vec![1.5, 3.5, 6.5]);
    assert_eq!(
        letra,
        ["1. Alfa beta", "Gama delta Jesus eta;", "Teta iota."]
    );
}
