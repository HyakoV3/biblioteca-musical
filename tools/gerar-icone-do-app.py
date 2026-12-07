#!/usr/bin/env python3
"""Gera os ícones do APP (Android, iOS, desktop, favicon) a partir do SVG do símbolo.

(Não confundir com `tools/gerar-icones.mjs`, que gera os ícones da INTERFACE, em `src/lib/icones.json`.)

Uso:  python3 tools/gerar-icone-do-app.py [FONTE.svg]            SIMULA (padrão): só diz o que gravaria, sem chamar o Inkscape nem o tauri
      python3 tools/gerar-icone-do-app.py [FONTE.svg] --aplicar   grava de verdade (também vale --apply)
(FONTE.svg padrão: design/icone/icone.svg)

Para gravar precisa do Inkscape (desenha o SVG), do Pillow e do `tauri` do projeto (`npx tauri icon`). Rode da raiz do repositório. Sobrescreve
`src-tauri/icons/**`, os ícones de `src-tauri/gen/**` (o que existir) e `static/favicon.png`.

O desenho tem uma convenção, e o script confere: os DOIS PRIMEIROS caminhos preenchidos são a moldura dourada e a placa azul-escuro (o
"quadrado arredondado"); o resto é o símbolo (livro, nota, teclado). Um grupo inicial de traços finos (`stroke`, sobra de vetorização
automática) só desenha fios de 2 px nas bordas e é descartado. Cada sistema recebe o que ele pede:

* **Padrão** (desktop, iOS, tiles do Windows, loja): o ícone completo, recortado rente à moldura. O iOS não aceita transparência: os cantos
  transparentes viram a cor da placa (`bg_color`).
* **Android adaptativo** (Android 8+): o sistema recorta o ícone em círculo, quadrado arredondado ou gota, então a moldura dourada seria
  cortada. O fundo é a cor lisa da placa e o primeiro plano é só o símbolo, reduzido para caber no CÍRCULO SEGURO (66 dp de uma tela de 108 dp).
* **Android 13 monocromático** (ícone temático): a silhueta do símbolo; só o alfa importa, e as partes escuras (nota, vãos do teclado) viram
  recortes.
* **iOS**: os PNGs saem do `tauri icon` em RGBA e são regravados em RGB (a App Store recusa canal alfa).

Os ícones do Android de antes do 8 (`ic_launcher.png` e `ic_launcher_round.png`, para o `minSdk` 24 do projeto) são montados pelo próprio
`tauri icon` a partir da frente e do fundo; no redondo o símbolo fica apertado.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402
from icone_svg import CAMINHO, PROIBIDO, ErroIcone, achar_grupo, montar_svg, separar_camadas  # noqa: E402,F401

RAIZ = Path(__file__).resolve().parent.parent
FONTE = RAIZ / "design" / "icone" / "icone.svg"
TAMANHO = 1024  # lado das imagens de trabalho
ZONA_SEGURA = 66 / 108  # diâmetro do círculo seguro do ícone adaptativo, em fração da tela (o sistema recorta o resto)
MARGEM_SEGURA = 0.93  # o símbolo ocupa 93% do círculo seguro, não 100%: sobra folga contra o recorte
LIMIAR_CLARO = 0.35  # luminância (0 a 1) a partir da qual um pixel entra na silhueta monocromática
FAVICON = 256
def desenhar(arquivos: tuple, largura: int):
    svg, saida = arquivos
    try:
        subprocess.run(["inkscape", str(svg), "--export-type=png", f"--export-width={largura}", "--export-background-opacity=0",
                        f"--export-filename={saida}"], check=True, capture_output=True, text=True, timeout=300)
    except FileNotFoundError as e:
        raise ErroIcone("não achei o Inkscape (instale e deixe no PATH)") from e
    except subprocess.TimeoutExpired as e:
        raise ErroIcone(f"o Inkscape passou de 300 s desenhando {svg.name}") from e
    except subprocess.CalledProcessError as e:
        detalhe = (e.stderr or e.stdout or "").strip()[-400:]
        raise ErroIcone(f"o Inkscape falhou desenhando {svg.name} (código {e.returncode})" + (detalhe and f": {detalhe}")) from e
    with Image.open(saida) as aberta:
        return aberta.convert("RGBA")


def recortar_conteudo(img: Image.Image, mensagem_vazia: str) -> Image.Image:
    """Recorta a imagem rente ao conteúdo (alfa acima de 8). Levanta ErroIcone com `mensagem_vazia` se não houver nenhum pixel opaco."""
    caixa = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if caixa is None:
        raise ErroIcone(mensagem_vazia)
    return img.crop(caixa)


def recortar_quadrado(img: Image.Image, lado: int) -> Image.Image:
    """Recorta rente ao conteúdo (alfa), completa para quadrado, centralizado, e reduz para `lado`."""
    conteudo = recortar_conteudo(img, "a imagem está vazia")
    maior = max(conteudo.size)
    tela = Image.new("RGBA", (maior, maior), (0, 0, 0, 0))
    tela.paste(conteudo, ((maior - conteudo.width) // 2, (maior - conteudo.height) // 2))
    return tela.resize((lado, lado), Image.LANCZOS)


def raio_maximo(img: Image.Image) -> float:
    """Distância, em pixels, do ponto opaco mais afastado do centro da imagem."""
    alfa = img.getchannel("A").tobytes()
    w = img.width
    cx, cy = (w - 1) / 2, (img.height - 1) / 2
    return max(((i % w - cx) ** 2 + (i // w - cy) ** 2 for i, a in enumerate(alfa) if a > 8), default=0.0) ** 0.5


def primeiro_plano(simbolo: Image.Image, lado: int) -> Image.Image:
    """O símbolo centralizado numa tela `lado` x `lado`, reduzido para caber no círculo seguro do ícone adaptativo."""
    conteudo = recortar_conteudo(simbolo, "o símbolo está vazio")
    # O recorte tem o centro da caixa do símbolo no meio: o ponto opaco mais afastado desse centro (no tamanho original, antes de reduzir)
    # dá o fator para ele caber no raio alvo. Medir só depois de colar numa tela menor cortaria o símbolo e erraria o fator.
    alvo = lado * ZONA_SEGURA / 2 * MARGEM_SEGURA
    fator = alvo / raio_maximo(conteudo)
    novo = (max(1, round(conteudo.width * fator)), max(1, round(conteudo.height * fator)))
    miolo = conteudo.resize(novo, Image.LANCZOS)
    saida = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    saida.paste(miolo, ((lado - miolo.width) // 2, (lado - miolo.height) // 2))
    return saida


def silhueta(img: Image.Image) -> Image.Image:
    """Preto onde a imagem é CLARA e opaca (creme, dourado); transparente onde é escura (azul) ou vazia. Só o alfa importa no Android."""
    rgba = img.convert("RGBA")
    dados = bytearray()
    for r, g, b, a in zip(*(iter(rgba.tobytes()),) * 4):
        luz = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
        dados += bytes((0, 0, 0, a if luz > LIMIAR_CLARO else 0))
    return Image.frombytes("RGBA", rgba.size, bytes(dados))


def _regravar_sem_alfa(p: Path, cor: str) -> None:
    with Image.open(p) as aberta:
        img = aberta.convert("RGBA")
    fundo = Image.new("RGBA", img.size, cor)
    Image.alpha_composite(fundo, img).convert("RGB").save(p, optimize=True)


def sem_alfa(pasta: Path, cor: str) -> int:
    """Regrava como RGB (sem canal alfa) todo PNG da pasta, compondo sobre `cor`. A App Store recusa ícone com canal alfa, mesmo que opaco,
    e o `tauri icon` grava os do iOS em RGBA. Devolve quantos arquivos foram regravados."""
    arquivos = sorted(pasta.glob("*.png")) if pasta.is_dir() else []
    if not arquivos:
        raise ErroIcone(f"não achei PNG em {pasta}: o tauri icon não gerou os ícones do iOS?")
    for p in arquivos:
        _regravar_sem_alfa(p, cor)
    return len(arquivos)


def desenhar_camadas(pasta: Path, partes: tuple) -> dict:
    """Desenha o ícone completo e só o símbolo (SVG -> PNG grande, no Inkscape). `partes` = (cabecalho, placa, simbolo), de `separar_camadas`. Devolve {nome: imagem}."""
    cabecalho, placa, simbolo = partes
    camadas = {"completo": placa + simbolo, "simbolo": simbolo}
    imagens = {}
    for nome, caminhos in camadas.items():
        (pasta / f"{nome}.svg").write_text(montar_svg(cabecalho, caminhos), encoding="utf-8")
        imagens[nome] = desenhar((pasta / f"{nome}.svg", pasta / f"{nome}-grande.png"), TAMANHO * 2)
    return imagens


def gravar_fontes(pasta: Path, fontes: tuple) -> Image.Image:
    """Grava as imagens-fonte do `tauri icon` e o manifesto.json delas. Devolve o ícone padrão (para o favicon). `fontes` = (imagens, cor da placa)."""
    imagens, cor_placa = fontes
    padrao = recortar_quadrado(imagens["completo"], TAMANHO)
    padrao.save(pasta / "padrao.png")
    Image.new("RGBA", (TAMANHO, TAMANHO), cor_placa).save(pasta / "fundo.png")
    frente = primeiro_plano(imagens["simbolo"], TAMANHO)
    frente.save(pasta / "frente.png")
    silhueta(frente).save(pasta / "monocromatico.png")
    (pasta / "manifesto.json").write_text(json.dumps({"default": "padrao.png", "bg_color": cor_placa, "android_bg": "fundo.png", "android_fg": "frente.png",
                                                      "android_fg_scale": 100, "android_monochrome": "monocromatico.png"}), encoding="utf-8")
    return padrao


def gerar_na_pasta(pasta: Path, partes: tuple) -> int:
    """Desenha as camadas em `pasta`, roda o `tauri icon` e acerta o iOS e o favicon. `partes` = (cabecalho, placa, simbolo)."""
    cor_placa = partes[1][1][0]
    padrao = gravar_fontes(pasta, (desenhar_camadas(pasta, partes), cor_placa))
    r = subprocess.run(["npx", "tauri", "icon", str(pasta / "manifesto.json")], cwd=RAIZ, capture_output=True, text=True)
    sys.stdout.write(r.stdout)
    if r.returncode != 0:
        sys.stderr.write(r.stderr)
        return r.returncode
    print(f"iOS sem canal alfa: {sem_alfa(RAIZ / 'src-tauri' / 'icons' / 'ios', cor_placa)} arquivos")
    favicon = RAIZ / "static" / "favicon.png"
    padrao.resize((FAVICON, FAVICON), Image.LANCZOS).save(favicon, optimize=True)
    print(f"{favicon.relative_to(RAIZ)}: {FAVICON}x{FAVICON}")
    return 0


def gerar(partes: tuple) -> int:
    """Roda `gerar_na_pasta` numa pasta temporária. `partes` = (cabecalho, placa, simbolo). Levanta ErroIcone se algo falhar."""
    with tempfile.TemporaryDirectory(prefix="bm-icones-") as t:
        return gerar_na_pasta(Path(t), partes)


def problema_no_ambiente(fonte: Path):
    """Texto do que impede de rodar (fonte ausente, programa faltando) ou None se está tudo no lugar."""
    if not fonte.is_file():
        return f"{fonte} não existe"
    faltando = next(filter(lambda f: shutil.which(f) is None, ("inkscape", "npx")), None)
    return f"falta o programa '{faltando}'" if faltando else None


def argumentos() -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Gera os ícones do app (Android, iOS, desktop, favicon) a partir do SVG do símbolo.")
    ap.add_argument("fonte", nargs="?", type=Path, help="o SVG do símbolo (padrão: design/icone/icone.svg)")
    flag_aplicar(ap)
    return ap.parse_args()


def arquivos_de_icone() -> list[str]:
    """O que o `tauri icon` e o favicon gravam: `src-tauri/icons/**` e `static/favicon.png`, mais o que já existir em `src-tauri/gen/**`."""
    existentes = sorted((RAIZ / "src-tauri" / "icons").rglob("*"))  # rglob de pasta inexistente devolve vazio
    return [str(p.relative_to(RAIZ)) for p in existentes if p.is_file()] + ["static/favicon.png"]


def descrever_simulacao() -> str:
    """O texto da simulação: os arquivos de ícone que seriam sobrescritos (sem chamar o Inkscape nem o `npx tauri icon`)."""
    arquivos = arquivos_de_icone()
    lista = "\n".join(f"  {a}" for a in arquivos)
    return (f"gravaria os ícones do app (o `tauri icon` pode acrescentar os que ainda não existem): {len(arquivos)} arquivos conhecidos, "
            f"sobrescritos, além do que houver em src-tauri/gen/\n{lista}")


def simular(fonte: Path) -> int:
    """Sem --aplicar: confere o SVG e diz o que seria gravado (não chama o Inkscape nem o `tauri icon`, não grava nada)."""
    try:
        separar_camadas(fonte.read_text(encoding="utf-8"))
    except ErroIcone as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2
    aplicar_ou_simular(False, descrever_simulacao())
    return 0


def gravar_icones(fonte: Path) -> int:
    """Com --aplicar: confere o ambiente e o SVG, desenha e grava os ícones."""
    try:
        cabecalho, placa, simbolo = separar_camadas(fonte.read_text(encoding="utf-8"))
    except ErroIcone as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2
    try:
        return gerar((cabecalho, placa, simbolo))
    except ErroIcone as e:
        print(f"erro: {e}", file=sys.stderr)
        return 1


def principal() -> int:
    args = argumentos()
    fonte = (args.fonte or FONTE).resolve()
    if not fonte.is_file():
        print(f"erro: {fonte} não existe", file=sys.stderr)
        return 2
    problema = problema_no_ambiente(fonte)  # a simulação falha onde a execução real falharia
    if problema:
        print(f"erro: {problema}", file=sys.stderr)
        return 2
    return gravar_icones(fonte) if args.aplicar else simular(fonte)


if __name__ == "__main__":
    sys.exit(principal())
