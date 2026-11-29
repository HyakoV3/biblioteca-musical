# Relatório da persona 04: UX, UI e navegação mobile

## Identificação

- **Persona / auditor:** 04, UX, UI e navegação mobile
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do Svelte/CSS e do e2e. Sem aparelho Android, sem Chrome aberto, sem build.
- **Artefatos analisados:** `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/routes/ajustes/+page.svelte`, `src/routes/hino/[numero]/+page.svelte`, `src/lib/{Barra,Abas,Miniplayer,Player,Segmentado,Passo,ControleAndamento,AndamentoDoTopo,ControleDeTamanho,Cartao,Metronomo,Afinador,QualNota,Gravador,LinhaPacote,AvisoHinario,Estado}.svelte`, `src/lib/navegacao.ts`, `src/lib/ultimoHino.svelte.ts`, `src/lib/i18n/{pt,en,es}.ts`, `src/app.html`, `src-tauri/gen/android/app/src/main/java/.../MainActivity.kt`, `AndroidManifest.xml`, `build.gradle.kts`, `WryActivity.kt` do wry 0.57.2 (versão do `Cargo.lock`), `tests/e2e/karaoke.mjs`, `docs/auditoria/rodada-202611/evidencias/{e2e,check,vitest}.txt`.
- **Ambiente e pré-requisitos:** worktree somente leitura; sem rede, sem build, sem e2e (regras do briefing).

### Caminhos do perfil (escrito para a 0.3.0)

Os nove caminhos do perfil existem. Desde a 0.3.0 entraram, na área desta persona: `Segmentado.svelte`, `Passo.svelte`, `ControleAndamento.svelte`, `AndamentoDoTopo.svelte`, `ControleDeTamanho.svelte`, `Cartao.svelte`, `LinhaPacote.svelte`, `AvisoHinario.svelte`, `Estado.svelte`, `ListaRecentes.svelte` e as abas da tela inicial (Hinos, Afinador, Gravador, Metrônomo).

### A PR #198 está no commit auditado?

**Sim.** `git log` mostra `bc87d29 feat(ui): pílulas e steppers padrão em todo o app, clave menor e botão de tocar com subtítulo (#198)` logo antes de `2260eac`. `Segmentado.svelte` e `Passo.svelte` existem e são usados (Segmentado: Afinador, Qual nota, Metrônomo, Gravador; Passo: andamento e transposição do player, andamento do topo e Metrônomo, via `ControleAndamento`). Esses componentes foram auditados.

## Escopo e método

- **Dentro do escopo:** hierarquia e navegação (lista, busca, hino com abas Ouvir/Letra/Partitura, Ajustes, abas da tela inicial), voltar do Android e histórico, mini-player e barras fixas, telas de 320 px, paisagem, teclado virtual, estados (carregando, vazio, erro, confirmação), consistência de controles (pílulas, steppers, cartões), alvos de toque, gestos ocultos. Mudanças recentes: Segmentado, Passo, filtros das gravações, botão de tocar com subtítulo, claves na lista de instrumentos, "Continuar de onde parou".
- **Fora do escopo:** contraste e leitor de tela (05/22), lógica de download (13), motor de áudio (07), karaokê (09), partitura (10), lifecycle Android (18).
- **Método:** leitura do código e do CSS com cálculo das larguras; leitura do e2e (que roda só em 412 × 915 e 915 × 412). Larguras de texto estimadas com a fonte Noto Sans 16 px pelo PIL (a Roboto do Android é cerca de 5 a 8% mais estreita); é estimativa, não renderização.
- **Dados usados:** nenhum dado real.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 4 | **P3:** 5
- **Riscos não verificados:** 6 (seção "Riscos a verificar"), mais os achados com Status `Risco a verificar`.
- **Bloqueadores de publicação, se houver:** nenhum.

### Respostas às perguntas do perfil

