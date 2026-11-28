"""Leitura do SVG do ícone do app: confere a convenção do desenho e separa a placa do símbolo (usado por tools/gerar-icone-do-app.py)."""
import re

CAMINHO = re.compile(r'<path fill="(#[0-9a-fA-F]{6})" d="(.*?)"\s*/>', re.S)
# O desenho é só caminhos preenchidos; o resto é recusado, porque poderia fazer o Inkscape ler arquivo local ou rede: script, imagem, objeto
# estrangeiro, <use> e <style> (referências e @import), qualquer href (inclusive `xlink:href`), manipuladores de evento, entidades externas
# do DOCTYPE e url() que não seja só uma referência interna (#id). `\son...=` e não `on...=`: o cabeçalho XML tem `standalone="no"`, que
# termina em "one=".
PROIBIDO = re.compile(
    r"<(?:script|image|foreignObject|use|style)\b|(?:^|[\s:])href\s*=|\son[a-z]+\s*=|<!ENTITY|@import|url\(\s*[\"']?\s*[^#\s\"')]",
    re.I,
)


class ErroIcone(Exception):
    pass


def achar_grupo(svg: str):
    """(início, fim) do grupo inicial de traços finos, que vem logo depois do <svg ...>. Levanta ErroIcone se não for o esperado."""
    achou = re.search(r"<g[\s>/]", svg)
    if achou is None or "<svg" not in svg[: achou.start()]:
        raise ErroIcone("não achei o grupo de traços depois do <svg ...>: o arquivo não é o esperado")
    inicio = achou.start()
    if svg[svg.index(">", inicio) - 1] == "/":
        raise ErroIcone("o grupo de traços está autofechado (<g/>): o arquivo não é o esperado")
    fecha = svg.find("</g>", inicio)
    if fecha < 0:
        raise ErroIcone("o grupo de traços não fecha (</g>): o arquivo está truncado ou não é o esperado")
    return inicio, fecha + len("</g>")


def separar_camadas(svg: str):
    """(cabeçalho do SVG, [(cor, d)] da placa, [(cor, d)] do símbolo). Confere a convenção do desenho e recusa SVG com conteúdo ativo."""
    if PROIBIDO.search(svg):
        raise ErroIcone("o SVG tem script, imagem, <use>, <style>, link, entidade externa ou url() externo: só desenho (caminhos) é aceito")
    inicio, fim_grupo = achar_grupo(svg)
    cabecalho = svg[:inicio]
    caminhos = CAMINHO.findall(svg[fim_grupo:])
    if len(caminhos) < 3:
        raise ErroIcone(f"esperava a moldura, a placa e o símbolo; achei {len(caminhos)} caminhos preenchidos")
    if caminhos[1][0].lower() == caminhos[0][0].lower():
        raise ErroIcone("os dois primeiros caminhos (moldura e placa) deviam ter cores diferentes")
    return cabecalho, caminhos[:2], caminhos[2:]


def montar_svg(cabecalho: str, caminhos) -> str:
    corpo = "".join(f'<path fill="{cor}" d="{d}"/>\n' for cor, d in caminhos)
    return cabecalho + corpo + "</svg>\n"
