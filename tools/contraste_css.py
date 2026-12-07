"""Leitura dos tokens de cor de src/lib/tema.css, parte do tools/contraste.py: percorre os blocos do CSS e separa estilos, claro/escuro e alto contraste."""

import re


def tokens_da_folha(texto, m):
    """Tokens de cor (#rrggbb) do bloco que abre em `m`; {} se o bloco contém outros blocos (ex.: @media) ou não tem token."""
    fim = texto.find("}", m.end())
    prox_abre = texto.find("{", m.end())
    if prox_abre != -1 and prox_abre < fim:
        return {}
    return dict(re.findall(r"--([\w-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;", texto[m.end() : fim]))


def guardar_tokens(destinos, bloco):
    """Põe os tokens de um bloco no alto contraste ou no estilo a que o seletor se refere. `destinos` = (estilos, alto); `bloco` = (pilha, tokens)."""
    estilos, alto = destinos
    pilha, tokens = bloco
    # O bloco do alto contraste é UM bloco próprio. Os escuros "do sistema" só o citam dentro de :not(...), e esses
    # ficam em @media, então o que o identifica é o seletor ser exatamente :root[data-tema="alto-contraste"].
    if re.fullmatch(r':root\[data-tema="alto-contraste"\]', pilha[-1]):
        alto.update(tokens)
        return
    contexto = " ".join(pilha)
    achado = re.search(r'data-estilo="([\w-]+)"', contexto)
    estilo = estilos.setdefault(achado.group(1) if achado else "normal", {"claro": {}, "escuro": []})
    if "prefers-color-scheme: dark" in contexto or 'data-tema="escuro"' in contexto:
        estilo["escuro"].append(tokens)
    else:
        estilo["claro"].update(tokens)


def _passo_do_css(m, leitura):
    """Trata um `{` (abre seletor e guarda os tokens do bloco) ou um `}` (fecha) do CSS. `leitura` = (texto, pilha, destinos)."""
    texto, pilha, destinos = leitura
    if m.group(0) == "}":
        pilha.pop()
        return
    pilha.append(m.group(1).strip())
    tokens = tokens_da_folha(texto, m)
    if tokens:
        guardar_tokens(destinos, (pilha, tokens))


def ler_tokens(texto):
    """Devolve ({estilo: {"claro": {...}, "escuro": [{...}, {...}]}}, {tokens do alto contraste}) percorrendo o CSS.

    O estilo vem de [data-estilo="x"] no seletor (sem ele, é o "normal"). O escuro de cada estilo tem dois blocos que
    precisam ser idênticos: um em @media (prefers-color-scheme: dark) e outro em [data-tema="escuro"]."""
    texto = re.sub(r"/\*.*?\*/", "", texto, flags=re.S)
    estilos = {}
    alto = {}
    pilha = []  # seletores abertos
    for m in re.finditer(r"([^{};]*)\{|\}", texto):
        _passo_do_css(m, (texto, pilha, (estilos, alto)))
    return estilos, alto


def paletas_finais(estilos, nome_estilo):
    """(claro, escuro) finais de um estilo, já com o que ele herda do normal."""
    est = estilos[nome_estilo]
    escuros = est["escuro"]
    escuro = escuros[0] if escuros else {}
    # Cada estilo só redefine o que muda; o resto vem do normal (o :root padrão). Aqui conferimos a paleta final, na
    # ordem real da cascata do CSS. No escuro, o bloco claro do estilo (:root[data-estilo], especificidade igual à do
    # escuro base e escrito depois) também vale e vence o escuro base; só então o escuro do estilo (mais específico)
    # vence o claro. Ou seja: escuro base < claro do estilo < escuro do estilo. Se o escuro de um estilo omitir um
    # token, o que a pessoa vê é o valor claro do estilo, e é esse que precisa ser conferido.
    if nome_estilo == "normal":
        return est["claro"], escuro
    base = estilos["normal"]
    claro = {**base["claro"], **est["claro"]}
    escuro = {**(base["escuro"][0] if base["escuro"] else {}), **est["claro"], **escuro}
    return claro, escuro
