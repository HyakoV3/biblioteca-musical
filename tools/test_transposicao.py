import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from exemplo.lilypond import ErroFonte, ler_voz  # noqa: E402


def test_transpose_dentro_da_voz_move_notas_e_armadura():
    """O Eventide do Mutopia escreve em mi bemol e manda tocar em ré (`\\transpose ees d`, depois do `\\time`)."""
    voz = ler_voz(r"{ \time 4/4 \transpose ees d { \key ees \major g'2 ees'4 bes c''1 aes, } }")
    assert voz.armadura == ("d", "major")
    assert [e.midi for e in voz.eventos] == [66, 62, 57, 71, 43]


def test_transpose_interno_recusa_o_que_nao_entende():
    with pytest.raises(ErroFonte):
        ler_voz(r"{ \transpose \foo d { c4 } }")


def test_tonica_do_key_nao_ganha_marca_de_oitava():
    assert ler_voz(r"{ \transpose ees d { \key c \minor c4 } }").armadura == ("b", "minor")


def test_alteracao_fora_do_que_o_leitor_escreve_e_recusada_sem_traceback():
    with pytest.raises(ErroFonte):
        ler_voz(r"{ \transpose c cis { fisis4 } }")


@pytest.mark.parametrize("nota", ["eses4", "ases4"])
def test_dobrado_bemol_curto_nao_passa_em_silencio(nota):
    with pytest.raises(ErroFonte):
        ler_voz(r"{ \transpose c d { " + nota + " } }")
