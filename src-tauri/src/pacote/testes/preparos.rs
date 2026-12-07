//! Testes da varredura das pastas de preparo órfãs (`partituras/<tom>.novo`), feita ao carregar o hinário.

use super::apoio::*;
use crate::pacote::*;
use std::path::Path;
use std::time::Duration;

/// Deixa uma pasta de preparo como a sobra de uma instalação que o app não terminou.
fn deixa_um_preparo(d: &Path, tom: &str) {
    std::fs::create_dir_all(d.join(format!("partituras/{tom}.novo"))).unwrap();
    escrever(d, (&format!("partituras/{tom}.novo/hino-9.svg"), "lixo"));
}

/// Repete `varrer` até `caminho` sumir. A tranca é global e outros testes a usam em paralelo: se estava ocupada, a varredura desistiu
/// (é o que ela deve fazer) e a tentativa seguinte a faz. Se nem em 3 s a pasta sumiu, a falha diz que a causa provável é a tranca ocupada.
fn varre_ate_sumir(caminho: &Path, mut varrer: impl FnMut()) {
    for _ in 0..150 {
        varrer();
        if !caminho.exists() {
            return;
        }
        std::thread::sleep(Duration::from_millis(20));
    }
    panic!(
        "{} não sumiu em 3 s: a tranca global ficou ocupada por outros testes, ou a varredura falhou",
        caminho.display()
    );
}

#[test]
fn carregar_apaga_o_preparo_orfao_e_deixa_o_tom_instalado() {
    let d = dir_com_pacote("preparo_orfao", &pacote_ok());
    deixa_um_preparo(&d, "sol");
    deixa_um_preparo(&d, "do");
    varre_ate_sumir(&d.join("partituras/sol.novo"), || {
        hinario::carregar(Some(&d)).unwrap();
    });
    varre_ate_sumir(&d.join("partituras/do.novo"), || {
        hinario::carregar(Some(&d)).unwrap();
    });
    assert!(!d.join("partituras/sol.novo").exists() && !d.join("partituras/do.novo").exists());
    let pacote = hinario::carregar(Some(&d)).unwrap();
    assert_eq!(
        pacote.partituras["do"].len(),
        2,
        "o tom instalado fica como estava"
    );
    limpar(&d);
}

#[test]
fn carregar_nao_mexe_no_preparo_enquanto_uma_instalacao_segura_a_tranca() {
    let d = dir_com_pacote("preparo_em_andamento", &pacote_ok());
    deixa_um_preparo(&d, "sol");
    let guarda = hinario::trancar();
    hinario::carregar(Some(&d)).unwrap();
    assert!(
        d.join("partituras/sol.novo/hino-9.svg").exists(),
        "a pasta de preparo de uma instalação em andamento não é sobra"
    );
    drop(guarda);
    varre_ate_sumir(&d.join("partituras/sol.novo"), || {
        hinario::carregar(Some(&d)).unwrap();
    });
    assert!(!d.join("partituras/sol.novo").exists());
    limpar(&d);
}

#[test]
fn varrer_nao_apaga_a_pasta_mae_mesmo_sem_nenhum_tom() {
    // A migração do formato antigo (`migrar`) roda sem a tranca e deixa `partituras/` vazia por um instante: a varredura não pode removê-la.
    let d = dir_com_hinario("preparo_sem_tom");
    deixa_um_preparo(&d, "re");
    varre_ate_sumir(&d.join("partituras/re.novo"), || varrer_preparos(&d));
    assert!(d.join("partituras").is_dir());
    limpar(&d);
}