- **A interface mostra claramente o próximo passo?** Em geral sim: cada aba da tela inicial abre com o botão principal no topo (conferido no e2e, `karaoke.mjs:1706`), os estados vazios trazem a ação ("Limpar busca", "Limpar filtros"), o primeiro acesso oferece baixar o hinário num diálogo, e o erro de carga tem "Tentar de novo". As lacunas: download sem cancelar (já é o OFF-001 da persona 13), remoção de partituras e sons sem confirmação nem retorno (UX-008) e restaurar o andamento só por toque duplo (UX-007).
- **Algum controle desaparece ou se sobrepõe em telas pequenas?** Pelo cálculo, sim: a 320 px a barra de quatro abas da tela inicial passa da largura e corta a última aba (UX-001), e o cabeçalho do hino na aba Letra deixa cerca de 70 px para o título (UX-002). Nada disso é coberto pelo e2e, que só usa 412 px.

### Cenários prioritários

| Cenário | Resultado por leitura do código |
|---|---|
| 1. Abrir hino após filtrar, voltar, filtro mantido | **Passa pelo código.** A busca mora no store `biblioteca.busca` (`+page.svelte:162`), o voltar do app é `history.back()` (`navegacao.ts`), o voltar do Android faz `goBack()` na WebView (`WryActivity.kt:59-73`, wry 0.57.2) e o SvelteKit restaura a rolagem. O e2e confere a busca depois de trocar de aba (`karaoke.mjs:1087`), não depois de abrir um hino. Falta conferir no aparelho. |
| 2. Instalar/remover pacote saindo de Ajustes no meio | **Passa pelo código.** O andamento fica em stores de módulo (`hinario`, `partituras`, `sons`), que sobrevivem à navegação, e o resumo do cartão Conteúdo mostra o progresso ao voltar. Não há cancelar (OFF-001, persona 13). |
| 3. Paisagem + fonte grande + mini-player | **Risco a verificar.** As medidas estão em `rem` e as alturas do mini-player e da barra são medidas e publicadas em variáveis CSS (`Miniplayer.svelte:27-30`, `Abas.svelte:24-38`), o que é bom. O que preocupa: o cabeçalho fixo cresce com o título (UX-002) e o teclado virtual (UX-006); e a fonte do sistema pode nem chegar à WebView (R-01). |

## Achados

### [P2] A barra de abas da tela inicial não cabe em 320 px: a aba Metrônomo fica cortada

- **ID:** UX-001
- **Status:** Provável
- **Confiança:** Média. O cálculo é direto, mas as larguras de texto são estimadas com Noto Sans e não com a Roboto do aparelho.
- **Ambiente:** 2260eac, Android, celular de 320 px de largura (ou 360 px com fonte do sistema maior). Análise estática.
- **Evidência:**
  - `src/lib/Abas.svelte:82-83`: `.abas { position: fixed; left: 0; right: 0; bottom: 0; ... display: flex; }`, sem `overflow` nem quebra.
  - `src/lib/Abas.svelte:88`: cada botão `flex: 1; ... padding: 0 0.75rem; font-size: 1rem`. Com `flex: 1` (base 0) e `min-width: auto`, cada aba ocupa no mínimo a largura da palavra mais 24 px.
  - Rótulos: `src/lib/i18n/pt.ts:159-162` (Hinos, Afinador, Gravador, Metrônomo); `es.ts:159-162` (Himnos, Afinador, Grabador, Metrónomo).
  - Estimativa (Noto Sans 16 px, texto + 4 × 24 px de recuo): pt **364 px**, es **380 px**, en **349 px** (a aba ativa é negrito e fica mais larga). Com a Roboto ficaria por volta de 340 px em pt.
  - O e2e só mede em 412 px (`tests/e2e/karaoke.mjs:284`).
- **Pré-condições:** tela de 320 px, ou 360 px com a fonte do sistema maior (se ela chegar à WebView, ver R-01).
- **Passos:** 1. Abrir o app num aparelho de 320 px (ou emulação de 320 × 640). 2. Olhar a barra de abas de baixo.
- **Esperado:** as quatro abas visíveis e inteiras.
- **Observado:** a verificar. Pelo cálculo, a soma passa da largura em 20 a 60 px e a última aba (Metrônomo) sai pela direita, cortada. Elementos fixos não geram rolagem lateral.
- **Impacto:** uma ferramenta inteira fica com o rótulo cortado e um alvo de toque menor, nas telas mais estreitas e nos idiomas mais longos.
- **Recomendação:** deixar o rótulo da aba quebrar ou encolher (`min-width: 0`, recuo menor e `overflow-wrap`), ou pôr ícone em cima e rótulo pequeno embaixo, como no padrão do Material.
- **Regressão sugerida:** no e2e, emular 320 × 640 nos três idiomas e conferir que `scrollWidth <= clientWidth` da `[role=tablist]` e que o `getBoundingClientRect().right` de cada aba fica dentro da janela.
- **Responsável sugerido:** persona 04 (apoio 22)

