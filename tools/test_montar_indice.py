"""O montar-indice.py (I-25): simula por padrão, grava só com --aplicar e o índice sai com os três manifestos do app."""
import json
import subprocess
import sys
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
RAIZ = TOOLS.parent
SCRIPT = TOOLS / "montar-indice.py"


def _rodar(*args, cwd):
    return subprocess.run([sys.executable, str(SCRIPT), *args], cwd=cwd, capture_output=True, text=True, check=False)


def test_simula_por_padrao(tmp_path):
    saida = tmp_path / "x" / "indice.json"
    r = _rodar("--saida", str(saida), cwd=tmp_path)
    assert r.returncode == 0
    assert "Nada foi gravado (simulação)" in r.stdout
    assert not saida.parent.exists()


def test_aplicar_e_apply_gravam_o_indice_dos_manifestos(tmp_path):
    for flag in ("--aplicar", "--apply"):
        saida = tmp_path / flag.strip("-") / "indice.json"
        r = _rodar("--saida", str(saida), "--app-minimo", "0.3.37", flag, cwd=tmp_path)
        assert r.returncode == 0, r.stderr
        indice = json.loads(saida.read_text(encoding="utf-8"))
        assert indice["versao"] == 1 and indice["appMinimo"] == "0.3.37"
        assert indice["hinario"] == json.loads((RAIZ / "src/lib/hinario/manifesto.json").read_text(encoding="utf-8"))
        assert indice["partituras"] == json.loads((RAIZ / "src/lib/partituras/manifesto.json").read_text(encoding="utf-8"))
        assert indice["sons"] == json.loads((RAIZ / "src/lib/sons/manifesto.json").read_text(encoding="utf-8"))


def test_recusa_versao_minima_invalida(tmp_path):
    r = _rodar("--app-minimo", "abc", "--aplicar", "--saida", str(tmp_path / "i.json"), cwd=tmp_path)
    assert r.returncode == 2 and "X.Y.Z" in r.stderr
    assert not (tmp_path / "i.json").exists()


def test_recusa_manifesto_que_o_app_descartaria(tmp_path):
    import importlib.util
    import shutil

    spec = importlib.util.spec_from_file_location("montar_indice", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    lib = tmp_path / "lib"
    for pasta in ("hinario", "partituras", "sons"):
        (lib / pasta).mkdir(parents=True)
        shutil.copy(RAIZ / "src" / "lib" / pasta / "manifesto.json", lib / pasta / "manifesto.json")
    assert mod.montar(None, lib)["versao"] == 1
    caminho = lib / "hinario" / "manifesto.json"
    original = json.loads(caminho.read_text(encoding="utf-8"))
    for mudanca in ({"url": "https://outro.exemplo/x"}, {"url": original["pacote"]["url"] + "\t"}, {"bytes": True}, {"bytes": 10**10}, {"sha256": "abc"}, {"url": None}):
        caminho.write_text(json.dumps({**original, "pacote": {**original["pacote"], **mudanca}}), encoding="utf-8")
        try:
            mod.montar(None, lib)
        except ValueError:
            continue
        raise AssertionError(f"aceitou {mudanca}")
