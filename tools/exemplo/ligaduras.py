"""Ligaduras de prolongamento e arcos de frase: decide quais notas se prendem à seguinte e quais são melisma."""
from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .lilypond import Evento


def resolver_ligaduras(eventos: list[Evento]) -> None:
    """Um arco entre duas notas de MESMA altura vale como ligadura de prolongamento; entre alturas diferentes, as notas sob o arco são melisma."""
    aberto = None
    for k, e in _notas(eventos):
        e.ligada_a_seguinte = e.tie and k + 1 < len(eventos)
        # Fecha antes de abrir: uma nota `)(` encerra o arco anterior e já começa o seguinte.
        if e.sl_f and aberto is not None:
            _fechar_arco(eventos, aberto, k)
            aberto = None
        if e.sl_i:
            aberto = k


def _notas(eventos: list[Evento]):
    """(posição, evento) só dos eventos que são nota."""
    return ((k, e) for k, e in enumerate(eventos) if e.tipo == "n")


def _fechar_arco(eventos: list[Evento], a: int, k: int) -> None:
    if a == k:
        return
    if k == a + 1 and eventos[a].midi == eventos[k].midi:
        eventos[a].ligada_a_seguinte = True
        return
    for x in eventos[a + 1 : k + 1]:
        x.melisma = True