### [P2] Cabeçalho do hino na aba Letra a 320 px: o título fica espremido em cerca de 70 px e a barra fica alta

- **ID:** UX-002
- **Status:** Provável
- **Confiança:** Média. Larguras somadas do CSS; falta a renderização.
- **Ambiente:** 2260eac, Android em pé, 320 a 360 px. Análise estática.
- **Evidência:**
  - `src/routes/hino/[numero]/+page.svelte:238-243,266`: na aba Letra (e na Partitura) o cabeçalho leva o botão de andamento, o do karaokê e o da tela ligada.
  - `src/lib/AndamentoDoTopo.svelte:31` (mín. 3rem + recuo), `+page.svelte:353` (botões de 3rem), `src/lib/Barra.svelte:68`: `.acao { flex: none; }`, então as ações nunca encolhem.
  - `src/lib/Barra.svelte:62-65`: o texto fica com `flex: 1; min-width: 0` e o `h1` com `line-clamp: 3` e `overflow-wrap: anywhere`. As linhas do subtítulo (tom e autoria) não têm limite.
  - Conta a 320 px: 320 − 32 (margens da coluna) − ~38 (voltar) − 16 (espaços) − ~160 (três ações) ≈ **74 px** para "123 · título" em 1,2rem (cerca de 6 a 7 caracteres por linha, cortado na 3ª linha e partido no meio da palavra), mais a tonalidade e a autoria quebradas em várias linhas.
  - `src/lib/AndamentoDoTopo.svelte:36`: o painel do andamento abre em `top: calc(env(safe-area-inset-top) + 3.75rem)`, uma altura fixa. Com o cabeçalho mais alto ele cobre o próprio cabeçalho.
- **Pré-condições:** hino com áudio e título longo, aba Letra.
- **Passos:** 1. Tela de 320 px. 2. Abrir um hino de título longo com autoria. 3. Ir para a aba Letra.
- **Esperado:** o título legível (uma ou duas linhas, sem cortar no meio da palavra) e o cabeçalho baixo, para sobrar espaço para a letra.
- **Observado:** a verificar. Pelo cálculo, o título é cortado em pedaços de 6 a 7 letras e o cabeçalho fixo cresce para 5 a 7 linhas, tomando a área de leitura que a aba Letra existe para dar.
- **Impacto:** a aba de leitura perde boa parte da altura útil em telas pequenas e o título fica ilegível. Em paisagem, junto com o mini-player, sobra pouco.
- **Recomendação:** usar no hino o mesmo `quebra` da `Barra` (as ações descem para uma 2ª linha quando não cabem) e limitar o subtítulo a uma linha com reticências.
- **Regressão sugerida:** e2e em 320 × 640 na aba Letra de um hino fictício de título longo: o cabeçalho com no máximo ~2 linhas de título e o `h1` com largura de pelo menos metade da coluna.
- **Responsável sugerido:** persona 04 (apoio 22)

### [P2] O voltar do Android não conhece as abas da tela inicial, o painel do andamento, o diálogo do hinário nem a confirmação

- **ID:** UX-003
- **Status:** Risco a verificar
- **Confiança:** Média. O caminho do voltar está no código do wry; o efeito final depende da versão do Android.
- **Ambiente:** 2260eac, Android (wry 0.57.2). Análise estática.
- **Evidência:**
  - `wry-0.57.2/src/android/kotlin/WryActivity.kt:59-73`: o voltar faz `mWebView.goBack()` se houver histórico e, senão, `onBackPressed()` da atividade. O app não intercepta o voltar (nenhum tratamento em `MainActivity.kt`).
  - `src/routes/+page.svelte:32-40`: a troca de aba da tela inicial só muda `inicio.aba`, sem entrada no histórico.
  - `src/lib/AndamentoDoTopo.svelte:24` (`popover="auto"`), `src/lib/AvisoHinario.svelte:46` (`<dialog>` modal com `oncancel`), `src/routes/ajustes/+page.svelte:271-279` (confirmação de remover o hinário): nenhum deles é fechado pelo voltar do sistema. Só o Esc os fecha.
  - `MainActivity.kt` `onDestroy`: `if (isFinishing) stopService(...)`. Em Android 11 ou anterior, o voltar na raiz encerra a atividade e com ela o som.
