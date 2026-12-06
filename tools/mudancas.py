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


def assuntos_entre(de: str, ate: str) -> list[str]:
    """Os assuntos dos commits da main entre duas referências (`de` não entra, `ate` entra), sem o ruído (o bump e a linha da tabela de APKs)."""
    return [linha for linha in git("log", "--first-parent", "--format=%s", f"{de}..{ate}").splitlines() if linha.strip() and not RUIDO.match(linha)]


def assuntos_desde(antiga: str) -> list[str]:
    """Os assuntos dos commits da main depois da última tag da versão anterior (com as PRs em squash, um commit é uma PR).
    Sem tag não há de onde contar: avisa e devolve vazio (listar o histórico inteiro seria pior)."""
    tag = ultima_tag(antiga)
    if tag is None:
        print(f"Sem tag da versão {antiga}: a seção Mudanças do CHANGELOG não foi escrita (baixe as tags: git fetch --tags).", file=sys.stderr)
        return []
    return assuntos_entre(tag, "HEAD")


def secao_e_texto(assunto: str) -> tuple[str, str]:
    """A seção do CHANGELOG de um assunto de commit e o texto sem o prefixo `tipo(escopo): `."""
    m = ASSUNTO.match(assunto)
    if not m:
        return "Outras mudanças", assunto
    return SECOES.get(m["tipo"], "Outras mudanças"), assunto[m.end():]


# Mais que isto numa versão vira "… e mais N mudanças": o CHANGELOG é para ler, não para guardar o histórico (o git log guarda).
LIMITE = 10
ORDEM = [*dict.fromkeys(SECOES.values()), "Outras mudanças"]


def secoes(itens: list[tuple[str, str]]) -> list[str]:
    """Os blocos `#### Seção` com seus itens, na ordem das seções."""
    grupos: dict[str, list[str]] = {}
    for secao, texto in itens:
        grupos.setdefault(secao, []).append(texto)
    return [f"#### {nome}\n\n" + "\n".join(map("* {}".format, grupos[nome])) for nome in ORDEM if nome in grupos]


def lista(assuntos: list[str], limite: int = LIMITE) -> str:
    """O bloco "### Mudanças" do CHANGELOG: um item por commit, agrupado por tipo (Novidades primeiro), com no máximo `limite` itens. Vazio se não há o que listar."""
    itens = sorted(map(secao_e_texto, assuntos), key=lambda x: ORDEM.index(x[0]))  # estável: dentro da seção, a ordem do git (a mais nova primeiro)
    blocos = secoes(itens[:limite])
    if len(itens) > limite:
        blocos.append(f"… e mais {len(itens) - limite} mudança(s).")
    return "### Mudanças\n\n" + "\n\n".join(blocos) + "\n\n" if blocos else ""


def _titulo(texto: str, versao: str):
    """O título `## [versão]` do CHANGELOG (com a linha em branco que o segue), ou None."""
    return re.search(rf"^## \[{re.escape(versao)}\][^\r\n]*\r?\n(\r?\n)?", texto, flags=re.MULTILINE)


def _ponto_de_insercao(texto: str, nova: str) -> int | None:
    """Onde a lista entra (logo depois do título da versão); None se não há título (avisa) ou se a lista já está lá."""
    m = _titulo(texto, nova)
    if not m:
        print(f"CHANGELOG.md sem o título da versão {nova}: a seção Mudanças não foi escrita.", file=sys.stderr)
        return None
    return None if texto[m.end():].startswith("### Mudanças") else m.end()


