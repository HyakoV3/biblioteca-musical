import json
import shutil
import sys
import xml.etree.ElementTree as ET
from fractions import Fraction
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "tools"))
from exemplo import letra, mscx, musicxml  # noqa: E402
from exemplo.compassos import dividir, figuras  # noqa: E402
from exemplo.lilypond import ErroFonte, ler_global, ler_voz, variaveis  # noqa: E402
from exemplo.montagem import estrofes_de, preparar, vozes_do_hino  # noqa: E402

from apoio_testes import carregar_script  # noqa: E402

cli = carregar_script("gerar_exemplo", RAIZ / "tools" / "gerar-exemplo.py")
EXEMPLO = RAIZ / "src-tauri" / "exemplo"
FONTES = EXEMPLO / "fontes"


def _voz(corpo):
    return ler_voz("{ " + corpo + " }")


def test_alturas_e_duracoes():
    v = _voz(r"\time 4/4 \key g \major c'4 d'8 e' fis'2 bes,4 r4")
    assert [(e.midi, e.dur * 4) for e in v.eventos] == [(60, 1), (62, Fraction(1, 2)), (64, Fraction(1, 2)), (66, 2), (46, 1), (None, 1)]
    assert v.total == Fraction(6, 4) and v.compasso == (4, 4) and v.armadura == ("g", "major")
    assert (v.eventos[4].passo, v.eventos[4].alter, v.eventos[4].oitava) == ("b", -1, 2)


def test_transpose_sobe_uma_oitava():
    assert [e.midi for e in ler_voz(r"\transpose c c' { c4 g }").eventos] == [60, 67]


def test_ligadura_de_expressao_entre_notas_iguais_vale_como_ligadura():
    ev = _voz(r"a'2 ( a'4 ) b'4 ( c'' )").eventos
    assert ev[0].ligada_a_seguinte and not ev[1].ligada_a_seguinte
    assert not ev[2].ligada_a_seguinte and ev[3].melisma  # alturas diferentes: melisma, não ligadura


def test_nota_que_fecha_um_arco_e_abre_outro_nao_perde_nenhum():
    ev = _voz(r"c'4 ( d'4 ) ( e'4 ) f'4").eventos
    assert ev[0].melisma is False and ev[1].melisma and ev[2].melisma  # o 1º arco cobre c-d; o 2º, d-e
    assert not ev[3].melisma


def test_global_traz_so_compasso_e_armadura():
    g = ler_global(r"\time 3/4 \key d \minor \tempo 4=90 \skip 1*4")
    assert g.compasso == (3, 4) and g.armadura == ("d", "minor")


def test_recusa_o_que_nao_entende():
    with pytest.raises(ErroFonte):
        _voz(r"c4 \tuplet 3/2 { d8 e f }")


def test_nota_que_atravessa_a_barra_vira_duas_ligadas_e_figuras_somam():
    medidas = dividir(_voz(r"\time 4/4 c'2 d'1"), (Fraction(4), None))
    assert [m.usado for m in medidas] == [4, 2]
    assert medidas[0].pecas[1].liga_adiante and medidas[1].pecas[0].liga_de_antes and medidas[1].pecas[0].sem_silaba
    assert [m.usado for m in dividir(_voz(r"c'4 d'1"), (Fraction(4), Fraction(1)))] == [1, 4]
    assert [f[2] for f in figuras(Fraction(3, 2))] == [Fraction(3, 2)] and sum(f[2] for f in figuras(Fraction(5, 4))) == Fraction(5, 4)


def v_dividir(ly_corpo):
    return dividir(_voz(ly_corpo), (Fraction(2), None))


def test_letra_com_contagem_errada_e_recusada_e_a_certa_marca_as_silabas():
    medidas = v_dividir(r"\time 2/4 \key c \major c'4 d'")
    with pytest.raises(ErroFonte, match="2 notas"):
        letra.alinhar([[["só"]]], medidas)
    letras, fins = letra.alinhar([[["a-", "bc"]]], medidas)
    texto = "".join(letras.values())
    assert "<syllabic>begin</syllabic><text>a</text>" in texto and "<syllabic>end</syllabic><text>bc</text>" in texto and len(fins) == 1
    with pytest.raises(ErroFonte, match="aberta"):
        letra.alinhar([[["a-", "b-"]]], medidas)


def test_os_arquivos_gravados_estao_em_dia_com_as_fontes():
    dados = json.loads((FONTES / "letras.json").read_text(encoding="utf-8"))
    for hino in dados["hinos"]:
        m, x = preparar(hino, FONTES)
        assert (FONTES / "mscx" / f"hino-{hino['numero']}.mscx").read_text(encoding="utf-8") == m
        assert (FONTES / "musicxml" / f"hino-{hino['numero']}.musicxml").read_text(encoding="utf-8") == x


