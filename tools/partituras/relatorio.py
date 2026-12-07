"""O que o gerador de partituras escreve na tela: a tabela de tamanhos e a lista de versões."""


def nome_da_versao(sufixo: str) -> str:
    """'retrato' para o sufixo vazio; o sufixo sem o hífen nos outros ('-paisagem' -> 'paisagem')."""
    return sufixo.strip("-") or "retrato"


def cabecalho(versoes_: list) -> str:
    nomes = [nome_da_versao(suf) for suf, _ in versoes_]
    return f"{'hino':>5} " + " ".join(f"{'SVG ' + nome:>14}" for nome in nomes) + f" {'gzip (todas)':>13}"


def linha(n: int, medidas: list) -> str:
    return f"{n:>5} " + " ".join(f"{svg:>14,}" for svg, _, _ in medidas) + f" {sum(gz for _, gz, _ in medidas):>13,}"


def larguras(versoes_: list) -> str:
    """'retrato=700  paisagem=1200': a largura de cada versão, para a linha de abertura."""
    return "  ".join(f"{nome_da_versao(suf)}={larg}" for suf, larg in versoes_)
