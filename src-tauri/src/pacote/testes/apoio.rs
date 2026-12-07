//! O que os testes do pacote compartilham: os arquivos de exemplo e os montadores de zip e de pasta.

use crate::hinario;
use crate::pacote::*;
use std::io::{Cursor, Write};
use std::path::Path;
use zip::write::SimpleFileOptions;

pub(super) const SVG: &str = r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><g class="a"><path d="M0 0L1 1"/></g></svg>"##;
/// Outro desenho (a versão larga), para saber qual das duas foi lida.
pub(super) const SVG_LARGO: &str = r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 10"><g class="larga"><path d="M0 0L9 9"/></g></svg>"##;
pub(super) const JSON: &str = r#"{"versao":1,"hinario":{"id":"x","nome":"X"},"hinos":[{"numero":1,"titulo":"A"},{"numero":2,"titulo":"B"},{"numero":283,"titulo":"C"}]}"#;

pub(super) fn dir_teste(nome: &str) -> std::path::PathBuf {
    let d = std::env::temp_dir().join(format!("bm_pacote_{nome}_{}", std::process::id()));
    limpar(&d);
    d
}

/// Um diretório com o hinário (`JSON`, id "x", hinos 1, 2 e 283) já instalado: as partituras só entram para um hinário instalado.
pub(super) fn dir_com_hinario(nome: &str) -> std::path::PathBuf {
    let d = dir_teste(nome);
    hinario::importar(&d, JSON).unwrap();
    d
}

pub(super) fn args(e: &str) -> Vec<String> {
    serde_json::from_str(e).unwrap_or_else(|_| panic!("erro não é um JSON de códigos: {e}"))
}

pub(super) fn codigo(e: &str) -> String {
    args(e)[0].clone()
}

/// Monta um zip com os arquivos dados (nome, conteúdo), na ordem dada.
pub(super) fn zip_de(arquivos: &[(&str, &str)]) -> Vec<u8> {
    let mut w = zip::ZipWriter::new(Cursor::new(Vec::new()));
    for (nome, conteudo) in arquivos {
        if nome.ends_with('/') {
            w.add_directory(*nome, SimpleFileOptions::default())
                .unwrap();
        } else {
            w.start_file(*nome, SimpleFileOptions::default()).unwrap();
            w.write_all(conteudo.as_bytes()).unwrap();
        }
    }
    w.finish().unwrap().into_inner()
}

/// O mesmo pacote, com a versão de paisagem de cada partitura.
pub(super) fn pacote_com_paisagem() -> Vec<u8> {
    zip_de(&[
        ("partituras/hino-1.svg", SVG),
        ("partituras/hino-1-paisagem.svg", SVG_LARGO),
        ("partituras/hino-283.svg", SVG),
        ("partituras/hino-283-paisagem.svg", SVG_LARGO),
    ])
}

pub(super) fn pacote_ok() -> Vec<u8> {
    zip_de(&[
        ("partituras/", ""),
        ("partituras/hino-1.svg", SVG),
        ("partituras/hino-283.svg", SVG),
    ])
}

pub(super) fn arquivos(dir: &Path) -> Vec<String> {
    let mut v = Vec::new();
    let mut pendentes = vec![dir.to_path_buf()];
    while let Some(p) = pendentes.pop() {
        let filhos: Vec<_> = std::fs::read_dir(&p)
            .into_iter()
            .flatten()
            .flatten()
            .map(|e| e.path())
            .collect();
        v.extend(
            filhos
                .iter()
                .map(|c| c.strip_prefix(dir).unwrap().to_string_lossy().into_owned()),
        );
        pendentes.extend(filhos.into_iter().filter(|c| c.is_dir()));
    }
    v.sort();
    v
}

/// Limites pequenos, para os testes que precisam estourá-los.
pub(super) fn pequenos() -> Limites {
    Limites {
        zip: 10_000,
        entradas: 4,
        descompactado: 5_000,
        svg: 1_000,
    }
}

/// O mesmo zip importado com um limite no valor exato (aceito) e com um limite logo abaixo (recusado com o código dado); o segundo par é (limite aceito, limite recusado, código esperado).
pub(super) fn aceita_no_limite_e_recusa_abaixo(
    (d, z): (&Path, &[u8]),
    (aceito, recusado, codigo_esperado): (&Limites, &Limites, &str),
) {
    assert!(importar_zip_com(d, (z, aceito)).is_ok());
    let e = importar_zip_com(d, (z, recusado)).unwrap_err();
    assert_eq!(codigo(&e), codigo_esperado);
}

