"""Escreve no SVG os tempos (`data-t`, `data-f`) de cada nota, pausa e ligadura (ver `tempos.py`)."""
import re

from .tempos import ELEMENTO_COM_TEMPO, LIGADURA_NO_SVG, MINIMO, numero_curto

# O desenho (`d`) de cada curva: duas curvas sobre as mesmas notas com o MESMO desenho são DUPLICATAS (o MuseScore guarda duas ligaduras iguais, uma por cima da outra) e cada
# uma leva o tempo inteiro; os PEDAÇOS de uma curva partida pelo fim da linha têm desenhos diferentes (um no fim de uma linha e outro no começo da seguinte) e dividem o tempo.
DESENHO_DA_CURVA = re.compile(r'<g id="([^"]+)" class="(?:tie|slur)"[^>]*>\s*<path d="([^"]*)"')


def _com_tempo(elemento: str, intervalo: tuple) -> str:
    """O `<g ...>` do elemento com `data-t` e `data-f` no fim da tag. `intervalo` = (início, fim)."""
    inicio, fim = intervalo
    return f'{elemento[:-1]} data-t="{numero_curto(inicio)}" data-f="{numero_curto(fim)}">'


def _marcar_elementos(svg: str, tempos: dict) -> tuple:
    """O SVG com o tempo em cada nota e pausa que tem tempo (e duração), e quantos foram marcados."""
    marcados = [_elemento_marcado(m, tempos) for m in ELEMENTO_COM_TEMPO.finditer(svg)]  # um por achado, na ordem do SVG; None = sem tempo
    saida = iter(marcados)
    return ELEMENTO_COM_TEMPO.sub(lambda m: next(saida) or m.group(0), svg), sum(n is not None for n in marcados)


def _elemento_marcado(m: re.Match, tempos: dict) -> str | None:
    """O elemento que `m` achou com o tempo, ou None se ele não tem tempo (ou tem duração zero)."""
    inicio, fim = tempos.get(m.group(1), (0, 0))
    return _com_tempo(m.group(0), (inicio, fim)) if fim - inicio > MINIMO else None


def _agrupar_pedacos(ligaduras: list) -> tuple:
    """Os pedaços de uma ligadura partida pelo fim da linha só se juntam aos da MESMA espécie: uma ligadura de prolongamento e uma de expressão sobre as mesmas
    duas notas são curvas diferentes, e dividir o tempo entre elas daria meio tempo a cada uma. Devolve (ids por `(expressão?, de, até)`, duração por `(de, até)`)."""
    pedacos = {}
    for gid, de, ate, *resto in ligaduras:
        pedacos.setdefault((bool(resto), de, ate), []).append(gid)
    duracoes = {(item[1], item[2]): item[3] for item in ligaduras if len(item) > 3}
    return pedacos, duracoes


def _dividir_entre_pedacos(curvas: tuple, intervalo: tuple) -> dict:
    """O tempo de cada curva (id -> (início, fim)): os pedaços são os desenhos DIFERENTES, na ordem do SVG; as duplicatas de um mesmo desenho (ou curvas sem
    desenho conhecido, cada uma por si) ficam no mesmo pedaço. `curvas` = (ids, desenho de cada id); `intervalo` = (início, fim)."""
    ids, desenho = curvas
    inicio, fim = intervalo
    lugares = list(dict.fromkeys(desenho.get(gid, gid) for gid in ids))
    passo = (fim - inicio) / len(lugares)
    saida = {}
    for gid in ids:
        k = lugares.index(desenho.get(gid, gid))
        saida[gid] = (inicio + k * passo, inicio + (k + 1) * passo)
    return saida


def _intervalo_da_curva(da_nota: tuple | None, duracao_da_expressao: float | None) -> tuple | None:
    """`(início, fim)` da curva a partir do tempo da nota que abre; na de expressão o fim é o começo da nota que fecha. None sem tempo ou sem duração."""
    if da_nota is None:
        return None
    inicio, fim = da_nota
    if duracao_da_expressao is not None:
        fim = inicio + duracao_da_expressao
    return (inicio, fim) if fim - inicio > MINIMO else None


def _tempo_do_grupo(grupo: tuple, medidas: tuple) -> dict:
    """O tempo das curvas de um grupo de pedaços; `grupo` = ((expressão?, de, até), ids), `medidas` = (tempos, duração por `(de, até)`, desenho)."""
    (expressao, de, ate), ids = grupo
    tempos, duracoes, desenho = medidas
    intervalo = _intervalo_da_curva(tempos.get(de), duracoes[(de, ate)] if expressao else None)
    return {} if intervalo is None else _dividir_entre_pedacos((ids, desenho), intervalo)


def _tempo_das_curvas(ligaduras: list, medidas: tuple) -> dict:
    """O tempo de cada curva: o da nota que abre (na de expressão, até o começo da nota que fecha), dividido entre os pedaços da mesma ligadura. `medidas` = (tempos, desenho)."""
    tempos, desenho = medidas
    pedacos, duracoes = _agrupar_pedacos(ligaduras)
    saida = {}
    for grupo in pedacos.items():
        saida.update(_tempo_do_grupo(grupo, (tempos, duracoes, desenho)))
    return saida


def _marcar_curvas(svg: str, tempo_da_curva: dict) -> str:
    def curva(m):
        t = tempo_da_curva.get(m.group(1))
        return m.group(0) if t is None else _com_tempo(m.group(0), t)

    return LIGADURA_NO_SVG.sub(curva, svg)


def marcar_notas(svg: str, medidos: tuple) -> tuple:
    """O SVG com `data-t` e `data-f` em cada nota e pausa que tem tempo, e nas ligaduras. Devolve (svg, quantas notas e pausas foram marcadas).
    Cada nota acende no SEU tempo, inclusive a segunda de uma ligadura (o som é uma nota só, mas na partitura o halo acompanha a curva e depois
    preenche a segunda nota). `ligaduras` é uma lista de `(id do <g class="tie">, id da nota que abre, id da que fecha)`: a curva leva o tempo da
    nota que abre (de onde a luz parte até onde a segunda começa). Se a ligadura foi partida em duas pelo fim da linha, o tempo se divide em partes
    iguais, na ordem. Sem tempo (nota sem evento) ou com duração zero (nota de enfeite): sem atributos, não acende. `medidos` = `(tempos, ligaduras)`, como devolve `tempos_do_desenho`.
    Uma ligadura de EXPRESSÃO vem com um 4º item, a duração (em semínimas) do começo da nota que abre ao começo da que fecha: a curva dela leva
    `(início da nota que abre, início + duração)` (a duração, e não o fim da primeira nota)."""
    tempos, ligaduras = medidos
    svg, marcados = _marcar_elementos(svg, tempos)
    desenho = {m.group(1): m.group(2) for m in DESENHO_DA_CURVA.finditer(svg)}
    return _marcar_curvas(svg, _tempo_das_curvas(ligaduras, (tempos, desenho))), marcados
