"""A lista de mudanças de uma versão (os commits desde a última tag), para o CHANGELOG.md. Usada pelo tools/bump.py."""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Os tipos de commit (Conventional Commits) como seções do CHANGELOG, na ordem em que aparecem; o resto cai em "Outras mudanças".
SECOES = {"feat": "Novidades", "fix": "Correções", "perf": "Desempenho", "refactor": "Código", "docs": "Documentação", "test": "Testes", "ci": "Automação", "build": "Automação", "chore": "Manutenção"}
# Commits que não dizem nada a quem lê o CHANGELOG: o bump da versão e a linha da tabela de APKs.
RUIDO = re.compile(r"^(chore\(release\)|docs\(apk\))")
ASSUNTO = re.compile(r"^(?P<tipo>[a-z]+)(\([^)]*\))?!?: ")


def git(*args: str) -> str:
    """A saída do git, ou RuntimeError se ele falhar (um CHANGELOG sem a lista, em silêncio, é pior que parar e avisar)."""
    r = subprocess.run(["git", *args], cwd=RAIZ, capture_output=True, text=True, check=False, timeout=30)
    if r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} falhou: {r.stderr.strip()}")
    return r.stdout


def ultima_tag(antiga: str) -> str | None:
    """A tag mais nova da versão que está saindo, ou None se não houver. A final (v0.3.14) vale mais que as candidatas (v0.3.14-rc15): `versionsort.suffix`."""
    tags = git("-c", "versionsort.suffix=-rc", "tag", "--list", f"v{antiga}", f"v{antiga}-rc*", "--sort=-v:refname").split()
    return tags[0] if tags else None


def assuntos_desde(antiga: str) -> list[str]:
    """Os assuntos dos commits da main depois da última tag da versão anterior (com as PRs em squash, um commit é uma PR).
    Sem tag não há de onde contar: avisa e devolve vazio (listar o histórico inteiro seria pior)."""
    tag = ultima_tag(antiga)
    if tag is None:
        print(f"Sem tag da versão {antiga}: a seção Mudanças do CHANGELOG não foi escrita (baixe as tags: git fetch --tags).", file=sys.stderr)
        return []
    return [linha for linha in git("log", "--first-parent", "--format=%s", f"{tag}..HEAD").splitlines() if linha.strip() and not RUIDO.match(linha)]


def secao_e_texto(assunto: str) -> tuple[str, str]:
    """A seção do CHANGELOG de um assunto de commit e o texto sem o prefixo `tipo(escopo): `."""
    m = ASSUNTO.match(assunto)
    if not m:
        return "Outras mudanças", assunto
    return SECOES.get(m["tipo"], "Outras mudanças"), assunto[m.end():]


def lista(assuntos: list[str]) -> str:
    """O bloco "### Mudanças" do CHANGELOG: um item por commit, agrupado por tipo. Vazio se não há o que listar."""
    grupos: dict[str, list[str]] = {}
    for secao, texto in map(secao_e_texto, assuntos):
        grupos.setdefault(secao, []).append(texto)
    ordem = [*dict.fromkeys(SECOES.values()), "Outras mudanças"]
    blocos = [f"#### {nome}\n\n" + "\n".join(f"* {item}" for item in grupos[nome]) for nome in ordem if nome in grupos]
    return "### Mudanças\n\n" + "\n\n".join(blocos) + "\n\n" if blocos else ""


def inserir(nova: str, bloco: str) -> None:
    """Põe a lista de mudanças logo abaixo do título da versão (antes do bloco do Tezcat), uma vez só."""
    caminho = RAIZ / "CHANGELOG.md"
    if not bloco or not caminho.exists():
        return
    texto = caminho.read_bytes().decode("utf-8")
    m = re.search(rf"^## \[{re.escape(nova)}\][^\r\n]*\r?\n(\r?\n)?", texto, flags=re.MULTILINE)
    if not m:
        print(f"CHANGELOG.md sem o título da versão {nova}: a seção Mudanças não foi escrita.", file=sys.stderr)
        return
    if texto[m.end():].startswith("### Mudanças"):
        return
    quebra = "\r\n" if "\r\n" in texto else "\n"
    tmp = caminho.with_name(caminho.name + ".bump.tmp")
    try:
        tmp.write_bytes((texto[: m.end()] + bloco.replace("\n", quebra) + texto[m.end():]).encode("utf-8"))
        os.replace(tmp, caminho)
    finally:
        tmp.unlink(missing_ok=True)