def test_musicxml_e_xml_valido_com_quatro_vozes_e_um_compasso_por_compasso_do_hinario():
    hinario = json.loads((EXEMPLO / "hinario.json").read_text(encoding="utf-8"))
    for hino in hinario["hinos"]:
        raiz = ET.fromstring((FONTES / "musicxml" / f"hino-{hino['numero']}.musicxml").read_text(encoding="utf-8"))
        compassos = raiz.findall("./part/measure")
        escritos = max(c for _, c in hino["compassos"]["normal"]) + 1
        assert len(compassos) == escritos, hino["numero"]
        assert {n.findtext("voice") for n in raiz.iter("note")} == {"1", "2", "3", "4"}
        assert raiz.find(".//lyric") is None  # a partitura sai sem letra
        for tipo in ("start", "stop"):  # toda ligadura aberta é fechada
            assert len([t for t in raiz.iter("tie") if t.get("type") == tipo]) == len([t for t in raiz.iter("tied") if t.get("type") == tipo])


def test_vozes_do_exemplo_tem_a_mesma_duracao_e_a_ode_traz_o_compasso_do_global():
    dados = json.loads((FONTES / "letras.json").read_text(encoding="utf-8"))
    for hino in dados["hinos"]:
        vozes = vozes_do_hino(hino, FONTES)
        assert len({v.total for v in vozes}) == 1 and vozes[0].compasso and vozes[0].armadura


def test_fontes_livres_continuam_declaradas_como_dominio_publico():
    for ly in sorted(FONTES.glob("*.ly")):
        assert 'copyright = "Public Domain"' in ly.read_text(encoding="utf-8"), ly.name


def test_hinario_gerado_tem_cinco_hinos_de_quatro_vozes_e_ligaduras_unidas():
    h = json.loads((EXEMPLO / "hinario.json").read_text(encoding="utf-8"))
    assert [x["numero"] for x in h["hinos"]] == [1, 2, 3, 4, 5]
    for x in h["hinos"]:
        assert [v["nome"] for v in x["vozes"]] == ["Soprano", "Contralto", "Tenor", "Baixo"], x["numero"]
        fins = {round(v["notas"][-1][0] + v["notas"][-1][1], 3) for v in x["vozes"]}
        assert len(fins) == 1, f"hino {x['numero']}: vozes de durações diferentes {fins}"
        assert x["letra"] and x["sincronia"]["normal"], x["numero"]
    por = {x["numero"]: x for x in h["hinos"]}
    assert por[2]["titulo"] == "Stille Nacht, heilige Nacht" and por[2]["titulos"] == {"pt": "Noite Feliz", "en": "Silent Night", "es": "Noche de paz"}
    assert set(por[3]["titulos"]) == {"pt", "es"} and set(por[4]["titulos"]) == {"pt", "es"}  # a língua original (inglês) não repete
    novo = h["hinos"][3]  # Amazing Grace termina com sol ligado através da barra: uma nota só de 4 batidas
    assert novo["vozes"][0]["notas"][-1][1] == 4


def test_svg_embutidos_tem_um_measure_por_compasso_e_tempo_em_cada_nota():
    h = json.loads((EXEMPLO / "hinario.json").read_text(encoding="utf-8"))
    for x in h["hinos"]:
        escritos = max(c for _, c in x["compassos"]["normal"]) + 1
        for nome in (f"hino-{x['numero']}.svg", f"hino-{x['numero']}-paisagem.svg"):
            svg = (EXEMPLO / "partituras" / nome).read_text(encoding="utf-8")
            assert svg.count('class="measure"') == escritos, nome
            assert svg.count('class="note"') == svg.count('class="note" data-t="') > 0, nome
            assert "xlink:href" not in svg and "url(" not in svg and "<script" not in svg, nome


def test_formatar_escreve_um_hino_por_linha():
    texto = cli.formatar({"versao": 1, "hinario": {"id": "a", "nome": "A"}, "hinos": [{"numero": 1}, {"numero": 2}]})
    assert texto.splitlines()[4:6] == ['    {"numero":1},', '    {"numero":2}']
    assert estrofes_de({"estrofes": [["a- b", "c"]]}) == [[["a-", "b"], ["c"]]]
    assert mscx.LIGA_INICIO and musicxml.DIVISOES == 8 and variaveis("x = { c }")["x"].startswith("{")


