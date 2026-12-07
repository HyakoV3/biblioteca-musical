"""O preenchimento do histórico do CHANGELOG.md (`tools/mudancas.py --historico`): põe a lista de mudanças nas versões antigas que não têm."""

from __future__ import annotations

import re
import sys

import mudancas


def texto_do_changelog() -> str:
    """O CHANGELOG.md, ou "" se ele não existe."""
    caminho = mudancas.RAIZ / "CHANGELOG.md"
    return caminho.read_bytes().decode("utf-8") if caminho.exists() else ""


def versoes_do_changelog() -> list[str]:
    """As versões do CHANGELOG.md, da mais nova para a mais antiga."""
    return re.findall(r"^## \[(\d+\.\d+\.\d+)\]", texto_do_changelog(), flags=re.MULTILINE)


def sem_lista(versao: str) -> bool:
    texto = texto_do_changelog()
    m = mudancas.titulo_da_versao(texto, versao)
    return bool(m) and not texto[m.end():].startswith("### Mudanças")


def avisar_sem_tag(pares: list[tuple]) -> None:
    """Para um checkout raso (sem `git fetch --tags`) não parecer "tudo preenchido": as versões sem tag (ou sem a da anterior) vão para stderr."""
    faltam = [v for v, de, ate in pares if not (de and ate)]
    if faltam:
        print(f"Sem tag para preencher {', '.join(faltam)} (baixe as tags: git fetch --tags).", file=sys.stderr)


def pendentes() -> list[tuple[str, str, str]]:
    """As versões antigas sem lista que dá para preencher: (versão, tag de baixo, tag da própria versão). Só consulta o git das que ainda não têm lista."""
    versoes = versoes_do_changelog()
    pares = [(v, mudancas.ultima_tag(a), mudancas.ultima_tag(v)) for v, a in zip(versoes, versoes[1:]) if sem_lista(v)]
    avisar_sem_tag(pares)
    return list(filter(lambda par: par[1] and par[2], pares))


def a_preencher() -> list[tuple[str, str, str, str]]:
    """(versão, tag de baixo, tag da versão, bloco) das versões que ganham lista; as que não têm commit a listar ficam de fora."""
    blocos = [(v, de, ate, mudancas.lista(mudancas.assuntos_entre(de, ate))) for v, de, ate in pendentes()]
    return [b for b in blocos if b[3]]


def resumo(aplicar: bool, n: int) -> str:
    if not n:
        return "Nada a preencher."
    return "Gravado." if aplicar else "Nada foi gravado (simulação). Para valer, acrescente --aplicar."


def _mostrar_e_inserir(feita: tuple, aplicar: bool) -> None:
    versao, de, ate, bloco = feita
    print(f"{versao} ({de}..{ate}): {bloco.count(chr(10) + '* ')} item(ns){' (com corte)' if '… e mais' in bloco else ''}")
    if aplicar:
        mudancas.inserir(versao, bloco)


def preencher_historico(aplicar: bool) -> int:
    """Põe a lista de mudanças nas versões antigas do CHANGELOG que não têm, pelas tags (da última tag da versão de baixo até a última tag da própria versão).
    Sem `aplicar` só mostra. Devolve quantas versões mudaram (ou mudariam)."""
    feitas = a_preencher()
    for feita in feitas:
        _mostrar_e_inserir(feita, aplicar)
    print(resumo(aplicar, len(feitas)))
    return len(feitas)
