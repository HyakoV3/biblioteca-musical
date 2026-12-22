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

Outro pacote (hinos de domínio público novos): --fontes <pasta com .ly e letras.json> --saida <pasta> [--id ID] [--nome NOME].
  Com --fontes, --id ou --nome a --saida é obrigatória; os .mscx/.musicxml intermediários vão para <saida>/fontes/ e --id/--nome trocam o hinario do letras.json.

Uso:  python3 tools/gerar-exemplo.py                  # SIMULA: diz o que gravaria, sem gravar nada (é o padrão)
      python3 tools/gerar-exemplo.py --aplicar        # regrava .mscx, .musicxml e hinario.json (também vale --apply)
      python3 tools/gerar-exemplo.py --aplicar --partituras   # e também os SVG
      python3 tools/gerar-exemplo.py --fontes pd/ocasiao --saida /tmp/ocasiao --id ocasiao --nome "Hinos de ocasião" --aplicar
      python3 tools/gerar-exemplo.py --conferir       # não grava: acusa o que está fora de dia
"""
import argparse
import importlib.util
import json
import re
import shutil
import sys
from itertools import compress
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "tools"))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402
from exemplo.alvo import Alvo, fora_de_dia, gravar, gravar_hinario, hinario_em_dia, svg  # noqa: E402,F401
from exemplo.conversor import converter  # noqa: E402
from exemplo.lilypond import ErroFonte  # noqa: E402
from exemplo.saida import argumentos_do_gerador, formatar, relatar  # noqa: E402,F401

EXEMPLO = RAIZ / "src-tauri" / "exemplo"
FONTES = EXEMPLO / "fontes"
ID_VALIDO = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")


def alvo_padrao() -> Alvo:
    """O pacote de exemplo embutido (lido na hora da chamada: os testes trocam EXEMPLO e FONTES)."""
    return Alvo(FONTES, EXEMPLO)


def validar(ap: argparse.ArgumentParser, a: argparse.Namespace) -> None:
    """Recusa (com `ap.error`) as combinações de opções que gravariam no lugar errado ou que não fazem sentido."""
    erros = {
        "--conferir só confere e não grava: não combina com --aplicar": a.conferir and a.aplicar,
        "--fontes, --id e --nome exigem --saida (sem ela o gerador sobrescreveria o pacote de exemplo)": (a.fontes or a.id or a.nome) and not a.saida,
        "--id deve ter só minúsculas, dígitos e hífens (ex.: ocasiao)": a.id is not None and not ID_VALIDO.fullmatch(a.id),
        "--nome não pode ser vazio": a.nome is not None and not a.nome.strip(),
    }
    for mensagem in compress(erros, erros.values()):
        ap.error(mensagem)


def argumentos(argv: list[str]) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--conferir", action="store_true", help="não grava: só confere se os arquivos estão em dia")
    ap.add_argument("--partituras", action="store_true", help="gera também os SVG (precisa do pacote verovio)")
    ap.add_argument("--fontes", type=Path, help="pasta com os .ly e o letras.json (padrão: src-tauri/exemplo/fontes); exige --saida")
    ap.add_argument("--saida", type=Path, help="pasta do pacote gerado: hinario.json, partituras/ e fontes/ (padrão: src-tauri/exemplo)")
    ap.add_argument("--id", help="o hinario.id do pacote (padrão: o do letras.json; minúsculas, dígitos e hífens); exige --saida")
    ap.add_argument("--nome", help="o hinario.nome do pacote (padrão: o do letras.json); exige --saida")
    flag_aplicar(ap)
    a = ap.parse_args(argv)
    validar(ap, a)
    return a


def alvo_dos_argumentos(a: argparse.Namespace) -> Alvo:
    base = alvo_padrao()
    return Alvo(a.fontes or base.fontes, a.saida or base.saida, a.id, a.nome)


def principal(argv: list[str]) -> int:
    a = argumentos(argv)
    alvo = alvo_dos_argumentos(a)
    if not (alvo.fontes / "letras.json").is_file():
        print(f"erro: não há letras.json em {alvo.fontes}", file=sys.stderr)
        return 2
    if not a.conferir and not a.aplicar:
        return simular(alvo, a)
    ok = executar(alvo, a)
    relatar(a.conferir, ok)
    return 0 if ok else 1


def relativo(p: Path) -> str:
    return str(p.relative_to(RAIZ)) if p.is_relative_to(RAIZ) else str(p)


def simular(alvo: Alvo, a: argparse.Namespace) -> int:
    """O modo padrão: diz o que `--aplicar` gravaria, sem gravar nada (não roda o conversor nem o Verovio, que são o trabalho pesado)."""
    ausentes = (shutil.which("cargo") is None, a.partituras and importlib.util.find_spec("verovio") is None)
    faltando = list(compress(("cargo", "verovio"), ausentes))
    if faltando:  # a simulação falha onde a execução real falharia
        print(f"erro: falta {', '.join(faltando)}", file=sys.stderr)
        return 2
    textos = alvo.textos(alvo.dados())
    o_que = (f"gravaria {len(textos)} arquivos em {relativo(alvo.trabalho)}/mscx e /musicxml ({len(fora_de_dia(alvo, textos))} diferem do que há hoje; "
             f"as pastas são esvaziadas antes) e {relativo(alvo.hinario)}")
    if a.partituras:
        o_que += f", e os SVG em {relativo(alvo.partituras)} (esvaziada antes)"
    aplicar_ou_simular(False, o_que)
    return 0


def trabalhar(alvo: Alvo, a: argparse.Namespace) -> list[str]:
    """Confere (devolve e imprime o que está fora de dia) ou regrava os .mscx e .musicxml."""
    textos = alvo.textos(alvo.dados())
    fora = fora_de_dia(alvo, textos) if a.conferir else []
    for n in fora:
        print(f"fora de dia: {n}", file=sys.stderr)
    if not a.conferir:
        gravar(alvo, textos)
    return fora


def executar(alvo: Alvo, a: argparse.Namespace) -> bool:
    dados = alvo.dados()
    fora = trabalhar(alvo, a)
    novo = converter(dados, alvo.trabalho)
    destino = hinario_em_dia if a.conferir else gravar_hinario
    ok = novo is not None and not fora and destino(alvo, novo)
    return ok and (not a.partituras or svg(alvo, a.conferir))


if __name__ == "__main__":
    try:
        sys.exit(principal(sys.argv[1:]))
    except ErroFonte as e:
        print(f"erro: {e}", file=sys.stderr)
        sys.exit(2)
