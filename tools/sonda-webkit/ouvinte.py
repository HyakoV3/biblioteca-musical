#!/usr/bin/env python3
"""Ouvinte da sonda do WKWebView (roda no runner, só em 127.0.0.1): recebe o POST /relatorio da página e grava o corpo em um arquivo.

    ouvinte.py SAIDA.json [PORTA]

GET /ping responde 200 (a sonda testa se o fetch ao host passa). Sai sozinho depois do relatório (ou do tempo limite de 600 s)."""

import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

SAIDA = Path(sys.argv[1])
PORTA = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
LIMITE = 1 << 20  # 1 MiB: o relatório tem poucos KB


class Ouvinte(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        print(f"GET {self.path} origem={self.headers.get('Origin')}", flush=True)
        self.send_response(200)
        self._cors()
        self.end_headers()
        self.wfile.write(b"ok")

    def do_POST(self):
        try:
            tamanho = int(self.headers.get("Content-Length", ""))
        except ValueError:
            tamanho = -1
        if not 0 <= tamanho <= LIMITE:
            self.send_response(413 if tamanho > LIMITE else 400)
            self._cors()
            self.end_headers()
            return
        corpo = self.rfile.read(tamanho)
        print(f"POST {self.path} {len(corpo)} bytes", flush=True)
        if self.path == "/relatorio":
            tmp = SAIDA.with_name(SAIDA.name + ".tmp")
            tmp.write_bytes(corpo)
            os.replace(tmp, SAIDA)  # atômico: quem faz polling nunca lê o arquivo pela metade
            threading.Thread(target=self.server.shutdown, daemon=True).start()
        self.send_response(200)
        self._cors()
        self.end_headers()
        self.wfile.write(b"ok")

    def log_message(self, *args):
        pass


servidor = HTTPServer(("127.0.0.1", PORTA), Ouvinte)
threading.Timer(600, servidor.shutdown).start()
print(f"ouvindo em 127.0.0.1:{PORTA}", flush=True)
servidor.serve_forever()
