"""Tipos e alturas do leitor de LilyPond: o erro de fonte, o evento, a voz, a duração e a altura de uma nota."""
from __future__ import annotations

from dataclasses import dataclass, field
from fractions import Fraction


class ErroFonte(Exception):
    """A fonte tem algo que este leitor não entende (ou as vozes não fecham)."""


PASSO = {"c": 0, "d": 2, "e": 4, "f": 5, "g": 7, "a": 9, "b": 11}
@dataclass
class Evento:
    inicio: Fraction  # em fração de semibreve, como o LilyPond escreve as durações
    dur: Fraction
    tipo: str  # "n" nota, "r" pausa, "s" espaço (pausa invisível)
    passo: str = ""
    alter: int = 0
    oitava: int = 0  # científica: o dó central é 4
    tie: bool = False
    sl_i: bool = False
    sl_f: bool = False
    melisma: bool = False
    ligada_a_seguinte: bool = False

    @property
    def midi(self) -> int | None:
        if self.tipo != "n":
            return None
        return 12 * (self.oitava + 1) + PASSO[self.passo] + self.alter


@dataclass
class Voz:
    eventos: list[Evento]
    compasso: tuple[int, int] | None = None
    armadura: tuple[str, str] | None = None
    anacruse: Fraction | None = None
    total: Fraction = Fraction(0)
    extra: dict = field(default_factory=dict)


def duracao(num: str, pontos: str) -> Fraction:
    base = Fraction(1, int(num))
    return base + sum((base / 2**k for k in range(1, len(pontos) + 1)), Fraction(0))


_ALTERACOES = {"": 0, "is": 1, "isis": 2, "es": -1, "s": -1, "as": -1, "eses": -2}  # sufixo do nome -> alteração em semitons


def altura(nome: str, marcas: str) -> tuple[str, int, int]:
    """(passo, alteração, oitava científica) de um nome do LilyPond; `c` sem marca é o dó 3."""
    if nome[1:] not in _ALTERACOES:
        raise ErroFonte(f"alteração desconhecida: {nome[1:]}")
    return nome[0], _ALTERACOES[nome[1:]], 3 + marcas.count("'") - marcas.count(",")


def armadura_em_numero(nome: str, modo: str) -> int:
    """Sustenidos (+) ou bemóis (-) do tom."""
    maior = {"c": 0, "g": 1, "d": 2, "a": 3, "e": 4, "b": 5, "fis": 6, "cis": 7, "f": -1, "bes": -2, "ees": -3, "aes": -4, "des": -5, "ges": -6, "ces": -7}
    menor = {"a": 0, "e": 1, "b": 2, "fis": 3, "cis": 4, "gis": 5, "dis": 6, "ais": 7, "d": -1, "g": -2, "c": -3, "f": -4, "bes": -5, "ees": -6, "aes": -7}
    return (maior if modo == "major" else menor)[nome]
