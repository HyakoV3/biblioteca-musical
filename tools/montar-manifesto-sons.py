#!/usr/bin/env python3
"""Monta src/lib/sons/manifesto.json, o manifesto que vai DENTRO do app (ver docs/pacote-de-sons.md).

Cada link público de download no servidor entrega um zip de uma pasta compartilhada. O manifesto diz, para cada link, que
arquivos o zip deve conter e o tamanho e o SHA-256 de cada um; o app recusa o que não bater.

Uso (depois de `python3 tools/preparar-sons.py` ter gerado dist-sons/<grupo>/ e de subir as pastas para o servidor):
    python3 tools/montar-manifesto-sons.py --link todos=https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/x/sons-XXXX.zip
    python3 tools/montar-manifesto-sons.py --link orgao=URL1 --link madeiras=URL2 --link metais=URL3 --link cordas=URL4

O id é o nome do grupo (orgao, madeiras, metais, cordas) ou `todos` (a pasta com todos os grupos). Só entram os ids que
ganharem um link.

`--zip ID=arquivo.zip` (opcional) grava no manifesto o tamanho do zip (`bytesZip`): é o que o app mostra no botão "Baixar" e usa
na barra de progresso. Sem ele, o app mostra a soma dos arquivos descompactados, que é maior que o download.
"""
import argparse
import json
import sys
from itertools import chain
from operator import itemgetter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
GRUPOS = ("orgao", "madeiras", "metais", "cordas")
LIMITE_ZIP = 100 * 1024 * 1024  # o mesmo de LIMITE_ZIP em src/lib/sons/extrair.ts: acima disso o app recusa o download


def _arquivos_do_id(id_, por_grupo):
    """Os arquivos que o link `id_` entrega: os de um grupo ou, em `todos`, os de todos eles. Sai do programa se o id não existe."""
    if id_ == "todos":
        return list(chain.from_iterable(por_grupo[g] for g in GRUPOS))
    if id_ in por_grupo:
        return por_grupo[id_]
    sys.exit(f"id desconhecido: {id_} (use {', '.join(GRUPOS)} ou todos)")


def _montar_pacote(item, grupos):
    """O pacote de um `ID=URL`. Sai do programa se o endereço não é https, o id é desconhecido ou há nome de arquivo repetido. `grupos` = (por_grupo, tamanhos_zip)."""
    por_grupo, tamanhos_zip = grupos
    id_, _, url = item.partition("=")
    if not url.startswith("https://"):
        sys.exit(f"--link {id_}: o endereço precisa ser https://")
    arquivos = _arquivos_do_id(id_, por_grupo)
    nomes = list(map(itemgetter("arquivo"), arquivos))
    if len(set(nomes)) != len(nomes):
        sys.exit(f"{id_}: nome de arquivo repetido")
    pacote = {"id": id_, "url": url}
    if id_ in tamanhos_zip:
        pacote["bytesZip"] = tamanhos_zip[id_]
    pacote["arquivos"] = arquivos
    return pacote


def montar_pacotes(entrada, tamanhos_zip=None):
    """Os pacotes do manifesto: um por `ID=URL`, com os arquivos do grupo e, se `tamanhos_zip` o traz, o `bytesZip`. `entrada` = (por_grupo, links)."""
    por_grupo, links = entrada
    tamanhos_zip = tamanhos_zip or {}
    pacotes = [_montar_pacote(item, (por_grupo, tamanhos_zip)) for item in links]
    ids = {p["id"] for p in pacotes}
    sem_link = next(filter(lambda id_: id_ not in ids, tamanhos_zip), None)  # o primeiro --zip sem --link
    if sem_link is not None:
        sys.exit(f"--zip {sem_link}: não há --link com esse id")
    return pacotes


def _conferir_tamanho(pasta, a):
    """Sai do programa se o tamanho do arquivo `a` em `pasta` não bate com o do manifesto do grupo (levanta FileNotFoundError se ele não existe)."""
    if len((pasta / a["arquivo"]).read_bytes()) != a["bytes"]:
        sys.exit(f"{pasta.name}/{a['arquivo']}: o tamanho no disco não bate com o do manifesto do grupo")


