#!/usr/bin/env python3
"""Confere os dicionários de tradução em src/lib/i18n/*.ts.

Uso:  python3 tools/verificar-traducoes.py     # sai com código 1 se achar algum problema

Verifica, tendo o português (pt.ts) como referência:
  - todo idioma tem exatamente as mesmas chaves (nenhuma faltando, nenhuma sobrando);
  - os parâmetros {entre chaves} de cada texto são os mesmos do português;
  - toda chave de plural ("plural.x.um", ".zero", ".dois", ".poucos", ".muitos") tem a forma ".outros".
O TypeScript já acusa chave faltando; este script cobre também parâmetros e plurais.
"""
import re
import sys
from itertools import chain
from pathlib import Path

PASTA = Path(__file__).resolve().parent.parent / "src" / "lib" / "i18n"
REFERENCIA = "pt"
SUFIXOS_PLURAL = ("zero", "um", "dois", "poucos", "muitos", "outros")


def ler(codigo):
    texto = (PASTA / f"{codigo}.ts").read_text(encoding="utf-8")
    return dict(re.findall(r'^\s*"?([\w.\-]+)"?:\s*"((?:[^"\\]|\\.)*)"', texto, re.M))


def parametros(texto):
    return sorted(re.findall(r"\{(\w+)\}", texto))


def codigos_de_idioma():
    """Só arquivos cujo nome é um código de idioma (pt, es, en, pt-BR...); ignora index.svelte.ts etc."""
    return sorted(p.stem for p in PASTA.glob("*.ts") if re.fullmatch(r"[a-z]{2,3}(-[A-Za-z0-9]+)?", p.stem))


def problemas_de_chaves(c, dicts):
    """Chaves faltando ou sobrando de um idioma em relação à referência."""
    d, ref = dicts[c], dicts[REFERENCIA]
    problemas = [f"{c}: falta a chave {k!r}" for k in sorted(set(ref) - set(d))]
    problemas += [f"{c}: chave {k!r} não existe em {REFERENCIA}" for k in sorted(set(d) - set(ref))]
    return problemas


def problema_de_parametros(onde, valores):
    """Mensagem se os parâmetros {x} do texto diferem dos da referência; None se iguais. `onde` = "idioma: 'chave'"; `valores` = (texto da referência, texto do idioma)."""
    valor_ref, valor = valores
    if parametros(valor_ref) == parametros(valor):
        return None
    return f"{onde} tem parâmetros {parametros(valor)}, esperado {parametros(valor_ref)}"


def problemas_de_parametros(c, dicts):
    """Textos de um idioma cujos parâmetros diferem dos do português (só nas chaves comuns)."""
    d, ref = dicts[c], dicts[REFERENCIA]
    achados = (problema_de_parametros(f"{c}: {k!r}", (v, d[k])) for k, v in ref.items() if k in d)
    return list(filter(None, achados))


def problemas_de_plural(c, d):
    """Chaves de plural sem a forma '.outros'."""
    bases = {k.rsplit(".", 1)[0] for k in d if k.startswith("plural.") and k.rsplit(".", 1)[1] in SUFIXOS_PLURAL}
    sem_outros = filter(lambda b: f"{b}.outros" not in d, sorted(bases))
    return [f"{c}: a chave de plural {b!r} não tem a forma '.outros'" for b in sem_outros]


def problemas_do_idioma(c, dicts):
    """Todos os problemas de um idioma, na ordem: chaves, parâmetros, plurais."""
    problemas = []
    if c != REFERENCIA:
        problemas += problemas_de_chaves(c, dicts)
        problemas += problemas_de_parametros(c, dicts)
    return problemas + problemas_de_plural(c, dicts[c])


def listar_problemas(problemas):
    """Imprime os problemas e encerra com código 1."""
    print(f"\n{len(problemas)} problema(s):")
    for p in problemas:
        print("  -", p)
    sys.exit(1)


def imprimir_resumo(codigos, dicts):
    print(f"idiomas: {', '.join(codigos)} | chaves por idioma: {', '.join(f'{c} {len(d)}' for c, d in dicts.items())}")


def main():
    codigos = codigos_de_idioma()
    dicts = {c: ler(c) for c in codigos}
    problemas = list(chain.from_iterable(problemas_do_idioma(c, dicts) for c in dicts))

    imprimir_resumo(codigos, dicts)
    if problemas:
        listar_problemas(problemas)
    print("Traduções consistentes.")


if __name__ == "__main__":
    main()
