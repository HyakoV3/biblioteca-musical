#!/usr/bin/env python3
"""Gera a partitura de cada hino em SVG (I-08): .mscx -> MusicXML (MuseScore 4) -> SVG (Verovio).

Uso:  python3 tools/gerar-partituras.py ENTRADA SAIDA [--aplicar] [--largura 700] [--largura-paisagem 1200] [--so-retrato] [--escala 40] [--musescore "CMD"] [--tempo 180]
Sem --aplicar (ou --apply) só SIMULA: lista o que seria gravado, sem MuseScore, sem Verovio e sem criar nada. Com --aplicar gera e grava.

ENTRADA  pasta com arquivos hino-<número>.mscx (os mesmos que o conversor lê).
SAIDA    pasta onde ficam, para cada hino, hino-<número>.svg (RETRATO) e hino-<número>-paisagem.svg (PAISAGEM), cada um com o seu .timemap.json (cria a pasta).

É uma ferramenta de geração, fora do app: precisa do MuseScore 4 e do pacote Python "verovio" (pip install verovio). O
resultado **não vai para o Git** (as partituras são do autor das transcrições, como as letras).

O MuseScore é procurado, nesta ordem: --musescore, a variável BM_MUSESCORE, os comandos mscore/musescore4/musescore
no PATH e o Flatpak org.musescore.MuseScore. `--musescore` aceita um texto (dividido como no shell) ou, repetido, um argumento por vez (caminho com espaço). Ele roda sem janela (QT_QPA_PLATFORM=offscreen), com limite de tempo por hino
(--tempo, em segundos). Se um hino falha, o motivo é impresso e o lote continua; o código de saída é 1 se algum falhou.

**Duas versões de cada partitura** (retrato e paisagem, porque as quebras de linha do SVG são fixas) e a página só, sem a letra: ver
tools/partituras/desenho.py, onde estão as medidas que levaram às larguras 700 e 1200.
"""
import sys
import tempfile
from pathlib import Path
from typing import NamedTuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
from aplicar import aplicar_ou_simular  # noqa: E402
from partituras.desenho import LARGURA_PAISAGEM, LARGURA_RETRATO, ErroHino, Lote, desenhar_versao, gerar_hino, opcoes_verovio  # noqa: E402,F401
from partituras.entrada import hinos_da_pasta, importar_verovio, inteiro_positivo, montar_parser, numero_do_hino  # noqa: E402,F401
from partituras.gravacao import simular, versoes  # noqa: E402
from partituras.musescore import achar_musescore  # noqa: E402
from partituras.relatorio import cabecalho, larguras, linha  # noqa: E402


class Rodada(NamedTuple):
    """O que a rodada reúne antes de gerar: a pasta de entrada, os (número, arquivo) dos hinos, o módulo verovio e a pasta de trabalho (criada na hora)."""
    entrada: Path
    hinos: list
    verovio: object
    trabalho: Path = None


def versoes_pedidas(a) -> list:
    """As versões a gerar segundo os argumentos: o retrato sempre, e a paisagem a menos que seja `--so-retrato`."""
    return versoes(a.largura, None if a.so_retrato else a.largura_paisagem)


def _tentar(lote: Lote, hino: tuple):
    """Gera o hino e imprime a sua linha da tabela. Devolve as medidas, ou [] (com o motivo no stderr) se ele falhou. Um hino ruim não para os outros."""
    try:
        medidas = gerar_hino(lote, hino)
    except ErroHino as e:
        print(f"{hino[0]:>5}  FALHOU: {e}", file=sys.stderr)
        return []
    print(linha(hino[0], medidas))
    return medidas


def processar(lote: Lote, hinos: list):
    """Gera todos os hinos, imprime a tabela e devolve (falhas, total de bytes de SVG). Um hino ruim não para os outros."""
    falhas = 0
    total = 0
    print(cabecalho(lote.versoes))
    for hino in hinos:
        medidas = _tentar(lote, hino)
        falhas += not medidas
        total += sum(svg for svg, _, _ in medidas)
    return falhas, total


def _gerar_em(a, rodada: Rodada) -> int:
    """Acha o MuseScore e gera os hinos na pasta de trabalho da rodada. Devolve o código de saída."""
    musescore = achar_musescore((rodada.entrada, rodada.trabalho), a.musescore)
    if musescore is None:
        print("erro: não achei o MuseScore (use --musescore ou instale o Flatpak org.musescore.MuseScore)", file=sys.stderr)
        return 2
    tk = rodada.verovio.toolkit()
    versoes_ = versoes_pedidas(a)
    print(f"verovio {tk.getVersion()}  escala={a.escala}  {larguras(versoes_)}")
    falhas, total = processar(Lote(tk, musescore, rodada.trabalho, a.saida.resolve(), a.escala, versoes_, a.tempo), rodada.hinos)
    print(f"{len(rodada.hinos) - falhas} de {len(rodada.hinos)} hinos; SVG somam {total:,} bytes")
    return 1 if falhas else 0


def gerar_tudo(a, rodada: Rodada) -> int:
    """Prepara a saída e a pasta de trabalho e gera os hinos. Devolve o código de saída."""
    a.saida.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="bm-partitura-") as t:
        return _gerar_em(a, rodada._replace(trabalho=Path(t)))


def _preparar(a):
    """A Rodada (sem pasta de trabalho), ou None se a entrada não tem hinos ou falta o Verovio (a mensagem de erro já saiu)."""
    entrada = a.entrada.resolve()
    hinos = hinos_da_pasta(entrada, a.entrada)
    verovio = importar_verovio() if hinos else None  # antes da simulação: importar não grava nada, e a simulação deve falhar onde a execução real falharia
    return Rodada(entrada, hinos, verovio) if verovio else None


def principal() -> int:
    a = montar_parser().parse_args()
    rodada = _preparar(a)
    if rodada is None:
        return 2
    if not a.aplicar:
        simular((a.entrada, a.saida), (rodada.hinos, versoes_pedidas(a)))
    if not aplicar_ou_simular(a.aplicar, f"gravaria os SVG e timemaps dos {len(rodada.hinos)} hino(s) em {a.saida}"):
        return 0
    return gerar_tudo(a, rodada)


if __name__ == "__main__":
    sys.exit(principal())
