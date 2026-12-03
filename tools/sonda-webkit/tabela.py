#!/usr/bin/env python3
"""Transforma o relatório JSON da sonda numa tabela Markdown "funciona / não funciona" (vai para o resumo do job).

    tabela.py RELATORIO.json [VERSAO_DO_IOS]

Só repete o que a sonda mediu naquele runtime: "só com iOS >= X" é preciso comparar com rodadas em outras versões do runtime (a coluna mostra a versão medida)."""

import json
import sys
from pathlib import Path

rotulo = {"ok": "funciona", "fail": "não funciona", "na": "n/a"}
if len(sys.argv) < 2:
    sys.exit("uso: tabela.py RELATORIO.json [VERSAO_DO_IOS]")
try:
    dados = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    resultados = dados["resultados"]
except (OSError, ValueError, KeyError, TypeError) as erro:
    sys.exit(f"relatório ilegível ou sem 'resultados' ({erro!r})")
ios = sys.argv[2] if len(sys.argv) > 2 else "?"
print(f"Medido no simulador, runtime iOS {ios} ({dados.get('quando')})\n")
print("| Recurso | Resultado | Detalhe |\n|---|---|---|")
for r in resultados:
    det = r["detalhe"].replace("|", "\\|").replace("\n", " ")
    rid = r["id"].replace("|", "\\|")
    print(f"| {rid} | {rotulo.get(r['status'], r['status'])} (iOS {ios}) | {det} |")
