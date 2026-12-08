"""Peças que os testes das ferramentas (tools/test_*.py) dividem. Não é coletado pelo pytest (o nome não começa com test_).

Quem usa põe a pasta tools/ no sys.path antes de importar (`sys.path.insert(0, str(AQUI))`), como nos outros imports de
módulo vizinho: assim funciona pelo pytest, pela linha de comando (`python3 tools/test_x.py`) e com `python -I`.
"""
import importlib.util
from pathlib import Path


def carregar_script(nome: str, arquivo: Path):
    """Carrega o script `arquivo` como o módulo `nome` (os scripts de tools/ têm hífen no nome: não dá para importar direto).
    Cada chamada devolve um módulo novo, que não fica em sys.modules."""
    spec = importlib.util.spec_from_file_location(nome, arquivo)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def arvore(raiz: Path, *, pastas: bool = False, ignorar: tuple = ()) -> dict:
    """Tudo o que existe sob `raiz` (caminho relativo -> bytes), para provar que nada mudou. Com `pastas`, as pastas entram
    também (valor None). Fica de fora o que tem, no caminho completo, algum componente de `ignorar` (ex.: "__pycache__")."""
    return {
        str(p.relative_to(raiz)): (p.read_bytes() if p.is_file() else None)
        for p in sorted(raiz.rglob("*"))
        if (pastas or p.is_file()) and not any(nome in p.parts for nome in ignorar)
    }


def nada_gravado(antes_e_depois: tuple, destino: Path):
    """A simulação não mexeu em nada: as árvores `antes_e_depois` (tiradas da mesma pasta e do mesmo jeito, antes e depois de
    rodar) são iguais e o `destino` nem foi criado. As mensagens dizem o que mudou (este módulo não passa pela reescrita de
    assert do pytest)."""
    antes, depois = antes_e_depois
    mudou = sorted(set(antes) ^ set(depois) | {k for k in antes.keys() & depois.keys() if antes[k] != depois[k]})
    assert depois == antes, f"a simulação mexeu em: {mudou}"
    assert not destino.exists(), f"a simulação criou {destino}"
