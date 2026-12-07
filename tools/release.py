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
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import bump
import mudancas
from release_versao import (
    CHECKS,
    Commit,
    checks_que_faltam,
    comando_da_pr,
    conferir_soma,
    faltam_artefatos,
    nome_da_tag,
    proximo_rc,
    proxima_versao,
    titulo_da_pr,
    version_code,
)

RAIZ = Path(__file__).resolve().parent.parent
SO_NO_FINAL = " (final: também fala com a Play Store se ENVIAR_PLAY_STORE=true)"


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
    return list(filter(lambda par: not mudancas.RUIDO.match(par[0]), pares))


# ---------- a PR ----------


def corpo_da_pr(versao: str, assuntos: list[str]) -> str:
    notas = mudancas.lista(assuntos, limite=len(assuntos) or 1)
    return (
        f"Sobe o app para a **{versao}** (`versionCode` {version_code(versao)}) com `tools/bump.py` ({len(bump.regras(bump.versao_atual()))} arquivos) e o resumo do Tezcat no `CHANGELOG.md`.\n\n"
        f"{notas}## Como conferir\n\n"
        "- `python3 tools/verificar-versoes.py` (as versões do Android e do iOS batem) e `cargo metadata --locked` em `src-tauri`.\n"
        "- Depois do merge e do CI da `main` no commit do bump: `tools/release.py tag` (sugere o `-rcN`).\n"
    )


def conferir_arvore_limpa() -> None:
    if rodar("git", "status", "--porcelain").strip():
        sys.exit("a árvore de trabalho tem mudanças não commitadas: limpe antes (nada foi gravado).")


def conferir_na_main_atualizada() -> None:
    rodar("git", "fetch", "--tags", "--quiet", "origin")
    if rodar("git", "rev-parse", "HEAD").strip() != rodar("git", "rev-parse", "origin/main").strip():
        sys.exit("o HEAD não é o origin/main: faça o bump a partir da main atualizada (nada foi gravado).")


def mostrar_plano(situacao: tuple, args: argparse.Namespace) -> tuple[str, str]:
    """Imprime a versão sugerida, o plano do bump e a PR; devolve a versão escolhida e o corpo da PR. `situacao` = (atual, tag, commits)."""
    atual, tag, commits = situacao
    sugestao = proxima_versao(atual, commits)
    versao = args.versao or sugestao[0]
    bump.conferir_ordem(atual, versao)
    print(f"Versão atual {atual}, última tag {tag}, {len(commits)} commit(s) desde então.")
    if sugestao:
        print(f"Sugerida: {sugestao[0]} ({sugestao[1]})" + ("" if args.versao in (None, sugestao[0]) else f"; você pediu {versao}"))
    print(f"versionCode: {version_code(versao)}\n")
    bump.mostrar(bump.planejar(atual, versao), (atual, versao, args.sem_tezcat))
    corpo = corpo_da_pr(versao, [a for a, _ in commits])
    print(f"\nBranch: release/{versao}\nPR: {titulo_da_pr(versao)}  (assignee @me, etiqueta chore, sem co-autoria)\n\n{corpo}")
    return versao, corpo


def cmd_preparar(args: argparse.Namespace) -> int:
    atual = bump.versao_atual()
    tag = mudancas.ultima_tag(atual)
    if tag is None:
        sys.exit(f"sem tag da versão {atual} para contar os commits (git fetch --tags).")
    commits = commits_desde(tag)
    sugestao = proxima_versao(atual, commits)
    if sugestao is None and not args.versao:
        sys.exit(f"nenhum commit depois de {tag}: nada a lançar.")
    plano = mostrar_plano((atual, tag, commits), args)
    if not args.aplicar:
        print("Nada foi gravado (simulação). Para valer, acrescente --aplicar.")
        return 0
    return aplicar_preparo(plano, args.sem_tezcat)


def aplicar_preparo(plano: tuple, sem_tezcat: bool) -> int:
    """Abre a branch e a PR do bump; `plano` é (versão, corpo da PR), como o mostrar_plano devolve."""
    versao, corpo = plano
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


