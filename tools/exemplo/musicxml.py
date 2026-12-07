"""Escreve o MusicXML (sem letra) de um hino em quatro vozes: soprano e contralto na pauta de sol, tenor e baixo na de fá.

É a entrada do Verovio (via `tools/gerar-partituras.py`). Os compassos são os mesmos do .mscx (a ordem dos `g.measure` do SVG é a ordem
da lista `compassos` do hinário)."""
from __future__ import annotations

from fractions import Fraction
from xml.sax.saxutils import escape

from .compassos import Medida, Peca, figuras
from .lilypond import Evento
from .vigas import _vigas

DIVISOES = 8  # por semínima: dá para a menor figura usada (semicolcheia pontuada = 3/8 de semínima)
PAUTA_DA_VOZ = [1, 1, 2, 2]
HASTE_DA_VOZ = ["up", "down", "up", "down"]
CLAVES = ('<clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef>')


def _altura(e: Evento) -> str:
    alter = f"<alter>{e.alter}</alter>" if e.alter else ""
    return f"<pitch><step>{e.passo.upper()}</step>{alter}<octave>{e.oitava}</octave></pitch>"


def _liga(p: Peca, posicao: tuple) -> tuple[str, str]:
    """(elementos <tie>, notações <tied>) de uma figura; `posicao` = (k, total de figuras da peça)."""
    k, total = posicao
    fim = p.liga_de_antes or k > 0
    ini = k < total - 1 or p.liga_adiante
    tied = _marcas_de_liga("tied", (fim, ini))
    return _marcas_de_liga("tie", (fim, ini)), (f"<notations>{tied}</notations>" if tied else "")


def _marcas_de_liga(tag: str, extremos: tuple) -> str:
    """As marcas `stop` e `start` do elemento `tag`; `extremos` = (fim, ini)."""
    fim, ini = extremos
    return (f'<{tag} type="stop"/>' if fim else "") + (f'<{tag} type="start"/>' if ini else "")


def _figura_xml(p: Peca, ctx: tuple) -> str:
    """Uma figura do pedaço de evento; `ctx` = (voz, vigas, k, (tipo, pontos, valor), total de figuras)."""
    voz, vigas, k, (tipo, pontos, valor), total = ctx
    base = f"<duration>{int(valor * DIVISOES)}</duration>"
    escrita = f"<voice>{voz + 1}</voice><type>{tipo}</type>" + "<dot/>" * pontos
    if p.evento.tipo != "n":  # pausa (a invisível, `s`, não se imprime)
        invisivel = ' print-object="no"' if p.evento.tipo == "s" else ""
        return f"<note{invisivel}><rest/>{base}{escrita}<staff>{PAUTA_DA_VOZ[voz]}</staff></note>"
    tie, tied = _liga(p, (k, total))
    haste = f"<stem>{HASTE_DA_VOZ[voz]}</stem><staff>{PAUTA_DA_VOZ[voz]}</staff>"
    return f"<note>{_altura(p.evento)}{base}{tie}{escrita}{haste}{vigas if total == 1 else ''}{tied}</note>"


def _nota(p: Peca, lugar: tuple) -> str:
    """Um pedaço de evento (uma ou mais figuras, se a duração pedir mais de uma). `lugar` = (voz, vigas)."""
    voz, vigas = lugar
    figs = figuras(p.dur)
    return "".join(_figura_xml(p, (voz, vigas, k, fig, len(figs))) for k, fig in enumerate(figs))


def _atributos(ctx: dict) -> str:
    n, d = ctx["compasso"]
    return (f"<attributes><divisions>{DIVISOES}</divisions><key><fifths>{ctx['armadura']}</fifths></key>"
            f"<time><beats>{n}</beats><beat-type>{d}</beat-type></time><staves>2</staves>{CLAVES}</attributes>")


def _vozes_do_compasso(vozes: list[Medida], ctx: dict) -> str:
    corpo = ""
    for v, medida in enumerate(vozes):
        vigas = _vigas(medida.pecas, ctx["grupo"])
        corpo += "".join(_nota(p, (v, vigas[k])) for k, p in enumerate(medida.pecas))
        corpo += f"<backup><duration>{int(medida.usado * DIVISOES)}</duration></backup>" if v < len(vozes) - 1 else ""
    return corpo


def _compasso(posicao: tuple, ctx: dict) -> str:
    """O compasso `numero` com a medida de cada voz (`posicao` = (numero, vozes))."""
    numero, vozes = posicao
    implicito = ' implicit="yes"' if numero == 0 and vozes[0].usado != ctx["medida"] else ""
    return f'<measure number="{numero + 1}"{implicito}>{_atributos(ctx) if numero == 0 else ""}{_vozes_do_compasso(vozes, ctx)}</measure>'


def montar(pautas: list[list[Medida]], ctx: dict) -> str:
    """O MusicXML do hino (`ctx["hino"]`; `pautas`: as medidas de cada voz, na ordem soprano, contralto, tenor, baixo)."""
    compassos = "\n".join(_compasso((i, [p[i] for p in pautas]), ctx) for i in range(len(pautas[0])))
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<score-partwise version="3.1">\n'
            f"<work><work-title>{escape(ctx['hino']['titulo'])}</work-title></work>\n"
            '<part-list><score-part id="P1"><part-name print-object="no">Coro</part-name></score-part></part-list>\n'
            f'<part id="P1">\n{compassos}\n</part>\n</score-partwise>\n')