- **Pré-condições:** estar na aba Gravador, Afinador ou Metrônomo, ou com o painel do andamento ou o diálogo do hinário aberto.
- **Passos:** 1. Tela inicial, aba Metrônomo. 2. Tocar no voltar do Android. 3. Repetir com o painel do andamento aberto num hino e com o aviso do hinário aberto.
- **Esperado:** o voltar fecha primeiro o que está por cima (painel, diálogo) e, nas abas, volta para Hinos antes de sair do app.
- **Observado:** a verificar. Pelo código: na tela inicial o voltar sai do app (em Android 11 ou anterior, a atividade termina e o hino ou o metrônomo param); com o painel do andamento aberto, o voltar sai do hino em vez de fechar o painel.
- **Impacto:** saída inesperada do app e perda do contexto (aba, som tocando), justo no gesto mais usado do Android.
- **Recomendação:** tratar o voltar no app: fechar camadas abertas e voltar para a aba Hinos antes de deixar o sistema agir. Por exemplo, empurrar um estado no histórico ao abrir camada ou aba e fechar no `popstate`.
- **Regressão sugerida:** teste em aparelho (Android 11 e 14) com a lista de passos acima; no e2e, simular `history.back()` com o painel aberto e conferir que ele fecha e a rota continua a do hino.
- **Responsável sugerido:** persona 04 (apoio 18)

### [P2] Teclado virtual com o app em tela cheia (edge-to-edge, targetSdk 37) e barras fixas embaixo

- **ID:** UX-004
- **Status:** Risco a verificar
- **Confiança:** Baixa. Depende de como a WebView do aparelho repassa a área do teclado; nada no código trata isso.
- **Ambiente:** 2260eac, Android 15+ (targetSdk 37). Análise estática.
- **Evidência:**
  - `MainActivity.kt:17`: `enableEdgeToEdge()`; `build.gradle.kts:47`: `targetSdk = 37`; `AndroidManifest.xml`: a atividade não declara `windowSoftInputMode`.
  - `src/routes/+layout.svelte:79-81`: o espaço reservado embaixo é mini-player + abas + `safe-area-inset-bottom`. Não há tratamento de `visualViewport` nem `interactive-widget` em `src/` nem em `src/app.html:6`.
  - Campos de texto: busca de hinos (`+page.svelte:156`), busca das gravações e renomear (`Gravador.svelte:719`, `ItemGravacao.svelte`).
- **Pré-condições:** hino tocando (mini-player visível), tela inicial.
- **Passos:** 1. Tocar um hino e voltar à lista. 2. Tocar na busca para abrir o teclado. 3. Em pé e deitado, ver quanto da lista sobra e se o fim da lista é alcançável.
- **Esperado:** os resultados ficam rolando acima do teclado; abas e mini-player não ocupam a pouca altura que sobra, ou somem enquanto se digita.
- **Observado:** a verificar. Pelo código há dois desfechos ruins possíveis: (a) a janela não encolhe e o teclado cobre o fim da lista sem espaço para rolar até ela; (b) a janela encolhe e as abas (3,5rem) + mini-player (~4,75rem) sobem junto com o teclado. Num aparelho de 640 px de altura isso deixa ~140 px para os resultados em pé, e quase nada deitado.
- **Impacto:** a busca, a principal forma de achar um hino, fica apertada ou com parte dos resultados inalcançável enquanto se digita.
- **Recomendação:** conferir no aparelho e, se der um dos dois desfechos, esconder as abas de baixo e o mini-player enquanto um campo de texto tem o foco (ou medir o `visualViewport` e reservar a área do teclado).
- **Regressão sugerida:** teste em aparelho (Android 14 e 15+) com o roteiro acima, em pé e deitado.
- **Responsável sugerido:** persona 04 (apoio 18)

### [P3] Trocar de aba no hino não guarda a rolagem de cada aba

