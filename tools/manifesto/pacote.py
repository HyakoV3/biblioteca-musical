"""O manifesto de UM pacote (`{"versao": 1, "pacote": {...}}`), igual para o hinário e para as partituras."""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from collections.abc import Callable
from pathlib import Path
from typing import NamedTuple

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402

# O `montar` de cada script: recebe o link e o arquivo e devolve o manifesto (ou levanta ValueError).
Montar = Callable[[str, Path], dict]
# O mesmo de `LIMITE_ZIP` em src/lib/sons/extrair.ts: acima disso o app recusa o download, e a falha só apareceria no aparelho.
LIMITE_ZIP = 100 * 1024 * 1024


def validar_https(link: str) -> None:
    """Levanta ValueError se o link não é um endereço https:// sem espaços."""
    if not link.startswith("https://") or len(link) <= len("https://") or any(c.isspace() for c in link):
        raise ValueError("o link precisa ser um endereço https:// sem espaços")


def manifesto_do_pacote(origem: tuple, dados: bytes) -> dict:
    """O manifesto de um pacote: o endereço, o nome do arquivo, o tamanho e o SHA-256 dos bytes. `origem` = (link, nome)."""
    link, nome = origem
    return {"versao": 1, "pacote": {"url": link, "arquivo": nome, "bytes": len(dados), "sha256": hashlib.sha256(dados).hexdigest()}}


class Regras(NamedTuple):
    """As validações de cada script: do link, do conteúdo e (opcional, antes de ler o arquivo) do nome."""
    link: Callable[[str], None]
    corpo: Callable[[str, bytes], None]
    nome: Callable[[Path], None] = lambda _: None


def montar_pacote(alvo: tuple, regras: Regras) -> dict:
    """O `montar` comum: valida o link e o nome, lê o arquivo, valida o conteúdo e monta o manifesto. `alvo` = (link, arquivo). Levanta ValueError (ou OSError ao ler)."""
    link, arquivo = alvo
    regras.link(link)
    regras.nome(arquivo)
    tamanho = arquivo.stat().st_size  # antes de ler: um zip enorme não é carregado na memória só para ser recusado
    if tamanho > LIMITE_ZIP:
        raise ValueError(f"{arquivo.name} tem {tamanho:,} bytes e o app recusa baixar acima de {LIMITE_ZIP:,} (LIMITE_ZIP em src/lib/sons/extrair.ts)")
    dados = arquivo.read_bytes()
    regras.corpo(arquivo.name, dados)
    return manifesto_do_pacote((link, arquivo.name), dados)


def gravar_manifesto(saida: Path, manifesto: dict) -> None:
    """Grava o manifesto em JSON (cria a pasta, se faltar)."""
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(json.dumps(manifesto, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


class Comando(NamedTuple):
    """A linha de comando de um script de manifesto: a descrição, o nome do argumento do arquivo e a saída padrão."""
    descricao: str
    argumento: str
    padrao: Path


def _montar_e_gravar(a: argparse.Namespace, fazer_manifesto: Callable) -> str | None:
    """Monta o manifesto e, com `--aplicar`, grava; devolve o resumo a mostrar (None se só simulou)."""
    manifesto = fazer_manifesto()
    p = manifesto["pacote"]
    resumo = f"{a.saida}: {p['bytes']:,} bytes, sha256 {p['sha256'][:12]}…"
    if not aplicar_ou_simular(a.aplicar, f"gravaria o manifesto em {resumo}"):
        return None
    gravar_manifesto(a.saida, manifesto)
    return resumo


def principal_pacote(comando: Comando, montar: Montar) -> int:
    """A linha de comando `LINK ARQUIVO [--saida X] [--aplicar]`: monta e resume; só grava com `--aplicar` (sem ele, simula). Devolve o código de saída (2 se o link, o arquivo ou a gravação não servem)."""
    ap = argparse.ArgumentParser(description=comando.descricao)
    ap.add_argument("link")
    ap.add_argument(comando.argumento, type=Path)
    ap.add_argument("--saida", type=Path, default=comando.padrao)
    flag_aplicar(ap)
    a = ap.parse_args()
    try:
        resumo = _montar_e_gravar(a, lambda: montar(a.link, getattr(a, comando.argumento)))
    except (OSError, ValueError) as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2
    if resumo is not None:
        print(resumo)
    return 0
