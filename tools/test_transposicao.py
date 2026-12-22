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
