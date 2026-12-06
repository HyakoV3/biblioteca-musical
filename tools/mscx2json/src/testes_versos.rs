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

#[test]
fn nome_reverencial_sem_pontuacao_antes_continua_o_verso() {
    // "Alfa beta | Jesus gama;": "Jesus" é maiúsculo por reverência, e o trecho anterior não tem pontuação.
    confere_estrofe(
        (
            &[
                "Alfa", "beta;", "Gama", "delta", "Jesus", "eta;", "Teta", "iota.",
            ],
            &[2, 4, 6],
        ),
        &["1. Alfa beta;", "Gama delta Jesus eta;", "Teta iota."],
    );
}

#[test]
fn nome_reverencial_depois_de_pontuacao_comeca_verso() {
    // "Alfa beta, | Rei gama,": o trecho anterior termina em vírgula, então "Rei" abre um verso novo.
    confere_estrofe(
        (&["Alfa", "beta,", "Rei", "gama,", "Delta", "eta."], &[2, 4]),
        &["1. Alfa beta,", "Rei gama,", "Delta eta."],
    );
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

#[test]
fn sem_maiuscula_depois_das_respiracoes_vale_a_quebra_em_toda_respiracao() {
    // O autor escreveu tudo em minúscula: não há pista, e fica o comportamento de sempre.
    confere_estrofe(
        (&["alfa", "beta", "gama", "delta", "eta", "teta"], &[2, 4]),
        &["1. alfa beta", "gama delta", "eta teta"],
    );
}

#[test]
fn nome_reverencial_nao_conta_como_pista_para_ligar_a_regra() {
    // Estrofe em minúsculo, com duas respirações antes de nomes reverenciais (sem pontuação antes): não há pista de verso,
    // e vale a quebra a cada respiração, e não uma linha só.
    confere_estrofe(
        (
            &[
                "alfa", "beta", "Jesus", "gama", "delta", "Senhor", "eta", "teta",
            ],
            &[2, 5],
        ),
        &["1. alfa beta", "Jesus gama delta", "Senhor eta teta"],
    );
}

#[test]
fn outros_nomes_reverenciais_tambem_continuam_o_verso() {
    confere_estrofe(
        (
            &[
                "Alfa", "beta;", "Gama", "delta", "Filho", "eta;", "Teta", "iota", "Jeová", "kapa.",
            ],
            &[2, 4, 6, 8],
        ),
        &[
            "1. Alfa beta;",
            "Gama delta Filho eta;",
            "Teta iota Jeová kapa.",
        ],
    );
}
