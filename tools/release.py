#!/usr/bin/env python3
"""Comando de linha de comando para o bump e o RC (I-42): sugere a versão pelos commits, abre a PR de release e, depois do merge, cria a tag.

    tools/release.py preparar [X.Y.Z] [--aplicar]   sugere a versão (Conventional Commits) e mostra o que faria; com --aplicar, abre a branch e a PR
    tools/release.py tag [--final] [--aplicar]      depois do merge e do CI da main: sugere o `vX.Y.Z-rcN` e, com --aplicar, cria e envia a tag
    tools/release.py conferir TAG                   espera o release da tag e confere APK, AAB, SHA256SUMS (e o certificado, se houver apksigner)

TUDO é simulação por padrão: grava, abre PR, cria tag só com `--aplicar` (ou `--apply`). Usa o `gh` já autenticado e o `tools/bump.py`
(que sobe a versão nos arquivos). Sem co-autoria nos commits e nas PRs deste repositório. A tag só nasce na `main`, no commit do bump, com
o CI da `main` verde nas 4 verificações (a mesma regra do release.yml): o comando avisa antes, para a tag não nascer para falhar.
Ver docs/release-e-apk-no-github.md.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import bump
import mudancas

RAIZ = Path(__file__).resolve().parent.parent
# As mesmas 4 verificações que o release.yml exige no commit da tag.
CHECKS = ["App (tipos, testes e verificadores)", "Karaokê num Chrome de verdade", "Leitor do hinário (Rust, src-tauri)", "Conversor de partituras (Rust)"]
TAG_RC = re.compile(r"^v\d+\.\d+\.\d+-rc(\d+)$")
TIPOS_DE_PATCH = {"feat", "fix", "perf"}  # no 0.x o feat também sobe só o patch, como se faz hoje
Commit = tuple[str, str]  # (assunto, corpo)


def rodar(*cmd: str, check: bool = True) -> str:
    """Roda um comando na raiz do repositório e devolve a saída; com `check`, para com a mensagem do erro."""
    r = subprocess.run(cmd, cwd=RAIZ, capture_output=True, text=True, check=False, timeout=600)
    if check and r.returncode != 0:
        sys.exit(f"{' '.join(cmd)} falhou: {(r.stderr or r.stdout).strip()}")
    return r.stdout


# ---------- a escolha da versão ----------


def commits_desde(tag: str) -> list[Commit]:
    """Os commits da main depois da tag (assunto e corpo), sem o ruído (o bump e a linha da tabela de APKs)."""
    bruto = rodar("git", "log", "--first-parent", "--format=%s%x1f%b%x1e", f"{tag}..HEAD")
    pares = [tuple(item.strip("\n").split("\x1f", 1)) for item in bruto.split("\x1e") if item.strip()]
    return [(a, c) for a, c in pares if not mudancas.RUIDO.match(a)]


def quebra_de_compatibilidade(commit: Commit) -> bool:
    assunto, corpo = commit
    m = mudancas.ASSUNTO.match(assunto)
    return bool(m and "!" in assunto[: m.end()]) or bool(re.search(r"^BREAKING[ -]CHANGE:", corpo, flags=re.MULTILINE))


def proxima_versao(atual: str, commits: list[Commit]) -> tuple[str, str] | None:
    """(versão sugerida, motivo), ou None se não há commit a lançar.
    >= 1.0: `!` ou BREAKING CHANGE sobe o maior, `feat` o menor, o resto o patch. No 0.x: `!` sobe o menor e todo o resto (feat, fix, perf, docs...)
    sobe só o patch, como se faz hoje."""
    if not commits:
        return None
    maior, menor, patch = bump.como_tupla(atual, "package.json")
    quebrou = any(map(quebra_de_compatibilidade, commits))
    tipos = {(mudancas.ASSUNTO.match(a) or {"tipo": ""})["tipo"] for a, _ in commits}
    if maior >= 1 and quebrou:
        return f"{maior + 1}.0.0", "mudança incompatível (! ou BREAKING CHANGE)"
    if maior == 0 and quebrou:
        return f"0.{menor + 1}.0", "mudança incompatível no 0.x sobe o menor"
    if maior >= 1 and "feat" in tipos:
        return f"{maior}.{menor + 1}.0", "há feat"
    motivo = "há " + "/".join(sorted(tipos & TIPOS_DE_PATCH)) if tipos & TIPOS_DE_PATCH else "só mudanças menores (docs, chore, ci...)"
    return f"{maior}.{menor}.{patch + 1}", motivo + (" (no 0.x o feat sobe só o patch)" if maior == 0 and "feat" in tipos else "")


def proximo_rc(tags: list[str]) -> int:
    """O próximo N do `-rcN`: o contador é global (não reinicia a cada versão), então vale o maior N de todas as tags + 1."""
    numeros = [int(m[1]) for t in tags if (m := TAG_RC.match(t))]
    return max(numeros, default=0) + 1


def version_code(versao: str) -> int:
    """A conta do Tauri para o `versionCode` do Android: maior * 1.000.000 + menor * 1.000 + patch (0.3.36 vira 3036)."""
    a, b, c = bump.como_tupla(versao, "versão")
    return a * 1_000_000 + b * 1_000 + c


# ---------- a PR ----------


def corpo_da_pr(versao: str, assuntos: list[str]) -> str:
    notas = mudancas.lista(assuntos, limite=len(assuntos) or 1)
    return (
        f"Sobe o app para a **{versao}** (`versionCode` {version_code(versao)}) com `tools/bump.py` ({len(bump.regras(bump.versao_atual()))} arquivos) e o resumo do Tezcat no `CHANGELOG.md`.\n\n"
        f"{notas}## Como conferir\n\n"
        "- `python3 tools/verificar-versoes.py` (as versões do Android e do iOS batem) e `cargo metadata --locked` em `src-tauri`.\n"
        "- Depois do merge e do CI da `main` no commit do bump: `tools/release.py tag` (sugere o `-rcN`).\n"
    )


def titulo_da_pr(versao: str) -> str:
    return f"chore(release): versão {versao}"


def comando_da_pr(versao: str, corpo: str) -> list[str]:
    """`gh pr create` com assignee e a etiqueta `chore` (o bump é chore). O corpo não leva co-autoria nem "Generated with"."""
    return ["gh", "pr", "create", "--assignee", "@me", "--label", "chore", "--title", titulo_da_pr(versao), "--body", corpo]


def conferir_arvore_limpa() -> None:
    if rodar("git", "status", "--porcelain").strip():
        sys.exit("a árvore de trabalho tem mudanças não commitadas: limpe antes (nada foi gravado).")


def conferir_na_main_atualizada() -> None:
    rodar("git", "fetch", "--tags", "--quiet", "origin")
    if rodar("git", "rev-parse", "HEAD").strip() != rodar("git", "rev-parse", "origin/main").strip():
        sys.exit("o HEAD não é o origin/main: faça o bump a partir da main atualizada (nada foi gravado).")


def cmd_preparar(args: argparse.Namespace) -> int:
    atual = bump.versao_atual()
    tag = mudancas.ultima_tag(atual)
    if tag is None:
        sys.exit(f"sem tag da versão {atual} para contar os commits (git fetch --tags).")
    commits = commits_desde(tag)
    sugestao = proxima_versao(atual, commits)
    if sugestao is None and not args.versao:
        sys.exit(f"nenhum commit depois de {tag}: nada a lançar.")
    versao = args.versao or sugestao[0]
    bump.conferir_ordem(atual, versao)
    print(f"Versão atual {atual}, última tag {tag}, {len(commits)} commit(s) desde então.")
    if sugestao:
        print(f"Sugerida: {sugestao[0]} ({sugestao[1]})" + ("" if args.versao in (None, sugestao[0]) else f"; você pediu {versao}"))
    print(f"versionCode: {version_code(versao)}\n")
    plano = bump.planejar(atual, versao)
    bump.mostrar(plano, (atual, versao), args.sem_tezcat)
    corpo = corpo_da_pr(versao, [a for a, _ in commits])
    print(f"\nBranch: release/{versao}\nPR: {titulo_da_pr(versao)}  (assignee @me, etiqueta chore, sem co-autoria)\n\n{corpo}")
    if not args.aplicar:
        print("Nada foi gravado (simulação). Para valer, acrescente --aplicar.")
        return 0
    return aplicar_preparo(versao, corpo, args.sem_tezcat)


def aplicar_preparo(versao: str, corpo: str, sem_tezcat: bool) -> int:
    conferir_arvore_limpa()
    conferir_na_main_atualizada()
    bump.exigir_tzt(sem_tezcat)
    rodar("git", "switch", "-c", f"release/{versao}")
    extra = ["--sem-tezcat"] if sem_tezcat else []
    if subprocess.run([sys.executable, str(RAIZ / "tools" / "bump.py"), versao, "--aplicar", *extra], cwd=RAIZ, check=False).returncode != 0:
        sys.exit(f"o bump falhou: a branch release/{versao} ficou com o que foi gravado; confira com git status.")
    rodar(sys.executable, "tools/verificar-versoes.py")
    rodar("cargo", "metadata", "--locked", "--format-version", "1", "--manifest-path", "src-tauri/Cargo.toml")
    rodar("git", "add", "-A")
    rodar("git", "commit", "-m", titulo_da_pr(versao))
    rodar("git", "push", "-u", "origin", f"release/{versao}")
    print(rodar(*comando_da_pr(versao, corpo)).strip())
    print("\nEspere o CI e o merge (squash). Depois: git switch main && git pull && tools/release.py tag")
    return 0


# ---------- a tag ----------


def checks_que_faltam(saida: str) -> list[str]:
    """`saida`: linhas `conclusão<TAB>nome` dos check-runs (como o release.yml lê). Devolve as verificações obrigatórias que não passaram."""
    passou = {linha.split("\t", 1)[1] for linha in saida.splitlines() if linha.startswith("success\t")}
    return [c for c in CHECKS if c not in passou]


def nome_da_tag(versao: str, rc: int | None) -> str:
    return f"v{versao}" if rc is None else f"v{versao}-rc{rc}"


def conferir_portao(sha: str) -> None:
    repo = rodar("gh", "repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner").strip()
    saida = rodar("gh", "api", "--paginate", f"repos/{repo}/commits/{sha}/check-runs?per_page=100", "--jq", '.check_runs[] | [.conclusion, .name] | @tsv')
    faltam = checks_que_faltam(saida)
    if faltam:
        sys.exit("o CI da main ainda não passou neste commit (o release.yml recusaria a tag): " + "; ".join(faltam))


def cmd_tag(args: argparse.Namespace) -> int:
    conferir_na_main_atualizada()
    versao = bump.versao_atual()
    sha = rodar("git", "rev-parse", "HEAD").strip()
    assunto = rodar("git", "log", "-1", "--format=%s").strip()
    if not assunto.startswith(f"chore(release): versão {versao}"):
        print(f"! o commit {sha[:8]} ({assunto}) não é o do bump da {versao}: a tag costuma sair no commit do bump (ou no que veio depois, se já está na main).")
    rc = None if args.final else proximo_rc(rodar("git", "tag", "--list", "v*").split())
    tag = nome_da_tag(versao, rc)
    if rodar("git", "tag", "--list", tag).strip():
        sys.exit(f"a tag {tag} já existe.")
    print(f"Tag sugerida: {tag} em {sha[:8]} (versionCode {version_code(versao)}){' (final: também fala com a Play Store se ENVIAR_PLAY_STORE=true)' if args.final else ''}")
    if not args.aplicar:
        print("Nada foi criado (simulação). Para valer, acrescente --aplicar (só com o CI da main verde no commit do bump).")
        return 0
    conferir_portao(sha)
    rodar("git", "tag", "-a", tag, "-m", f"Versão {versao}" + ("" if rc is None else f" (candidata {rc})"))
    rodar("git", "push", "origin", tag)
    print(f"Tag {tag} enviada. Acompanhe: tools/release.py conferir {tag}")
    return 0


# ---------- a conferência do release ----------


def conferir_soma(pasta: Path) -> list[str]:
    """Os problemas do SHA256SUMS: arquivo que falta ou cuja soma não bate. Vazio = tudo certo."""
    problemas = []
    for linha in (pasta / "SHA256SUMS").read_text(encoding="utf-8").splitlines():
        soma, _, nome = linha.partition("  ")
        nome = nome.strip().lstrip("*")
        if not nome:
            continue
        alvo = pasta / nome
        if not alvo.is_file():
            problemas.append(f"{nome}: listado no SHA256SUMS, mas não baixado")
        elif hashlib.sha256(alvo.read_bytes()).hexdigest() != soma:
            problemas.append(f"{nome}: a soma não bate")
    return problemas


def faltam_artefatos(nomes: list[str], versao: str) -> list[str]:
    esperados = [f"bibliotecamusical-{versao}.apk", f"bibliotecamusical-{versao}.aab", "SHA256SUMS"]
    return [e for e in esperados if e not in nomes]


def cmd_conferir(args: argparse.Namespace) -> int:
    tag = args.tag
    versao = tag.removeprefix("v").split("-rc")[0]
    for _ in range(args.tentativas):  # o release sai só no fim do workflow
        r = subprocess.run(["gh", "release", "view", tag, "--json", "assets,url"], cwd=RAIZ, capture_output=True, text=True, check=False)
        if r.returncode == 0:
            break
        print(f"release {tag} ainda não existe; esperando {args.intervalo} s...")
        time.sleep(args.intervalo)
    else:
        sys.exit(f"o release {tag} não apareceu: veja a execução em gh run list --workflow release.yml")
    info = json.loads(r.stdout)
    nomes = [a["name"] for a in info["assets"]]
    print(f"Release: {info['url']}\nArquivos: {', '.join(nomes)}")
    faltam = faltam_artefatos(nomes, versao)
    if faltam:
        sys.exit("faltam no release: " + ", ".join(faltam))
    with tempfile.TemporaryDirectory() as pasta:
        rodar("gh", "release", "download", tag, "--dir", pasta)
        problemas = conferir_soma(Path(pasta))
        if shutil.which("apksigner"):
            print(rodar("apksigner", "verify", "--print-certs", str(Path(pasta) / f"bibliotecamusical-{versao}.apk")).strip())
        else:
            print("apksigner não encontrado: o certificado não foi conferido (o release.yml já roda o `apksigner verify`).")
    if problemas:
        sys.exit("SHA256SUMS: " + "; ".join(problemas))
    print("APK, AAB e SHA256SUMS conferidos (as somas batem).")
    return 0


def argumentos(argv: list[str] | None = None) -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Bump e RC por linha de comando (simulação por padrão).")
    sub = ap.add_subparsers(dest="comando", required=True)
    p = sub.add_parser("preparar", help="sugere a versão e abre a PR de release")
    p.add_argument("versao", nargs="?", help="X.Y.Z; sem isto vale a sugerida pelos commits")
    p.add_argument("--sem-tezcat", action="store_true")
    t = sub.add_parser("tag", help="cria e envia a tag vX.Y.Z-rcN na main")
    t.add_argument("--final", action="store_true", help="tag final (vX.Y.Z), sem -rcN")
    c = sub.add_parser("conferir", help="confere os arquivos do release")
    c.add_argument("tag")
    c.add_argument("--tentativas", type=int, default=60)
    c.add_argument("--intervalo", type=int, default=60)
    for filho in (p, t):
        filho.add_argument("--aplicar", "--apply", action="store_true", help="faz de verdade (sem isto só mostra)")
    return ap.parse_args(argv)


def main() -> int:
    args = argumentos()
    return {"preparar": cmd_preparar, "tag": cmd_tag, "conferir": cmd_conferir}[args.comando](args)


if __name__ == "__main__":
    sys.exit(main())
