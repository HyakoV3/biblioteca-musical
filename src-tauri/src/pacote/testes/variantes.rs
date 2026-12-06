//! Testes do pacote: as versões de retrato e de paisagem.

use super::apoio::*;
use crate::pacote::*;

// ---- versões de retrato e de paisagem ----

#[test]
fn importa_as_duas_versoes_e_a_contagem_e_de_hinos() {
    let d = dir_com_hinario("variantes");
    let r = importar_zip(&d, &pacote_com_paisagem()).unwrap();
    assert_eq!(r.pacote.partituras["do"], vec![1, 283]);
    assert_eq!(
        r.partituras, 2,
        "duas partituras (hinos), e não quatro arquivos"
    );
    assert!(r.recusadas.is_empty());
    assert_eq!(
        arquivos(&d),
        listagem(
            "do",
            &[
                "hino-1-paisagem.svg",
                "hino-1.svg",
                "hino-283-paisagem.svg",
                "hino-283.svg"
            ]
        )
    );
    // o app relê do disco: a lista de hinos não duplica
    assert_eq!(
        hinario::carregar(Some(&d)).unwrap().partituras["do"],
        vec![1, 283]
    );
    assert_eq!(numeros(&d, "x").unwrap(), vec![1, 283]);
    limpar(&d);
}

#[test]
fn le_a_versao_pedida_e_a_paisagem_ausente_volta_para_o_retrato() {
    let d = dir_com_pacote("le_variante", &pacote_com_paisagem());
    let retrato = ler_partitura_do(&d, 1, false).unwrap();
    let paisagem = ler_partitura_do(&d, 1, true).unwrap();
    assert!(
        retrato.contains("viewBox=\"0 0 10 10\"") && !retrato.contains("larga"),
        "{retrato}"
    );
    assert!(
        paisagem.contains("viewBox=\"0 0 30 10\"") && paisagem.contains("larga"),
        "{paisagem}"
    );
    // sem a paisagem no pacote: a de retrato serve nas duas telas
    importar_zip(&d, &zip_de(&[("partituras/hino-2.svg", SVG)])).unwrap();
    paisagem_cai_no_retrato(&d, 2);
    // e sem o hino, nenhuma das duas
    for paisagem in [false, true] {
        assert_eq!(
            codigo(&ler_partitura_do(&d, 1, paisagem).unwrap_err()),
            "sem_partitura"
        );
    }
    limpar(&d);
}

#[test]
fn so_com_a_paisagem_a_partitura_e_recusada_e_o_retrato_nao_e_inventado() {
    let (d, motivo) = importa_com_recusa(Caso {
        nome: "so_paisagem",
        arquivos: &[
            ("partituras/hino-1-paisagem.svg", SVG_LARGO),
            ("partituras/hino-2.svg", SVG),
        ],
        hinos: &[2],
        recusado: 1,
    });
    assert!(motivo.starts_with("[\"svg_paisagem\""), "{motivo}");
    assert!(motivo.contains("pacote_sem_retrato"), "{motivo}");
    assert!(!d.join("partituras/do/hino-1-paisagem.svg").exists());
    limpar(&d);
}

#[test]
fn paisagem_que_nao_passa_na_limpeza_e_recusada_mas_o_retrato_entra() {
    let (d, motivo) = importa_com_recusa(Caso {
        nome: "paisagem_ruim",
        arquivos: &[
            ("partituras/hino-1.svg", SVG),
            ("partituras/hino-1-paisagem.svg", SVG_COM_SCRIPT),
        ],
        hinos: &[1],
        recusado: 1,
    });
    assert!(
        motivo.starts_with("[\"svg_paisagem\"") && motivo.contains("svg_elemento"),
        "{motivo}"
    );
    assert!(
        d.join("partituras/do/hino-1.svg").exists()
            && !d.join("partituras/do/hino-1-paisagem.svg").exists()
    );
    // sem a paisagem, a leitura em tela larga cai no retrato
    paisagem_cai_no_retrato(&d, 1);
    limpar(&d);
}

#[test]
fn paisagem_de_hino_que_o_hinario_nao_tem_e_recusada() {
    // o hino 77 aparece UMA vez (pelo retrato); a paisagem dele é pulada, não contada de novo
    let (d, motivo) = importa_com_recusa(Caso {
        nome: "paisagem_sem_hino",
        arquivos: &[
            ("partituras/hino-1.svg", SVG),
            ("partituras/hino-77.svg", SVG),
            ("partituras/hino-77-paisagem.svg", SVG),
        ],
        hinos: &[1],
        recusado: 77,
    });
    assert_eq!(motivo, erro("pacote_sem_hino", &[]));
    limpar(&d);
}

