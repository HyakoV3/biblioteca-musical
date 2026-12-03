#!/usr/bin/env python3
"""Plano B da sonda: lê do contêiner de dados do app (no simulador) o localStorage do WKWebView e imprime o relatório JSON da sonda, se achar.

    ler-localstorage.py PASTA_DE_DADOS_DO_APP > relatorio.json

O WebKit guarda o localStorage em SQLite (tabela ItemTable); os valores são texto UTF-16 (BLOB)."""

import sqlite3
import sys
from contextlib import closing
from pathlib import Path

CHAVE = "bm-sonda-relatorio"
raiz = Path(sys.argv[1])
for arq in raiz.rglob("*"):
    if not arq.is_file() or arq.suffix not in {".localstorage", ".sqlite3", ".db", ""} or arq.stat().st_size == 0:
        continue
    try:
        with closing(sqlite3.connect(f"file:{arq}?mode=ro", uri=True)) as con:
            linhas = con.execute("SELECT value FROM ItemTable WHERE key = ?", (CHAVE,)).fetchall()
        for valor, in linhas:
            print(valor.decode("utf-16-le") if isinstance(valor, bytes) else str(valor))
            sys.exit(0)
    except (sqlite3.Error, UnicodeDecodeError):
        continue
print(f"localStorage com {CHAVE} não encontrado em {raiz}", file=sys.stderr)
sys.exit(1)
