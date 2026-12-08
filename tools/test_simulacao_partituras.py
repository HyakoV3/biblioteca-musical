"""Simulação por padrão de tools/gerar-partituras.py e tools/montar-pacote.py: sem --aplicar nada é gravado; com --aplicar (ou --apply)
o resultado é byte a byte o do código anterior (o de origin/main, que sempre gravava)."""
import contextlib
import functools
import io
import subprocess
import sys
from pathlib import Path
from typing import NamedTuple
from unittest import mock

import pytest

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from apoio_testes import arvore, carregar_script, nada_gravado  # noqa: E402
from test_gerar_partituras import FalsoToolkit  # noqa: E402

AVISO = "Nada foi gravado (simulação)"


def codigo_antigo(tmp_path: Path, arquivo: str):
    """O script como está em origin/main (antes da simulação), copiado para tmp_path e carregado."""
    try:
        texto = subprocess.run(["git", "show", f"origin/main:tools/{arquivo}"], cwd=AQUI, capture_output=True, check=True).stdout
    except (OSError, subprocess.CalledProcessError):
        pytest.skip("sem git/origin/main para comparar com o código anterior")
    if b"aplicar" in texto:
        pytest.skip("origin/main já tem a simulação: nada a comparar")
    destino = tmp_path / "antigo" / arquivo
    destino.parent.mkdir(exist_ok=True)
    destino.write_bytes(texto)
    return carregar_script("antigo_" + arquivo.replace("-", "_").removesuffix(".py"), destino)


def rodar(modulo, *argumentos):
    saida, erro = io.StringIO(), io.StringIO()
    with mock.patch.object(sys, "argv", ["x", *argumentos]), contextlib.redirect_stdout(saida), contextlib.redirect_stderr(erro):
        codigo = modulo.principal()
    return codigo, saida.getvalue(), erro.getvalue()


# ---- montar-pacote ----

@pytest.fixture()
def svgs(tmp_path) -> Path:
    """A pasta `svgs`, direto em tmp_path, com três desenhos de mentira (um deles de paisagem)."""
    pasta = tmp_path / "svgs"
    pasta.mkdir()
    for nome in ("hino-1.svg", "hino-1-paisagem.svg", "hino-2.svg"):
        (pasta / nome).write_text(f"<svg>{nome}</svg>", encoding="utf-8")
    return pasta


@functools.cache
def montar():
    return carregar_script("montar_pacote_novo", AQUI / "montar-pacote.py")


class Programa(NamedTuple):
    """Um script a comparar com o código anterior: o módulo novo, o nome do arquivo, `executa(módulo, (pasta de saída, *flags))`, que o roda,
    e a flag que o novo recebe (o antigo não a conhece)."""
    novo: object
    arquivo: str
    executa: object
    flag: str


def compara_com_o_anterior(tmp_path: Path, programa: Programa):
    """O programa antigo (de origin/main) grava em `a`; o novo, com a flag, grava em `b` e sai sem o aviso de simulação. Quem chama compara `a` e `b`."""
    antigo = codigo_antigo(tmp_path, programa.arquivo)
    assert programa.executa(antigo, ("a",))[0] == 0
    codigo, saida, _ = programa.executa(programa.novo, ("b", programa.flag))
    assert codigo == 0
    assert AVISO not in saida


def test_montar_pacote_sem_aplicar_nao_grava_nada(tmp_path, svgs):
    antes = arvore(tmp_path)
    codigo, saida, _ = rodar(montar(), str(svgs), str(tmp_path / "nova" / "pacote.zip"))
    assert codigo == 0
    assert AVISO in saida
    assert "partituras/hino-1-paisagem.svg" in saida
    nada_gravado((antes, arvore(tmp_path)), tmp_path / "nova")


@pytest.mark.parametrize("flag", ["--aplicar", "--apply"])
def test_montar_pacote_com_aplicar_e_igual_ao_codigo_anterior(svgs, flag):
    def executa(modulo, destino):
        return rodar(modulo, str(svgs), str(svgs.parent / destino[0] / "p.zip"), *destino[1:])

    compara_com_o_anterior(svgs.parent, Programa(montar(), "montar-pacote.py", executa, flag))
    assert (svgs.parent / "b" / "p.zip").read_bytes() == (svgs.parent / "a" / "p.zip").read_bytes()


# ---- gerar-partituras ----

class Toolkit(FalsoToolkit):
    def getVersion(self):
        return "falso"


@pytest.fixture()
def mscx(tmp_path) -> Path:
    """A pasta `mscx`, direto em tmp_path, com dois hinos de mentira."""
    pasta = tmp_path / "mscx"
    pasta.mkdir()
    for n in (1, 2):
        (pasta / f"hino-{n}.mscx").write_text("<mscx/>", encoding="utf-8")
    return pasta


def falso_musescore(cmd, **k):
    Path(cmd[cmd.index("-o") + 1]).write_text("<score/>", encoding="utf-8")
    return subprocess.CompletedProcess(cmd, 0, "", "")


def roda_gerar(modulo, *argumentos):
    """Roda o gerar-partituras com MuseScore e Verovio falsos (o Verovio devolve o mesmo desenho sempre)."""
    verovio = mock.Mock(toolkit=Toolkit)
    with mock.patch.object(subprocess, "run", falso_musescore), mock.patch.object(modulo, "importar_verovio", return_value=verovio), \
            mock.patch.object(modulo, "achar_musescore", return_value=["m"]):
        return rodar(modulo, *argumentos)


@functools.cache
def gerar():
    return carregar_script("gerar_partituras_novo", AQUI / "gerar-partituras.py")


def test_gerar_partituras_sem_aplicar_nao_grava_nada(tmp_path, mscx):
    antes = arvore(tmp_path)
    chamadas = []
    with mock.patch.object(gerar(), "gerar_tudo", lambda *a, **k: chamadas.append(1)):
        codigo, saida, _ = roda_gerar(gerar(), str(mscx), str(tmp_path / "svg"))
    assert codigo == 0
    assert AVISO in saida
    assert "2 hino(s)" in saida and "hino-N-paisagem.timemap.json" in saida
    assert not chamadas
    nada_gravado((antes, arvore(tmp_path)), tmp_path / "svg")


@pytest.mark.parametrize("flag", ["--aplicar", "--apply"])
def test_gerar_partituras_com_aplicar_e_igual_ao_codigo_anterior(mscx, flag):
    def executa(modulo, destino):
        return roda_gerar(modulo, str(mscx), str(mscx.parent / destino[0]), *destino[1:])

    compara_com_o_anterior(mscx.parent, Programa(gerar(), "gerar-partituras.py", executa, flag))
    esperado = arvore(mscx.parent / "a")
    assert len(esperado) == 8
    assert arvore(mscx.parent / "b") == esperado


def test_simulacao_falha_sem_verovio_como_a_execucao_real(tmp_path, monkeypatch):
    """A simulação é um ensaio fiel: sem o pacote verovio ela sai com 2, como a execução com --aplicar."""
    gp = carregar_script("gp_sem_verovio", AQUI / "gerar-partituras.py")
    entrada = tmp_path / "entrada"
    entrada.mkdir()
    (entrada / "hino-1.mscx").write_text("<x/>", encoding="utf-8")
    monkeypatch.setattr(gp, "importar_verovio", lambda: None)
    monkeypatch.setattr(sys, "argv", ["gerar-partituras", str(entrada), str(tmp_path / "saida")])
    assert gp.principal() == 2
    assert not (tmp_path / "saida").exists()
