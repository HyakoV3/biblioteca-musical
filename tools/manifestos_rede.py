"""Leitura dos manifestos do app e a conferência na rede (usado por verificar-manifestos.py). Só lê; nunca grava."""
import hashlib
import json
import urllib.request
from pathlib import Path

LIMITE_LEITURA = 120 * 1024 * 1024  # acima do maior zip que o app aceita (100 MiB): o excedente basta para o tamanho não bater


def ler(lib: Path, pasta: str) -> dict:
    return json.loads((lib / pasta / "manifesto.json").read_text(encoding="utf-8"))


def _baixar(url: str, limite: int = LIMITE_LEITURA) -> bytes:
    """Lê o arquivo, no máximo `limite` bytes (o excedente sobra e faz o tamanho não bater). O endereço já foi conferido (https do release)."""
    with urllib.request.urlopen(url, timeout=120) as r:  # noqa: S310
        return r.read(limite)


def _confere(alvo: tuple, baixar) -> list[str]:
    rotulo, p = alvo
    try:
        dados = baixar(p["url"])
    except OSError as e:
        return [f"{rotulo}: não foi possível baixar ({e})"]
    bate = len(dados) == p["bytes"] and hashlib.sha256(dados).hexdigest() == p["sha256"]
    return [] if bate else [f"{rotulo}: o arquivo publicado não bate com o manifesto (tamanho ou SHA-256)"]


def _pacotes_de_arquivo(lib: Path) -> list[tuple[str, dict]]:
    hinario = ler(lib, "hinario").get("pacote") or {}
    return [("hinário", hinario)] * bool(hinario) + [(f"partituras {p['tom']}", p) for p in ler(lib, "partituras")["pacotes"]]


def _erro_do_zip(p: dict, baixar) -> list[str]:
    try:
        certo = len(baixar(p["url"])) == p["bytesZip"]
    except OSError as e:
        return [f"sons {p['id']}: não foi possível baixar ({e})"]
    return [] if certo else [f"sons {p['id']}: o zip publicado não tem {p['bytesZip']} bytes"]


def _erros_dos_zips(lib: Path, baixar) -> list[str]:
    zips = filter(lambda p: "bytesZip" in p, ler(lib, "sons")["pacotes"])
    return sum((_erro_do_zip(p, baixar) for p in zips), [])


def conferir_rede(lib: Path, baixar=_baixar) -> list[str]:
    """Baixa os pacotes e compara tamanho e SHA-256 (hinário e partituras) e o tamanho do zip (sons)."""
    erros = [e for rotulo, p in _pacotes_de_arquivo(lib) for e in _confere((rotulo, p), baixar)]
    return erros + _erros_dos_zips(lib, baixar)
