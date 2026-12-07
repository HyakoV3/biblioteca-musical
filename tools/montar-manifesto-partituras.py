#!/usr/bin/env python3
"""Escreve o manifesto dos pacotes de partituras (src/lib/partituras/manifesto.json), como o `montar-manifesto-sons.py` faz para os sons. Há um pacote por TOM (instrumento).

Uso:  python3 tools/montar-manifesto-partituras.py LINK PACOTE.zip --tom TOM [--saida src/lib/partituras/manifesto.json] [--aplicar]

LINK       o endereço público de download (https, no servidor que o app pode acessar: src-tauri/capabilities/default.json). Pode ser o link
           da PASTA compartilhada que contém o zip (o File Browser devolve a pasta inteira em zip, e o app acha o zip pelo nome) ou o do próprio
           arquivo.
PACOTE.zip o zip de tools/montar-pacote.py, o MESMO arquivo que está no servidor. O NOME dele vai para o manifesto (`arquivo`).
--tom      a que instrumento o pacote pertence: do, re, mib-2s, fa, sol, la ou sib. O pacote entra no manifesto no lugar do que já havia para esse tom
           (os outros tons ficam como estão); o manifesto fica na ordem dos tons.

O app só instala um zip que tenha EXATAMENTE o tamanho e o SHA-256 daqui; mudou o pacote no servidor, refaça o manifesto e gere um APK
novo. Um tom que não está no manifesto não aparece em Ajustes. Sem `--aplicar` só simula.
"""

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402
from manifesto.pacote import Regras, gravar_manifesto, montar_pacote, validar_https  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
PADRAO = RAIZ / "src" / "lib" / "partituras" / "manifesto.json"
VERSAO = 2
# A ordem em que o app lista os tons (a mesma de `TONS`, em src/lib/partituras/tipos.ts e em src-tauri/src/pacote/tipos.rs).
TONS = ["do", "re", "mib-2s", "fa", "sol", "la", "sib"]


def _validar_corpo(nome: str, dados: bytes) -> None:
    if not dados.startswith(b"PK\x03\x04"):
        raise ValueError(f"{nome} não parece um zip")


def montar(origem: tuple, tom: str) -> dict:
    """A entrada do manifesto para um pacote (`tom`, `url`, `arquivo`, `bytes`, `sha256`). Levanta ValueError se o tom, o link ou o arquivo não servem. `origem` = (link, zip)."""
    link, zip_ = origem
    if tom not in TONS:
        raise ValueError(f"tom desconhecido: {tom!r} (use um destes: {', '.join(TONS)})")
    pacote = montar_pacote((link, zip_), Regras(validar_https, _validar_corpo))["pacote"]
    return {"tom": tom, **pacote}


def _pacotes_de(manifesto: dict | None) -> list:
    """A lista `pacotes` do manifesto, ou [] se ele não existe ou é de outro formato."""
    anteriores = manifesto.get("pacotes") if isinstance(manifesto, dict) else None
    return anteriores if isinstance(anteriores, list) else []


def juntar(atual: dict | None, entrada: dict) -> dict:
    """O manifesto com `entrada` no lugar do pacote do mesmo tom, na ordem dos tons. Um manifesto de outro formato (sem `pacotes`) recomeça do zero."""
    pacotes = [p for p in _pacotes_de(atual) if isinstance(p, dict) and p.get("tom") != entrada["tom"] and p.get("tom") in TONS]
    pacotes.append(entrada)
    pacotes.sort(key=lambda p: TONS.index(p["tom"]))
    return {"versao": VERSAO, "pacotes": pacotes}


def _ler(saida: Path) -> dict | None:
    try:
        return json.loads(saida.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None


def _argumentos():
    ap = argparse.ArgumentParser(description="Escreve o manifesto dos pacotes de partituras (um por tom).")
    ap.add_argument("link")
    ap.add_argument("pacote", type=Path)
    ap.add_argument("--tom", required=True, choices=TONS)
    ap.add_argument("--saida", type=Path, default=PADRAO)
    flag_aplicar(ap)
    return ap.parse_args()


def _gravar(a: argparse.Namespace) -> str | None:
    """Monta e grava o manifesto. Devolve o resumo, ou None se só simulou. Levanta OSError ou ValueError."""
    entrada = montar((a.link, a.pacote), a.tom)
    manifesto = juntar(_ler(a.saida), entrada)
    resumo = f"{a.saida}: tom {a.tom}, {entrada['bytes']:,} bytes, sha256 {entrada['sha256'][:12]}… ({len(manifesto['pacotes'])} pacote(s) no manifesto)"
    if not aplicar_ou_simular(a.aplicar, f"gravaria o manifesto em {resumo}"):
        return None
    gravar_manifesto(a.saida, manifesto)
    return resumo


def principal() -> int:
    a = _argumentos()
    try:
        resumo = _gravar(a)
    except (OSError, ValueError) as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2
    if resumo:
        print(resumo)
    return 0


if __name__ == "__main__":
    sys.exit(principal())
