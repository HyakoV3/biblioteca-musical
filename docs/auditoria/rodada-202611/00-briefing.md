# Briefing da rodada de auditoria 2026-11

Vale para **todas as personas** (01 a 22). Cada auditor lê, nesta ordem: este briefing, o seu perfil em `docs/auditoria/NN-*.md`, `docs/auditoria/MODELO-RELATORIO.md`,
`docs/auditoria/MATRIZ-DE-COBERTURA.md` e as seções "Regras inegociáveis" e "Classificação padronizada" de `docs/auditoria/00-coordenador-geral.md`.

## O que se audita

- **Cópia de trabalho (somente leitura):** `/home/eduardo/Development/BibliotecaMusical-auditoria`, que é a `main` no commit **`2260eac`** (app **0.3.6**; o bump 0.3.7 está numa PR à parte).
- **Onde escrever:** só o **seu** relatório, em `docs/auditoria/rodada-202611/NN-<slug>-relatorio.md` (o `<slug>` é o do nome do seu perfil, por exemplo `07-motor-reproducao-relatorio.md`).
- Os perfis do kit foram escritos para a **versão 0.3.0**. Os caminhos citados neles podem ter mudado: **confirme cada um antes de usar** e registre o que não existe mais.

## O que mudou desde a 0.3.0 (não deixe estas áreas de fora do seu domínio)

- **Afinador:** tom de referência (Lá 440) e outra nota, com temporizador; "Qual nota é essa?" (detecção com a biblioteca Pitchy), transposição por instrumento, lista de instrumentos por tom, suavização do movimento.
- **Gravador:** `MediaRecorder`; gravações no IndexedDB (`bm-gravacoes`); serviço em primeiro plano no Android; filtro de ruído (Android, **RNNoise** e **GTCRN**, por AudioWorklet e WebAssembly empacotados); contexto da gravação (o que tocava no fone); organização (busca, filtros, favoritas, renomear, paginação); compartilhar o áudio e o texto.
- **Metrônomo:** compassos simples e compostos, pêndulo, segue com a tela bloqueada.
- **Busca de hinos** inteligente (número, título, autoria, letra, tom), "Continuar de onde parou", abas na tela inicial, saída de áudio com buffers.
- **Interface:** controles padronizados (`Segmentado.svelte`, `Passo.svelte`), três idiomas (pt, en, es), temas, Sobre e Créditos e licenças.
- **Entrega:** release por tag (`release.yml`) com APK e AAB assinados; pacotes de hinário, partituras e sons por download com conferência de integridade.

Pontos de partida para ler o estado real: `README.md`, `docs/roadmap-pendencias.md`, `docs/roadmap-ideas.md`, `docs/archive/`, `docs/apk-de-teste.md`, `docs/licencas-de-terceiros.md`.

## Entradas prontas (não refaça)

| Arquivo | O que tem |
|---|---|
| `docs/auditoria/rodada-202611/00-tzt-tezcat-relatorio.md` | Tezcat no perfil **strict**: 237 unidades, 54 reprovadas, 561 violações. É medida de **forma**, e não veredito de defeito. Use só o que for do seu domínio. |
| `docs/auditoria/rodada-202611/evidencias/` | Saída de `npm run check`, `vitest`, dos três verificadores em Python e (quando existirem) do `cargo test` e do e2e, rodados **uma vez** neste commit. Cite como evidência. |

## Regras de execução (valem acima do perfil)

1. **Não altere o código, não faça commit, não troque de branch, não use `git stash`.** O único arquivo que você cria é o seu relatório.
2. **Não toque** em `/home/eduardo/Development/BibliotecaMusical` (a pasta principal do responsável). Só leia o worktree acima.
3. **Não rode** o e2e, builds (`npm run build`, `cargo build`, `tauri`), instalações, nem nada que abra portas, use a rede ou baixe de servidores. Os testes e o build já foram rodados e estão em `evidencias/`. Se precisar de uma verificação **curta e sem efeito colateral**, `npx vitest run <arquivo>` é permitido (o `node_modules` é um link só de leitura).
4. **Nada de conteúdo de terceiros:** o repositório só tem dados fictícios. Não cole letra, partitura ou amostra real.
5. **O repositório é público.** Em achados de segurança, descreva a **classe do problema, a evidência e a correção**, sem passo a passo de exploração funcional.
6. **Evidência de verdade:** `arquivo:linha` e o trecho. Sem evidência, o achado é `Risco a verificar` (nunca `Confirmado`). O que só se prova num aparelho Android fica como `Risco a verificar`: Chrome e testes unitários não provam Android.
7. **Sem inflar:** se não há defeito, escreva "nenhum achado confirmado". Não invente achado para encher o relatório.
8. **Sem duplicar:** a matriz diz quem é dono de cada área. Se o achado é de outra persona, cite o ID dela em "Persona(s) de apoio" e não o reescreva.
9. Escreva em **português**, direto, sem enfeite.

## Formato do relatório

O de `MODELO-RELATORIO.md`, com os achados no formato do coordenador (`[P0-P3]`, ID `AREA-001`, Status, Confiança, Evidência, Esperado, Observado, Impacto, **uma** Recomendação, Regressão sugerida, Responsável sugerido). Termine com duas seções:

- **Testes não executados:** o que ficou por falta de aparelho ou de autorização.
- **Para o coordenador (00):** as 5 coisas mais importantes do seu relatório, o que você acha que **duplica** com outra persona, e o que você **recomenda tratar primeiro**.

## O que responder ao final

Uma resposta curta (até 120 palavras): o caminho do relatório, a contagem de achados por P0, P1, P2 e P3, e os 3 principais.
