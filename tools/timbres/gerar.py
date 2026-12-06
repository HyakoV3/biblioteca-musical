"""Medição das âncoras de cada instrumento e gravação de src/lib/timbres.json."""
import json
import sys

from aplicar import aplicar_ou_simular

from . import config
from .audio import decodificar, ler_amostras, rms_janelas
from .config import INSTRUMENTOS, PASSO_ANCORAS
from .nota import analisar_nota


def _mostrar_diagnostico(nome, m):
    print(f"{nome:9} midi {m['midi']:3} f0={m['f_med']:7.2f} ataque={m['ataque']*1000:4.0f} ms  centroide={m['centroide']:5.2f}  "
          f"corte_início={m['fc_inicio']}  abertura={m['abertura']}  fora_dos_harm={m['ruido']:.3f}  "
          f"h1-6={[round(v, 2) for v in m['h'][:6]]}")


def _medir_ancora(amostras, alvo):
    """Mede a nota `alvo` = (nome do instrumento, midi); None se o banco não a tem ou a deixou muda (sem sinal não há timbre a medir)."""
    nome, midi = alvo
    if midi not in amostras:
        return None
    x = decodificar(amostras[midi])
    if rms_janelas(x)[0].max(initial=0) < 1e-3:
        print(f"{nome}: nota {midi} muda no banco, pulada", file=sys.stderr)
        return None
    return analisar_nota(x, midi)


def medir_ancoras(instrumento, diagnostico):
    """Âncoras do instrumento (nome, arquivo, lo, hi): uma nota a cada PASSO_ANCORAS semitons da faixa dele (as que existem e não estão mudas)."""
    nome, arquivo, lo, hi = instrumento
    amostras = ler_amostras(arquivo)
    medidas = (_medir_ancora(amostras, (nome, midi)) for midi in range(lo, hi + 1, PASSO_ANCORAS))
    mostrar = _mostrar_diagnostico if diagnostico else (lambda nome, m: None)
    ancoras = []
    for m in filter(None, medidas):  # as mudas (None) ficam de fora; lazy: o diagnóstico sai medida a medida
        ancoras.append(m)
        mostrar(nome, m)
    return ancoras


def _gravar(saida, so_um):
    if so_um and config.SAIDA.exists():
        # Atualiza só o escolhido: os demais ficam como estão no arquivo (na ordem do catálogo).
        antigos = json.loads(config.SAIDA.read_text(encoding="utf-8"))["instrumentos"]
        antigos.update(saida["instrumentos"])
        saida["instrumentos"] = {nome: antigos[nome] for nome in INSTRUMENTOS if nome in antigos}
    config.SAIDA.write_text(json.dumps(saida, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"gravado {config.SAIDA} ({config.SAIDA.stat().st_size / 1024:.1f} KB)")


def _escolhidos(instrumento):
    """Os (nome, dados) dos instrumentos a medir: só `instrumento`, se dado; senão todos."""
    return [(nome, dados) for nome, dados in INSTRUMENTOS.items() if not instrumento or instrumento == nome]


def gerar(instrumento, modo):
    """Mede os instrumentos (só `instrumento`, se dado) e grava o JSON só com `aplicar` (sem ele, simula); com `diagnostico` só mostra as medidas. `modo` = (diagnostico, aplicar)."""
    diagnostico, aplicar = modo
    medidos = {nome: {"arquivo": arquivo, "faixa": [lo, hi], "ancoras": medir_ancoras((nome, arquivo, lo, hi), diagnostico)}
               for nome, (arquivo, lo, hi) in _escolhidos(instrumento)}
    saida = {"fonte": "FluidR3_GM (licença MIT), medido por tools/analisar-timbres.py", "instrumentos": medidos}
    if diagnostico:
        return
    alvo = f"{len(saida['instrumentos'])} instrumento(s) em {config.SAIDA}"
    if aplicar_ou_simular(aplicar, f"gravaria as medidas de {alvo}"):
        _gravar(saida, instrumento)
