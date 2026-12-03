#!/usr/bin/env python3
"""Confere que a versão do app é a MESMA no Android e no iOS (e, numa tag, que a tag bate com ela).

Uso:  python3 tools/verificar-versoes.py [--tag vX.Y.Z[-rcN]]

Lê a versão de package.json, src-tauri/Cargo.toml, src-tauri/tauri.conf.json (Android e web) e de
src-tauri/gen/apple/bibliotecamusical_iOS/Info.plist e src-tauri/gen/apple/project.yml (iOS: CFBundleShortVersionString e CFBundleVersion).
Falha (saída 1) se algum valor divergir, se não for X.Y.Z, ou se a tag (sem o "v" e sem o sufixo -rcN) não bater. tools/bump.py sobe tudo junto.
Saída 2: arquivo ausente ou ilegível. Em GITHUB_OUTPUT (se existir), grava `versao=X.Y.Z`.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SEMVER = re.compile(r"[0-9]+\.[0-9]+\.[0-9]+", re.ASCII)
PLIST = "src-tauri/gen/apple/bibliotecamusical_iOS/Info.plist"
YML = "src-tauri/gen/apple/project.yml"


def _plist(texto: str, chave: str) -> list[str]:
    return re.findall(rf"<key>{chave}</key>\s*<string>([^<]*)</string>", texto)


def _yml(texto: str, chave: str) -> list[str]:
    return re.findall(rf'^\s+{chave}:\s*"?([^"\s#]+)"?\s*$', texto, flags=re.MULTILINE)


def _cargo(texto: str) -> list[str]:
    m = re.search(r'\[package\]\s*\nname = "bibliotecamusical"\s*\nversion = "([^"]*)"', texto)
    return [m[1]] if m else []


def ler_versoes(raiz: Path) -> dict[str, list[str]]:
    """Rótulo -> valores achados (lista vazia = não achou). Levanta OSError se um arquivo não abre."""

    def ler(rel: str) -> str:
        return (raiz / rel).read_text(encoding="utf-8")

    pkg = json.loads(ler("package.json")).get("version")
    tauri = json.loads(ler("src-tauri/tauri.conf.json")).get("version")
    plist, yml = ler(PLIST), ler(YML)
    return {
        "package.json": [pkg] if isinstance(pkg, str) else [],
        "src-tauri/tauri.conf.json": [tauri] if isinstance(tauri, str) else [],
        "src-tauri/Cargo.toml": _cargo(ler("src-tauri/Cargo.toml")),
        "Info.plist CFBundleShortVersionString": _plist(plist, "CFBundleShortVersionString"),
        "Info.plist CFBundleVersion": _plist(plist, "CFBundleVersion"),
        "project.yml CFBundleShortVersionString": _yml(yml, "CFBundleShortVersionString"),
        "project.yml CFBundleVersion": _yml(yml, "CFBundleVersion"),
    }


def conferir(versoes: dict[str, list[str]], tag: str | None = None) -> list[str]:
    """Lista de problemas (vazia = tudo certo)."""
    erros = []
    for rotulo, valores in versoes.items():
        if len(valores) != 1:
            erros.append(f"{rotulo}: esperava 1 versão, achei {len(valores)}")
        elif not SEMVER.fullmatch(valores[0]):
            erros.append(f"{rotulo}: '{valores[0]}' não é X.Y.Z")
    if erros:
        return erros
    unicas = {v[0] for v in versoes.values()}
    if len(unicas) > 1:
        detalhe = "; ".join(f"{r}={v[0]}" for r, v in versoes.items())
        return [f"as versões do Android e do iOS precisam ser iguais ({detalhe})"]
    if tag is not None:
        base = tag.removeprefix("v").split("-")[0]
        versao = next(iter(unicas))
        if base != versao:
            erros.append(f"a tag {tag} não bate com a versão v{versao}")
    return erros


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--tag", help="a tag do release (vX.Y.Z ou vX.Y.Z-rcN)")
    args = ap.parse_args(argv)
    try:
        versoes = ler_versoes(RAIZ)
    except (OSError, ValueError, AttributeError) as erro:
        print(f"erro: não consegui ler as versões: {erro}", file=sys.stderr)
        return 2
    for rotulo, valores in versoes.items():
        print(f"{rotulo} = {', '.join(valores) or '(não achei)'}")
    erros = conferir(versoes, args.tag or None)
    for e in erros:
        print(f"::error::{e}" if os.environ.get("GITHUB_ACTIONS") else f"ERRO: {e}", file=sys.stderr)
    if erros:
        return 1
    versao = next(iter(versoes.values()))[0]
    print(f"OK: {versao} em todos os arquivos" + (f" e na tag {args.tag}" if args.tag else ""))
    if os.environ.get("GITHUB_OUTPUT"):
        try:
            with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as f:
                f.write(f"versao={versao}\n")
        except OSError as erro:
            print(f"erro: não consegui gravar GITHUB_OUTPUT: {erro}", file=sys.stderr)
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
