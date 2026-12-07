#!/usr/bin/env python3
"""Testes de `numerar_anacruse` (tools/partituras/musicxml.py): o compasso de anacruse vira o número 0.

Uso:  python3 tools/test_partituras_numerar_anacruse.py
"""
import re
import sys
import unittest
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from partituras.musicxml import numerar_anacruse  # noqa: E402


def _musicxml(compassos, **opcoes):
    """MusicXML mínimo: `compassos` é uma lista de (number, duração de uma nota); 4/4 com divisions=1, então um compasso cheio dura 4.
    `opcoes`: `partes` (padrão 1) e `extra_attrs` (atributos a mais no primeiro compasso)."""
    partes, extra_attrs = opcoes.get("partes", 1), opcoes.get("extra_attrs", "")
    def parte(i):
        corpo = ""
        for k, (numero, dur) in enumerate(compassos):
            attrs = f' number="{numero}" width="100"' + (extra_attrs if k == 0 else "")
            cab = "<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>" if k == 0 else ""
            corpo += f'<measure{attrs}>{cab}<note><pitch><step>C</step><octave>4</octave></pitch><duration>{dur}</duration></note></measure>'
        return f'<part id="P{i}">{corpo}</part>'
    return "<score-partwise>" + "".join(parte(i) for i in range(partes)) + "</score-partwise>"


class NumerarAnacruse(unittest.TestCase):
    def numeros(self, xml):
        return [m.group(1) for m in re.finditer(r'<measure number="([^"]*)"', xml)]

    def test_anacruse_vira_zero_e_os_outros_descem_um(self):
        saida = numerar_anacruse(_musicxml([(1, 1), (2, 4), (3, 4), (4, 4)]))
        self.assertEqual(self.numeros(saida), ["0", "1", "2", "3"])
        self.assertIn('number="0" width="100" implicit="yes"', saida)

    def test_primeiro_compasso_inteiro_nao_muda(self):
        entrada = _musicxml([(1, 4), (2, 4), (3, 4)])
        self.assertEqual(numerar_anacruse(entrada), entrada)

    def test_ja_marcada_pelo_autor_nao_muda(self):
        entrada = _musicxml([(0, 1), (1, 4), (2, 4)], extra_attrs=' implicit="yes"')
        self.assertEqual(numerar_anacruse(entrada), entrada)

    def test_cada_parte_e_renumerada(self):
        saida = numerar_anacruse(_musicxml([(1, 1), (2, 4), (3, 4)], partes=2))
        self.assertEqual(self.numeros(saida), ["0", "1", "2", "0", "1", "2"])

    def test_aplicar_duas_vezes_e_o_mesmo_que_uma(self):
        uma = numerar_anacruse(_musicxml([(1, 1), (2, 4), (3, 4)]))
        self.assertEqual(numerar_anacruse(uma), uma)

    def test_so_um_compasso_nao_mexe(self):
        entrada = _musicxml([(1, 1)])
        self.assertEqual(numerar_anacruse(entrada), entrada)

    def test_numero_que_nao_e_inteiro_fica(self):
        saida = numerar_anacruse(_musicxml([(1, 1), (2, 4), ("12a", 4), (4, 4)]))
        self.assertEqual(self.numeros(saida), ["0", "1", "12a", "3"])

    def test_formula_de_compasso_invalida_nao_quebra(self):
        entrada = _musicxml([(1, 1), (2, 4)]).replace("<beat-type>4</beat-type>", "<beat-type>0</beat-type>")
        self.assertEqual(numerar_anacruse(entrada), entrada)

    def test_nota_de_acorde_nao_soma_duracao(self):
        corpo = '<note><duration>1</duration></note><note><chord/><duration>1</duration></note>'
        xml = ('<score-partwise><part id="P0"><measure number="1" width="1"><attributes><divisions>1</divisions><time><beats>4</beats>'
               '<beat-type>4</beat-type></time></attributes>' + corpo + '</measure><measure number="2" width="1"><note><duration>4</duration></note></measure></part></score-partwise>')
        self.assertEqual(self.numeros(numerar_anacruse(xml)), ["0", "1"])


if __name__ == "__main__":
    sys.exit(0 if unittest.main(exit=False).result.wasSuccessful() else 1)
