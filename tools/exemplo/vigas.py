"""As vigas (`<beam>`) do MusicXML: colcheias e semicolcheias vizinhas no mesmo grupo de pulso se ligam."""
from __future__ import annotations

from fractions import Fraction

from .compassos import Peca, figuras


def _tipo_de_viga(p: Peca) -> str | None:
    """O tipo ("eighth" ou "16th") se a peça é uma nota de uma figura só que leva viga; senão None."""
    figs = figuras(p.dur)
    ok = p.evento.tipo == "n" and len(figs) == 1 and figs[0][0] in ("eighth", "16th")
    return figs[0][0] if ok else None


_GANCHOS = {True: "backward hook", False: "forward hook"}  # gancho da semicolcheia sem vizinha de 16th: para trás se há vizinho antes


def _chave_do_grupo(peca_e_tipo: tuple, grupo: Fraction):
    """A chave do grupo de pulso da peça (início // grupo), ou None se ela não leva viga."""
    peca, tipo = peca_e_tipo
    return (peca.inicio // grupo) if tipo else None


def _marca(antes: bool, depois: bool) -> str:
    return "continue" if antes and depois else ("end" if antes else "begin")


def _vigas_da_nota(tipo: str, vizinhos: tuple) -> str:
    """As marcas de viga de uma nota, dados os tipos dos vizinhos (antes, depois) do MESMO grupo de pulso (None se não há vizinho)."""
    antes, depois = vizinhos
    if antes is None and depois is None:
        return ""
    saida = f'<beam number="1">{_marca(antes is not None, depois is not None)}</beam>'
    if tipo != "16th":
        return saida
    liga_antes, liga_depois = antes == "16th", depois == "16th"
    if liga_antes or liga_depois:
        return saida + f'<beam number="2">{_marca(liga_antes, liga_depois)}</beam>'
    return saida + f'<beam number="2">{_GANCHOS[bool(antes)]}</beam>'


def _vigas(pecas: list[Peca], grupo: Fraction) -> list[str]:
    """Para cada peça, o XML das vigas: notas de colcheia e semicolcheia vizinhas no mesmo grupo de pulso."""
    tipos = [_tipo_de_viga(p) for p in pecas]
    chaves = [_chave_do_grupo(pt, grupo) for pt in zip(pecas, tipos)]
    return [_viga_da_peca((tipos, chaves), k) for k in range(len(tipos))]


def _viga_da_peca(grupos: tuple, k: int) -> str:
    """O XML das vigas da peça `k` (vazio se ela não leva viga); `grupos` = (tipos de viga, chaves de grupo de pulso) de todas as peças."""
    tipos = grupos[0]
    if not tipos[k]:
        return ""
    return _vigas_da_nota(tipos[k], (_vizinho(grupos, (k, k - 1)), _vizinho(grupos, (k, k + 1))))


def _vizinho(grupos: tuple, par: tuple) -> str | None:
    """O tipo de viga da peça `outro`, se ela existe e está no mesmo grupo de pulso que a `k` (`par` = (k, outro))."""
    tipos, chaves = grupos
    k, outro = par
    mesmo = 0 <= outro < len(tipos) and chaves[outro] == chaves[k]
    return tipos[outro] if mesmo else None
