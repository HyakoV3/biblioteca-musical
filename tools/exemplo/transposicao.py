"""`\\transpose de para { ... }` no meio de uma voz do LilyPond: reescreve as notas (e o nome do tom depois de `\\key`, lido como nota)."""
from __future__ import annotations

import re
from typing import NamedTuple

from .lilypond_tipos import PASSO, ErroFonte, altura
from .lilypond_texto import _bloco

LETRAS = "cdefgab"
Nota = tuple  # (letra, alteração, oitava científica)
Par = tuple  # (de, para): nomes de nota simples, como `ees` e `d`
_NOME_NOTA = re.compile(r"(\\key\s+)([a-g])(isis|eses|ses|is|es|s|as)?\b|\\[A-Za-z]+|\"[^\"]*\"|(?<![A-Za-z\\])([a-g])(isis|eses|ses|is|es|s|as)?(?![A-Za-z])([',]*)")
_PAR = re.compile(r"([a-g])(isis|eses|ses|is|es|s|as)?([',]*)")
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


def _sufixo(alter: int) -> str:
    if alter not in _SUFIXO:
        raise ErroFonte(f"\\transpose leva a nota a {alter:+d} semitons de alteração, que este leitor não escreve")
    return _SUFIXO[alter]


def _reescrever(m: re.Match, desvio: Desvio) -> str:
    if m[2]:  # a tônica depois de `\key`: sem marca de oitava
        nova, alter, _ = _mover(altura(m[2] + (m[3] or ""), ""), desvio)
        return m[1] + nova + _sufixo(alter)
    if not m[4]:
        return m[0]  # comando ou texto entre aspas
    nova, alter, oitava = _mover(altura(m[4] + (m[5] or ""), m[6]), desvio)
    return nova + _sufixo(alter) + ("'" * (oitava - 3) or "," * (3 - oitava))


def transpor_texto(corpo: str, par: Par) -> str:
    """O trecho com as notas já movidas, como se `\\transpose` (de, para) tivesse sido aplicado."""
    desvio = _desvio(*par)
    return _NOME_NOTA.sub(lambda m: _reescrever(m, desvio), corpo)


def transposicoes_internas(definicao: str) -> str:
    """Resolve os `\\transpose de para { ... }` que sobraram no texto da voz (o que abre a voz só é aceito por `_oitavas_da_transposicao` se mover oitavas inteiras)."""
    achou = _TRANSPOSE.search(definicao)
    while achou:
        corpo, fim = _bloco(definicao, achou.end() - 1)
        definicao = definicao[: achou.start()] + " " + transpor_texto(corpo, achou.groups()) + " " + definicao[fim:]
        achou = _TRANSPOSE.search(definicao)
    return definicao