#[test]
fn so_a_paisagem_de_hino_que_o_hinario_nao_tem_e_recusada_uma_vez() {
    let (d, motivo) = importa_com_recusa(Caso {
        nome: "so_paisagem_sem_hino",
        arquivos: &[
            ("partituras/hino-1.svg", SVG),
            ("partituras/hino-77-paisagem.svg", SVG),
        ],
        hinos: &[1],
        recusado: 77,
    });
    assert_eq!(
        motivo,
        erro("svg_paisagem", &[erro("pacote_sem_hino", &[])])
    );
    limpar(&d);
}

#[test]
fn retrato_recusado_nao_gera_uma_segunda_recusa_pela_paisagem() {
    // o retrato do hino 1 não passa na limpeza: uma recusa, com o motivo verdadeiro (e não "falta a versão de retrato")
    let (d, motivo) = importa_com_recusa(Caso {
        nome: "retrato_ruim",
        arquivos: &[
            ("partituras/hino-1.svg", SVG_COM_SCRIPT),
            ("partituras/hino-1-paisagem.svg", SVG_LARGO),
            ("partituras/hino-283.svg", SVG),
        ],
        hinos: &[283],
        recusado: 1,
    });
    assert!(
        motivo.contains("svg_elemento") && !motivo.contains("svg_paisagem"),
        "{motivo}"
    );
    assert!(!d.join("partituras/do/hino-1-paisagem.svg").exists());
    limpar(&d);
}

#[test]
fn a_paisagem_tambem_e_limpa_na_leitura_e_tem_o_limite_de_tamanho() {
    let d = dir_com_pacote("paisagem_adulterada", &pacote_com_paisagem());
    escrever(&d, "partituras/do/hino-1-paisagem.svg", SVG_COM_SCRIPT);
    // a paisagem recusada não derruba o hino: a leitura cai no retrato
    paisagem_cai_no_retrato(&d, 1);
    escrever(&d, "partituras/do/hino-283-paisagem.svg", svg_grande());
    paisagem_cai_no_retrato(&d, 283);
    // o retrato recusado continua sendo erro, com o motivo
    escrever(&d, "partituras/do/hino-283.svg", svg_grande());
    let e = ler_partitura_do(&d, 283, false).unwrap_err();
    assert_eq!(codigo(&e), "partitura_invalida");
    assert!(args(&e)[2].contains("pacote_svg_grande"), "{e}");
    // sem retrato, só a paisagem recusada: o motivo dela é o erro
    std::fs::remove_file(d.join("partituras/do/hino-283.svg")).unwrap();
    let e = ler_partitura_do(&d, 283, true).unwrap_err();
    assert!(args(&e)[2].contains("pacote_svg_grande"), "{e}");
    limpar(&d);
}

#[test]
fn paisagem_solta_no_disco_sem_o_retrato_nao_conta_como_partitura() {
    // um arquivo de paisagem sem o retrato do mesmo hino (adulterado ou sobra) não faz o hino "ter partitura": a aba apareceria e a
    // leitura em retrato falharia
    let d = dir_com_pacote("paisagem_solta", &pacote_com_paisagem());
    escrever(&d, "partituras/do/hino-2-paisagem.svg", SVG_LARGO);
    assert_eq!(numeros(&d, "x").unwrap(), vec![1, 283]);
    std::fs::remove_file(d.join("partituras/do/hino-1.svg")).unwrap();
    assert_eq!(
        numeros(&d, "x").unwrap(),
        vec![283],
        "a paisagem do hino 1 continua lá, mas sozinha não conta"
    );
    limpar(&d);
}

#[test]
fn importar_de_novo_troca_as_duas_versoes_e_remover_apaga_tudo() {
    let d = dir_com_pacote("troca_variantes", &pacote_com_paisagem());
    // um pacote só com retratos tira as paisagens antigas
    importar_zip(&d, &zip_de(&[("partituras/hino-1.svg", SVG)])).unwrap();
    assert_eq!(arquivos(&d), listagem("do", &["hino-1.svg"]));
    importar_zip(&d, &pacote_com_paisagem()).unwrap();
    assert!(
        hinario::remover_partituras(&d, "do")
            .unwrap()
            .partituras
            .is_empty()
    );
    assert_eq!(arquivos(&d), ["hinario.json"]);
    limpar(&d);
}

#[test]
fn os_limites_contam_os_dois_arquivos_de_cada_hino() {
    let d = dir_com_hinario("lim_variantes");
    let z = pacote_com_paisagem(); // 4 arquivos
    aceita_no_limite_e_recusa_abaixo(
        &d,
        &z,
        (
            &Limites {
                entradas: 4,
                ..pequenos()
            },
            &Limites {
                entradas: 3,
                ..pequenos()
            },
        ),
        "zip_muitos_arquivos",
    );
    let total = (SVG.len() * 2 + SVG_LARGO.len() * 2) as u64;
    aceita_no_limite_e_recusa_abaixo(
        &d,
        &z,
        (
            &Limites {
                descompactado: total,
                ..pequenos()
            },
            &Limites {
                descompactado: total - 1,
                ..pequenos()
            },
        ),
        "zip_descompactado_grande",
    );
    limpar(&d);
}
