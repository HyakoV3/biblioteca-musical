//! Os tons (instrumentos): cada pacote de partituras mora na sua pasta, dá para ter vários e a pasta plana antiga migra para o tom Dó.

use super::apoio::*;
use crate::hinario;
use crate::pacote::*;

/// Importa o pacote de `pacote_ok` (hinos 1 e 283) no tom dado.
fn importar_no_tom(d: &std::path::Path, tom: &str, bytes: &[u8]) -> Importacao {
    importar_base64_progresso(Destino { dir: d, tom }, &base64_de(bytes), &mut |_, _| {}).unwrap()
}

fn base64_de(bytes: &[u8]) -> String {
    use base64::{Engine, engine::general_purpose::STANDARD};
    STANDARD.encode(bytes)
}

#[test]
fn dois_tons_convivem_cada_um_na_sua_pasta() {
    let d = dir_com_hinario("dois_tons");
    importar_no_tom(&d, "sib", &pacote_ok());
    let r = importar_no_tom(&d, "mib-2s", &zip_de(&[("partituras/hino-2.svg", SVG)]));
    assert_eq!(r.pacote.partituras["sib"], vec![1, 283]);
    assert_eq!(r.pacote.partituras["mib-2s"], vec![2]);
    // o app relê do disco e vê o mesmo
    let lido = hinario::carregar(Some(&d)).unwrap();
    assert_eq!(lido.partituras["sib"], vec![1, 283]);
    assert_eq!(lido.partituras["mib-2s"], vec![2]);
    assert!(!lido.partituras.contains_key("do"));
    // cada tom lê a sua partitura, e o que não instalou é erro
    assert!(leitura::ler_partitura(&d, 1, false, "sib").is_ok());
    assert_eq!(
        codigo(&leitura::ler_partitura(&d, 1, false, "mib-2s").unwrap_err()),
        "sem_partitura"
    );
    assert_eq!(
        codigo(&leitura::ler_partitura(&d, 1, false, "fa").unwrap_err()),
        "sem_partitura"
    );
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn importar_de_novo_so_troca_o_tom_dele() {
    let d = dir_com_hinario("troca_um_tom");
    importar_no_tom(&d, "sib", &pacote_ok());
    importar_no_tom(&d, "la", &pacote_ok());
    let r = importar_no_tom(&d, "sib", &zip_de(&[("partituras/hino-2.svg", SVG)]));
    assert_eq!(r.pacote.partituras["sib"], vec![2]);
    assert_eq!(
        r.pacote.partituras["la"],
        vec![1, 283],
        "o outro tom não mudou"
    );
    assert!(!d.join("partituras/sib.novo").exists());
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn remover_um_tom_deixa_os_outros_e_remover_o_ultimo_leva_a_pasta_mae() {
    let d = dir_com_hinario("remove_um");
    importar_no_tom(&d, "sib", &pacote_ok());
    importar_no_tom(&d, "la", &pacote_ok());
    let p = hinario::remover_partituras(&d, "sib").unwrap();
    assert!(!p.partituras.contains_key("sib"));
    assert_eq!(p.partituras["la"], vec![1, 283]);
    assert!(d.join("partituras/la").is_dir());
    let p = hinario::remover_partituras(&d, "la").unwrap();
    assert!(p.partituras.is_empty());
    assert_eq!(arquivos(&d), ["hinario.json"]);
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn tom_desconhecido_e_recusado_sem_tocar_no_disco() {
    let d = dir_com_hinario("tom_ruim");
    for ruim in [
        "",
        "DO",
        "../x",
        "sib/../la",
        "sib ",
        "re\0",
        "outro",
        "mi♭",
    ] {
        let e = importar_base64_progresso(
            Destino { dir: &d, tom: ruim },
            &base64_de(&pacote_ok()),
            &mut |_, _| {},
        )
        .unwrap_err();
        assert_eq!(codigo(&e), "tom_invalido", "{ruim:?}");
        assert_eq!(
            codigo(&leitura::ler_partitura(&d, 1, false, ruim).unwrap_err()),
            "tom_invalido"
        );
        assert_eq!(
            codigo(&hinario::remover_partituras(&d, ruim).unwrap_err()),
            "tom_invalido"
        );
    }
    assert_eq!(arquivos(&d), ["hinario.json"]);
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn a_pasta_plana_antiga_migra_para_o_tom_do() {
    let d = dir_com_hinario("migra");
    // o formato antigo: partituras/.hinario e partituras/hino-N.svg soltos
    std::fs::create_dir_all(d.join("partituras")).unwrap();
    std::fs::write(d.join("partituras/.hinario"), marca_de("x")).unwrap();
    std::fs::write(d.join("partituras/hino-1.svg"), SVG).unwrap();
    std::fs::write(d.join("partituras/hino-283.svg"), SVG).unwrap();
    let p = hinario::carregar(Some(&d)).unwrap();
    assert_eq!(p.partituras["do"], vec![1, 283]);
    assert_eq!(
        arquivos(&d),
        [
            "hinario.json",
            "partituras",
            "partituras/do",
            "partituras/do/.hinario",
            "partituras/do/hino-1.svg",
            "partituras/do/hino-283.svg"
        ]
    );
    // migrar de novo não muda nada
    migrar_de_novo(&d);
    assert_eq!(
        hinario::carregar(Some(&d)).unwrap().partituras["do"],
        vec![1, 283]
    );
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn migracao_interrompida_termina_na_proxima_abertura() {
    let d = dir_com_hinario("migra_meio");
    // parou depois de renomear `partituras` para `partituras.migrando`
    std::fs::create_dir_all(d.join("partituras.migrando")).unwrap();
    std::fs::write(d.join("partituras.migrando/.hinario"), marca_de("x")).unwrap();
    std::fs::write(d.join("partituras.migrando/hino-1.svg"), SVG).unwrap();
    let p = hinario::carregar(Some(&d)).unwrap();
    assert_eq!(p.partituras["do"], vec![1]);
    assert!(!d.join("partituras.migrando").exists());
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn migracao_nao_pisa_num_tom_do_novo_ja_instalado() {
    let d = dir_com_hinario("migra_conflito");
    importar_no_tom(&d, "do", &zip_de(&[("partituras/hino-2.svg", SVG)]));
    std::fs::create_dir_all(d.join("partituras.migrando")).unwrap();
    std::fs::write(d.join("partituras.migrando/hino-1.svg"), SVG).unwrap();
    let p = hinario::carregar(Some(&d)).unwrap();
    assert_eq!(p.partituras["do"], vec![2], "vale o instalado depois");
    assert!(!d.join("partituras.migrando").exists());
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn trocar_o_hinario_apaga_as_partituras_de_todos_os_tons() {
    let d = dir_com_hinario("troca_hinario");
    importar_no_tom(&d, "sib", &pacote_ok());
    importar_no_tom(&d, "la", &pacote_ok());
    let outro =
        r#"{"versao":1,"hinario":{"id":"y","nome":"Y"},"hinos":[{"numero":1,"titulo":"A"}]}"#;
    let p = hinario::importar(&d, outro).unwrap();
    assert!(p.partituras.is_empty());
    assert!(!d.join("partituras/sib").exists() && !d.join("partituras/la").exists());
    std::fs::remove_dir_all(&d).ok();
}

fn marca_de(id: &str) -> String {
    serde_json::to_string(id).unwrap()
}

fn migrar_de_novo(d: &std::path::Path) {
    disco::migrar(d).unwrap();
}

#[test]
fn alinhar_le_todas_as_marcas_antes_de_apagar_algo() {
    let d = dir_com_hinario("alinhar_tudo_ou_nada");
    importar_no_tom(&d, "do", &pacote_ok());
    importar_no_tom(&d, "fa", &pacote_ok());
    // `do` ficou com a marca de outro hinário (seria apagado) e a de `fa` ficou ilegível (um diretório no lugar do arquivo)
    std::fs::write(d.join("partituras/do/.hinario"), r#"{"id":"outro"}"#).unwrap();
    std::fs::remove_file(d.join("partituras/fa/.hinario")).unwrap();
    std::fs::create_dir(d.join("partituras/fa/.hinario")).unwrap();
    assert_eq!(codigo(&alinhar(&d, "x").unwrap_err()), "partituras_ler");
    assert!(
        d.join("partituras/do/hino-1.svg").exists(),
        "nada foi apagado antes do erro"
    );
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn reinstalar_um_tom_ilegivel_conserta_sem_derrubar_os_outros() {
    let d = dir_com_hinario("tom_ilegivel");
    importar_no_tom(&d, "do", &pacote_ok());
    importar_no_tom(&d, "fa", &pacote_ok());
    std::fs::remove_file(d.join("partituras/fa/.hinario")).unwrap();
    std::fs::create_dir(d.join("partituras/fa/.hinario")).unwrap();
    let r = importar_no_tom(&d, "fa", &pacote_ok());
    assert_eq!(r.pacote.partituras["fa"], vec![1, 283]);
    assert_eq!(r.pacote.partituras["do"], vec![1, 283]);
    std::fs::remove_dir_all(&d).ok();
}
