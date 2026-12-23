//! As partituras (SVG) do pacote de exemplo, embutidas no binário junto do `exemplo/hinario.json`.
//!
//! São as de `exemplo/partituras/` (geradas das edições de domínio público do Mutopia por `tools/gerar-exemplo.py` do repositório de pacotes; ver
//! docs/licencas-de-terceiros.md). Servem só enquanto o app mostra o exemplo (nenhum hinário instalado): com um hinário instalado, as
//! partituras vêm do disco (`pacote.rs`). Cada uma passa pela MESMA limpeza (`svg::limpar`) das partituras instaladas, a cada leitura.

use crate::hinario::erro;
use crate::{pacote, svg};

/// Os SVG de `exemplo/partituras/` (`hino-N.svg` e `hino-N-paisagem.svg`) num zip comprimido que o `build.rs` monta: em texto puro eles
/// ocupavam ~0,87 MB por arquitetura no APK, que guarda a biblioteca nativa sem compressão (I-45).
const ZIP: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/exemplo_partituras.zip"));

/// Os números dos hinos do exemplo, cada um com retrato e paisagem no `ZIP`.
const NUMEROS: [u32; 5] = [1, 2, 3, 4, 5];

/// O texto do SVG `nome` do `ZIP`, como foi gravado em `exemplo/partituras/`.
fn descomprimir(nome: &str) -> Result<String, String> {
    use std::io::Read;
    let falha = |e: &dyn std::fmt::Display| format!("{nome}: {e}");
    let mut zip = zip::ZipArchive::new(std::io::Cursor::new(ZIP)).map_err(|e| falha(&e))?;
    let mut svg = String::new();
    zip.by_name(nome)
        .map_err(|e| falha(&e))?
        .read_to_string(&mut svg)
        .map_err(|e| falha(&e))?;
    Ok(svg)
}

/// Os números dos hinos do exemplo que têm partitura embutida, em ordem.
pub fn numeros() -> Vec<u32> {
    NUMEROS.to_vec()
}

/// As partituras embutidas do exemplo, no formato do `Pacote.partituras` (por tom): são o tom Dó.
pub fn por_tom() -> std::collections::BTreeMap<String, Vec<u32>> {
    std::collections::BTreeMap::from([(pacote::TOM_PADRAO.to_string(), numeros())])
}

/// O SVG (limpo) do hino `numero`, na versão da tela (`paisagem` pede a larga). Hino sem partitura embutida: erro `sem_partitura`.
pub fn ler(numero: u32, paisagem: bool) -> Result<String, String> {
    if !NUMEROS.contains(&numero) {
        return Err(erro("sem_partitura", &[numero.to_string()]));
    }
    let nome = if paisagem {
        format!("hino-{numero}-paisagem.svg")
    } else {
        format!("hino-{numero}.svg")
    };
    let invalida = |motivo| erro("partitura_invalida", &[numero.to_string(), motivo]);
    let bruto = descomprimir(&nome).map_err(invalida)?;
    svg::limpar(&bruto).map_err(invalida)
}

/// A partitura que o comando `ler_partitura` entrega: sem hinário instalado (`hinario.json` ausente em `dir`) vale a embutida do exemplo; com
/// hinário instalado, só a do disco (a embutida não vaza para o hino de mesmo número de outro hinário).
pub fn ler_partitura_do_app(
    destino: pacote::Destino,
    (numero, paisagem): (u32, bool),
) -> Result<String, String> {
    if destino.dir.join("hinario.json").is_file() {
        return pacote::ler_partitura(destino, (numero, paisagem));
    }
    // O exemplo só tem o tom Dó; os outros tons dão o mesmo erro do caminho instalado.
    pacote::conferir_tom(destino.tom)?;
    if destino.tom != pacote::TOM_PADRAO {
        return Err(erro("sem_partitura", &[numero.to_string()]));
    }
    ler(numero, paisagem)
}

#[cfg(test)]
mod testes {
    use super::*;
    use crate::pacote::Destino;

    #[test]
    fn as_cinco_partituras_passam_na_limpeza_nas_duas_versoes() {
        assert_eq!(numeros(), [1, 2, 3, 4, 5]);
        for n in numeros() {
            for paisagem in [false, true] {
                let svg = ler(n, paisagem)
                    .unwrap_or_else(|e| panic!("hino {n} (paisagem: {paisagem}): {e}"));
                assert!(
                    svg.starts_with("<svg") && svg.contains("class=\"measure\""),
                    "hino {n}"
                );
            }
        }
    }

    #[test]
    fn o_zip_embutido_tem_exatamente_os_svg_da_pasta_sem_mudar_um_byte() {
        let pasta = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("exemplo/partituras");
        let mut na_pasta: Vec<String> = std::fs::read_dir(&pasta)
            .unwrap()
            .map(|e| e.unwrap().file_name().into_string().unwrap())
            .filter(|n| n.ends_with(".svg"))
            .collect();
        na_pasta.sort();
        let mut esperados: Vec<String> = NUMEROS
            .iter()
            .flat_map(|n| [format!("hino-{n}.svg"), format!("hino-{n}-paisagem.svg")])
            .collect();
        esperados.sort();
        assert_eq!(na_pasta, esperados);
        for nome in &na_pasta {
            let original = std::fs::read_to_string(pasta.join(nome)).unwrap();
            assert!(descomprimir(nome).unwrap() == original, "{nome}");
        }
        assert!(
            ZIP.len() < 200_000,
            "o zip deveria estar comprimido: {} bytes",
            ZIP.len()
        );
    }

    #[test]
    fn as_notas_levam_o_tempo_que_o_karaoke_le() {
        let svg = ler(1, false).unwrap();
        assert!(svg.contains("class=\"note\" data-t=\"") && svg.contains(" data-f=\""));
    }

    #[test]
    fn hino_sem_partitura_embutida_e_erro_de_sem_partitura() {
        let e = ler(6, false).unwrap_err();
        assert!(e.contains("sem_partitura"), "{e}");
    }

    #[test]
    fn so_sem_hinario_instalado_a_partitura_vem_do_exemplo() {
        let d = std::env::temp_dir().join(format!("bm_exemplo_{}", std::process::id()));
        std::fs::remove_dir_all(&d).ok();
        std::fs::create_dir_all(&d).unwrap();
        assert!(
            ler_partitura_do_app(Destino { dir: &d, tom: "do" }, (1, true))
                .unwrap()
                .starts_with("<svg")
        );
        let e = ler_partitura_do_app(
            Destino {
                dir: &d,
                tom: "../x",
            },
            (1, false),
        )
        .unwrap_err();
        assert!(e.contains("tom_invalido"), "{e}");
        let e = ler_partitura_do_app(
            Destino {
                dir: &d,
                tom: "sib",
            },
            (1, false),
        )
        .unwrap_err();
        assert!(e.contains("sem_partitura"), "{e}");
        std::fs::write(d.join("hinario.json"), "{}").unwrap();
        let e = ler_partitura_do_app(Destino { dir: &d, tom: "do" }, (1, false)).unwrap_err();
        assert!(e.contains("sem_partitura"), "{e}");
        std::fs::remove_dir_all(&d).ok();
    }

    #[test]
    fn o_exemplo_carregado_lista_as_partituras_embutidas() {
        let p = crate::hinario::carregar(None).unwrap();
        assert!(p.exemplo && p.partituras["do"] == numeros());
    }
}