def _ler_grupo(dist, g):
    """Os arquivos de um grupo, conforme o manifesto dele em `dist`. Sai do programa se algum não existe ou não bate no tamanho."""
    m = json.loads((dist / g / "manifesto.json").read_text(encoding="utf-8"))
    arquivos = [{"instrumento": a["instrumento"], "arquivo": a["arquivo"], "bytes": a["bytes"], "sha256": a["sha256"]} for a in m["arquivos"]]
    for a in arquivos:  # o arquivo precisa existir e bater, senão o manifesto prometeria o que o servidor não tem
        _conferir_tamanho(dist / g, a)
    return arquivos


def _tamanho_do_zip(id_, caminho):
    """O tamanho do zip `caminho` (do link `id_`). Sai do programa se ele não existe, está vazio ou passa do limite que o app baixa."""
    if not Path(caminho).is_file():
        sys.exit(f"--zip {id_}: o arquivo {caminho!r} não existe")
    tamanho = Path(caminho).stat().st_size
    if tamanho == 0:
        sys.exit(f"--zip {id_}: o arquivo {caminho!r} está vazio")
    if tamanho > LIMITE_ZIP:
        sys.exit(f"--zip {id_}: {tamanho} bytes passam do limite de {LIMITE_ZIP} que o app aceita baixar (LIMITE_ZIP em src/lib/sons/extrair.ts)")
    return tamanho


def _tamanho_do_item(item, ja_lidos):
    """(id, tamanho) de um `--zip ID=ARQUIVO`. Sai do programa se o item é mal formado ou o id já está em `ja_lidos`."""
    id_, _, caminho = item.partition("=")
    if not id_ or not caminho:
        sys.exit(f"--zip {item!r}: use ID=ARQUIVO")
    if id_ in ja_lidos:
        sys.exit(f"--zip {id_}: o id aparece duas vezes")
    return id_, _tamanho_do_zip(id_, caminho)


def _ler_tamanhos_zip(itens):
    """Os tamanhos dos `--zip ID=ARQUIVO`, por id. Sai do programa se algum item é mal formado, repetido ou inválido."""
    tamanhos_zip = {}
    for item in itens:
        id_, tamanho = _tamanho_do_item(item, tamanhos_zip)
        tamanhos_zip[id_] = tamanho
    return tamanhos_zip


def _resumir(pacotes):
    """Imprime uma linha por pacote."""
    for p in pacotes:
        total = sum(a["bytes"] for a in p["arquivos"])
        zip_ = f", zip {p['bytesZip']/1e6:5.2f} MB" if "bytesZip" in p else ""
        print(f"{p['id']:9} {len(p['arquivos']):2} arquivo(s), {total/1e6:5.2f} MB{zip_}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dist", type=Path, default=RAIZ / "dist-sons")
    ap.add_argument("--saida", type=Path, default=RAIZ / "src" / "lib" / "sons" / "manifesto.json")
    ap.add_argument("--link", action="append", default=[], metavar="ID=URL", required=True)
    ap.add_argument("--zip", action="append", default=[], metavar="ID=ARQUIVO", help="o zip que esse link entrega (grava o tamanho dele)")
    flag_aplicar(ap)
    args = ap.parse_args()

    por_grupo = {g: _ler_grupo(args.dist, g) for g in GRUPOS}
    pacotes = montar_pacotes((por_grupo, args.link), _ler_tamanhos_zip(args.zip))

    _resumir(pacotes)
    if not aplicar_ou_simular(args.aplicar, f"gravaria o manifesto de {len(pacotes)} pacote(s) em {args.saida}"):
        return
    args.saida.parent.mkdir(parents=True, exist_ok=True)
    args.saida.write_text(json.dumps({"versao": 1, "pacotes": pacotes}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print("gravado em", args.saida)


if __name__ == "__main__":
    main()
