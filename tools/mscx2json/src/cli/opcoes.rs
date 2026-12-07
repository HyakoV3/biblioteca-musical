//! As opções da linha de comando (ver `cli.rs`): a ajuda e a leitura dos argumentos.

use std::path::PathBuf;

pub(crate) const AJUDA: &str = "Uso: mscx2json [--nomes-originais] [--idioma pt-BR] [--correcoes correcoes.json] [--avisos avisos.txt] --id ID --nome NOME arquivo.mscx|pasta ... > hinario.json\n\
--idioma declara o idioma do conteúdo (título e letra) no hinário gerado.\n\
--correcoes aplica as correções explícitas da letra (formato em docs/correcoes-da-letra.md); cada uma vira um aviso.\n\
--avisos grava o relatório dos avisos por hino num arquivo (além do stderr); guarde-o fora do Git, como o hinário gerado.\n\
--nomes-originais mantém \"Parte I..IV\" em vez de Soprano/Contralto/Tenor/Baixo.\n\
Os arquivos devem se chamar hino-<número>.mscx; os demais são ignorados com um aviso.";

/// O que a linha de comando pediu.
pub(super) struct Opcoes {
    pub id: Option<String>,
    pub nome: Option<String>,
    pub entradas: Vec<PathBuf>,
    pub renomear: bool,
    pub idioma: Option<String>,
    pub arquivo_correcoes: Option<PathBuf>,
    pub arquivo_avisos: Option<PathBuf>,
    /// A ajuda foi pedida e já impressa.
    ajuda: bool,
}

/// O caminho que vem depois de `--avisos`. É a única opção que GRAVA: nunca sobre uma partitura de origem.
fn caminho_dos_avisos(it: &mut impl Iterator<Item = String>) -> Result<PathBuf, String> {
    let c = it
        .next()
        .filter(|c| !c.starts_with("--"))
        .ok_or("--avisos precisa do caminho do arquivo")?;
    let c = PathBuf::from(c);
    if c.extension().is_some_and(|x| x == "mscx") {
        return Err(format!(
            "--avisos não pode apontar para um .mscx: {}",
            c.display()
        ));
    }
    // Um relatório de uma execução anterior não pode ficar parecendo o desta.
    let _ = std::fs::remove_file(&c);
    Ok(c)
}

/// O caminho que vem depois de `--correcoes`.
fn caminho_das_correcoes(it: &mut impl Iterator<Item = String>) -> Result<PathBuf, String> {
    let c = it
        .next()
        .ok_or("--correcoes precisa do caminho do arquivo")?;
    Ok(PathBuf::from(c))
}

impl Opcoes {
    /// Os valores padrão: nenhuma opção dada e os nomes das vozes renomeados.
    fn padrao() -> Self {
        Opcoes {
            id: None,
            nome: None,
            entradas: vec![],
            renomear: true,
            idioma: None,
            arquivo_correcoes: None,
            arquivo_avisos: None,
            ajuda: false,
        }
    }

    /// Lê os argumentos. `None` quando o pedido era só a ajuda (já impressa): nada depois dela é lido.
    pub(super) fn ler(args: Vec<String>) -> Result<Option<Self>, String> {
        let mut o = Opcoes::padrao();
        let mut it = args.into_iter();
        while let Some(a) = it.next().filter(|_| !o.ajuda) {
            o.aplicar(a, &mut it)?;
        }
        Ok((!o.ajuda).then_some(o))
    }

    /// Aplica um argumento; os que levam valor tiram o seguinte de `it`.
    fn aplicar(&mut self, a: String, it: &mut impl Iterator<Item = String>) -> Result<(), String> {
        match a.as_str() {
            "--id" | "--nome" | "--idioma" => self.guardar(&a, it.next()),
            "--nomes-originais" => self.renomear = false,
            "--avisos" => self.arquivo_avisos = Some(caminho_dos_avisos(it)?),
            "--correcoes" => self.arquivo_correcoes = Some(caminho_das_correcoes(it)?),
            "-h" | "--ajuda" => {
                println!("{AJUDA}");
                self.ajuda = true;
            }
            _ => self.entradas.push(PathBuf::from(a)),
        }
        Ok(())
    }

    /// As opções que levam um valor texto.
    fn guardar(&mut self, opcao: &str, valor: Option<String>) {
        match opcao {
            "--id" => self.id = valor,
            "--nome" => self.nome = valor,
            _ => self.idioma = valor,
        }
    }
}
