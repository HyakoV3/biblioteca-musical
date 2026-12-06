"""Ligaduras de prolongamento e arcos de frase: decide quais notas se prendem à seguinte e quais são melisma."""
from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .lilypond import Evento


def resolver_ligaduras(eventos: list[Evento]) -> None:
    """Um arco entre duas notas de MESMA altura vale como ligadura de prolongamento; entre alturas diferentes, as notas sob o arco são melisma."""
    aberto = None
    for k, e in [(k, e) for k, e in enumerate(eventos) if e.tipo == "n"]:
        aberto = _ligar_nota(eventos, (k, aberto))


def _ligar_nota(eventos: list[Evento], estado: tuple) -> int | None:
    """Resolve a nota `k` e devolve o início do arco aberto depois dela (None se não há). `estado` = (k, arco aberto até aqui)."""
    k, aberto = estado
    e = eventos[k]
    e.ligada_a_seguinte = e.tie and k + 1 < len(eventos)
    # Fecha antes de abrir: uma nota `)(` encerra o arco anterior e já começa o seguinte.
    if e.sl_f and aberto is not None:
        _fechar_arco(eventos, (aberto, k))
        aberto = None
    return k if e.sl_i else aberto


def _fechar_arco(eventos: list[Evento], arco: tuple) -> None:
    """Fecha o arco entre as notas `a` e `k`; `arco` = (a, k)."""
    a, k = arco
    if a == k:
        return
    if k == a + 1 and eventos[a].midi == eventos[k].midi:
        eventos[a].ligada_a_seguinte = True
        return
    for x in eventos[a + 1 : k + 1]:
        x.melisma = True
