"""A lista de mudanças de uma versão (os commits desde a última tag), para o CHANGELOG.md. Usada pelo tools/bump.py."""

from __future__ import annotations

import re
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Os tipos de commit (Conventional Commits) como seções do CHANGELOG, na ordem em que aparecem; o resto cai em "Outras mudanças".
SECOES = {"feat": "Novidades", "fix": "Correções", "perf": "Desempenho", "refactor": "Código", "docs": "Documentação", "test": "Testes", "ci": "Automação", "build": "Automação", "chore": "Manutenção"}
# Commits que não dizem nada a quem lê o CHANGELOG: o bump da versão e a linha da tabela de APKs.
RUIDO = re.compile(r"^(chore\(release\)|docs\(apk\))")
ASSUNTO = re.compile(r"^(?P<tipo>[a-z]+)(\([^)]*\))?!?: ")


def ultima_tag(antiga: str) -> str | None:
    """A tag mais nova da versão que está saindo (v0.3.14-rc15 antes do bump para 0.3.15), ou None se não houver."""
    saida = subprocess.run(["git", "tag", "--list", f"v{antiga}", f"v{antiga}-rc*", "--sort=-v:refname"], cwd=RAIZ, capture_output=True, text=True, check=False).stdout.split()
    return saida[0] if saida else None


def assuntos_desde(antiga: str) -> list[str]:
    """Os assuntos dos commits da main depois da última tag da versão anterior (com as PRs em squash, um commit é uma PR)."""
    tag = ultima_tag(antiga)
    faixa = f"{tag}..HEAD" if tag else "HEAD"
    saida = subprocess.run(["git", "log", "--first-parent", "--format=%s", faixa], cwd=RAIZ, capture_output=True, text=True, check=False).stdout
    return [linha for linha in saida.splitlines() if linha.strip() and not RUIDO.match(linha)]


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
    if not m or texto[m.end():].startswith("### Mudanças"):
        return
    quebra = "\r\n" if "\r\n" in texto else "\n"
    caminho.write_bytes((texto[: m.end()] + bloco.replace("\n", quebra) + texto[m.end():]).encode("utf-8"))