- **ID:** UX-005
- **Status:** Provável
- **Confiança:** Alta para a causa (o código não faz nada); média para o efeito visível.
- **Ambiente:** 2260eac, qualquer plataforma. Análise estática.
- **Evidência:**
  - `src/routes/hino/[numero]/+page.svelte:345`: `aoSelecionar={(id) => (aba = id as Aba)}`. Só troca a aba; a rolagem é da página inteira.
  - Na tela inicial isso foi resolvido de propósito: `src/routes/+page.svelte:28-40` guarda e restaura a rolagem de cada aba, com o comentário "senão a aba curta cortaria a rolagem da lista longa".
- **Pré-condições:** hino com letra longa.
- **Passos:** 1. Aba Letra, rolar até a última estrofe. 2. Tocar em Ouvir. 3. Voltar para Letra.
- **Esperado:** Ouvir abre no topo (no botão Tocar), e Letra volta ao ponto em que estava.
- **Observado:** a verificar. Pelo código, Ouvir abre na rolagem que a Letra tinha (limitada ao fim da página), possivelmente com o botão Tocar fora da tela. Ao voltar para Letra, a posição já se perdeu.
- **Impacto:** a pessoa precisa rolar de volta a cada troca de aba, no fluxo "ler a letra e dar play".
- **Recomendação:** aplicar no hino o mesmo esquema de `trocarAba` da tela inicial (guardar `scrollY` por aba e restaurar depois do `tick`).
- **Regressão sugerida:** no e2e, rolar a Letra do hino 999, trocar para Ouvir (esperar `scrollY` 0 ou o painel no topo) e voltar (esperar a rolagem anterior).
- **Responsável sugerido:** persona 04

### [P3] Controles de passo e de escolha com linguagens diferentes, mesmo depois da padronização da PR #198

- **ID:** UX-006
- **Status:** Confirmado
- **Confiança:** Alta. Diferença visível no código.
- **Ambiente:** 2260eac. Análise estática.
- **Evidência:**
  - **Ordem dos passos invertida:** `Passo.svelte` põe o − à esquerda e o + à direita (andamento e transposição), enquanto `ControleDeTamanho.svelte:32-40` põe "+ ⟲ −" (letra e partitura). O e2e fixa essa ordem (`karaoke.mjs:634`). Na aba Letra os dois aparecem na mesma tela (tamanho na barra da letra; andamento no painel do topo) com o "+" em lados opostos.
  - **Oitava do Afinador** com dois `botao-barra` soltos e o valor no meio (`Afinador.svelte`, `.oitava`), fora do `Passo`.
  - **Escolha única fora do Segmentado:** os modos, estilos, notação e saída de áudio em Ajustes (`ajustes/+page.svelte:203-255`, caixas separadas com ✓ e borda), as 12 notas do Afinador (✓ e borda), o alternador Sintetizado/Gravado do player (`Player.svelte:433-439`, fundo cheio de acento e ✓) e o "Com metrônomo" das gravações (`Gravador.svelte:713-716`), que é o **mesmo grupo de rádio** da pílula `Segmentado` ao lado, mas com outro desenho (borda e ✓, contra fundo e anel na pílula).
  - O commit `bc87d29` diz "pílulas e steppers padrão em todo o app".
- **Pré-condições:** nenhuma.
- **Passos:** 1. Comparar Ajustes → Aparência com o filtro de ruído do Gravador. 2. Comparar o tamanho da letra com o andamento.
- **Esperado:** uma linguagem só para "escolha uma" e uma ordem só para "menos/mais".
- **Observado:** três desenhos de escolha única e duas ordens de passo.
- **Impacto:** pequeno: a pessoa reaprende o controle em cada tela, e o + em lados diferentes leva a toques errados.
- **Recomendação:** passar o `ControleDeTamanho` para a ordem do `Passo` (− à esquerda) e, aos poucos, trocar os grupos de rádio de Ajustes, do alternador e do "Com metrônomo" pelo `Segmentado`.
- **Regressão sugerida:** atualizar a asserção de ordem do e2e (`karaoke.mjs:634`) e acrescentar uma que confira que todos os `fieldset` de escolha única usam `.segmentado`.
- **Responsável sugerido:** persona 22 (apoio 04)

### [P3] Restaurar o andamento e a transposição só por toque duplo no valor, um gesto sem sinal visível

