"""O preparar-sons e o baixar-sons-gm simulam por padrão e só gravam/baixam com `--aplicar` (alias `--apply`).

Prova duas coisas: (1) sem a flag nada é criado, alterado ou baixado e a saída avisa "Nada foi gravado (simulação)";
(2) com `--aplicar` e com `--apply` o resultado é byte a byte o de sempre (o esperado vem de uma montagem independente do script).
"""
import hashlib
import itertools
import json
import subprocess
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

TOOLS = Path(__file__).resolve().parent
sys.path.insert(0, str(TOOLS))
from apoio_testes import arvore, carregar_script, nada_gravado  # noqa: E402

AVISO = "Nada foi gravado (simulação)"
GITHUB = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/x/"


def _rodar(onde, *args):
    """Roda o script de verdade (linha de comando); devolve o processo concluído. `onde` = (script, pasta de trabalho)."""
    script, cwd = onde
    return subprocess.run([sys.executable, str(TOOLS / script), *args], cwd=cwd, capture_output=True, text=True, check=False)


def _foto(pasta: Path):
    """Tudo o que existe sob `pasta` (caminho -> bytes ou None para pasta): para provar que nada mudou."""
    return arvore(pasta, pastas=True)


def _esperado(manifesto):
    return (json.dumps(manifesto, indent=1, ensure_ascii=False) + "\n").encode("utf-8")


# ---------- preparar-sons ----------

NOTAS = {"C1": "AAA", "A1": "BBB", "Db4": "CCC", "C4": "DDD", "C9": "EEE"}


def _banco_falso(pasta: Path, p):
    pasta.mkdir()
    (pasta / "flute-mp3.js").write_text(p.escrever("flute", NOTAS), encoding="utf-8")
    (pasta / "organ-mp3.js").write_text(p.escrever("organ", {"C4": "FFF", "E4": "GGG"}), encoding="utf-8")


def test_preparar_sons_simula_sem_a_flag(tmp_path):
    p = carregar_script("preparar_sons", TOOLS / "preparar-sons.py")
    _banco_falso(tmp_path / "in", p)
    antes = _foto(tmp_path)
    r = _rodar(("preparar-sons.py", tmp_path), "--entrada", "in", "--saida", "out/sons", "--faixa", "40", "70")
    assert r.returncode == 0, r.stderr
    assert AVISO in r.stdout
    assert "flute" in r.stdout and "organ" in r.stdout and "out/sons" in r.stdout
    nada_gravado((antes, _foto(tmp_path)), tmp_path / "out")


@pytest.mark.parametrize("flag", ["--aplicar", "--apply"])
def test_preparar_sons_grava_igual_com_a_flag(tmp_path, flag):
    p = carregar_script("preparar_sons", TOOLS / "preparar-sons.py")
    _banco_falso(tmp_path / "in", p)
    r = _rodar(("preparar-sons.py", tmp_path), "--entrada", "in", "--saida", "out/sons", "--faixa", "40", "70", "--pacote", "p1", "--banco", "B1", flag)
    assert r.returncode == 0, r.stderr
    assert AVISO not in r.stdout
    saida = tmp_path / "out" / "sons"
    flauta = p.escrever("flute", {"Db4": "CCC", "C4": "DDD"}).encode("utf-8")
    organ = p.escrever("organ", {"C4": "FFF", "E4": "GGG"}).encode("utf-8")
    assert (saida / "flute-mp3.js").read_bytes() == flauta
    assert (saida / "organ-mp3.js").read_bytes() == organ
    arquivos = [
        {"instrumento": n, "arquivo": f"{n}-mp3.js", "notas": 2, "bytes": len(d), "sha256": hashlib.sha256(d).hexdigest()}
        for n, d in (("flute", flauta), ("organ", organ))
    ]
    esperado = {"versao": 1, "pacote": "p1", "banco": "B1", "faixa": [40, 70], "arquivos": arquivos}
    assert (saida / "manifesto.json").read_bytes() == _esperado(esperado)


