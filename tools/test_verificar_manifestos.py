"""tools/verificar-manifestos.py: aceita os manifestos do app e recusa os erros de digitação."""
import hashlib
import json
import shutil
import sys
from pathlib import Path

import pytest

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from apoio_testes import carregar_script  # noqa: E402

V = carregar_script("verificar_manifestos", AQUI / "verificar-manifestos.py")
LIB = AQUI.parent / "src" / "lib"


@pytest.fixture()
def lib(tmp_path):
    for d in ("hinario", "partituras", "sons"):
        (tmp_path / d).mkdir()
        shutil.copy(LIB / d / "manifesto.json", tmp_path / d / "manifesto.json")
    return tmp_path


def _mudar(lib, d_f):
    d, f = d_f
    c = lib / d / "manifesto.json"
    j = json.loads(c.read_text(encoding="utf-8"))
    f(j)
    c.write_text(json.dumps(j), encoding="utf-8")


def test_os_manifestos_do_app_estao_em_ordem():
    assert V.conferir_forma(LIB) == []


def test_recusa_sha_que_nao_bate_com_o_nome(lib):
    _mudar(lib, ("hinario", lambda j: j["pacote"].update(sha256="0" * 64)))
    assert any("início do SHA-256" in e for e in V.conferir_forma(lib))


def test_recusa_endereco_de_outro_lugar(lib):
    _mudar(lib, ("partituras", lambda j: j["pacotes"][0].update(url="https://outro.exemplo/x.zip")))
    assert any("endereço" in e for e in V.conferir_forma(lib))


def test_recusa_tom_repetido(lib):
    _mudar(lib, ("partituras", lambda j: j["pacotes"][1].update(tom="do")))
    assert any("um pacote por tom" in e for e in V.conferir_forma(lib))


def test_rede_compara_tamanho_e_sha(lib):
    h = json.loads((lib / "hinario" / "manifesto.json").read_text(encoding="utf-8"))["pacote"]
    p = json.loads((lib / "partituras" / "manifesto.json").read_text(encoding="utf-8"))["pacotes"]
    s = json.loads((lib / "sons" / "manifesto.json").read_text(encoding="utf-8"))["pacotes"]
    corpos = {h["url"]: b"errado"}
    corpos.update({x["url"]: b"zip" for x in p})
    corpos.update({x["url"]: b"z" * x["bytesZip"] for x in s})
    erros = V.conferir_rede(lib, lambda u: corpos[u])
    assert len(erros) == 1 + len(p) and all("não bate" in e for e in erros)
    ok = {h["url"]: b"x"}
    _mudar(lib, ("hinario", lambda j: j["pacote"].update(bytes=1, sha256=hashlib.sha256(b"x").hexdigest())))
    assert not any("hinário" in e for e in V.conferir_rede(lib, lambda u: ok.get(u, corpos[u])))


def test_hinario_sem_pacote_vira_erro_e_nao_traceback():
    assert V._erros_do_hinario({"versao": 1}) == ["hinário: falta `pacote`"]


def test_falha_de_rede_vira_erro_do_pacote(lib):
    def sem_rede(url):
        raise OSError("sem rede")

    erros = V.conferir_rede(lib, sem_rede)
    assert erros and all("não foi possível baixar" in e for e in erros)
