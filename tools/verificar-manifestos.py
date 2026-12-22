#!/usr/bin/env python3
"""Confere os manifestos que o app embute (src/lib/{hinario,partituras,sons}/manifesto.json). Só LÊ: nunca grava nada.

Os manifestos são atualizados à mão (decisão D5 da migração dos pacotes) com a saída de `tools/montar-manifesto-*.py` do repositório de pacotes
(https://github.com/HyakoV3/biblioteca-musical-pacotes). Este verificador pega o erro de digitação antes do APK:

  python3 tools/verificar-manifestos.py          confere a forma: endereço do release do repositório de pacotes (https, sem caracteres estranhos),
                                                 SHA-256 de 64 hex, tamanho positivo, o `<sha8>` do nome igual ao início do SHA-256 e os tons conhecidos
  python3 tools/verificar-manifestos.py --rede   além disso baixa cada pacote de hinário e de partituras e compara tamanho e SHA-256
                                                 (e, nos sons, o tamanho do zip); só leitura, mas usa a rede
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from manifestos_rede import conferir_rede, ler as _ler  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
LIB = RAIZ / "src" / "lib"
PREFIXO = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/"
TONS = ("do", "re", "mib-2s", "fa", "sol", "la", "sib")  # TONS em src/lib/partituras/tipos.ts
SHA256 = re.compile(r"^[0-9a-f]{64}$")
LIMITE_ZIP = 100 * 1024 * 1024  # LIMITE_ZIP em src/lib/sons/extrair.ts


def _url_ok(url) -> bool:
    return isinstance(url, str) and url.startswith(PREFIXO) and not re.search(r"[\x00-\x20\x7f%?#\\@]", url[len(PREFIXO):])


def _sha_ok(sha) -> bool:
    return isinstance(sha, str) and bool(SHA256.match(sha))


def _bytes_ok(b) -> bool:
    return isinstance(b, int) and not isinstance(b, bool) and 0 < b <= LIMITE_ZIP


def _regras_do_pacote(p: dict) -> dict:
    """Regra -> passou, de um pacote com `url`, `arquivo`, `bytes` e `sha256` (hinário e partituras)."""
    sha = p.get("sha256")
    return {
        f"o endereço precisa ser um arquivo do release de {PREFIXO}": _url_ok(p.get("url")),
        "SHA-256 inválido": _sha_ok(sha),
        "o nome do arquivo não traz o início do SHA-256": _sha_ok(sha) and f"-{sha[:8]}." in str(p.get("arquivo")),
        "tamanho inválido": _bytes_ok(p.get("bytes")),
        "`arquivo` difere do nome no fim do endereço": str(p.get("arquivo")) == str(p.get("url")).rsplit("/", 1)[-1],
    }


def _erros_do_pacote(rotulo: str, p: dict) -> list[str]:
    return [f"{rotulo}: {regra}" for regra, passou in _regras_do_pacote(p).items() if not passou]


def _erro_de_url(rotulo: str, url) -> list[str]:
    return [] if _url_ok(url) else [f"{rotulo}: o endereço precisa ser um arquivo do release de {PREFIXO}"]


def _erros_dos_sons(pacote: dict) -> list[str]:
    rotulo = f"sons {pacote.get('id')}"
    maus = [a.get("arquivo") for a in pacote.get("arquivos", []) if not (_sha_ok(a.get("sha256")) and _bytes_ok(a.get("bytes")))]
    return _erro_de_url(rotulo, pacote.get("url")) + [f"{rotulo}: arquivo {n} com tamanho ou SHA-256 inválido" for n in maus]


def _tons_ok(par: dict) -> bool:
    tons = [p.get("tom") for p in par.get("pacotes", [])]
    return par.get("versao") == 2 and bool(tons) and len(set(tons)) == len(tons) and set(tons) <= set(TONS)


def _erros_dos_tons(par: dict) -> list[str]:
    forma = [] if _tons_ok(par) else ["partituras: versao 2 com um pacote por tom conhecido, sem repetir"]
    return forma + sum((_erros_do_pacote(f"partituras {p.get('tom')}", p) for p in par.get("pacotes", [])), [])


def _erros_do_hinario(hin: dict) -> list[str]:
    versao = [] if hin.get("versao") == 1 else ["hinário: versao inesperada"]
    return versao + (_erros_do_pacote("hinário", hin["pacote"]) if "pacote" in hin else ["hinário: falta `pacote`"])


def conferir_forma(lib: Path) -> list[str]:
    """Devolve a lista de problemas (vazia se os três manifestos estão bem formados)."""
    sons = [e for p in _ler(lib, "sons").get("pacotes", []) for e in _erros_dos_sons(p)]
    return _erros_do_hinario(_ler(lib, "hinario")) + _erros_dos_tons(_ler(lib, "partituras")) + sons


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--rede", action="store_true", help="baixa os pacotes e confere tamanho e SHA-256")
    ap.add_argument("--lib", type=Path, default=LIB, help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    erros = conferir_forma(a.lib)
    if a.rede and not erros:  # só baixa o que a forma já aceitou (endereço do release)
        erros = conferir_rede(a.lib)
    print("\n".join(f"erro: {e}" for e in erros), file=sys.stderr, end="\n" * bool(erros))
    if not erros:
        print("manifestos em ordem")
    return int(bool(erros))


if __name__ == "__main__":
    sys.exit(main())
