"""Imagens do ícone do app: desenho no Inkscape, recortes, círculo seguro do Android, silhueta monocromática e PNG sem alfa (usado por tools/gerar-icone-do-app.py)."""
import json
import subprocess
from pathlib import Path

from PIL import Image

from icone_svg import ErroIcone

TAMANHO = 1024  # lado das imagens de trabalho
ZONA_SEGURA = 66 / 108  # diâmetro do círculo seguro do ícone adaptativo, em fração da tela (o sistema recorta o resto)
MARGEM_SEGURA = 0.93  # o símbolo ocupa 93% do círculo seguro, não 100%: sobra folga contra o recorte
LIMIAR_CLARO = 0.35  # luminância (0 a 1) a partir da qual um pixel entra na silhueta monocromática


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
