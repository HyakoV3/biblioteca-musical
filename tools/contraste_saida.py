"""Impressão da tabela de contraste (texto ou Markdown), parte do tools/contraste.py."""


def cabecalho_do_estilo(nome_estilo, markdown):
    if markdown:
        print(f"\n#### Estilo `{nome_estilo}`\n")
        print("| Par (texto / fundo) | Uso | Meta | Claro | Escuro |")
        print("|---|---|---|---|---|")
    else:
        print(f"\n== Estilo {nome_estilo} ==")


def imprimir_par_markdown(par, linha):
    """Linha Markdown de um par (linha = [(tema, razão, passou) do claro, idem do escuro])."""
    fg, bg, minimo, desc = par
    cel = lambda x: "—" if x[1] is None else f"{x[1]:.2f}:1 {'✓' if x[2] else '✗'}"
    print(f"| `{fg}` / `{bg}` | {desc} | {minimo}:1 | {cel(linha[0])} | {cel(linha[1])} |")


def imprimir_par_texto(par, linha):
    """Linha de texto de um par (mesmo formato de `linha`)."""
    fg, bg, minimo, _ = par
    partes = "  ".join(
        f"{n}: {'sem token' if r is None else f'{r:5.2f}:1 ' + ('ok' if ok else 'FALHA')}" for n, r, ok in linha
    )
    print(f"{fg + ' / ' + bg:<32} (meta {minimo}:1)  {partes}")


def cabecalho_do_alto_contraste(markdown):
    if markdown:
        print("\n#### Modo `alto-contraste` (metas AAA)\n")
        print("| Par (texto / fundo) | Uso | Meta | Contraste |")
        print("|---|---|---|---|")
    else:
        print("\n== Modo alto contraste (metas AAA) ==")


def imprimir_par_alto_markdown(par, resultado):
    """Linha Markdown de um par do alto contraste; resultado = (meta, razão, passou)."""
    fg, bg, _, desc = par
    meta, r, ok = resultado
    print(f"| `{fg}` / `{bg}` | {desc} | {meta}:1 | {r:.2f}:1 {'✓' if ok else '✗'} |")


def imprimir_par_alto_texto(par, resultado):
    """Linha de texto de um par do alto contraste (mesmo formato de `resultado`)."""
    fg, bg, _, _ = par
    meta, r, ok = resultado
    print(f"{fg + ' / ' + bg:<32} (meta {meta}:1)  {r:5.2f}:1 {'ok' if ok else 'FALHA'}")


IMPRIMIR_ALTO = {True: imprimir_par_alto_markdown, False: imprimir_par_alto_texto}
