"""O MuseScore: achar o comando e converter um .mscx em MusicXML."""
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

TEMPO_LIMITE = 180  # segundos por hino no MuseScore (nos hinos de amostra ele leva menos de 1 s)


def _flatpak(entrada: Path, trabalho: Path):
    """O comando do Flatpak do MuseScore, ou None se ele não estiver instalado. O Flatpak só enxerga as pastas que se pedem: a de entrada (leitura) e a de trabalho."""
    if not shutil.which("flatpak"):
        return None
    try:
        achou = subprocess.run(["flatpak", "info", "org.musescore.MuseScore"], capture_output=True, timeout=30)
    except (subprocess.TimeoutExpired, OSError):
        return None
    if achou.returncode != 0:
        return None
    return ["flatpak", "run", f"--filesystem={entrada}:ro", f"--filesystem={trabalho}", "org.musescore.MuseScore"]


def _dividir(texto: str, windows: bool) -> list[str]:
    """O comando escrito como texto vira uma lista de argumentos. No Windows a barra invertida do caminho é mantida e as aspas em volta de cada pedaço são tiradas
    (o `shlex` do Linux trataria a barra como escape)."""
    try:
        pedacos = shlex.split(texto, posix=not windows)
    except ValueError as e:  # aspas sem fechar: sai com a mensagem (o padrão dos scripts de tools/ para entrada errada), em vez de um traceback
        sys.exit(f"erro: o comando do MuseScore tem aspas sem fechar ({e}): {texto!r}")
    return [p[1:-1] if windows and len(p) > 1 and p[0] == p[-1] and p[0] in "\"'" else p for p in pedacos]


def _comando_escolhido(escolhido: str | list[str] | None) -> list[str] | None:
    """O comando que a pessoa pediu (`--musescore` ou `BM_MUSESCORE`) como lista de argumentos, ou None se não pediu nenhum. Uma lista com vários itens vale como está
    (cada item é um argumento, sem divisão: caminho com espaço); um item só, ou um texto, é dividido como numa linha de comando."""
    escolhido = escolhido or os.environ.get("BM_MUSESCORE")
    if isinstance(escolhido, list) and len(escolhido) > 1:
        return list(escolhido)
    texto = escolhido[0] if isinstance(escolhido, list) else escolhido
    return _dividir(texto, os.name == "nt") if texto else None


def achar_musescore(entrada: Path, trabalho: Path, escolhido: str | list[str] | None):
    """Devolve o início do comando do MuseScore (lista) ou None se não achar nenhum."""
    pedido = _comando_escolhido(escolhido)
    if pedido:
        return pedido
    for comando in ("mscore", "musescore4", "musescore"):
        if shutil.which(comando):
            return [comando]
    return _flatpak(entrada, trabalho)


def ultimas_linhas(texto: str, quantas: int = 3) -> str:
    linhas = [l.strip() for l in (texto or "").splitlines() if l.strip()]
    return " | ".join(linhas[-quantas:])


def mscx_para_musicxml(musescore: list, arquivos: tuple, tempo: int = TEMPO_LIMITE):
    """Roda o MuseScore em `arquivos` = (mscx, destino). Devolve None se o MusicXML saiu, ou o motivo da falha (texto)."""
    mscx, destino = arquivos
    ambiente = dict(os.environ, QT_QPA_PLATFORM="offscreen")
    try:
        r = subprocess.run([*musescore, "-o", str(destino), str(mscx)], env=ambiente, capture_output=True, text=True,
                           errors="replace", timeout=tempo)
    except subprocess.TimeoutExpired:
        return f"o MuseScore passou de {tempo} s e foi interrompido"
    except OSError as e:
        return f"não consegui rodar o MuseScore ({' '.join(musescore)}): {e}"
    if destino.exists() and destino.stat().st_size > 0:
        return None
    return _motivo_sem_arquivo(r)


def _motivo_sem_arquivo(r: subprocess.CompletedProcess) -> str:
    """Por que o MuseScore não gerou o MusicXML. Em caso de sucesso ele também escreve avisos inofensivos; só se mostram quando não saiu arquivo."""
    motivo = f"o MuseScore não gerou o MusicXML (código {r.returncode})"
    detalhe = ultimas_linhas(r.stderr or r.stdout)
    return f"{motivo}: {detalhe}" if detalhe else motivo