def test_o_gerador_de_partituras_e_chamado_com_aplicar():
    """Sem `--aplicar` o gerar-partituras só simula: o gerar-exemplo apagaria os SVG versionados e não gravaria nada no lugar."""
    argv = cli.argumentos_do_gerador((Path("entrada"), Path("saida")), "copiador")
    assert "--aplicar" in argv and argv[:3] == ["gerar-partituras", "entrada", "saida"]


def _arvore(raiz):
    return {str(p.relative_to(raiz)): p.read_bytes() for p in sorted(raiz.rglob("*")) if p.is_file()}


@pytest.fixture()
def copia(tmp_path, monkeypatch):
    """O pacote de exemplo copiado para tmp_path (o gerador passa a gravar lá, não no repositório)."""
    destino = tmp_path / "exemplo"
    shutil.copytree(EXEMPLO / "fontes", destino / "fontes")
    shutil.copy(EXEMPLO / "hinario.json", destino / "hinario.json")
    monkeypatch.setattr(cli, "EXEMPLO", destino)
    monkeypatch.setattr(cli, "FONTES", destino / "fontes")
    return destino


@pytest.fixture()
def sem_verovio(monkeypatch):
    monkeypatch.setattr(cli.importlib.util, "find_spec", lambda nome: None)


@pytest.mark.usefixtures("copia", "sem_verovio")
def test_simulacao_com_partituras_falha_sem_verovio(capsys):
    assert cli.principal(["--partituras"]) == 2
    assert "verovio" in capsys.readouterr().err


@pytest.mark.skipif(shutil.which("cargo") is None, reason="precisa do cargo")
@pytest.mark.parametrize("extra", [[], pytest.param(["--partituras"], marks=pytest.mark.skipif(__import__("importlib").util.find_spec("verovio") is None, reason="sem verovio"))])
@pytest.mark.usefixtures("copia")
def test_sem_aplicar_simula_e_nao_grava_nada(capsys, extra):
    copia = cli.EXEMPLO  # o `copia` já trocou o EXEMPLO pela cópia em tmp_path
    # estraga um arquivo e some com outro: a simulação não pode consertar nem recriar
    (copia / "fontes" / "mscx" / "hino-1.mscx").write_text("velho", encoding="utf-8")
    (copia / "hinario.json").unlink()
    antes = _arvore(copia.parent)
    assert cli.principal(extra) == 0
    assert "Nada foi gravado (simulação)" in capsys.readouterr().out
    assert _arvore(copia.parent) == antes
    assert not (copia / "partituras").exists()


@pytest.mark.skipif(shutil.which("cargo") is None, reason="precisa do cargo (tools/mscx2json)")
def test_conferir_continua_sem_gravar(copia, capsys):
    (copia / "fontes" / "mscx" / "hino-1.mscx").write_text("velho", encoding="utf-8")
    antes = _arvore(copia.parent)
    assert cli.principal(["--conferir"]) == 1
    assert "Nada foi gravado" not in capsys.readouterr().out
    assert _arvore(copia.parent) == antes


def test_conferir_com_aplicar_e_recusado(copia):
    with pytest.raises(SystemExit):
        cli.principal(["--conferir", "--aplicar"])


@pytest.mark.skipif(shutil.which("cargo") is None, reason="precisa do cargo (tools/mscx2json)")
@pytest.mark.parametrize("flag", ["--aplicar", "--apply"])
def test_com_aplicar_grava_os_mesmos_bytes_de_antes(copia, flag):
    original = _arvore(EXEMPLO)
    for caminho in (copia / "fontes" / "mscx").glob("*"):
        caminho.unlink()
    (copia / "hinario.json").unlink()
    assert cli.principal([flag]) == 0
    assert _arvore(copia) == {k: v for k, v in original.items() if not k.startswith("partituras")}


# --- parâmetros --fontes, --id, --nome e --saida ---


def test_sem_parametros_o_alvo_e_o_pacote_de_exemplo(copia):
    a = cli.alvo_dos_argumentos(cli.argumentos([]))
    assert (a.fontes, a.saida, a.id, a.nome) == (copia / "fontes", copia, None, None)
    assert (a.trabalho, a.hinario, a.partituras) == (copia / "fontes", copia / "hinario.json", copia / "partituras")


def test_parametros_novos_chegam_ao_alvo(tmp_path):
    a = cli.alvo_dos_argumentos(cli.argumentos(["--fontes", str(tmp_path / "f"), "--saida", str(tmp_path / "s"), "--id", "ocasiao", "--nome", "Ocasião"]))
    assert (a.fontes, a.saida, a.id, a.nome) == (tmp_path / "f", tmp_path / "s", "ocasiao", "Ocasião")
    assert a.trabalho == tmp_path / "s" / "fontes"


