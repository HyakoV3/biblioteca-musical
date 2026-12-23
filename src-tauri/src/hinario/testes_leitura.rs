//! Testes de `hinario.rs`: a leitura do `hinario.json`: o exemplo, os campos opcionais, a autoria, o idioma, a versão e a saída do conversor.

use super::creditos::Risco;
use super::testes_apoio::{args, dir_teste};
use super::*;

#[test]
fn exemplo_embutido_e_valido() {
    let h = ler(EXEMPLO).unwrap();
    assert_eq!(h.hinario.id, "exemplo");
    assert_eq!(h.hinos.len(), 5);
    assert_eq!(h.hinos[0].vozes.len(), 4);
    assert_eq!(h.hinos[0].vozes[0].notas[0], Nota(0.0, 1.0, 72));
}

#[test]
fn titulos_por_idioma_sao_lidos_limpos_e_opcionais() {
    let json = r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[
        {"numero":1,"titulo":"T","titulos":{"pt":"Título","en":"  ","fr":"Titre","es":"Título es"}},
        {"numero":2,"titulo":"U","titulos":{"fr":"Titre"}},
        {"numero":3,"titulo":"V"}]}"#;
    let h = ler(json).unwrap();
    let t1 = h.hinos[0].titulos.as_ref().unwrap();
    assert_eq!(
        t1.keys().map(String::as_str).collect::<Vec<_>>(),
        ["es", "pt"]
    ); // "en" vazio e "fr" desconhecido saem
    assert!(h.hinos[1].titulos.is_none() && h.hinos[2].titulos.is_none()); // sem nada útil, ou sem o campo (hinário antigo): nenhum
    assert!(
        !serde_json::to_string(&h.hinos[2])
            .unwrap()
            .contains("titulos")
    ); // e não volta para a interface
    assert!(ler(r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[{"numero":1,"titulo":"T","titulos":{"pt":3}}]}"#).is_err()); // tipo errado recusa
}

#[test]
fn notas_sao_arrays_no_json() {
    let v: Voz = serde_json::from_str(r#"{"nome":"S","notas":[[0,1.5,60]]}"#).unwrap();
    assert_eq!(v.notas[0], Nota(0.0, 1.5, 60));
    assert_eq!(serde_json::to_string(&v.notas[0]).unwrap(), "[0.0,1.5,60]");
}

#[test]
fn campos_opcionais_tem_padrao() {
    let h =
        ler(r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[{"numero":7,"titulo":"T"}]}"#)
            .unwrap();
    let hino = &h.hinos[0];
    assert!(hino.letra.is_empty() && hino.tonalidade.is_none());
    assert!(hino.vozes.is_empty() && hino.andamento.is_none());
    assert!(h.hinario.idioma.is_none() && hino.autoria.is_none());
}

#[test]
fn autoria_do_hino_e_lida() {
    let h = ler(
        r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[{"numero":1,"titulo":"T","autoria":"Fulana de Tal"}]}"#,
    )
    .unwrap();
    assert_eq!(h.hinos[0].autoria.as_deref(), Some("Fulana de Tal"));
}

