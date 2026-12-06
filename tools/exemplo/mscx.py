"""Escreve o MuseScore (XML, formato do 3) mínimo que `tools/mscx2json` entende."""
from __future__ import annotations

from xml.sax.saxutils import escape

from .compassos import Medida, Peca, figuras

LIGA_INICIO = '<Spanner type="Tie"><Tie/><next><location><fractions>1/4</fractions></location></next></Spanner>'
LIGA_FIM = '<Spanner type="Tie"><prev><location><fractions>-1/4</fractions></location></prev></Spanner>'


def _ligacao(p: Peca, posicao: tuple) -> str:
    k, total = posicao
    inicio = LIGA_INICIO if (k < total - 1 or p.liga_adiante) else ""
    return inicio + (LIGA_FIM if (p.liga_de_antes or k > 0) else "")


def _pontos(pontos: int) -> str:
    return "<dots>1</dots>" if pontos else ""


def _figura(p: Peca, letra: str) -> str:
    partes = figuras(p.dur)
    if p.evento.tipo != "n":
        return "".join(f"<Rest><durationType>{tipo}</durationType>{_pontos(pontos)}</Rest>" for tipo, pontos, _ in partes)
    notas = (f"<Chord>{letra * (k == 0)}<durationType>{tipo}</durationType>{_pontos(pontos)}"
             f"<Note>{_ligacao(p, (k, len(partes)))}<pitch>{p.evento.midi}</pitch></Note></Chord>" for k, (tipo, pontos, _) in enumerate(partes))
    return "".join(notas)


def _cabecalho(idx: int, ctx: dict) -> str:
    n, d = ctx["compasso"]
    cab = f"<KeySig><accidental>{ctx['armadura']}</accidental></KeySig><TimeSig><sigN>{n}</sigN><sigD>{d}</sigD></TimeSig>"
    return cab + (f"<Tempo><tempo>{ctx['andamento'] / 60:.6f}</tempo></Tempo>" if idx == 0 else "")


def _pecas(alvo: tuple, ctx: dict) -> str:
    """As figuras da medida; só a pauta 0 (o soprano) leva a letra e as respirações. `alvo` = (idx, medida)."""
    idx, m = alvo
    corpo = ""
    for p in m.pecas:
        corpo += _figura(p, ctx["letras"].get(id(p), "") if idx == 0 else "")
        corpo += "<Breath/>" if idx == 0 and id(p) in ctx["fins"] else ""
    return corpo


def _medida(posicao: tuple, ctx: dict) -> str:
    """A medida `m`, a `i` da pauta `idx` (`posicao` = (i, idx, m))."""
    i, idx, m = posicao
    corpo = _pecas((idx, m), ctx)
    tam = "" if m.usado == ctx["medida"] else f' len="{m.usado.numerator}/{m.usado.denominator * 4}"'
    return f"      <Measure{tam}><voice>{_cabecalho(idx, ctx) if i == 0 else ''}{corpo}</voice></Measure>"


def _pauta(pauta: tuple, ctx: dict) -> str:
    """A pauta `idx` com suas medidas (`pauta` = (idx, medidas))."""
    idx, medidas = pauta
    linhas = [_medida((i, idx, m), ctx) for i, m in enumerate(medidas)]
    return f'    <Staff id="{idx + 1}">\n' + "\n".join(linhas) + "\n    </Staff>"


def montar(pautas: list[list[Medida]], ctx: dict) -> str:
    """O .mscx do hino (`ctx["hino"]`): uma pauta por voz, com título, letrista e compositor como textos de moldura."""
    hino = ctx["hino"]
    nomes = ctx["nomes"]
    partes = "\n".join(f'    <Part><Staff id="{i + 1}"/><trackName>{nomes[i]}</trackName></Part>' for i in range(len(pautas)))
    moldura = "".join(f"<Text><style>{e}</style><text>{escape(hino[c])}</text></Text>" for e, c in (("Title", "titulo"), ("Lyricist", "letrista"), ("Composer", "compositor")))
    corpo = "\n".join(_pauta((i, p), ctx) for i, p in enumerate(pautas))
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<museScore version="3.02">\n  <Score>\n    <Division>480</Division>\n'
            f'    <metaTag name="workTitle">{escape(hino["titulo"])}</metaTag>\n{partes}\n    <VBox>{moldura}</VBox>\n{corpo}\n  </Score>\n</museScore>\n')
