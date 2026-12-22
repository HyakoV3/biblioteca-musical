"""Peças do `gerar-exemplo.py` que não dependem das pastas do pacote: textos de saída, regravação de SVG e o gerador de partituras."""
from __future__ import annotations

import importlib.util
import json
import shlex
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent.parent
Svgs = dict[str, bytes]  # nome do SVG -> conteúdo


def esvaziar(pasta: Path, padrao: str) -> None:
    """Cria a pasta (se faltar) e apaga só os arquivos que o gerador cria nela (`padrao`, ex.: hino-*.svg); o resto fica."""
    pasta.mkdir(parents=True, exist_ok=True)
    for velho in [p for p in pasta.glob(padrao) if p.is_file()]:
        velho.unlink()


def regravar_svg(pasta: Path, novos: Svgs) -> None:
    """Apaga os hino-*.svg da pasta de partituras e grava os SVG novos."""
    esvaziar(pasta, "hino-*.svg")
    for nome, dados in novos.items():
        (pasta / nome).write_bytes(dados)


def com_titulos(h: dict, dados: dict) -> dict:
    """Junta o `titulos` (nome em pt, en e es) de cada hino, que o .mscx não carrega (ele só tem o título original)."""
    por_numero = {x["numero"]: x.get("titulos") for x in dados["hinos"]}
    for hino in h["hinos"]:
        titulos = por_numero.get(hino["numero"])
        hino.update(titulos and {"titulos": titulos} or {})  # sem titulos (ausente ou vazio), o hino fica como está
    return h


def formatar(h: dict) -> str:
    linhas = ["{", f'  "versao": {h["versao"]},', f'  "hinario": {json.dumps(h["hinario"], ensure_ascii=False)},', '  "hinos": [']
    n = len(h["hinos"])
    linhas += [f"    {json.dumps(x, ensure_ascii=False, separators=(',', ':'))}{',' if i < n - 1 else ''}" for i, x in enumerate(h["hinos"])]
    return "\n".join(linhas + ["  ]", "}"]) + "\n"


def argumentos_do_gerador(pastas: tuple, copiador: str) -> list[str]:
    """A linha de comando do `gerar-partituras`. Leva `--aplicar`: sem ela o gerador só simula e não grava nenhum SVG. `pastas` = (entrada, saida)."""
    entrada, saida = pastas
    return ["gerar-partituras", str(entrada), str(saida), "--aplicar", "--musescore", copiador]


def desenhar(entrada: Path, saida: Path) -> dict[str, bytes] | None:
    """Roda `tools/gerar-partituras.py` (o MuseScore é trocado por uma cópia: o MusicXML já existe) e devolve nome -> bytes de cada SVG."""
    spec = importlib.util.spec_from_file_location("gerar_partituras", RAIZ / "tools" / "gerar-partituras.py")
    gp = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gp)
    opcoes = gp.opcoes_verovio
    gp.opcoes_verovio = lambda largura, escala: {**opcoes(largura, escala), "xmlIdSeed": 1}  # ids fixos: o mesmo MusicXML dá os mesmos bytes
    copiador = shlex.join([sys.executable, str(RAIZ / "tools" / "exemplo" / "copiar_musicxml.py")])
    sys.argv = argumentos_do_gerador((entrada, saida), copiador)
    return {p.name: p.read_bytes() for p in saida.glob("*.svg")} if gp.principal() == 0 else None


def entrada_mscx(t: Path, fontes: Path) -> Path:
    """Uma pasta com o MusicXML de cada hino com o nome hino-N.mscx (é o que o gerador de partituras procura)."""
    entrada = t / "entrada"
    entrada.mkdir()
    for xml in (fontes / "musicxml").glob("hino-*.musicxml"):
        (entrada / xml.name.replace(".musicxml", ".mscx")).write_bytes(xml.read_bytes())
    return entrada


def relatar(conferir: bool, ok: bool) -> None:
    """Diz o resultado: em dia ou gravado (stdout), ou falhou (stderr)."""
    print(("em dia" if conferir else "gravado") if ok else "falhou ou fora de dia", file=sys.stdout if ok else sys.stderr)