# ---------- baixar-sons-gm (sem rede: o urlopen é trocado por um falso) ----------


class _Resposta:
    def __init__(self, dados):
        self.dados = dados
        self.headers = {"Content-Length": str(len(dados))}

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def read(self):
        return self.dados


def _dados_do_instrumento(nome):
    return f"MIDI.Soundfont.{nome} = {{\n\"C4\": \"data:audio/mp3;base64,AAA\",\n}}\n".encode()


def _baixar(ambiente, *args):
    """Roda o main() do baixar-sons-gm com destino em tmp_path e rede falsa; devolve (módulo, pedidos feitos). `ambiente` = (monkeypatch, tmp_path)."""
    monkeypatch, tmp_path = ambiente
    mod = carregar_script("baixar_sons_gm", TOOLS / "baixar-sons-gm.py")
    pedidos = []

    def falso(url, timeout=None):
        pedidos.append(url)
        return _Resposta(_dados_do_instrumento(url.rsplit("/", 1)[1][: -len("-mp3.js")]))

    monkeypatch.setattr(mod, "DESTINO", tmp_path / "fonte" / "FluidR3_GM")
    monkeypatch.setattr(mod.urllib.request, "urlopen", falso)
    monkeypatch.setattr(sys, "argv", ["baixar-sons-gm.py", *args])
    mod.main()
    return mod, pedidos


@pytest.fixture()
def gm(tmp_path, capsys):
    """O ambiente do baixar-sons-gm: `pasta` (tmp_path), `baixar(*args)` e `saida()` (o que foi impresso desde a última leitura)."""
    with pytest.MonkeyPatch.context() as mp:
        yield SimpleNamespace(pasta=tmp_path, baixar=lambda *args: _baixar((mp, tmp_path), *args), saida=lambda: capsys.readouterr().out)


def test_baixar_sons_gm_simula_sem_a_flag(gm):
    antes = _foto(gm.pasta)
    mod, pedidos = gm.baixar()
    saida = gm.saida()
    assert pedidos == []
    assert AVISO in saida
    assert all(n in saida for n in mod.INSTRUMENTOS)
    assert _foto(gm.pasta) == antes


def test_baixar_sons_gm_simulacao_respeita_o_que_ja_existe(gm):
    destino = gm.pasta / "fonte" / "FluidR3_GM"
    destino.mkdir(parents=True)
    (destino / "violin-mp3.js").write_bytes(b"antigo")
    antes = _foto(gm.pasta)
    gm.baixar()
    assert "violin" not in gm.saida().split("baixaria", 1)[1].split(": ", 1)[1]
    assert _foto(gm.pasta) == antes
    gm.baixar("--refazer")
    assert "violin" in gm.saida()
    assert _foto(gm.pasta) == antes


@pytest.mark.parametrize("flag", ["--aplicar", "--apply"])
def test_baixar_sons_gm_baixa_igual_com_a_flag(gm, flag):
    mod, pedidos = gm.baixar(flag)
    assert AVISO not in gm.saida()
    assert len(pedidos) == len(mod.INSTRUMENTOS)
    for nome in mod.INSTRUMENTOS:
        assert (gm.pasta / "fonte" / "FluidR3_GM" / f"{nome}-mp3.js").read_bytes() == _dados_do_instrumento(nome)


def test_baixar_sons_gm_aplicar_pula_o_existente_e_refazer_baixa_de_novo(gm):
    destino = gm.pasta / "fonte" / "FluidR3_GM"
    destino.mkdir(parents=True)
    (destino / "violin-mp3.js").write_bytes(b"antigo")
    mod, pedidos = gm.baixar("--aplicar")
    assert len(pedidos) == len(mod.INSTRUMENTOS) - 1
    assert (destino / "violin-mp3.js").read_bytes() == b"antigo"
    _, pedidos = gm.baixar("--aplicar", "--refazer")
    assert len(pedidos) == len(mod.INSTRUMENTOS)
    assert (destino / "violin-mp3.js").read_bytes() == _dados_do_instrumento("violin")