- **ID:** UX-007
- **Status:** Confirmado
- **Confiança:** Alta.
- **Ambiente:** 2260eac. Análise estática.
- **Evidência:**
  - `src/lib/Passo.svelte:37`: `<output ... title={aoRestaurar ? dica : undefined} ondblclick={aoRestaurar}>`. A dica está só no `title`, que não aparece no toque.
  - No player há o botão "Restaurar padrão" (`Player.svelte:274`), mas no painel do andamento do topo (`AndamentoDoTopo.svelte:24-28`) o toque duplo é o único atalho para voltar ao andamento do hino. O `ControleDeTamanho` tem botão de restaurar visível.
- **Pré-condições:** hino com áudio, aba Letra, painel do andamento aberto.
- **Passos:** 1. Mudar o andamento. 2. Procurar como voltar ao andamento original.
- **Esperado:** um botão visível de restaurar (como no tamanho da letra) ou o andamento original indicado.
- **Observado:** só o toque duplo no número, sem sinal; o leitor de tela também não o anuncia.
- **Impacto:** pequeno; há o contorno de tocar várias vezes em −/+ sem saber o valor original.
- **Recomendação:** pôr no painel do topo o mesmo "Restaurar padrão" do player (ou mostrar "normal: N bpm" abaixo do valor).
- **Regressão sugerida:** e2e: o painel do andamento tem um botão de restaurar que volta ao `andamento` do hino fictício.
- **Responsável sugerido:** persona 04 (apoio 05)

### [P3] Remover partituras e sons é imediato, sem confirmação e sem retorno, ao contrário do hinário

- **ID:** UX-008
- **Status:** Confirmado
- **Confiança:** Alta.
- **Ambiente:** 2260eac. Análise estática.
- **Evidência:**
  - `src/routes/ajustes/+page.svelte:286`: o hinário pede confirmação (`confirmando = true`) e mostra o resultado (`remover.ok`).
  - `src/routes/ajustes/+page.svelte:320` e `:360`: `aoRemover={() => partituras.remover()}` e `aoRemover={() => sons.remover(p.id)}`, direto, sem confirmação nem mensagem de sucesso.
- **Pré-condições:** partituras ou sons instalados.
- **Passos:** 1. Ajustes → Conteúdo. 2. Tocar em "Remover" das partituras.
- **Esperado:** a mesma confirmação do hinário (o pacote só volta com um novo download) e um retorno de "removido".
- **Observado:** some na hora; a linha só troca para "Não instaladas".
- **Impacto:** um toque errado obriga a baixar de novo (precisa de rede); a ação destrutiva tem regras diferentes no mesmo cartão.
- **Recomendação:** usar a mesma confirmação em linha do hinário nas três linhas de pacote (de preferência dentro do `LinhaPacote`).
- **Regressão sugerida:** e2e: o primeiro toque em Remover das partituras só pede confirmação (o e2e já conta `__removeu`); confirmando, `__removeu` vira 1.
- **Responsável sugerido:** persona 04 (apoio 13, que tem o OFF-005 sobre a falta de retorno no erro de remover os sons)

### [P3] "Continuar de onde parou" pode aparecer fora da tela e empurrar a lista

- **ID:** UX-009
- **Status:** Risco a verificar
- **Confiança:** Baixa. Depende da ancoragem de rolagem da WebView.
- **Ambiente:** 2260eac. Análise estática.
- **Evidência:**
  - `src/routes/+page.svelte:87-103`: o atalho aparece quando a linha do último hino não está à vista, **também quando está acima** (`r.top < topo`).
  - `src/routes/+page.svelte:170-175`: o atalho fica no topo da lista (não é fixo). Se a lista está rolada para baixo, ele entra acima da janela, onde ninguém o vê, e desloca o conteúdo em ~3,5rem.
  - `+page.svelte:112-114`: a medida é feita depois de o SvelteKit restaurar a rolagem, então a inserção acontece com a página já rolada.