def conferir_portao(sha: str) -> None:
    repo = rodar("gh", "repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner").strip()
    saida = rodar("gh", "api", "--paginate", f"repos/{repo}/commits/{sha}/check-runs?per_page=100", "--jq", '.check_runs[] | [.conclusion, .name] | @tsv')
    faltam = checks_que_faltam(saida)
    if faltam:
        sys.exit("o CI da main ainda não passou neste commit (o release.yml recusaria a tag): " + "; ".join(faltam))


def avisar_se_nao_for_o_bump(sha: str, versao: str) -> None:
    assunto = rodar("git", "log", "-1", "--format=%s").strip()
    if not assunto.startswith(titulo_da_pr(versao)):
        print(f"! o commit {sha[:8]} ({assunto}) não é o do bump da {versao}: a tag costuma sair no commit do bump (ou no que veio depois, se já está na main).")


def cmd_tag(args: argparse.Namespace) -> int:
    conferir_na_main_atualizada()
    versao = bump.versao_atual()
    sha = rodar("git", "rev-parse", "HEAD").strip()
    avisar_se_nao_for_o_bump(sha, versao)
    rc = None if args.final else proximo_rc(rodar("git", "tag", "--list", "v*").split())
    tag = nome_da_tag(versao, rc)
    if rodar("git", "tag", "--list", tag).strip():
        sys.exit(f"a tag {tag} já existe.")
    print(f"Tag sugerida: {tag} em {sha[:8]} (versionCode {version_code(versao)}){SO_NO_FINAL * args.final}")
    if not args.aplicar:
        print("Nada foi criado (simulação). Para valer, acrescente --aplicar (só com o CI da main verde no commit do bump).")
        return 0
    conferir_portao(sha)
    rodar("git", "tag", "-a", tag, "-m", f"Versão {versao}" + f" (candidata {rc})" * (rc is not None))
    rodar("git", "push", "origin", tag)
    print(f"Tag {tag} enviada. Acompanhe: tools/release.py conferir {tag}")
    return 0


# ---------- a conferência do release ----------


def consultar_release(tag: str) -> dict | None:
    """O JSON do `gh release view` da tag, ou None se o release ainda não existe."""
    r = subprocess.run(["gh", "release", "view", tag, "--json", "assets,url"], cwd=RAIZ, capture_output=True, text=True, check=False)
    return json.loads(r.stdout) if r.returncode == 0 else None


def esperar_release(args: argparse.Namespace) -> dict:
    """Espera o release da tag aparecer (ele sai só no fim do workflow) e devolve o seu JSON."""
    for _ in range(args.tentativas):
        info = consultar_release(args.tag)
        if info is not None:
            return info
        print(f"release {args.tag} ainda não existe; esperando {args.intervalo} s...")
        time.sleep(args.intervalo)
    sys.exit(f"o release {args.tag} não apareceu: veja a execução em gh run list --workflow release.yml")


def baixar_e_conferir(tag: str, versao: str) -> list[str]:
    """Baixa os arquivos do release, confere as somas e, se houver apksigner, o certificado; devolve os problemas das somas."""
    with tempfile.TemporaryDirectory() as pasta:
        rodar("gh", "release", "download", tag, "--dir", pasta)
        problemas = conferir_soma(Path(pasta))
        apk = Path(pasta) / f"bibliotecamusical-{versao}.apk"
        print(rodar("apksigner", "verify", "--print-certs", str(apk)).strip() if shutil.which("apksigner") else "apksigner não encontrado: o certificado não foi conferido (o release.yml já roda o `apksigner verify`).")
    return problemas


def cmd_conferir(args: argparse.Namespace) -> int:
    tag = args.tag
    versao = tag.removeprefix("v").split("-rc")[0]
    info = esperar_release(args)
    nomes = [a["name"] for a in info["assets"]]
    print(f"Release: {info['url']}\nArquivos: {', '.join(nomes)}")
    faltam = faltam_artefatos(nomes, versao)
    if faltam:
        sys.exit("faltam no release: " + ", ".join(faltam))
    problemas = baixar_e_conferir(tag, versao)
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
