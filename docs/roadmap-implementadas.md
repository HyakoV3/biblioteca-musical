# Implementado (índice)

O que já foi **entregue** fica dividido em quatro arquivos em [`implementadas/`](implementadas/), para nenhum ficar gigante:

| Arquivo | O que tem |
|---|---|
| [`implementadas/ideias.md`](implementadas/ideias.md) | O sumário das ideias `I-NN` concluídas (o que cada uma virou e onde está no código, nos testes e nas PRs) e as pendências delas que já foram resolvidas. O texto original completo está em [`archive/ideias-implementadas.md`](archive/ideias-implementadas.md). |
| [`implementadas/operacao.md`](implementadas/operacao.md) | Publicação no GitHub, CI/CD, revisão de código, testes, rotina de operação e Google Play/site. |
| [`implementadas/releases.md`](implementadas/releases.md) | O histórico de bump e tag de cada pré-lançamento (`-rcN`). |
| [`implementadas/hinario.md`](implementadas/hinario.md) | Correções de conteúdo já aplicadas (português, coros, numeração dos compassos) e decisões fechadas do hinário e das partituras. |

**Onde cada coisa entra** (ver também `CONTRIBUTING.md`):
- Ideia concluída: sai de [`roadmap-ideas.md`](roadmap-ideas.md), ganha um bloco em `implementadas/ideias.md` e o texto completo vai para `archive/ideias-implementadas.md`.
- Item feito de [`roadmap-pendencias.md`](roadmap-pendencias.md): sai de lá e vai para o arquivo certo acima. Em `roadmap-pendencias.md` ficam só os `[ ]`.
- O que ficou pendente dentro de uma ideia (ver no aparelho, decisão do responsável) vai para a seção 7 de `roadmap-pendencias.md`.

## Resumo com datas

**Tudo o que foi feito entra aqui, em uma linha, com a data** (AAAA-MM-DD: a data em que foi mesclado ou concluído, tirada da PR, do commit ou da tag; se não der para saber, escreva `sem data registrada`). O detalhe de cada item está no arquivo de `implementadas/` ao qual a linha aponta. Dentro de cada tabela, as linhas ficam em ordem de data.

### Ideias ([`implementadas/ideias.md`](implementadas/ideias.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-24 | I-07: sons gravados hospedados num GitHub Release (antes, só o servidor do responsável) | [I-07](implementadas/ideias.md), PR #156 |
| 2026-11-29 | I-22: `MediaSession` (controles de mídia fora do app) já no código; primeiro commit com `MediaSessionCompat` (ícone da notificação, #323); depois #517 (I-47) | [I-22](implementadas/ideias.md) |

### Operação e infraestrutura ([`implementadas/operacao.md`](implementadas/operacao.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-26 | Store de reprodução testado no Vitest (runes compiladas pelo plugin do Svelte) | [operacao.md](implementadas/operacao.md), PR #202 |
| 2026-12-02 | Página de download do APK no site (seção "Baixar" e `/baixar/github`; I-55) | [operacao.md](implementadas/operacao.md) |
| 2026-12-03 | iOS: `.ipa` de aparelho sem assinatura no CI e no release (antes, 2026-12-02, build no simulador e, 2026-12-03, projeto Xcode versionado) | [operacao.md](implementadas/operacao.md) (PRs #385, #404, #457, #458) |
| 2026-12-04 | README e descrição do repositório de pacotes corrigidos (sem o servidor próprio; I-31/I-34) | [operacao.md](implementadas/operacao.md) |
| 2026-12-04 | Anel do último hino e anel de foco da lista deixam de ser cortados (#482, no app desde o rc33) | [operacao.md](implementadas/operacao.md) |
| 2026-12-06 | Snap do Android Studio removido (o Toolbox ficou só com a instalação própria) | [operacao.md](implementadas/operacao.md) |
| sem data registrada | App novo criado na Play Console com `app.bibliotecamusical` (rc23 em teste fechado; rc37 ao vivo) | [operacao.md](implementadas/operacao.md) |

### Releases ([`implementadas/releases.md`](implementadas/releases.md))

| Data | O que foi feito | Onde |
|---|---|---|

### Hinário e partituras ([`implementadas/hinario.md`](implementadas/hinario.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-20 | Os 480 hinos do Dó convertidos, com o pacote de partituras 004 | [hinario.md](implementadas/hinario.md) (PR #86) |

### Documentos arquivados ([`archive/`](archive/))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-21 | Roadmap do e2e do karaokê (levantamento das falhas do CI) arquivado: histórico de 21/11, os itens 1 a 3 já aplicados; a oscilação do e2e do Gravador segue em Pendências | [archive/roadmap-e2e-karaoke.md](archive/roadmap-e2e-karaoke.md) |
| 2026-11-29 | Ideia dos textos do Tocar/Gravar e do círculo de gravar no Metrônomo arquivada: feita nas PRs #315 e #316, decisões fechadas | [archive/ideia-tocar-e-gravar.md](archive/ideia-tocar-e-gravar.md) |
| 2026-12-02 | Handoff do release no GitHub arquivado: o workflow de release já roda aqui (I-34 dada por implementada) | [archive/handoff-release-github.md](archive/handoff-release-github.md) |
| 2026-12-03 | Catálogo de violações do Tezcat arquivado: o próprio texto o marca como histórico (0 FAIL desde 2026-12-03) | [archive/tezcat-violacoes.md](archive/tezcat-violacoes.md) |
| 2026-12-05 | Ideia I-39 (organizar muitas gravações) arquivada: implementada nas PRs 1 a 3 (#520 fechou a 3) | [archive/ideia-organizar-gravacoes.md](archive/ideia-organizar-gravacoes.md) |
| 2026-12-05 | Ideia I-40 (player próprio das gravações) arquivada: implementada na v1 (PR #521) | [archive/ideia-player-das-gravacoes.md](archive/ideia-player-das-gravacoes.md) |

