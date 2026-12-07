"""O desenho de um hino: .mscx -> MusicXML (MuseScore) -> uma ou mais versões em SVG (Verovio), gravadas por inteiro ou nenhuma.

**Duas versões de cada partitura.** O SVG é pré-desenhado, então as quebras de linha são FIXAS: ele não reorganiza os compassos quando a
tela gira. Por isso saem duas versões, e o app escolhe pela tela. Medido nos 5 hinos de amostra (média de compassos por linha, e o
tamanho da nota em px por unidade do desenho):

    largura  compassos/linha  nota em retrato (380 px)  nota em paisagem (760 px)
      500          1,08              1,90                      3,80   <- "cortando": quase 1 compasso por linha
      700          1,62              1,36                      2,71   <- RETRATO (celular em pé)
     1200          3,23              0,79                      1,58   <- PAISAGEM (celular deitado, tablet, computador)

Cada SVG sai numa **página só**, que termina onde acaba a música, com viewBox (escala com a largura do contêiner), **sem a letra**: a
letra cantada tem a aba Letra, e na partitura só atrapalha. O timemap guarda o instante de cada nota e compasso, para o karaokê na
partitura (I-12, fase B); há um por versão, porque os ids das notas mudam a cada desenho.
"""
import gzip
import json
from dataclasses import dataclass
from pathlib import Path

from .gravacao import apagar_versoes_nao_pedidas, gravar
from .marcacao import marcar_notas
from .musescore import TEMPO_LIMITE, Comando, mscx_para_musicxml
from .musicxml import numerar_anacruse, remover_andamento, remover_letra
from .tempos import tempos_do_desenho

# Larguras de página, em unidades do Verovio (ver o texto no começo do arquivo).
LARGURA_RETRATO = 700
LARGURA_PAISAGEM = 1200


class ErroHino(Exception):
    """Um hino que não deu certo; a mensagem diz o porquê e o lote continua."""


@dataclass(frozen=True)
class Lote:
    """O que vale para todos os hinos da rodada: o Verovio, o MuseScore, as pastas e as versões a gerar."""
    tk: object
    musescore: list
    trabalho: Path
    saida: Path
    escala: int
    versoes: list
    tempo: int = TEMPO_LIMITE


@dataclass(frozen=True)
class Pagina:
    """Uma versão a desenhar: o MusicXML do hino, a largura da página e o sufixo do nome do arquivo ('' no retrato)."""
    texto: str
    largura: int
    sufixo: str


def opcoes_verovio(largura: int, escala: int) -> dict:
    """As opções do Verovio. As de saída do SVG importam para o app (ver src-tauri/src/svg.rs, que só aceita o que sai daqui)."""
    return {
        "pageWidth": largura,
        "pageHeight": 60000,
        "adjustPageHeight": True,  # a página termina onde acaba a música
        "scale": escala,
        "breaks": "auto",
        "svgViewBox": True,  # o SVG escala com o contêiner
        "svgRemoveXlink": True,  # href em vez de xlink:href (o app recusa xlink)
        # Por padrão cada SVG leva a fonte Leipzig inteira embutida (58 KB em base64, num @font-face com url(data:...)), igual em
        # todos os hinos. O app traz a fonte uma vez só; o SVG fica sem ela (e sem nenhum url(), que o app recusa).
        "smuflTextFont": "none",
        "svgFormatRaw": True,  # sem indentação: o arquivo cai para menos da metade
        "header": "none",
        "footer": "none",
    }


def _rotulo(sufixo: str) -> str:
    """' (paisagem)' para a versão de paisagem; nada para o retrato. Entra nas mensagens de erro."""
    return f" ({sufixo.strip('-')})" if sufixo else ""


def desenhar_versao(lote: Lote, pagina: Pagina) -> tuple:
    """Desenha uma versão do hino no Verovio e devolve (bytes do SVG já com os tempos, bytes do timemap) ou levanta ErroHino."""
    tk = lote.tk
    tk.setOptions(opcoes_verovio(pagina.largura, lote.escala))
    if not tk.loadData(pagina.texto):
        raise ErroHino(f"o Verovio não leu o MusicXML{_rotulo(pagina.sufixo)}")
    if tk.getPageCount() != 1:
        raise ErroHino(f"saiu em {tk.getPageCount()} páginas (esperava 1){_rotulo(pagina.sufixo)}")
    svg_texto = tk.renderToSVG(1)
    mapa = tk.renderToTimemap({"includeMeasures": True, "includeRests": True})
    svg_texto, _ = marcar_notas(svg_texto, tempos_do_desenho(tk, (svg_texto, mapa)))
    return svg_texto.encode("utf-8"), json.dumps(mapa, separators=(",", ":")).encode("utf-8")


def _desenhar_todas(lote: Lote, texto: str) -> dict:
    """Desenha todas as versões do lote e devolve sufixo -> (bytes do SVG, bytes do timemap). Levanta ErroHino se alguma falhar."""
    return {sufixo: desenhar_versao(lote, Pagina(texto, largura, sufixo)) for sufixo, largura in lote.versoes}


def _arquivos_e_medidas(n: int, desenhos: dict) -> tuple:
    """Os arquivos a gravar (nome -> bytes) e, por versão, (bytes do SVG, bytes comprimidos, bytes do timemap)."""
    arquivos, medidas = {}, []
    for sufixo, (svg, tempo_json) in desenhos.items():
        arquivos[f"hino-{n}{sufixo}.svg"] = svg
        arquivos[f"hino-{n}{sufixo}.timemap.json"] = tempo_json
        medidas.append((len(svg), len(gzip.compress(svg, 9)), len(tempo_json)))
    return arquivos, medidas


def _musicxml_limpo(xml: Path) -> str:
    """O MusicXML que o MuseScore gerou, sem a letra e o andamento, e com a anacruse numerada."""
    return numerar_anacruse(remover_andamento(remover_letra(xml.read_text(encoding="utf-8"))))


def gerar_hino(lote: Lote, hino: tuple):
    """Gera os arquivos de um hino (todas as versões); `hino` = (número, arquivo .mscx). Devolve, por versão, (bytes do SVG, bytes comprimidos,
    bytes do timemap), ou levanta ErroHino. Nada é gravado se alguma versão falhar em ser DESENHADA (o MuseScore ou o Verovio falhando): o hino
    sai inteiro ou não sai. As versões que NESTA rodada não foram pedidas (`--so-retrato`) são apagadas da pasta de saída, para não sobrar uma
    paisagem de uma rodada anterior ao lado de um retrato novo."""
    n, mscx = hino
    xml = lote.trabalho / f"hino-{n}.musicxml"
    motivo = mscx_para_musicxml(Comando(lote.musescore, lote.tempo), (mscx, xml))
    if motivo:
        raise ErroHino(motivo)
    try:
        arquivos, medidas = _arquivos_e_medidas(n, _desenhar_todas(lote, _musicxml_limpo(xml)))
        gravar(lote.saida, arquivos)
        apagar_versoes_nao_pedidas(lote.saida, (n, lote.versoes))
    except (OSError, UnicodeError) as e:
        raise ErroHino(f"{type(e).__name__}: {e}") from e
    return medidas
