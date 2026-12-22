"""Onde o `gerar-exemplo.py` lê e grava: as fontes (.ly e letras.json) e a pasta do pacote gerado."""
from __future__ import annotations

import json
import tempfile
from dataclasses import dataclass
from pathlib import Path

from .lilypond import ErroFonte
from .montagem import preparar
from .saida import desenhar, entrada_mscx, esvaziar, regravar_svg

Textos = dict[str, str]  # caminho relativo a `trabalho` -> texto


@dataclass(frozen=True)
class Alvo:
    """`trabalho` (= saida/fontes) guarda os .mscx e .musicxml intermediários; as fontes ficam onde estão, sem serem alteradas."""
    fontes: Path  # pasta com os .ly e o letras.json
    saida: Path  # pasta do pacote: hinario.json, partituras/ e fontes/ (intermediários)
    id: str | None = None  # troca o hinario.id do letras.json
    nome: str | None = None  # troca o hinario.nome do letras.json

    @property
    def trabalho(self) -> Path:
        return self.saida / "fontes"

    @property
    def hinario(self) -> Path:
        return self.saida / "hinario.json"

    @property
    def partituras(self) -> Path:
        return self.saida / "partituras"

    def dados(self) -> dict:
        """O letras.json das fontes, validado, com `--id` e `--nome` no lugar do cabeçalho do hinário."""
        d = _ler_letras(self.fontes / "letras.json")
        trocas = {k: v for k, v in (("id", self.id), ("nome", self.nome)) if v is not None}
        return {**d, "hinario": {**d["hinario"], **trocas}}

    def textos(self, dados: dict) -> Textos:
        """Caminho (relativo a `trabalho`) -> texto de cada .mscx e .musicxml."""
        saida = {}
        for hino in dados["hinos"]:
            mscx, xml = preparar(hino, self.fontes)
            saida[f"mscx/hino-{hino['numero']}.mscx"] = mscx
            saida[f"musicxml/hino-{hino['numero']}.musicxml"] = xml
        return saida


def _ler_letras(caminho: Path) -> dict:
    """Lê e confere o letras.json (pode vir de fora do repositório): ErroFonte, e não traceback, se não serve."""
    try:
        d = json.loads(caminho.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as e:
        raise ErroFonte(f"{caminho}: não é um JSON válido ({e})") from e
    if not isinstance(d, dict) or not isinstance(d.get("hinario"), dict) or not isinstance(d.get("hinos"), list):
        raise ErroFonte(f'{caminho}: precisa de "hinario" (objeto) e "hinos" (lista)')
    for hino in d["hinos"]:
        _numero(hino)
    return d


def _numero(hino: object) -> int:
    """O número do hino vira parte do nome de arquivo: só inteiro positivo."""
    n = hino.get("numero") if isinstance(hino, dict) else None
    if isinstance(n, bool) or not isinstance(n, int) or n < 1:
        raise ErroFonte(f"numero de hino inválido: {n!r} (deve ser inteiro positivo)")
    return n


def fora_de_dia(alvo: Alvo, textos: Textos) -> list[str]:
    """Os arquivos de trabalho que faltam ou diferem do que o gerador escreveria."""
    return [n for n, t in textos.items() if not (alvo.trabalho / n).is_file() or (alvo.trabalho / n).read_text(encoding="utf-8") != t]


def gravar(alvo: Alvo, textos: Textos) -> None:
    """Regrava as pastas de trabalho (apaga o que havia nelas) com os textos."""
    for pasta, sufixo in {(Path(n).parent, Path(n).suffix) for n in textos}:
        esvaziar(alvo.trabalho / pasta, f"hino-*{sufixo}")
    for n, t in textos.items():
        (alvo.trabalho / n).write_text(t, encoding="utf-8")


def hinario_em_dia(alvo: Alvo, novo: str) -> bool:
    return alvo.hinario.is_file() and alvo.hinario.read_text(encoding="utf-8") == novo


def gravar_hinario(alvo: Alvo, novo: str) -> bool:
    alvo.hinario.parent.mkdir(parents=True, exist_ok=True)
    alvo.hinario.write_text(novo, encoding="utf-8")
    return True


def svg(alvo: Alvo, conferir: bool) -> bool:
    """Põe os SVG em <saida>/partituras/ (ou confere que são os mesmos)."""
    with tempfile.TemporaryDirectory() as t:
        novos = desenhar(entrada_mscx(Path(t), alvo.trabalho), Path(t) / "svg")
    if novos is None:
        return False
    if conferir:
        return novos == {p.name: p.read_bytes() for p in alvo.partituras.glob("*.svg")}
    regravar_svg(alvo.partituras, novos)
    return True
