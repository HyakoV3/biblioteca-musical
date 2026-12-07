#!/usr/bin/env python3
"""Confere o contraste (WCAG 2.2) dos tokens de cor de src/lib/tema.css.

Uso:  python3 tools/contraste.py            # imprime a tabela e falha (exit 1) se algum par reprovar
      python3 tools/contraste.py --markdown # tabela em Markdown (para docs/design-tokens.md)

Lê os tokens do próprio CSS, um conjunto por estilo (normal, pergaminho, marinho; ver data-estilo). Em cada estilo há
o tema claro (um bloco) e o escuro (dois blocos, que precisam ser idênticos: o de @media (prefers-color-scheme: dark)
e o de [data-tema="escuro"]).

O modo "alto contraste" (I-06, :root[data-tema="alto-contraste"]) é uma paleta à parte, de um bloco só, que vale em
qualquer estilo. Ele é conferido com metas AAA (7:1 no texto e 4,5:1 nos componentes), mais rígidas que as do resto.
"""
import sys
from pathlib import Path

from contraste_css import ler_tokens, paletas_finais
from contraste_saida import IMPRIMIR_ALTO, cabecalho_do_alto_contraste, cabecalho_do_estilo, imprimir_par_markdown, imprimir_par_texto

CSS = Path(__file__).resolve().parent.parent / "src" / "lib" / "tema.css"

# (primeiro plano, fundo, mínimo, descrição). 4,5:1 = texto; 3:1 = componente de interface (1.4.11).
PARES = [
    ("texto", "fundo", 4.5, "Texto principal sobre o fundo"),
    ("texto", "superficie", 4.5, "Texto principal sobre cartões e campos"),
    ("suave", "fundo", 4.5, "Texto secundário sobre o fundo"),
    ("suave", "superficie", 4.5, "Texto secundário sobre cartões e campos"),
    ("acento", "fundo", 4.5, "Links e destaques sobre o fundo"),
    ("acento", "superficie", 4.5, "Links e destaques sobre cartões"),
    ("acento-texto", "acento", 4.5, "Texto do botão principal"),
    ("perigo", "fundo", 4.5, "Texto de ação destrutiva sobre o fundo"),
    ("perigo", "superficie", 4.5, "Texto de ação destrutiva sobre cartões"),
    ("sucesso", "superficie", 3.0, "Ícone de sucesso"),
    ("borda-controle", "fundo", 3.0, "Limite de controles sobre o fundo"),
    ("borda-controle", "superficie", 3.0, "Limite de controles sobre cartões"),
    ("foco", "fundo", 3.0, "Anel de foco sobre o fundo"),
    ("foco", "superficie", 3.0, "Anel de foco sobre cartões"),
    ("ouro-linha", "borda", 3.0, "Preenchimento da barra de progresso sobre a trilha"),
    ("ouro-linha", "fundo", 4.5, "Marca do final e aba selecionada sobre o fundo"),
    ("ouro-linha", "superficie", 4.5, "Marca do final e contorno da parte que toca sobre cartões"),
    ("ouro-sobre", "ouro", 4.5, "Texto da parte que está tocando"),
]


def luminancia(hex_):
    h = hex_.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def razao(a, b):
    la, lb = sorted((luminancia(a), luminancia(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def erros_do_estilo(nome_estilo, est):
    """Imprime os erros de estrutura de um estilo (escuro e claro) e devolve quantos foram."""
    falhas = 0
    escuros = est["escuro"]
    if len(escuros) != 2 or escuros[0] != escuros[1]:
        print(f"ERRO ({nome_estilo}): os dois blocos do escuro precisam existir e ter os mesmos valores.")
        falhas += 1
    if not est["claro"]:
        print(f"ERRO ({nome_estilo}): falta o bloco claro.")
        falhas += 1
    return falhas


def avaliar_par(par, paleta):
    """(razão ou None se falta token, passou?)."""
    fg, bg, minimo, _ = par
    if fg not in paleta or bg not in paleta:
        return None, False
    r = razao(paleta[fg], paleta[bg])
    return r, r >= minimo


def conferir_estilo(paletas, markdown):
    """Confere e imprime todos os pares de um estilo; `paletas` = (claro, escuro). Devolve quantos falharam."""
    imprimir = {True: imprimir_par_markdown, False: imprimir_par_texto}[markdown]
    falhas = 0
    for par in PARES:
        linha = [(nome, *avaliar_par(par, paleta)) for nome, paleta in zip(("claro", "escuro"), paletas)]
        falhas += sum(not ok for _, _, ok in linha)
        imprimir(par, linha)
    return falhas


def conferir_par_alto(par, destino):
    """Confere e imprime um par do alto contraste; devolve 1 se falhou (ou faltou token), senão 0. `destino` = (paleta do alto contraste, função que imprime)."""
    alto, imprimir = destino
    fg, bg, minimo, _ = par
    meta = 7.0 if minimo >= 4.5 else 4.5  # AAA: 7:1 onde o normal pede 4,5:1 (texto) e 4,5:1 onde pede 3:1 (componentes)
    if fg not in alto or bg not in alto:
        print(f"ERRO (alto-contraste): falta o token {fg if fg not in alto else bg}.")
        return 1
    r = razao(alto[fg], alto[bg])
    ok = r >= meta
    imprimir(par, (meta, r, ok))
    return int(not ok)


def conferir_alto_contraste(alto, markdown):
    """Modo alto contraste: uma paleta só, com metas AAA. Devolve quantos pares falharam."""
    cabecalho_do_alto_contraste(markdown)
    if not alto:
        print("ERRO: falta o bloco :root[data-tema=\"alto-contraste\"].")
        return 1
    return sum(conferir_par_alto(par, (alto, IMPRIMIR_ALTO[markdown])) for par in PARES)


def conferir_estilos(estilos, markdown):
    """Confere a estrutura e os pares de cada estilo; devolve quantos problemas deu."""
    falhas = 0
    for nome_estilo, est in estilos.items():
        falhas += erros_do_estilo(nome_estilo, est)
        cabecalho_do_estilo(nome_estilo, markdown)
        falhas += conferir_estilo(paletas_finais(estilos, nome_estilo), markdown)
    return falhas


def main():
    markdown = "--markdown" in sys.argv
    estilos, alto = ler_tokens(CSS.read_text(encoding="utf-8"))
    if "normal" not in estilos:
        print("ERRO: falta o estilo normal (o :root padrão).")
        sys.exit(1)
    falhas = conferir_estilos(estilos, markdown) + conferir_alto_contraste(alto, markdown)
    if not markdown:
        print("\nTudo dentro da meta." if falhas == 0 else f"\n{falhas} problema(s) encontrado(s).")
    sys.exit(int(falhas != 0))


if __name__ == "__main__":
    main()
