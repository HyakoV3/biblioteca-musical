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
Versoes = dict[str, list[str]]  # rótulo -> valores achados
PLIST = "src-tauri/gen/apple/bibliotecamusical_iOS/Info.plist"
YML = "src-tauri/gen/apple/project.yml"


def _plist(texto: str, chave: str) -> list[str]:
    return re.findall(rf"<key>{chave}</key>\s*<string>([^<]*)</string>", texto)


def _yml(texto: str, chave: str) -> list[str]:
    return re.findall(rf'^\s+{chave}:\s*"?([^"\s#]+)"?\s*$', texto, flags=re.MULTILINE)


def _cargo(texto: str) -> list[str]:
    m = re.search(r'\[package\]\s*\nname = "bibliotecamusical"\s*\nversion = "([^"]*)"', texto)
    return [m[1]] if m else []


def ler_versoes(raiz: Path) -> Versoes:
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


def _erro_do_valor(rotulo: str, valores: list[str]) -> str | None:
    """O problema de UM arquivo (quantidade ou formato), ou None."""
    if len(valores) != 1:
        return f"{rotulo}: esperava 1 versão, achei {len(valores)}"
    return None if SEMVER.fullmatch(valores[0]) else f"{rotulo}: '{valores[0]}' não é X.Y.Z"


def _erro_da_tag(tag: str | None, versao: str) -> list[str]:
    if tag is None or tag.removeprefix("v").split("-")[0] == versao:
        return []
    return [f"a tag {tag} não bate com a versão v{versao}"]


def _erro_de_divergencia(versoes: Versoes) -> list[str]:
    """Android e iOS (todos os arquivos) precisam ter a mesma versão."""
    if len({v[0] for v in versoes.values()}) <= 1:
        return []
    detalhe = "; ".join(f"{r}={v[0]}" for r, v in versoes.items())
    return [f"as versões do Android e do iOS precisam ser iguais ({detalhe})"]


def conferir(versoes: Versoes, tag: str | None = None) -> list[str]:
    """Lista de problemas (vazia = tudo certo)."""
    erros = list(filter(None, (_erro_do_valor(r, v) for r, v in versoes.items())))
    erros = erros or _erro_de_divergencia(versoes)
    if erros or tag is None:
        return erros
    return _erro_da_tag(tag, next(iter(versoes.values()))[0])


def _acrescentar(destino: str, linha: str) -> None:
    with open(destino, "a", encoding="utf-8") as f:
        f.write(linha)


def _gravar_saida(versao: str) -> int:
    """Grava `versao=` em GITHUB_OUTPUT, se existir (0 ok, 2 se não conseguir gravar)."""
    destino = os.environ.get("GITHUB_OUTPUT")
    if not destino:
        return 0
    try:
        _acrescentar(destino, f"versao={versao}\n")
    except OSError as erro:
        print(f"erro: não consegui gravar GITHUB_OUTPUT: {erro}", file=sys.stderr)
        return 2
    return 0


def _mostrar_valores(versoes: Versoes) -> None:
    for rotulo, valores in versoes.items():
        print(f"{rotulo} = {', '.join(valores) or '(não achei)'}")


def _mostrar_erros(erros: list[str]) -> None:
    prefixo = "::error::" if os.environ.get("GITHUB_ACTIONS") else "ERRO: "
    for e in erros:
        print(f"{prefixo}{e}", file=sys.stderr)


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--tag", help="a tag do release (vX.Y.Z ou vX.Y.Z-rcN)")
    args = ap.parse_args(argv)
    try:
        versoes = ler_versoes(RAIZ)
    except (OSError, ValueError, AttributeError) as erro:
        print(f"erro: não consegui ler as versões: {erro}", file=sys.stderr)
        return 2
    _mostrar_valores(versoes)  # antes de conferir: se algo quebrar, os valores lidos já estão no log
    erros = conferir(versoes, args.tag or None)
    _mostrar_erros(erros)
    if erros:
        return 1
    versao = next(iter(versoes.values()))[0]
    print(f"OK: {versao} em todos os arquivos" + (f" e na tag {args.tag}" if args.tag else ""))
    return _gravar_saida(versao)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
