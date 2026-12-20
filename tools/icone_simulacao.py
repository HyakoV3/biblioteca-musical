"""A simulação do gerador de ícones do app: lista o que seria gravado (usado por tools/gerar-icone-do-app.py)."""
from pathlib import Path


def arquivos_de_icone(raiz: Path) -> list[str]:
    """O que o `tauri icon` e o favicon gravam: `src-tauri/icons/**` e `static/favicon.png`, mais o que já existir em `src-tauri/gen/**`."""
    existentes = sorted((raiz / "src-tauri" / "icons").rglob("*"))  # rglob de pasta inexistente devolve vazio
    return [str(p.relative_to(raiz)) for p in existentes if p.is_file()] + ["static/favicon.png"]


def descrever_simulacao(raiz: Path) -> str:
    """O texto da simulação: os arquivos de ícone que seriam sobrescritos (sem chamar o Inkscape nem o `npx tauri icon`)."""
    arquivos = arquivos_de_icone(raiz)
    lista = "\n".join(f"  {a}" for a in arquivos)
    return (f"gravaria os ícones do app (o `tauri icon` pode acrescentar os que ainda não existem): {len(arquivos)} arquivos conhecidos, "
            f"sobrescritos, além do que houver em src-tauri/gen/\n{lista}")