@pytest.mark.parametrize("argv", [["--fontes", "x"], ["--id", "x"], ["--nome", "X"], ["--id", "Maiúscula", "--saida", "s"], ["--id", "a_b", "--saida", "s"], ["--id", "-a", "--saida", "s"], ["--id", "", "--saida", "s"], ["--nome", "  ", "--saida", "s"]])
def test_parametros_invalidos_sao_recusados(argv):
    with pytest.raises(SystemExit):
        cli.argumentos(argv)


def test_id_e_nome_trocam_so_o_cabecalho_do_hinario(copia):
    dados = cli.alvo_padrao().dados()
    novo = cli.Alvo(copia / "fontes", copia, "ocasiao", "Hinos de ocasião").dados()
    assert dados["hinario"] == {"id": "exemplo", "nome": "Hinário de exemplo (domínio público)"}
    assert novo["hinario"] == {"id": "ocasiao", "nome": "Hinos de ocasião"} and novo["hinos"] == dados["hinos"]


def test_fontes_sem_letras_json_e_recusada(tmp_path, capsys):
    assert cli.principal(["--fontes", str(tmp_path), "--saida", str(tmp_path / "s")]) == 2
    assert "letras.json" in capsys.readouterr().err


@pytest.mark.skipif(shutil.which("cargo") is None, reason="precisa do cargo")
def test_pacote_novo_simula_sem_gravar_e_sem_tocar_no_exemplo(copia, capsys):
    saida = copia.parent / "novo"
    antes = _arvore(copia.parent)
    assert cli.principal(["--fontes", str(copia / "fontes"), "--saida", str(saida), "--id", "novo"]) == 0
    assert "Nada foi gravado (simulação)" in capsys.readouterr().out
    assert not saida.exists() and _arvore(copia.parent) == antes


@pytest.mark.skipif(shutil.which("cargo") is None, reason="precisa do cargo (tools/mscx2json)")
def test_pacote_novo_grava_na_saida_com_id_e_nome_e_o_exemplo_fica_intacto(copia, tmp_path):
    saida = tmp_path / "novo"
    antes = _arvore(copia)
    argv = ["--fontes", str(copia / "fontes"), "--saida", str(saida), "--id", "novo", "--nome", "Pacote novo"]
    assert cli.principal(argv + ["--aplicar"]) == 0
    assert _arvore(copia) == antes
    gerado = json.loads((saida / "hinario.json").read_text(encoding="utf-8"))
    original = json.loads((copia / "hinario.json").read_text(encoding="utf-8"))
    assert gerado["hinario"] == {"id": "novo", "nome": "Pacote novo"} and gerado["hinos"] == original["hinos"]
    assert {p.name for p in (saida / "fontes" / "mscx").glob("*")} == {f"hino-{n}.mscx" for n in range(1, 6)}
    assert cli.principal(argv + ["--conferir"]) == 0
    assert cli.principal(["--conferir"]) == 0  # e o exemplo continua em dia


@pytest.mark.parametrize("letras", ["não é json", "[]", "{}", '{"hinario": {}, "hinos": {}}', '{"hinario": {}, "hinos": [{"numero": "1/../../x"}]}', '{"hinario": {}, "hinos": [{"numero": 0}]}'])
def test_letras_json_invalido_e_erro_claro_e_nao_traceback(tmp_path, letras):
    fontes = tmp_path / "f"
    fontes.mkdir()
    (fontes / "letras.json").write_text(letras, encoding="utf-8")
    with pytest.raises(ErroFonte):
        cli.principal(["--fontes", str(fontes), "--saida", str(tmp_path / "s")])
    assert not (tmp_path / "s").exists()


def test_so_apaga_o_que_o_gerador_cria(tmp_path):
    from exemplo.saida import esvaziar
    pasta = tmp_path / "partituras"
    (pasta / "sub").mkdir(parents=True)
    for nome in ("hino-1.svg", "hino-1-paisagem.svg", "meu.svg", "nota.txt"):
        (pasta / nome).write_text("x", encoding="utf-8")
    (pasta / "hino-2.svg").mkdir()  # uma pasta com nome de hino não é apagada nem derruba o gerador
    esvaziar(pasta, "hino-*.svg")
    assert sorted(p.name for p in pasta.iterdir()) == ["hino-2.svg", "meu.svg", "nota.txt", "sub"]
