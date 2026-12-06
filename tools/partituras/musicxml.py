"""O MusicXML que o MuseScore escreve, sem o que não vai para a partitura (a letra e o texto de andamento) e com a anacruse numerada como compasso 0."""
import re
from itertools import accumulate

# A letra da partitura sai: todo <lyric>...</lyric> do MusicXML (incluindo o sinal de elisão que o MuseScore escreve dentro dele). Só o
# elemento <lyric> verdadeiro: <lyric-font> e <lyric-language>, que ficam em <defaults>, têm o mesmo começo e NÃO podem ser tocados (um
# padrão frouxo apagaria a partitura inteira entre o primeiro <lyric-font> e o primeiro </lyric>).
LETRA_MUSICXML = re.compile(r"<lyric(?=[\s>])(?:[^<>]*/>|.*?</lyric>)", re.S)

DIRECAO_MUSICXML = re.compile(r"<direction(?:\s[^>]*)?>.*?</direction>", re.S)  # `(?:\s[^>]*)?` para não pegar <direction-type>
TIPO_DE_DIRECAO = re.compile(r"<direction-type>.*?</direction-type>\s*", re.S)


def remover_letra(xml: str) -> str:
    """O MusicXML sem a letra (os elementos <lyric>)."""
    return LETRA_MUSICXML.sub("", xml)


def _sem_texto_de_andamento(m) -> str:
    """De uma <direction> que traz o andamento (<sound tempo> ou <metronome>), tira os <direction-type>; as outras ficam como estão."""
    bloco = m.group(0)
    return TIPO_DE_DIRECAO.sub("", bloco) if "<sound tempo=" in bloco or "<metronome" in bloco else bloco


def remover_andamento(xml: str) -> str:
    """O MusicXML sem o TEXTO de andamento que o autor escreveu na partitura (como "( ♪ = 112 - 144 )"): de cada <direction> que traz o andamento (<sound tempo>
    ou <metronome>) saem os <direction-type> (o que o Verovio desenha), e o <sound tempo> fica, para o resto do MusicXML não mudar. Tirar daqui, e não do SVG, faz o
    Verovio diagramar sem o espaço do texto. O andamento que vale é o do hinário (botão no topo do app)."""
    return DIRECAO_MUSICXML.sub(_sem_texto_de_andamento, xml)


# ---- Numeração dos compassos: a anacruse é o compasso 0 ----
# O Verovio imprime o número do compasso no começo de cada linha, a partir do `number` do MusicXML. Quando o autor não marcou a anacruse como
# "excluir da contagem" no MuseScore, o MusicXML traz `number="1"` para ela e o primeiro compasso inteiro sai como 2: todo número impresso fica
# um acima do da partitura de papel (Si♭ 333: 3, 5, 8 em vez de 2, 4, 7). Aqui a anacruse vira o compasso 0 e os seguintes descem um.
PARTE_MUSICXML = re.compile(r"<part(?:\s[^>]*)?>.*?</part>", re.S)
COMPASSO_MUSICXML = re.compile(r"<measure(?P<attrs>(?:\s[^>]*)?)>(?P<corpo>.*?)</measure>", re.S)
NUMERO_DO_COMPASSO = re.compile(r'\bnumber="(?P<n>[^"]*)"')
ELEMENTO_COM_DURACAO = re.compile(r"<(note|backup|forward)(?:\s[^>]*)?>.*?</\1>", re.S)


def _avanco_do_elemento(m: re.Match) -> int | None:
    """Quanto o elemento move a posição no compasso (negativo no `<backup>`); None se não conta (sem duração, acorde ou nota de adorno)."""
    bloco = m.group(0)
    d = re.search(r"<duration>(\d+)</duration>", bloco)
    if not d or (m.group(1) == "note" and ("<chord" in bloco or "<grace" in bloco)):
        return None
    valor = int(d.group(1))
    return -valor if m.group(1) == "backup" else valor


def _tamanho_do_compasso(corpo: str):
    """Quanto o compasso ocupa, na unidade do `<divisions>` (a maior posição que alguma voz alcança), ou None se não der para saber."""
    passos = [p for m in ELEMENTO_COM_DURACAO.finditer(corpo) if (p := _avanco_do_elemento(m)) is not None]
    return max([0, *accumulate(passos)]) or None


def _tamanho_inteiro(corpo: str):
    """O tamanho de um compasso cheio, pela fórmula de compasso e pelo `<divisions>` do primeiro compasso, ou None."""
    div = re.search(r"<divisions>(\d+)</divisions>", corpo)
    tempos = re.search(r"<beats>(\d+)</beats>", corpo)
    unidade = re.search(r"<beat-type>(\d+)</beat-type>", corpo)
    if not (div and tempos and unidade) or int(unidade.group(1)) == 0:
        return None
    return int(div.group(1)) * 4 * int(tempos.group(1)) // int(unidade.group(1))


def _comeca_por_anacruse(primeiro: re.Match) -> bool:
    """O primeiro compasso é numerado 1, não está marcado como implícito e é menor que um compasso cheio."""
    attrs = primeiro.group("attrs")
    n = NUMERO_DO_COMPASSO.search(attrs)
    if 'implicit="yes"' in attrs or not n or n.group("n") != "1":
        return False  # já marcada pelo autor (ou numeração que não conheço): não mexe
    cheio, tamanho = _tamanho_inteiro(primeiro.group("corpo")), _tamanho_do_compasso(primeiro.group("corpo"))
    return cheio is not None and tamanho is not None and tamanho < cheio  # senão o primeiro compasso é inteiro: não é anacruse


def _renumerar_compasso(m: re.Match, inicio_do_primeiro: int) -> str:
    """O compasso com o `number` novo: o primeiro vira 0 (implícito); os `number` inteiros descem um; os demais ("12a", "X1") ficam como estão."""
    attrs = m.group("attrs")
    antes = NUMERO_DO_COMPASSO.search(attrs)
    if m.start() == inicio_do_primeiro:
        attrs = NUMERO_DO_COMPASSO.sub('number="0"', attrs, count=1) + ' implicit="yes"'
    elif antes and antes.group("n").isdigit():
        attrs = NUMERO_DO_COMPASSO.sub(f'number="{int(antes.group("n")) - 1}"', attrs, count=1)
    return f"<measure{attrs}>{m.group('corpo')}</measure>"


def _renumerar_parte(parte: str) -> str:
    compassos = list(COMPASSO_MUSICXML.finditer(parte))
    if len(compassos) < 2 or not _comeca_por_anacruse(compassos[0]):
        return parte
    return COMPASSO_MUSICXML.sub(lambda m: _renumerar_compasso(m, compassos[0].start()), parte)


def numerar_anacruse(xml: str) -> str:
    """O MusicXML com a anacruse como compasso 0 (e os demais um número abaixo), em cada parte que começa por um compasso incompleto."""
    return PARTE_MUSICXML.sub(lambda m: _renumerar_parte(m.group(0)), xml)
