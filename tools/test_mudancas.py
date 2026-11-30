"""Testes do tools/mudancas.py: a lista de mudanças do CHANGELOG."""

import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import mudancas  # noqa: E402


class TesteMudancas(unittest.TestCase):
    def test_agrupa_por_tipo_e_tira_o_ruido(self):
        bloco = mudancas.lista(["fix(a): conserta (#2)", "feat(b): novo (#1)", "sem tipo (#3)", "docs: texto (#4)"])
        self.assertLess(bloco.index("#### Novidades"), bloco.index("#### Correções"))
        self.assertIn("* novo (#1)", bloco)
        self.assertIn("#### Outras mudanças\n\n* sem tipo (#3)", bloco)
        self.assertTrue(bloco.startswith("### Mudanças"))

    def test_o_bump_e_a_linha_da_tabela_nao_entram(self):
        self.assertTrue(mudancas.RUIDO.match("chore(release): versão 0.3.14 (#317)"))
        self.assertTrue(mudancas.RUIDO.match("docs(apk): registra a linha (#318)"))
        self.assertFalse(mudancas.RUIDO.match("docs: outro (#9)"))

    def test_sem_commits_nao_ha_bloco(self):
        self.assertEqual(mudancas.lista([]), "")

    def test_entra_abaixo_do_titulo_e_uma_vez_so(self):
        with tempfile.TemporaryDirectory() as t, mock.patch.object(mudancas, "RAIZ", Path(t)):
            (Path(t) / "CHANGELOG.md").write_text("# Changelog\n\n## [0.3.11] (2026-11-29)\n\n<!-- tezcat -->\n", encoding="utf-8")
            bloco = mudancas.lista(["feat: x (#1)"])
            mudancas.inserir("0.3.11", bloco)
            mudancas.inserir("0.3.11", bloco)
            texto = (Path(t) / "CHANGELOG.md").read_text(encoding="utf-8")
            self.assertEqual(texto.count("### Mudanças"), 1)
            self.assertLess(texto.index("### Mudanças"), texto.index("<!-- tezcat"))

    def test_a_tag_final_vale_mais_que_a_rc(self):
        with mock.patch.object(mudancas, "git", return_value="v0.3.14\nv0.3.14-rc15\n") as g:
            self.assertEqual(mudancas.ultima_tag("0.3.14"), "v0.3.14")
        self.assertIn("versionsort.suffix=-rc", g.call_args.args)

    def test_sem_tag_avisa_e_nao_lista_o_historico(self):
        with mock.patch.object(mudancas, "git", return_value=""), mock.patch("sys.stderr"):
            self.assertEqual(mudancas.assuntos_desde("0.3.14"), [])

    def test_falha_do_git_para_em_vez_de_calar(self):
        falha = mock.Mock(returncode=128, stderr="fatal", stdout="")
        with mock.patch.object(mudancas.subprocess, "run", return_value=falha), self.assertRaises(RuntimeError):
            mudancas.git("log")


if __name__ == "__main__":
    unittest.main()