def inserir(nova: str, bloco: str) -> None:
    """Põe a lista de mudanças logo abaixo do título da versão (antes do bloco do Tezcat), uma vez só."""
    caminho = RAIZ / "CHANGELOG.md"
    if not bloco or not caminho.exists():
        return
    texto = caminho.read_bytes().decode("utf-8")
    ponto = _ponto_de_insercao(texto, nova)
    if ponto is None:
        return
    quebra = "\r\n" if "\r\n" in texto else "\n"
    tmp = caminho.with_name(caminho.name + ".bump.tmp")
    try:
        tmp.write_bytes((texto[:ponto] + bloco.replace("\n", quebra) + texto[ponto:]).encode("utf-8"))
        os.replace(tmp, caminho)
    finally:
        tmp.unlink(missing_ok=True)


def texto_do_changelog() -> str:
    """O CHANGELOG.md, ou "" se ele não existe."""
    caminho = RAIZ / "CHANGELOG.md"
    return caminho.read_bytes().decode("utf-8") if caminho.exists() else ""


def versoes_do_changelog() -> list[str]:
    """As versões do CHANGELOG.md, da mais nova para a mais antiga."""
    return re.findall(r"^## \[(\d+\.\d+\.\d+)\]", texto_do_changelog(), flags=re.MULTILINE)


def sem_lista(versao: str) -> bool:
    texto = texto_do_changelog()
    m = _titulo(texto, versao)
    return bool(m) and not texto[m.end():].startswith("### Mudanças")


def avisar_sem_tag(pares: list[tuple]) -> None:
    """Para um checkout raso (sem `git fetch --tags`) não parecer "tudo preenchido": as versões sem tag (ou sem a da anterior) vão para stderr."""
    faltam = [v for v, de, ate in pares if not (de and ate)]
    if faltam:
        print(f"Sem tag para preencher {', '.join(faltam)} (baixe as tags: git fetch --tags).", file=sys.stderr)


def pendentes() -> list[tuple[str, str, str]]:
    """As versões antigas sem lista que dá para preencher: (versão, tag de baixo, tag da própria versão). Só consulta o git das que ainda não têm lista."""
    versoes = versoes_do_changelog()
    pares = [(v, ultima_tag(a), ultima_tag(v)) for v, a in zip(versoes, versoes[1:]) if sem_lista(v)]
    avisar_sem_tag(pares)
    return list(filter(lambda par: par[1] and par[2], pares))


def a_preencher() -> list[tuple[str, str, str, str]]:
    """(versão, tag de baixo, tag da versão, bloco) das versões que ganham lista; as que não têm commit a listar ficam de fora."""
    blocos = [(v, de, ate, lista(assuntos_entre(de, ate))) for v, de, ate in pendentes()]
    return [b for b in blocos if b[3]]


def resumo(aplicar: bool, n: int) -> str:
    if not n:
        return "Nada a preencher."
    return "Gravado." if aplicar else "Nada foi gravado (simulação). Para valer, acrescente --aplicar."


def _mostrar_e_inserir(feita: tuple, aplicar: bool) -> None:
    versao, de, ate, bloco = feita
    print(f"{versao} ({de}..{ate}): {bloco.count(chr(10) + '* ')} item(ns){' (com corte)' if '… e mais' in bloco else ''}")
    if aplicar:
        inserir(versao, bloco)


def preencher_historico(aplicar: bool) -> int:
    """Põe a lista de mudanças nas versões antigas do CHANGELOG que não têm, pelas tags (da última tag da versão de baixo até a última tag da própria versão).
    Sem `aplicar` só mostra. Devolve quantas versões mudaram (ou mudariam)."""
    feitas = a_preencher()
    for feita in feitas:
        _mostrar_e_inserir(feita, aplicar)
    print(resumo(aplicar, len(feitas)))
    return len(feitas)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] != ["--historico"] or set(args[1:]) - {"--aplicar", "--apply"}:
        sys.exit("uso: tools/mudancas.py --historico [--aplicar]   (preenche a lista de mudanças das versões antigas do CHANGELOG; sem --aplicar só mostra)")
    try:
        preencher_historico("--aplicar" in args or "--apply" in args)
    except (RuntimeError, subprocess.TimeoutExpired) as erro:
        sys.exit(str(erro))
