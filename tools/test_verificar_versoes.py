import re
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from apoio_testes import carregar_script  # noqa: E402

mod = carregar_script("verificar_versoes", Path(__file__).parent / "verificar-versoes.py")

RAIZ = Path(__file__).resolve().parent.parent
ARQUIVOS = ["package.json", "src-tauri/tauri.conf.json", "src-tauri/Cargo.toml", mod.PLIST, mod.YML]


def copia(tmp_path: Path) -> Path:
    for rel in ARQUIVOS:
        destino = tmp_path / rel
        destino.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(RAIZ / rel, destino)
    return tmp_path


def test_repositorio_real_esta_alinhado():
    versoes = mod.ler_versoes(RAIZ)
    assert all(len(v) == 1 for v in versoes.values())
    assert mod.conferir(versoes) == []


def test_tag_bate_com_sufixo_rc_e_recusa_outra_versao():
    versoes = mod.ler_versoes(RAIZ)
    versao = versoes["package.json"][0]
    assert mod.conferir(versoes, f"v{versao}-rc7") == []
    assert mod.conferir(versoes, "v9.9.9")


def test_diverge_no_info_plist(tmp_path):
    raiz = copia(tmp_path)
    p = raiz / mod.PLIST
    p.write_text(re.sub(r"(<key>CFBundleVersion</key>\s*<string>)[^<]*", r"\g<1>9.9.9", p.read_text()))
    erros = mod.conferir(mod.ler_versoes(raiz))
    assert erros and "iguais" in erros[0] and "Info.plist CFBundleVersion=9.9.9" in erros[0]


def test_diverge_no_project_yml(tmp_path):
    raiz = copia(tmp_path)
    p = raiz / mod.YML
    p.write_text(re.sub(r"(CFBundleShortVersionString: )\S+", r"\g<1>9.9.9", p.read_text()))
    erros = mod.conferir(mod.ler_versoes(raiz))
    assert erros and "iguais" in erros[0] and "project.yml CFBundleShortVersionString=9.9.9" in erros[0]


def test_diverge_no_android(tmp_path):
    raiz = copia(tmp_path)
    p = raiz / "package.json"
    p.write_text(re.sub(r'("version": ")[^"]*', r'\g<1>9.9.9', p.read_text(), count=1))
    assert mod.conferir(mod.ler_versoes(raiz))


def test_chave_ausente_e_formato_invalido():
    assert mod.conferir({"a": ["0.3.1"], "b": ["0.3.1"]}) == []
    assert mod.conferir({"a": ["0.3.1"], "b": []})
    assert mod.conferir({"a": ["0.3.1-rc1"], "b": ["0.3.1-rc1"]})


def test_main_sai_com_1_na_divergencia(tmp_path, monkeypatch):
    raiz = copia(tmp_path)
    p = raiz / mod.YML
    p.write_text(p.read_text().replace('CFBundleVersion: "', 'CFBundleVersion: "9.', 1))
    monkeypatch.setattr(mod, "RAIZ", raiz)
    assert mod.main([]) == 1


def test_falha_ao_gravar_github_output_sai_com_2(tmp_path, monkeypatch):
    monkeypatch.setattr(mod, "RAIZ", RAIZ)
    monkeypatch.setenv("GITHUB_OUTPUT", str(tmp_path / "nao-existe" / "saida"))
    assert mod.main([]) == 2


def test_grava_a_versao_em_github_output(tmp_path, monkeypatch):
    saida = tmp_path / "saida"
    monkeypatch.setenv("GITHUB_OUTPUT", str(saida))
    assert mod.main([]) == 0
    assert saida.read_text().startswith("versao=")
