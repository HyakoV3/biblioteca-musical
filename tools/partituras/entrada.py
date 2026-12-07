"""A linha de comando do gerador de partituras: os argumentos, os hinos da pasta de entrada e o Verovio."""
import argparse
import re
import sys
from pathlib import Path

from aplicar import flag_aplicar

from .desenho import LARGURA_PAISAGEM, LARGURA_RETRATO
from .musescore import TEMPO_LIMITE

NOME = re.compile(r"^hino-(\d+)\.mscx$")


def numero_do_hino(nome: str):
    """'hino-283.mscx' -> 283; qualquer outro nome -> None."""
    m = NOME.match(nome)
    return int(m.group(1)) if m else None


def inteiro_positivo(texto: str) -> int:
    """Para o argparse: --largura e --escala precisam ser inteiros maiores que zero."""
    try:
        valor = int(texto)
    except ValueError:
        raise argparse.ArgumentTypeError(f"'{texto}' não é um número inteiro") from None
    if valor <= 0:
        raise argparse.ArgumentTypeError(f"precisa ser maior que zero (veio {valor})")
    return valor


def montar_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(description="Gera a partitura (SVG) de cada hino-N.mscx.")
    ap.add_argument("entrada", type=Path)
    ap.add_argument("saida", type=Path)
    flag_aplicar(ap)
    ap.add_argument("--largura", type=inteiro_positivo, default=LARGURA_RETRATO, help=f"largura da página do RETRATO, em unidades do Verovio (padrão {LARGURA_RETRATO})")
    ap.add_argument("--largura-paisagem", type=inteiro_positivo, default=LARGURA_PAISAGEM, help=f"largura da página da PAISAGEM (padrão {LARGURA_PAISAGEM})")
    ap.add_argument("--so-retrato", action="store_true", help="não gera a versão de paisagem")
    ap.add_argument("--escala", type=inteiro_positivo, default=40, help="escala do Verovio, em %% (padrão 40)")
    ap.add_argument("--musescore", action="append", help='comando do MuseScore, por exemplo "flatpak run org.musescore.MuseScore"; com caminho com espaço, repita a opção, um argumento por vez')
    ap.add_argument("--tempo", type=inteiro_positivo, default=TEMPO_LIMITE, help=f"limite de segundos por hino no MuseScore (padrão {TEMPO_LIMITE})")
    return ap


def _hinos_no_diretorio(entrada: Path):
    """Os (número, arquivo) dos hino-<número>.mscx da pasta, fora de ordem."""
    numerados = ((numero_do_hino(p.name), p) for p in entrada.iterdir())
    return [(n, p) for n, p in numerados if n is not None]


def hinos_da_pasta(entrada: Path, como_dado: Path):
    """Os (número, arquivo) dos hino-<número>.mscx da pasta, em ordem; None (com a mensagem de erro) se a pasta não existe ou não tem nenhum."""
    if not entrada.is_dir():
        print(f"erro: {como_dado} não é uma pasta", file=sys.stderr)
        return None
    hinos = sorted(_hinos_no_diretorio(entrada))
    if not hinos:
        print(f"erro: nenhum hino-<número>.mscx em {como_dado}", file=sys.stderr)
        return None
    return hinos


def importar_verovio():
    """O módulo `verovio`, ou None (com a mensagem de erro) se não estiver instalado."""
    try:
        import verovio
    except ImportError:
        print("erro: falta o pacote Python 'verovio' (pip install verovio, de preferência num venv)", file=sys.stderr)
        return None
    return verovio
