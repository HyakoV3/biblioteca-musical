"""O passo do `mscx2json` no `gerar-exemplo.py`: roda o conversor sobre os .mscx e devolve o hinario.json."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

from .saida import RAIZ, com_titulos, formatar


def _ler_avisos(avisos: Path) -> str:
    return avisos.read_text(encoding="utf-8").strip() if avisos.is_file() else ""


def rodar_conversor(dados: dict, fontes: Path) -> tuple[str | None, str]:
    """Roda o `mscx2json`: devolve (stdout, texto dos avisos), ou (None, "") se o conversor falhou (imprime o erro)."""
    with tempfile.TemporaryDirectory() as t:
        avisos = Path(t) / "avisos.txt"
        cmd = ["cargo", "run", "--release", "--quiet", "--manifest-path", str(RAIZ / "tools" / "mscx2json" / "Cargo.toml"), "--",
               "--id", dados["hinario"]["id"], "--nome", dados["hinario"]["nome"], "--avisos", str(avisos), str(fontes / "mscx")]
        r = subprocess.run(cmd, capture_output=True, text=True)
        texto = _ler_avisos(avisos) if r.returncode == 0 else ""  # com o conversor falhado, o avisos.txt nem é aberto
    if r.returncode != 0:
        print(r.stderr, file=sys.stderr)
        return None, ""
    return r.stdout, texto


def converter(dados: dict, fontes: Path) -> str | None:
    """Roda `tools/mscx2json`; devolve o hinario.json formatado (uma linha por hino), ou None (e imprime) se houve erro ou aviso."""
    saida, texto = rodar_conversor(dados, fontes)
    if saida is None:
        return None
    if texto and texto != "sem avisos":
        print("avisos do conversor (o exemplo tem de sair limpo):\n" + texto, file=sys.stderr)
        return None
    return formatar(com_titulos(json.loads(saida), dados))