/// Um SVG que a limpeza recusa (tem `<script>`).
pub(super) const SVG_COM_SCRIPT: &str =
    r#"<svg xmlns="http://www.w3.org/2000/svg"><script>x</script></svg>"#;

/// Apaga o diretório de teste (e ignora se já não existe).
pub(super) fn limpar(d: &Path) {
    std::fs::remove_dir_all(d).ok();
}

/// Deixa a marca do tom ilegível (um diretório no lugar do arquivo: o erro não é "não existe").
pub(super) fn estraga_a_marca_do_tom(d: &Path, tom: &str) {
    std::fs::remove_file(d.join(format!("partituras/{tom}/.hinario"))).unwrap();
    std::fs::create_dir(d.join(format!("partituras/{tom}/.hinario"))).unwrap();
}

/// Grava um arquivo (caminho relativo ao diretório de teste).
pub(super) fn escrever(d: &Path, (relativo, conteudo): (&str, impl AsRef<[u8]>)) {
    std::fs::write(d.join(relativo), conteudo).unwrap();
}

/// Um conteúdo um byte maior que o limite de um SVG.
pub(super) fn svg_grande() -> Vec<u8> {
    vec![b'x'; (Limites::default().svg + 1) as usize]
}

/// A listagem esperada do diretório depois de instalar `arquivos` (nomes dentro de `partituras/<tom>/`) no tom dado.
pub(super) fn listagem(tom: &str, arquivos: &[&str]) -> Vec<String> {
    let mut v: Vec<String> = ["hinario.json", "partituras"]
        .iter()
        .map(|s| s.to_string())
        .collect();
    v.push(format!("partituras/{tom}"));
    v.push(format!("partituras/{tom}/.hinario"));
    v.extend(arquivos.iter().map(|a| format!("partituras/{tom}/{a}")));
    v
}

/// Um diretório com o hinário instalado e o zip dado já importado no tom Dó.
pub(super) fn dir_com_pacote(nome: &str, z: &[u8]) -> std::path::PathBuf {
    let d = dir_com_hinario(nome);
    importar_zip(&d, z).unwrap();
    d
}

/// Importa os arquivos dados (nome, conteúdo) num hinário novo, no tom Dó, e devolve o diretório e o resultado.
pub(super) fn importa_pacote(
    nome: &str,
    arquivos: &[(&str, &str)],
) -> (std::path::PathBuf, Importacao) {
    let d = dir_com_hinario(nome);
    let r = importar_zip(&d, &zip_de(arquivos)).unwrap();
    (d, r)
}

/// Um pacote em que um só hino é recusado: o que se importa e o que se espera.
pub(super) struct Caso<'a> {
    pub(super) nome: &'a str,
    pub(super) arquivos: &'a [(&'a str, &'a str)],
    /// Os hinos que ficam com partitura no tom Dó.
    pub(super) hinos: &'a [u32],
    /// O único hino recusado.
    pub(super) recusado: u32,
}

/// Importa o caso e confere os hinos aceitos e que só o hino `recusado` foi recusado; devolve o diretório e o motivo da recusa.
pub(super) fn importa_com_recusa(c: Caso) -> (std::path::PathBuf, String) {
    let (d, r) = importa_pacote(c.nome, c.arquivos);
    assert_eq!(r.pacote.partituras["do"], c.hinos);
    assert_eq!(r.recusadas.len(), 1, "{:?}", r.recusadas);
    assert_eq!(r.recusadas[0].numero, c.recusado);
    (d, r.recusadas[0].motivo.clone())
}

/// A leitura em tela larga cai no retrato (a paisagem não existe ou foi recusada).
pub(super) fn paisagem_cai_no_retrato(d: &Path, hino: u32) {
    assert_eq!(
        ler_partitura_do(d, (hino, true)).unwrap(),
        ler_partitura_do(d, (hino, false)).unwrap()
    );
}

/// A `i`-ésima recusa do resultado é a do hino `numero`, e o motivo traz `trecho`.
pub(super) fn recusada_com(r: &Importacao, (i, numero, trecho): (usize, u32, &str)) {
    assert_eq!(r.recusadas[i].numero, numero);
    assert!(r.recusadas[i].motivo.contains(trecho), "{:?}", r.recusadas);
}

/// Depois de uma importação recusada, só o `hinario.json` ficou no diretório (que é então apagado).
pub(super) fn nada_gravado(d: &Path) {
    assert_eq!(arquivos(d), ["hinario.json"]);
    limpar(d);
}

/// Os hinos com partitura no tom Dó, como o app os carrega do diretório.
pub(super) fn do_instalado(d: &Path) -> Vec<u32> {
    hinario::carregar(Some(d)).unwrap().partituras["do"].clone()
}
