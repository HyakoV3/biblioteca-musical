"""`\\transpose de para { ... }` no meio de uma voz do LilyPond: reescreve as notas (e o nome do tom depois de `\\key`, lido como nota)."""
from __future__ import annotations

import re
from typing import NamedTuple

from .lilypond_tipos import PASSO, ErroFonte, altura
from .lilypond_texto import _bloco

LETRAS = "cdefgab"
Nota = tuple  # (letra, alteração, oitava científica)
Par = tuple  # (de, para): nomes de nota simples, como `ees` e `d`
_NOME_NOTA = re.compile(r"\\[A-Za-z]+|\"[^\"]*\"|(?<![A-Za-z\\])([a-g])(isis|eses|is|es|s|as)?(?![A-Za-z])([',]*)")
_PAR = re.compile(r"([a-g])(isis|eses|is|es|s|as)?([',]*)")
_TRANSPOSE = re.compile(r"\\transpose\s+(\S+)\s+(\S+)\s*\{")
_SUFIXO = {0: "", 1: "is", 2: "isis", -1: "es", -2: "eses"}


class Desvio(NamedTuple):
    graus: int  # passos da escala (letras)
    semitons: int


def _desvio(de: str, para: str) -> Desvio:
    """O intervalo de `de` até `para` (nomes de nota simples, como `ees` e `d`)."""
    achados = [_PAR.fullmatch(x) for x in (de, para)]
    if not all(achados):
        raise ErroFonte(f"\\transpose não suportado: {de} {para}")
    (la, aa, oa), (lb, ab, ob) = (altura(a[1] + (a[2] or ""), a[3]) for a in achados)
    return Desvio(7 * (ob - oa) + LETRAS.index(lb) - LETRAS.index(la), 12 * (ob - oa) + PASSO[lb] + ab - PASSO[la] - aa)


def _mover(nota: Nota, desvio: Desvio) -> Nota:
    """(letra, alteração, oitava científica) de uma nota movida pelo desvio."""
    letra, alter, oitava = nota
    grau = 7 * oitava + LETRAS.index(letra) + desvio.graus
    nova, nova_oitava = LETRAS[grau % 7], grau // 7
    natural = 12 * (nova_oitava + 1) + PASSO[nova]
    return nova, 12 * (oitava + 1) + PASSO[letra] + alter + desvio.semitons - natural, nova_oitava


def _reescrever(m: re.Match, desvio: Desvio) -> str:
    if not m[1]:
        return m[0]  # comando ou texto entre aspas
    nova, alter, oitava = _mover(altura(m[1] + (m[2] or ""), m[3]), desvio)
    return nova + _SUFIXO[alter] + ("'" * (oitava - 3) or "," * (3 - oitava))


def transpor_texto(corpo: str, par: Par) -> str:
    """O trecho com as notas já movidas, como se `\\transpose` (de, para) tivesse sido aplicado."""
    desvio = _desvio(*par)
    return _NOME_NOTA.sub(lambda m: _reescrever(m, desvio), corpo)


def transposicoes_internas(definicao: str) -> str:
    """Resolve os `\\transpose de para { ... }` que sobraram no texto da voz (o que a abre é tratado por `_oitavas_da_transposicao`)."""
    achou = _TRANSPOSE.search(definicao)
    while achou:
        corpo, fim = _bloco(definicao, achou.end() - 1)
        definicao = definicao[: achou.start()] + " " + transpor_texto(corpo, achou.groups()) + " " + definicao[fim:]
        achou = _TRANSPOSE.search(definicao)
    return definicao