- **Pré-condições:** último hino aberto ≠ hino em que a lista estava rolada (por exemplo, abrir outro hino pelo mini-player e voltar).
- **Passos:** 1. Rolar a lista até o meio e abrir o hino X. 2. No hino X, tocar no mini-player de outro hino Y (vira o "último"). 3. Voltar à lista.
- **Esperado:** a lista no mesmo ponto; o atalho, se útil, visível.
- **Observado:** a verificar: o atalho entra fora da tela e a lista pode pular 3,5rem (o Chrome costuma compensar com a ancoragem de rolagem; a WebView do aparelho precisa ser conferida).
- **Impacto:** pequeno; um salto da lista sob o dedo e um atalho que só aparece para quem rola até o topo.
- **Recomendação:** só mostrar o atalho quando a lista está no topo (`scrollY` perto de 0) e a linha do último hino está abaixo da janela.
- **Regressão sugerida:** e2e com a lista rolada e o último hino acima da janela: o atalho não aparece e `scrollY` não muda.
- **Responsável sugerido:** persona 04

## Verificações feitas nas mudanças recentes (sem achado)

- **Segmentado:** rádios de verdade (teclado e leitor de tela), alvo de 2,75rem, quebra de linha sem cortar palavra (`min-width: min-content`), foco visível. Os nomes de grupo (`limite`, `instrumento`, `compasso`, `filtro-de-ruido`, `filtro-gravacoes`, `nota`) não se repetem entre componentes que ficam montados juntos na tela inicial. Os dois grupos do Metrônomo usam o mesmo `name="compasso"` de propósito (uma escolha só entre 6).
- **Passo:** alvos de 3rem, `aria-label` em cada botão, valor em `output aria-live`, desabilitado nos limites. A 320 px, o andamento (4 botões + valor) soma ~205 px e cabe.
- **Filtros das gravações:** a pílula de 3 filtros + o chevron de 3rem cabem a 320 px quebrando em duas linhas quando preciso; o ponto do filtro escondido tem texto para o leitor de tela; o e2e cobre abrir, fechar, ponto, busca e limpar (`karaoke.mjs:1393-1426`). Só a inconsistência de desenho do "Com metrônomo" (UX-006).
- **Botão de tocar com subtítulo:** a duração fica no recuo de baixo (`Player.svelte:382-383`), não cobre o título mesmo quando ele quebra, e entra no nome acessível. Nenhum achado.
- **Claves na lista de instrumentos:** glifo da Leipzig com `role="img"` e nome traduzido (`QualNota.svelte:219`), `line-height: 0` para não alargar a linha. O comentário "Os 4 tons em 2 por linha" (`QualNota.svelte:241`) não bate mais com a pílula de uma linha (só documentação).
- **Continuar de onde parou:** marca a linha com anel e texto para o leitor de tela, some com a busca ativa. Só o UX-009. O fato de não voltar ao ponto da música é o achado da persona 01.
- **Mini-player:** some quando o painel Ouvir do mesmo hino está à vista; sobe acima da barra de abas e se afasta do trilho lateral deitado; o e2e confere que o slider não invade outros controles (`karaoke.mjs:405-427`).

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Confirmar que a PR #198 está no commit | git log no worktree | Passou | `bc87d29` antes de `2260eac` |
| T-02 | Largura das 4 abas a 320 px (estimada) | PIL + Noto Sans 16 px | Falhou (estimativa) | UX-001 |
| T-03 | Caminho do voltar do Android | leitura de `WryActivity.kt` 0.57.2 | Confirmado `goBack()`/`onBackPressed()` | UX-003 |
| T-04 | e2e completo (rodado uma vez pelo coordenador) | Chrome headless, 412 × 915 e 915 × 412 | Passou | `evidencias/e2e.txt` (exit 0) |
| T-05 | `svelte-check` | Node | Passou, 0 erros | `evidencias/check.txt` |

## Testes não executados e limitações

- Nenhum teste em aparelho Android: voltar do sistema, teclado virtual, fonte do sistema ampliada, paisagem com mini-player, 320 px real, recortes de câmera e insets.
- O e2e não foi rodado por mim (regra do briefing) e só cobre 412 px e 915 px de largura, sem fonte ampliada nem teclado.
- Nenhuma captura de tela: as larguras de UX-001 e UX-002 são calculadas, não medidas.

## Riscos a verificar

