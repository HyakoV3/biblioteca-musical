//! Testes dos pacotes extras de hinos (`pacotes_extras.rs`): instalar, atualizar e remover sem tocar no hinário principal nem nos outros pacotes.

use super::pacotes_extras::{importar_extra, importar_principal, remover_extra};
use super::pacotes_instalados::{carregar_extra, listar as listar_extras};
use super::testes_apoio::{args, dir_teste};
use super::*;
use std::path::Path;

const SINTETICO: &str = include_str!("../../tests/fixtures/pacote-extra-sintetico.json");
const PRINCIPAL: &str =
    r#"{"versao":1,"hinario":{"id":"principal-x","nome":"P"},"hinos":[{"numero":1,"titulo":"U"}]}"#;

/// Um pacote extra mínimo: `id`, faixa `[a, b]` e hinos nos números dados.
fn extra((id, faixa): (&str, [u32; 2]), numeros: &[u32]) -> String {
    let hinos: Vec<String> = numeros
        .iter()
        .map(|n| format!(r#"{{"numero":{n},"titulo":"H{n}"}}"#))
        .collect();
    let cabecalho = format!(
        r#""id":"{id}","nome":"N","faixa":[{},{}]"#,
        faixa[0], faixa[1]
    );
    format!(
        r#"{{"versao":1,"hinario":{{{cabecalho}}},"hinos":[{}]}}"#,
        hinos.join(",")
    )
}

/// O código do erro de uma instalação que tem de falhar (e os argumentos).
fn erro_de(d: &Path, (id, json): (&str, &str)) -> Vec<String> {
    args(&importar_extra(d, (id, json)).unwrap_err())
}

/// Simula partituras já instaladas numa pasta (um SVG de hino e a marca do hinário).
fn com_partitura(pasta: &Path, (hino, marca): (u32, &str)) {
    std::fs::create_dir_all(pasta).unwrap();
    std::fs::write(pasta.join(format!("hino-{hino}.svg")), "<svg/>").unwrap();
    std::fs::write(pasta.join(".hinario"), format!("\"{marca}\"")).unwrap();
}

fn ids(d: &Path) -> Vec<String> {
    listar_extras(d).into_iter().map(|e| e.id).collect()
}

#[test]
fn instala_o_pacote_sintetico_na_pasta_dele() {
    let d = dir_teste("extra_instala");
    let p = importar_extra(&d, ("sintetico", SINTETICO)).unwrap();
    assert_eq!(p.hinario.hinos.len(), 2);
    assert!(d.join("pacotes/sintetico/hinario.json").is_file());
    assert!(!d.join("hinario.json").exists()); // o hinário principal não é criado
    assert_eq!(ids(&d), ["sintetico"]);
    assert!(
        listar_extras(&d)[0]
            .pacote
            .as_ref()
            .unwrap()
            .partituras
            .is_empty()
    );
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn recusa_id_que_nao_serve_de_pasta_ou_difere_do_json() {
    let d = dir_teste("extra_id");
    assert_eq!(
        erro_de(&d, ("outro", SINTETICO)),
        ["pacote_id_diferente", "outro", "sintetico"]
    );
    for ruim in ["", "A", "a", "../x", "a/b", "exemplo", "principal", "x_y"] {
        assert_eq!(
            erro_de(&d, (ruim, SINTETICO))[0],
            "pacote_id_invalido",
            "{ruim}"
        );
    }
    assert!(!d.exists());
}

#[test]
fn recusa_faixa_ausente_ou_fora_de_um_bloco() {
    let d = dir_teste("extra_faixa");
    let sem =
        r#"{"versao":1,"hinario":{"id":"sf","nome":"S"},"hinos":[{"numero":1001,"titulo":"T"}]}"#;
    assert_eq!(erro_de(&d, ("sf", sem))[0], "faixa_invalida");
    for faixa in [
        [1000, 1999],
        [1002, 1500],
        [1001, 2000],
        [1, 999],
        [4_294_967_001, 4_294_967_295],
    ] {
        let j = extra(("ff", faixa), &[faixa[0].max(1)]);
        assert_eq!(erro_de(&d, ("ff", &j))[0], "faixa_invalida", "{faixa:?}");
    }
    assert!(!d.exists());
}

#[test]
fn recusa_hino_fora_da_faixa_e_faixa_de_outro_pacote() {
    let d = dir_teste("extra_fora");
    let fora = extra(("ff", [1001, 1100]), &[1001, 1101]);
    assert_eq!(erro_de(&d, ("ff", &fora)), ["fora_da_faixa", "1101"]);
    let do_principal = extra(("ff", [1001, 1100]), &[999]);
    assert_eq!(erro_de(&d, ("ff", &do_principal)), ["fora_da_faixa", "999"]);
    importar_extra(&d, ("sintetico", SINTETICO)).unwrap();
    let ocupada = extra(("outro", [1001, 1500]), &[1001]);
    assert_eq!(
        erro_de(&d, ("outro", &ocupada)),
        ["faixa_ocupada", "sintetico"]
    );
    assert_eq!(ids(&d), ["sintetico"]); // nada do que foi recusado ficou gravado
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn remover_um_pacote_nao_toca_os_outros_nem_o_principal() {
    let d = dir_teste("extra_varios");
    importar_principal(&d, PRINCIPAL).unwrap();
    importar_extra(&d, ("sintetico", SINTETICO)).unwrap();
    importar_extra(&d, ("segundo", &extra(("segundo", [2001, 2999]), &[2001]))).unwrap();
    com_partitura(&d.join("partituras/do"), (1, "principal-x"));
    com_partitura(&d.join("pacotes/segundo/partituras/do"), (2001, "segundo"));
    assert_eq!(ids(&d), ["segundo", "sintetico"]);

    remover_extra(&d, "sintetico").unwrap();
    assert!(!d.join("pacotes/sintetico").exists());
    assert!(
        d.join("pacotes/segundo/partituras/do/hino-2001.svg")
            .is_file()
    );
    assert!(d.join("partituras/do/hino-1.svg").is_file() && d.join("hinario.json").is_file());

    remover_extra(&d, "segundo").unwrap();
    assert!(!d.join("pacotes").exists()); // sem pacotes, a pasta-mãe some
    assert!(d.join("partituras/do/hino-1.svg").is_file() && d.join("hinario.json").is_file());
    remover_extra(&d, "segundo").unwrap(); // remover de novo não é erro
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn trocar_ou_remover_o_principal_nao_apaga_o_que_e_de_pacote_extra() {
    let d = dir_teste("extra_principal");
    importar_principal(&d, PRINCIPAL).unwrap();
    importar_extra(&d, ("sintetico", SINTETICO)).unwrap();
    let pasta = d.join("pacotes/sintetico/partituras/do");
    com_partitura(&pasta, (1001, "sintetico"));
    // outro hinário principal (outro id): `alinhar` apaga as partituras do principal antigo, mas não as do pacote extra
    let outro = r#"{"versao":1,"hinario":{"id":"outro-principal","nome":"O"},"hinos":[{"numero":2,"titulo":"V"}]}"#;
    importar_principal(&d, outro).unwrap();
    assert!(pasta.join("hino-1001.svg").is_file());
    remover(&d).unwrap(); // o conteúdo principal sai e volta o exemplo; o pacote extra fica
    assert!(d.join("pacotes/sintetico/hinario.json").is_file());
    assert_eq!(
        carregar_extra(&d, "sintetico").unwrap().unwrap().partituras["do"],
        [1001]
    );
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn atualizar_mantem_as_partituras_do_mesmo_pacote() {
    let d = dir_teste("extra_atualiza");
    importar_extra(&d, ("sintetico", SINTETICO)).unwrap();
    com_partitura(
        &d.join("pacotes/sintetico/partituras/do"),
        (1001, "sintetico"),
    );
    let nova = extra(("sintetico", [1001, 1999]), &[1001, 1002, 1003]);
    let p = importar_extra(&d, ("sintetico", &nova)).unwrap();
    assert_eq!(p.hinario.hinos.len(), 3);
    assert_eq!(p.partituras["do"], [1001]);
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn principal_nao_aceita_numero_reservado() {
    let d = dir_teste("extra_reservado");
    let alto =
        r#"{"versao":1,"hinario":{"id":"p","nome":"P"},"hinos":[{"numero":1000,"titulo":"T"}]}"#;
    assert_eq!(
        args(&importar_principal(&d, alto).unwrap_err()),
        ["numero_reservado", "1000"]
    );
    assert!(!d.join("hinario.json").exists());
}

#[test]
fn pacote_ilegivel_nao_esconde_os_outros() {
    let d = dir_teste("extra_quebrado");
    importar_extra(&d, ("sintetico", SINTETICO)).unwrap();
    std::fs::create_dir_all(d.join("pacotes/quebrado")).unwrap();
    std::fs::write(d.join("pacotes/quebrado/hinario.json"), "{ não é json").unwrap();
    std::fs::create_dir_all(d.join("pacotes/Nome Inválido")).unwrap(); // nome que não é id: ignorado
    let lista = listar_extras(&d);
    assert_eq!(ids(&d), ["quebrado", "sintetico"]);
    assert!(lista[0].pacote.is_none() && lista[0].erro.is_some());
    assert!(lista[1].pacote.is_some());
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn duas_instalacoes_ao_mesmo_tempo_nao_disputam_a_mesma_faixa() {
    let d = dir_teste("extra_corrida");
    let (a, b) = (
        extra(("aa", [1001, 1500]), &[1001]),
        extra(("bb", [1001, 1999]), &[1001]),
    );
    let ids = [("aa", a), ("bb", b)];
    let resultados: Vec<bool> = std::thread::scope(|s| {
        let fios: Vec<_> = ids
            .iter()
            .map(|(id, json)| s.spawn(|| importar_extra(&d, (id, json)).is_ok()))
            .collect();
        fios.into_iter().map(|f| f.join().unwrap()).collect()
    });
    assert_eq!(resultados.iter().filter(|ok| **ok).count(), 1); // só uma passa; a outra vê a faixa ocupada
    assert_eq!(listar_extras(&d).len(), 1);
    std::fs::remove_dir_all(&d).ok();
}
