#!/usr/bin/env python3
"""Monta o `indice.json` (I-25): o índice remoto dos pacotes, que o app lê ao abrir para saber se há versão nova SEM precisar de APK novo.

Uso:  python3 tools/montar-indice.py [--saida content/indice/indice.json] [--app-minimo 0.3.37] [--aplicar]

O índice junta os três manifestos que estão na `main` (src/lib/hinario/manifesto.json, src/lib/partituras/manifesto.json e src/lib/sons/manifesto.json), no mesmo desenho
deles. Fluxo para trocar um pacote sem APK: publique o arquivo novo (release `hinario-<sha8>` etc.), refaça o manifesto com `tools/montar-manifesto-*.py`, rode este script
e publique o `indice.json` no release `indice` do repositório de pacotes (a publicação é manual, ver docs/pacote-do-hinario.md). O app só aceita o que tem endereço no
release do repositório de pacotes, tamanho e SHA-256 válidos; o resto do índice é descartado (src/lib/indice/indice.ts).

SIMULAÇÃO por padrão: sem `--aplicar` só mostra o que gravaria. Este script NUNCA publica nada: grava só o arquivo local.
`--app-minimo X.Y.Z`: o app mais antigo que isto ignora o índice inteiro (para um formato de pacote que ele não entende).
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from aplicar import aplicar_ou_simular, flag_aplicar  # noqa: E402
from manifesto.pacote import gravar_manifesto  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
LIB = RAIZ / "src" / "lib"
PADRAO = RAIZ / "content" / "indice" / "indice.json"
VERSAO_DO_INDICE = 1  # VERSAO_DO_INDICE em src/lib/indice/indice.ts
PREFIXO = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/"
LIMITE_BYTES = 256 * 1024  # LIMITE_DO_INDICE_BYTES em src/lib/indice/indice.ts
SHA256 = re.compile(r"^[0-9a-f]{64}$")
NOME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")
LIMITE_PACOTE = 100 * 1024 * 1024  # LIMITE_DO_PACOTE_BYTES em src/lib/indice/indice.ts
TONS = ("do", "re", "mib-2s", "fa", "sol", "la", "sib")  # TONS em src/lib/partituras/tipos.ts


def _validar_url(rotulo: str, p: dict) -> None:
    url = p.get("url")
    if not isinstance(url, str) or not url.startswith(PREFIXO):
        raise ValueError(f"{rotulo}: o endereço precisa ser um arquivo do release de {PREFIXO}")
    resto = url[len(PREFIXO):]
    if re.search(r"[\x00-\x20\x7f%?#\\@:]", resto) or any(x in ("", ".", "..") for x in resto.split("/")):
        raise ValueError(f"{rotulo}: endereço com caracteres ou segmentos que o app recusa")


def _validar_bytes(rotulo: str, p: dict) -> None:
    if "bytes" not in p:
        return
    b = p["bytes"]
    if not isinstance(b, int) or isinstance(b, bool) or not 0 < b <= LIMITE_PACOTE:
        raise ValueError(f"{rotulo}: tamanho inválido (de 1 a {LIMITE_PACOTE:,} bytes)")


def _validar_sha256(rotulo: str, p: dict) -> None:
    if "sha256" in p and not (isinstance(p["sha256"], str) and SHA256.match(p["sha256"].lower())):
        raise ValueError(f"{rotulo}: SHA-256 inválido")


def _validar_nome_do_arquivo(rotulo: str, p: dict) -> None:
    if not (isinstance(p.get("arquivo"), str) and NOME.match(p["arquivo"])):
        raise ValueError(f"{rotulo}: nome de arquivo inválido")


def _validar_pacote(alvo: tuple, com_arquivo: bool = True) -> None:
    """Levanta ValueError se o pacote não passaria na validação do app (src/lib/indice/indice.ts): o app descarta em silêncio o que não passa. `alvo` = (rótulo, pacote)."""
    rotulo, p = alvo
    if not isinstance(p, dict):
        raise ValueError(f"{rotulo}: entrada que não é um objeto")
    verificacoes = [_validar_url, _validar_bytes, _validar_sha256] + ([_validar_nome_do_arquivo] if com_arquivo else [])
    for verificar in verificacoes:
        verificar(rotulo, p)


def _validar_pacote_de_tom(p: dict) -> None:
    if p.get("tom") not in TONS:
        raise ValueError(f"partituras: tom desconhecido {p.get('tom')!r}")
    _validar_pacote((f"partituras {p['tom']}", p))


def _validar_partituras(partituras: dict) -> None:
    for p in partituras["pacotes"]:
        _validar_pacote_de_tom(p)


def _validar_arquivos_de_sons(p: dict) -> None:
    if not p["arquivos"]:
        raise ValueError(f"sons {p['id']}: sem arquivos")
    for a in p["arquivos"]:
        _validar_pacote((f"sons {p['id']}/{a.get('arquivo')}", {**a, "url": p["url"]}))


def _validar_pacote_de_sons(p: dict) -> None:
    _validar_pacote((f"sons {p['id']}", {k: v for k, v in p.items() if k != "bytesZip"} | ({"bytes": p["bytesZip"]} if "bytesZip" in p else {})), com_arquivo=False)
    _validar_arquivos_de_sons(p)


def _validar_sons(sons: dict) -> None:
    for p in sons["pacotes"]:
        _validar_pacote_de_sons(p)


def _validar_app_minimo(app_minimo: str) -> None:
    if not re.fullmatch(r"\d+\.\d+\.\d+", app_minimo):
        raise ValueError("--app-minimo é uma versão X.Y.Z")


def montar(app_minimo: str | None, lib: Path = LIB) -> dict:
    """O índice, a partir dos manifestos de `lib`. Levanta ValueError (ou OSError/JSONDecodeError ao ler) se algum não serve."""
    ler = lambda sub: json.loads((lib / sub / "manifesto.json").read_text(encoding="utf-8"))  # noqa: E731
    hinario, partituras, sons = ler("hinario"), ler("partituras"), ler("sons")
    if hinario.get("pacote"):
        _validar_pacote(("hinário", hinario["pacote"]))
    _validar_partituras(partituras)
    _validar_sons(sons)
    indice: dict = {"versao": VERSAO_DO_INDICE}
    if app_minimo:
        _validar_app_minimo(app_minimo)
        indice["appMinimo"] = app_minimo
    indice.update({"hinario": hinario, "partituras": partituras, "sons": sons})
    tamanho = len((json.dumps(indice, indent=1, ensure_ascii=False) + "\n").encode("utf-8"))
    if tamanho > LIMITE_BYTES:
        raise ValueError(f"o índice tem {tamanho:,} bytes e o app recusa acima de {LIMITE_BYTES:,}")
    return indice


def main() -> int:
    ap = argparse.ArgumentParser(description="Monta o indice.json (I-25) a partir dos manifestos do app.")
    ap.add_argument("--saida", type=Path, default=PADRAO)
    ap.add_argument("--app-minimo", default=None, help="versão mínima do app que aceita este índice (X.Y.Z)")
    flag_aplicar(ap)
    a = ap.parse_args()
    try:
        indice = montar(a.app_minimo)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as e:
        print(f"erro: {e}", file=sys.stderr)
        return 2
    texto = json.dumps(indice, indent=1, ensure_ascii=False) + "\n"
    resumo = f"{a.saida}: {len(texto.encode('utf-8')):,} bytes, {len(indice['partituras']['pacotes'])} tons, {len(indice['sons']['pacotes'])} pacote(s) de sons"
    if not aplicar_ou_simular(a.aplicar, f"gravaria o índice em {resumo}"):
        return 0
    gravar_manifesto(a.saida, indice)  # mesmo JSON de `texto` (indent=1, UTF-8, \n no fim), criando a pasta
    print(resumo + "\nPublicar é ação à parte (release `indice` do repositório de pacotes): este script só grava o arquivo local.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