- **R-01 — Fonte do sistema ampliada pode não chegar ao app.** `+layout.svelte:63` define `-webkit-text-size-adjust: 100%`, e na WebView do Android a escala de fonte do sistema costuma ser aplicada pelo mesmo mecanismo de ajuste de texto. Todo o desenho em `rem` "que segue a fonte do sistema" (vários comentários) depende disso. Verificar no aparelho com a fonte no máximo. Persona 05 (apoio 18).
- **R-02 — `env(safe-area-inset-*)` na WebView com edge-to-edge.** Se a WebView reportar 0, o cabeçalho fica sob a barra de status e as abas sob a barra de gestos (`Barra.svelte` `padding-top`, `Abas.svelte` `padding-bottom`). Verificar em Android 15+. Persona 18.
- **R-03 — Botão de tocar do cartão "Outra nota" com altura fixa.** `Afinador.svelte:291,299` (`height: calc(3rem + …)`) supõe o `summary` com exatamente 3rem; com fonte grande ou resumo quebrado o botão não cobre a altura toda. Verificar a 320 px com fonte grande.
- **R-04 — Paisagem com fonte grande:** o trilho lateral (`Abas.svelte`, mín. 5,5rem) + cabeçalho fixo + mini-player podem deixar pouca altura útil em aparelhos de 360 px de altura. Verificar.
- **R-05 — Hino reaberto sempre em Ouvir.** `hino/[numero]/+page.svelte:192-194` reabre o hino na aba Ouvir, mesmo vindo de "Continuar de onde parou", em que a pessoa provavelmente lia a Letra. Decisão de produto (persona 01/02).
- **R-06 — Confirmação de remover o hinário:** `role="alertdialog"` sem mover o foco nem prender o foco (`ajustes/+page.svelte:271`). Persona 05.

## Plano de regressão

1. e2e com emulação de 320 × 640 nos três idiomas: abas inteiras (UX-001) e cabeçalho do hino com o título legível (UX-002).
2. e2e da rolagem por aba no hino (UX-005) e do atalho "Continuar" com a lista rolada (UX-009).
3. e2e da confirmação ao remover partituras (UX-008) e do restaurar no painel do andamento (UX-007).
4. Em aparelho (Android 11 e 15+): voltar do sistema em cada camada e aba (UX-003), busca com o teclado aberto e o mini-player visível, em pé e deitado (UX-004), fonte do sistema no máximo (R-01), insets (R-02).

## Encaminhamentos e decisão

- **Outras personas a envolver:** 05 (R-01, R-06, gesto do UX-007), 13 (cancelar download, OFF-001; retorno ao remover, OFF-005), 18 (UX-003, UX-004, R-02), 22 (UX-006), 01/02 (R-05).
- **Pendências do responsável:** rodar o roteiro de aparelho do plano de regressão.
- **Recomendação de aceite:** aceite com condições. Nada bloqueia o fluxo principal em 412 px, mas as telas estreitas e o voltar do Android precisam ser vistos no aparelho antes de ampliar o teste com usuários.

## Para o coordenador (00)

**As 5 coisas mais importantes:**
1. UX-001: a 320 px a barra de quatro abas da tela inicial não cabe e corta o Metrônomo (estimado em 340 a 380 px de largura necessária).
2. UX-003: o voltar do Android só conhece o histórico da WebView; as abas da tela inicial, o painel do andamento e os diálogos não são fechados por ele, e na raiz ele sai do app (em Android 11 ou anterior parando o som).
3. UX-002: na aba Letra a 320 px, as três ações do cabeçalho deixam ~70 px para o título e o cabeçalho fixo cresce.
4. UX-004 e R-01: teclado virtual e fonte do sistema com edge-to-edge (targetSdk 37) não têm tratamento no código e nunca foram testados; podem invalidar o "tudo em rem".
5. UX-006: a PR #198 está no commit, mas a padronização é parcial (duas ordens de −/+, três desenhos de escolha única).

**Duplicações:** a falta de cancelar o download é o OFF-001 (13), não reescrita aqui. "Continuar não volta ao ponto" é da persona 01. A rolagem automática da letra que briga com a pessoa é da 09. A rotação da partitura é da 10. UX-003 e UX-004 tocam a 18 (lifecycle e aparelho), e R-01 toca a 05.

**Tratar primeiro:** UX-001 e UX-002 (correção só de CSS, baratas, e com um e2e a 320 px que evita a volta), depois um teste em aparelho dirigido a UX-003, UX-004, R-01 e R-02 antes de qualquer correção nessas frentes.
