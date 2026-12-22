"""Leitura de um subconjunto do LilyPond: o que os arquivos do Mutopia usados no pacote de exemplo trazem.

Lê uma voz como uma lista de eventos (notas e pausas, em semínimas) e RECUSA, com o motivo, o que não reconhece.
"""
from __future__ import annotations

import re
from fractions import Fraction

from .ligaduras import resolver_ligaduras
from .lilypond_texto import _bloco, _limpar, _oitavas_da_transposicao, _par_de_alturas, _tirar_markup, variaveis  # noqa: F401
from .transposicao import transposicoes_internas
from .lilypond_tipos import PASSO, ErroFonte, Evento, Voz, altura, armadura_em_numero, duracao  # noqa: F401


NOTA = re.compile(r"([a-grs](?:is|es|s|as)?)([',]*)(\d+)?(\.*)((?:\\[a-z]+|[\[\]()~!?^_-])*)")
COMANDOS_IGNORADOS = re.compile(r"\\(voiceOne|voiceTwo|voiceThree|voiceFour|oneVoice)\b|\\bar\s*\"[^\"]*\"")


COMANDOS = [
    (re.compile(r"\\time\s+(\d+)/(\d+)"), "compasso", lambda g: (int(g[0]), int(g[1]))),
    (re.compile(r"\\key\s+([a-g](?:is|es|s)?)\s+\\(major|minor)"), "armadura", lambda g: (g[0], g[1])),
    (re.compile(r"\\partial\s+(\d+)(\.*)"), "anacruse", lambda g: duracao(*g)),
]


def _comando(alvo: tuple, voz: Voz) -> int | None:
    """Trata \\time, \\key e \\partial na posição; devolve a posição seguinte, ou None se não é um deles. `alvo` = (corpo, pos)."""
    corpo, pos = alvo
    achado = next(((m, campo, converter) for padrao, campo, converter in COMANDOS if (m := padrao.match(corpo, pos))), (None, None, None))
    m, campo, converter = achado
    m and setattr(voz, campo, converter(m.groups()))  # sem comando na posição (m é None): nada a fazer
    return m and m.end()


def _marca_solta(alvo: tuple, eventos: list[Evento]) -> int:
    """`(`, `)`, `~`, `[` e `]` soltos valem para a nota que veio antes. `alvo` = (corpo, pos)."""
    corpo, pos = alvo
    if not eventos or eventos[-1].tipo != "n":
        raise ErroFonte(f"marca {corpo[pos]!r} sem nota antes")
    campo = {"(": "sl_i", ")": "sl_f", "~": "tie"}.get(corpo[pos])
    if campo:
        setattr(eventos[-1], campo, True)
    return pos + 1


def _conferir_comandos_da_nota(mods: str) -> None:
    """Só `\\fermata` é aceito colado à nota."""
    extras = re.findall(r"\\[a-z]+", mods)
    if extras and extras != ["\\fermata"]:
        raise ErroFonte(f"comando de nota não suportado: {extras}")


class _Leitor:
    """Percorre o texto de uma voz, um item por vez (comando, marca solta ou nota/pausa)."""

    def __init__(self, corpo: str, oitavas: int):
        self.corpo, self.oitavas, self.pos = corpo, oitavas, 0
        self.t, self.dur = Fraction(0), Fraction(1, 4)
        self.voz = Voz([])

    def passo(self) -> None:
        if self.corpo[self.pos].isspace():
            self.pos += 1
        else:
            self._item()

    def _item(self) -> None:
        """Um comando, uma marca solta ou uma nota/pausa, nesta ordem."""
        novo = _comando((self.corpo, self.pos), self.voz)
        if novo is not None:
            self.pos = novo
        elif self.corpo[self.pos] in "()~[]":
            self.pos = _marca_solta((self.corpo, self.pos), self.voz.eventos)
        else:
            self._nota()

    def _nota(self) -> None:
        m = NOTA.match(self.corpo, self.pos)
        if not m or m.end() == self.pos:
            raise ErroFonte(f"não entendi {self.corpo[self.pos:self.pos + 30]!r}")
        self.voz.eventos.append(self._evento(m))
        self.t += self.dur
        self.pos = m.end()

    def _duracao_escrita(self, num: str, pontos: str) -> Fraction:
        """A duração escrita na nota; sem número, vale a anterior (e ponto sem número é erro)."""
        if num:
            return duracao(num, pontos)
        if pontos:
            raise ErroFonte("ponto sem número")
        return self.dur

    def _evento(self, m: re.Match) -> Evento:
        """O evento da nota ou pausa achada; atualiza `dur` (a duração vale para as próximas notas sem número)."""
        nome, marcas, num, pontos, mods = m.groups()
        self.dur = self._duracao_escrita(num, pontos)
        _conferir_comandos_da_nota(mods)
        if nome in ("r", "s"):
            return Evento(self.t, self.dur, nome)
        passo, alter, oitava = altura(nome, marcas)
        return Evento(self.t, self.dur, "n", passo, alter, oitava + self.oitavas, "~" in mods, "(" in mods, ")" in mods)


def ler_voz(definicao: str) -> Voz:
    """Lê uma voz: eventos, compasso, armadura e anacruse (quando a própria voz os traz)."""
    oitavas, definicao = _oitavas_da_transposicao(definicao)
    definicao = transposicoes_internas(definicao)
    corpo = COMANDOS_IGNORADOS.sub(" ", _tirar_markup(definicao)).replace("{", " ").replace("}", " ").replace("|", " ")
    leitor = _Leitor(corpo, oitavas)
    while leitor.pos < len(corpo):
        leitor.passo()
    resolver_ligaduras(leitor.voz.eventos)
    leitor.voz.total = leitor.t
    return leitor.voz


def ler_global(definicao: str) -> Voz:
    """`global = { \\time .. \\key .. \\tempo .. \\skip .. }`: só o compasso e a armadura interessam."""
    voz = Voz([])
    for m in re.finditer(r"\\(time|key)\b", definicao):
        _comando((definicao, m.start()), voz)
    return voz
