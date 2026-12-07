#!/usr/bin/env python3
"""Testes da guarda de tamanho de tools/manifesto/pacote.py (o limite de zip que o app aceita baixar).

Uso:  python3 tools/test_manifesto_pacote.py
"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from manifesto import pacote  # noqa: E402

LINK = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/x/partituras-do-abc.zip"
REGRAS = pacote.Regras(pacote.validar_https, lambda nome, dados: None)


class GuardaDeTamanho(unittest.TestCase):
    def _zip(self, pasta: str, bytes_: int) -> Path:
        arquivo = Path(pasta) / "partituras-do-abc.zip"
        arquivo.write_bytes(b"PK\x03\x04" + b"0" * (bytes_ - 4))
        return arquivo

    def test_no_limite_ainda_monta(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(pacote, "LIMITE_ZIP", 100):
            manifesto = pacote.montar_pacote((LINK, self._zip(pasta, 100)), REGRAS)
        self.assertEqual(manifesto["pacote"]["bytes"], 100)

    def test_acima_do_limite_recusa_antes_de_validar_o_corpo(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(pacote, "LIMITE_ZIP", 100):
            with self.assertRaisesRegex(ValueError, "recusa baixar acima de 100"):
                pacote.montar_pacote((LINK, self._zip(pasta, 101)), REGRAS)

    def test_acima_do_limite_nao_le_o_arquivo(self):
        with tempfile.TemporaryDirectory() as pasta, mock.patch.object(pacote, "LIMITE_ZIP", 100), mock.patch.object(Path, "read_bytes", side_effect=AssertionError("não devia ler")):
            with self.assertRaises(ValueError):
                pacote.montar_pacote((LINK, self._zip(pasta, 101)), REGRAS)

    def test_o_limite_e_o_mesmo_do_app(self):
        # LIMITE_ZIP em src/lib/sons/extrair.ts: 100 MiB.
        extrair = (AQUI.parent / "src" / "lib" / "sons" / "extrair.ts").read_text(encoding="utf-8")
        self.assertIn("export const LIMITE_ZIP = 100 * 1024 * 1024;", extrair)
        self.assertEqual(pacote.LIMITE_ZIP, 100 * 1024 * 1024)


if __name__ == "__main__":
    unittest.main()
