"""Texto do LilyPond: tira comentários e `\\markup`, acha blocos `{ ... }`, as variáveis `nome = { ... }` e a transposição de oitavas."""
from __future__ import annotations

import re
from itertools import accumulate

from .lilypond_tipos import ErroFonte, altura


def _limpar(texto: str) -> str:
    texto = re.sub(r"%\{.*?%\}", " ", texto, flags=re.S)
    return re.sub(r"%[^\n]*", " ", texto)


def _bloco(texto: str, abre: int) -> tuple[str, int]:
    """Conteúdo do bloco `{ ... }` que abre em `abre` e o índice logo depois do fecha."""
    niveis = list(accumulate((c == "{") - (c == "}") for c in texto[abre:]))
    if 0 not in niveis:
        raise ErroFonte("chave sem fechar")
    fecha = abre + niveis.index(0)  # o nível só chega a 0 num `}`: o bloco abre num `{` (nível 1)
    return texto[abre + 1 : fecha], fecha + 1


def _tirar_markup(corpo: str) -> str:
    """Remove `_\\markup { ... }` (texto solto sobre a nota, sem som)."""
    achou = re.search(r"[_^-]?\\markup\s*\{", corpo)
    while achou:
        _, fim = _bloco(corpo, achou.end() - 1)
        corpo = corpo[: achou.start()] + " " + corpo[fim:]
        achou = re.search(r"[_^-]?\\markup\s*\{", corpo)
    return corpo


def variaveis(texto: str) -> dict[str, str]:
    """`nome = [\\transpose x y] { ... }` de nível mais externo."""
    texto = _limpar(texto)
    achados = {}
    for m in re.finditer(r"(?m)^\s*([A-Za-z]+)\s*=\s*(\\transpose\s+\S+\s+\S+\s*)?\{", texto):
        corpo, _ = _bloco(texto, m.end() - 1)
        achados[m.group(1)] = (m.group(2) or "") + "{" + corpo + "}"
    return achados


def _par_de_alturas(m: re.Match) -> tuple[tuple, tuple]:
    pares = [re.fullmatch(r"([a-g])([',]*)", g) for g in m.groups()]
    if not all(pares):
        raise ErroFonte(f"\\transpose não suportado: {m.group(1)} {m.group(2)}")
    return altura(*pares[0].groups()), altura(*pares[1].groups())


def _oitavas_da_transposicao(definicao: str) -> tuple[int, str]:
    """Quantas oitavas `\\transpose x y` sobe, e o texto depois do `{` que o abre."""
    m = re.match(r"\s*\\transpose\s+(\S+)\s+(\S+)\s*\{", definicao)
    if not m:
        return 0, definicao
    a, b = _par_de_alturas(m)
    if a[:2] != b[:2]:
        raise ErroFonte("\\transpose só pode mover oitavas inteiras")
    return b[2] - a[2], definicao[m.end() - 1 :]
