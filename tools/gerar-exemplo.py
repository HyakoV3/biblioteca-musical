#!/usr/bin/env python3
"""Gera o pacote de exemplo embutido no app (src-tauri/exemplo/): hinário (hinario.json) e partituras (SVG) de 5 hinos de domínio público.

Entrada (src-tauri/exemplo/fontes/):
  *.ly          partituras do Mutopia Project (LilyPond), SATB, domínio público, SEM alteração (ver docs/licencas-de-terceiros.md)
  letras.json   o que o responsável escolheu para cada hino: arquivo .ly, título, letrista, compositor, andamento e a letra
                (estrofes -> versos -> marcas alinhadas às notas do soprano; ver tools/exemplo/letra.py)
Saída:
  fontes/mscx/hino-N.mscx          MuseScore mínimo que o conversor entende
  fontes/musicxml/hino-N.musicxml  o mesmo hino em MusicXML (sem letra), a entrada do Verovio
  hinario.json                     o resultado de `tools/mscx2json` sobre os .mscx (qualquer aviso do conversor interrompe)
  partituras/hino-N.svg e hino-N-paisagem.svg   com --partituras (precisa do pacote Python `verovio`; usa tools/gerar-partituras.py)

Uso:  python3 tools/gerar-exemplo.py                  # SIMULA: diz o que gravaria, sem gravar nada (é o padrão)
      python3 tools/gerar-exemplo.py --aplicar        # regrava .mscx, .musicxml e hinario.json (também vale --apply)
      python3 tools/gerar-exemplo.py --aplicar --partituras   # e também os SVG
      python3 tools/gerar-exemplo.py --conferir       # não grava: acusa o que está fora de dia
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import shutil
import sys
import tempfile
from itertools import compress
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "tools"))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402
from exemplo.conversor import converter  # noqa: E402
from exemplo.lilypond import ErroFonte  # noqa: E402
from exemplo.montagem import preparar  # noqa: E402
from exemplo.saida import argumentos_do_gerador, desenhar, entrada_mscx, esvaziar, formatar, regravar_svg, relatar  # noqa: E402,F401

EXEMPLO = RAIZ / "src-tauri" / "exemplo"
FONTES = EXEMPLO / "fontes"


def textos_dos_hinos(dados: dict) -> dict[str, str]:
    """Caminho (relativo a fontes/) -> texto de cada .mscx e .musicxml."""
    saida = {}
    for hino in dados["hinos"]:
        mscx, xml = preparar(hino, FONTES)
        saida[f"mscx/hino-{hino['numero']}.mscx"] = mscx
        saida[f"musicxml/hino-{hino['numero']}.musicxml"] = xml
    return saida


def fora_de_dia(textos: dict[str, str]) -> list[str]:
    """Os arquivos de fontes/ que faltam ou diferem do que o gerador escreveria."""
    return [n for n, t in textos.items() if not (FONTES / n).is_file() or (FONTES / n).read_text(encoding="utf-8") != t]


def gravar(textos: dict[str, str]) -> None:
    """Regrava as pastas de saída (apaga o que havia nelas) com os textos."""
    for pasta in {Path(n).parent for n in textos}:
        esvaziar(FONTES / pasta)
    for n, t in textos.items():
        (FONTES / n).write_text(t, encoding="utf-8")


def gerar_svg(conferir: bool) -> bool:
    """Põe os SVG em exemplo/partituras/ (ou confere que são os mesmos)."""
    with tempfile.TemporaryDirectory() as t:
        novos = desenhar(entrada_mscx(Path(t), FONTES), Path(t) / "svg")
    pasta = EXEMPLO / "partituras"
    if novos is None:
        return False
    if conferir:
        return novos == {p.name: p.read_bytes() for p in pasta.glob("*.svg")}
    regravar_svg(pasta, novos)
    return True


def conferir_ou_gravar_hinario(novo: str, conferir: bool) -> bool:
    alvo = EXEMPLO / "hinario.json"
    if conferir:
        return alvo.is_file() and alvo.read_text(encoding="utf-8") == novo
    alvo.write_text(novo, encoding="utf-8")
    return True


def argumentos(argv: list[str]) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--conferir", action="store_true", help="não grava: só confere se os arquivos estão em dia")
    ap.add_argument("--partituras", action="store_true", help="gera também os SVG (precisa do pacote verovio)")
    flag_aplicar(ap)
    a = ap.parse_args(argv)
    if a.conferir and a.aplicar:
        ap.error("--conferir só confere e não grava: não combina com --aplicar")
    return a


def principal(argv: list[str]) -> int:
    a = argumentos(argv)
    if not a.conferir and not a.aplicar:
        return simular(a.partituras)
    ok = executar(a.conferir, a.partituras)
    relatar(a.conferir, ok)
    return 0 if ok else 1


def relativo(p: Path) -> str:
    return str(p.relative_to(RAIZ)) if p.is_relative_to(RAIZ) else str(p)


def simular(com_partituras: bool) -> int:
    """O modo padrão: diz o que `--aplicar` gravaria, sem gravar nada (não roda o conversor nem o Verovio, que são o trabalho pesado)."""
    ausentes = (shutil.which("cargo") is None, com_partituras and importlib.util.find_spec("verovio") is None)
    faltando = list(compress(("cargo", "verovio"), ausentes))
    if faltando:  # a simulação falha onde a execução real falharia
        print(f"erro: falta {', '.join(faltando)}", file=sys.stderr)
        return 2
    dados = json.loads((FONTES / "letras.json").read_text(encoding="utf-8"))
    textos = textos_dos_hinos(dados)
    diferem = fora_de_dia(textos)
    o_que = (f"gravaria {len(textos)} arquivos em {relativo(FONTES)}/mscx e /musicxml ({len(diferem)} diferem do que há hoje; "
             f"as pastas são esvaziadas antes) e {relativo(EXEMPLO)}/hinario.json")
    if com_partituras:
        o_que += f", e os SVG em {relativo(EXEMPLO)}/partituras (esvaziada antes)"
    aplicar_ou_simular(False, o_que)
    return 0


def executar(conferir: bool, com_partituras: bool) -> bool:
    dados = json.loads((FONTES / "letras.json").read_text(encoding="utf-8"))
    textos = textos_dos_hinos(dados)
    fora = fora_de_dia(textos) if conferir else []
    for n in fora:
        print(f"fora de dia: {n}", file=sys.stderr)
    if not conferir:
        gravar(textos)
    novo = converter(dados, FONTES)
    ok = novo is not None and not fora and conferir_ou_gravar_hinario(novo, conferir)
    return ok and (not com_partituras or gerar_svg(conferir))


if __name__ == "__main__":
    try:
        sys.exit(principal(sys.argv[1:]))
    except ErroFonte as e:
        print(f"erro: {e}", file=sys.stderr)
        sys.exit(2)