#[test]
fn idioma_do_conteudo_e_lido_e_nao_aparece_quando_ausente() {
    let com =
        ler(r#"{"versao":1,"hinario":{"id":"a","nome":"A","idioma":"es"},"hinos":[]}"#).unwrap();
    assert_eq!(com.hinario.idioma.as_deref(), Some("es"));
    assert!(
        serde_json::to_string(&com.hinario)
            .unwrap()
            .contains(r#""idioma":"es""#)
    );

    let sem = ler(r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[]}"#).unwrap();
    assert!(
        !serde_json::to_string(&sem.hinario)
            .unwrap()
            .contains("idioma")
    );
}

#[test]
fn rejeita_versao_desconhecida() {
    let e = ler(r#"{"versao":2,"hinario":{"id":"a","nome":"A"},"hinos":[]}"#).unwrap_err();
    assert_eq!(args(&e), ["versao", "2", "1"]);
}

#[test]
fn saida_do_conversor_mscx2json_e_aceita() {
    // Contrato congelado: cópia da saída do conversor mscx2json a partir de partituras fictícias (igual à de tools/mscx2json do repositório de pacotes, conferida pelo CI de lá). Ao mudar o formato, atualizar os dois lados.
    let h = ler(include_str!("../../tests/fixtures/hinario-conversor.json")).unwrap();
    assert_eq!(h.hinos.len(), 3);
    assert_eq!(h.hinos[0].andamento, Some(80));
    assert_eq!(h.hinos[0].vozes[0].notas[0], Nota(0.0, 1.0, 72));
    // O hino 3 traz o que o conversor gera além das notas (a fixture é conferida contra o conversor pelo CI do repositório de pacotes, que a compara com a de tools/mscx2json): o leitor tem de
    // aceitar e manter o final, a introdução, a letra, a sincronia e os compassos.
    let h3 = &h.hinos[2];
    assert_eq!(h3.letra, vec!["1. Um dois três fim de todos"]);
    let final_ = h3.passada_final.as_ref().expect("o hino 3 tem final");
    assert_eq!(final_.vozes.len(), h3.vozes.len());
    assert!(h3.introducao.is_some());
    assert!(
        h3.sincronia.is_some(),
        "a sincronia gerada pelo conversor foi descartada pelo leitor"
    );
    let compassos = h3
        .compassos
        .as_ref()
        .expect("o leitor descartou os compassos gerados pelo conversor");
    assert_eq!(compassos.normal.len(), 3);
    assert!(compassos.passada_final.is_some() && compassos.introducao.is_some());
    // A fórmula de compasso que o conversor escreve (I-68, etapa 3) é mantida.
    assert!(h.hinos.iter().all(|x| x.formula == Some([4, 4])));
}

/// Valida um arquivo real (não versionado): BM_AMOSTRA=caminho cargo test -- --ignored
#[test]
#[ignore = "defina BM_AMOSTRA=caminho/para/hinario.json"]
fn arquivo_real_de_amostra_e_aceito() {
    let caminho = std::env::var("BM_AMOSTRA").expect("defina BM_AMOSTRA");
    let texto = std::fs::read_to_string(caminho).unwrap();
    let d = dir_teste("amostra");
    let p = importar(&d, &texto).unwrap();
    println!("{} hinos aceitos", p.hinario.hinos.len());
    assert!(p.hinario.hinos.iter().all(|h| !h.vozes.is_empty()));
    std::fs::remove_dir_all(&d).ok();
}

#[test]
fn creditos_do_hino_sao_lidos_aparados_e_opcionais() {
    let json = r#"{"versao":1,"hinario":{"id":"a","nome":"A","licenca":"  Domínio público  "},"hinos":[
        {"numero":1,"titulo":"T","creditos":{"letra":" Fulano (1800-1870) ","musica":"Beltrano","licenca":"Domínio público","risco":"baixo"}},
        {"numero":2,"titulo":"U","creditos":{"letra":3,"musica":"  ","edicao":"Edição de 1908","risco":"perigoso"}},
        {"numero":3,"titulo":"V","creditos":"texto"},
        {"numero":4,"titulo":"W","creditos":{}},
        {"numero":5,"titulo":"X"}]}"#;
    let h = ler(json).unwrap();
    assert_eq!(h.hinario.licenca.as_deref(), Some("Domínio público"));
    let c1 = h.hinos[0].creditos.as_ref().unwrap();
    assert_eq!(c1.letra.as_deref(), Some("Fulano (1800-1870)"));
    assert_eq!(c1.risco, Some(Risco::Baixo));
    // tipo errado, texto vazio e risco desconhecido saem; o que sobra fica e o hino NÃO é recusado
    let c2 = h.hinos[1].creditos.as_ref().unwrap();
    assert!(c2.letra.is_none() && c2.musica.is_none() && c2.risco.is_none());
    assert_eq!(c2.edicao.as_deref(), Some("Edição de 1908"));
    // `creditos` que não é objeto, vazio ou ausente: nenhum
    assert!(
        h.hinos[2].creditos.is_none()
            && h.hinos[3].creditos.is_none()
            && h.hinos[4].creditos.is_none()
    );
    assert!(
        !serde_json::to_string(&h.hinos[4])
            .unwrap()
            .contains("creditos")
    );
}

#[test]
fn creditos_longos_demais_sao_descartados() {
    let longo = "x".repeat(201);
    let json = format!(
        r#"{{"versao":1,"hinario":{{"id":"a","nome":"A","licenca":"{}"}},"hinos":[{{"numero":1,"titulo":"T","creditos":{{"letra":"{longo}","licenca":"{}"}}}}]}}"#,
        "y".repeat(301),
        "z".repeat(81)
    );
    let h = ler(&json).unwrap();
    assert!(h.hinario.licenca.is_none() && h.hinos[0].creditos.is_none());
}

#[test]
fn faixa_do_cabecalho_e_lida_e_a_malformada_some() {
    let h = |f: &str| {
        format!(r#"{{"versao":1,"hinario":{{"id":"a","nome":"A","faixa":{f}}},"hinos":[]}}"#)
    };
    assert_eq!(
        ler(&h("[1001,1999]")).unwrap().hinario.faixa,
        Some([1001, 1999])
    );
    for ruim in ["[2000,1001]", "[0,5]", "\"x\"", "[1,2,3]", "[-1,2]"] {
        assert!(ler(&h(ruim)).unwrap().hinario.faixa.is_none(), "{ruim}");
    }
    let sem = ler(r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[]}"#).unwrap();
    let json = serde_json::to_string(&sem.hinario).unwrap();
    assert!(!json.contains("faixa") && !json.contains("licenca"));
}

#[test]
fn numerado_do_cabecalho_e_lido_e_o_malformado_some() {
    let h = |n: &str| {
        format!(r#"{{"versao":1,"hinario":{{"id":"a","nome":"A","numerado":{n}}},"hinos":[]}}"#)
    };
    assert_eq!(ler(&h("false")).unwrap().hinario.numerado, Some(false));
    assert_eq!(ler(&h("true")).unwrap().hinario.numerado, Some(true));
    for ruim in ["\"nao\"", "0", "null", "[false]", "{}"] {
        assert!(ler(&h(ruim)).unwrap().hinario.numerado.is_none(), "{ruim}");
    }
    let sem = ler(r#"{"versao":1,"hinario":{"id":"a","nome":"A"},"hinos":[]}"#).unwrap();
    assert!(sem.hinario.numerado.is_none());
    assert!(
        !serde_json::to_string(&sem.hinario)
            .unwrap()
            .contains("numerado")
    );
}

#[test]
fn pacote_extra_sintetico_e_aceito_com_creditos() {
    let h = validar(include_str!(
        "../../tests/fixtures/pacote-extra-sintetico.json"
    ))
    .unwrap();
    assert_eq!(h.hinario.id, "sintetico");
    assert_eq!(h.hinario.faixa, Some([1001, 1999]));
    assert_eq!(h.hinario.numerado, Some(false));
    assert!(h.hinario.licenca.is_some());
    assert_eq!(
        h.hinos[0].creditos.as_ref().unwrap().risco,
        Some(Risco::Baixo)
    );
    assert_eq!(
        h.hinos[1].creditos.as_ref().unwrap().risco,
        Some(Risco::Alto)
    );
}
