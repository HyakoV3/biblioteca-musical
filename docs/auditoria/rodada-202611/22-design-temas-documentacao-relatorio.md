# Relatório da persona 22: design visual, temas e documentação de uso

## Identificação

- **Persona / auditor:** 22, design visual, temas e documentação de uso
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código e da documentação. Nada rodou em aparelho Android nem no Chrome.
- **Artefatos analisados:** `src/lib/tema.css`, `src/lib/tema.svelte.ts`, `src/lib/estilos.ts`, `src/app.html`, `src/routes/+layout.svelte`, `src/routes/ajustes/+page.svelte`, `src/lib/Segmentado.svelte`, `src/lib/Passo.svelte`, `src/lib/Aviso.svelte`, `src/lib/Player.svelte`, `src/lib/QualNota.svelte`, `src/lib/Metronomo.svelte`, `src/lib/Busca.svelte`, `src/lib/i18n/pt.ts`, `src-tauri/gen/android/app/src/main/res/values*/themes.xml`, `src-tauri/gen/android/.../MainActivity.kt`, `tests/estilos.test.ts`, `tests/e2e/karaoke.mjs` (só leitura), `.github/workflows/ci.yml`, `docs/design-tokens.md`, `design/identidade/`, `README.md`, `docs/teste-de-uso.md`, `docs/apk-de-teste.md`, `docs/release-e-apk-no-github.md`, `docs/roadmap-*.md`, e as saídas em `evidencias/`.
- **Ambiente e pré-requisitos:** worktree somente leitura. Rodei só `python3 -I tools/contraste.py` (lê o CSS e imprime; sem efeito colateral), porque `evidencias/py-contraste.txt` guardou apenas as 6 últimas linhas da saída. Os demais cálculos de contraste (opacidade e `color-mix`) foram feitos com a mesma fórmula do script, num Python avulso, sem gravar arquivo.

### Nota sobre a PR #198

O pedido dizia que o `2260eac` é anterior à PR #198. O histórico mostra o contrário: `bc87d29` é a #198 ("pílulas e steppers padrão em todo o app") e o `2260eac` (#199) vem logo depois dela (`git log --oneline -3`). Por isso, `Segmentado.svelte` e `Passo.svelte` **existem** no commit auditado e foram considerados.

### Caminhos do perfil (escrito para a 0.3.0) conferidos

| Caminho do perfil | Existe no `2260eac`? |
|---|---|
| `docs/design-tokens.md` | Sim |
| `src/lib/tema.css` | Sim. Agora tem 3 estilos × claro/escuro e o modo alto contraste |
| `src/lib/tema.svelte.ts` | Sim. 4 modos: sistema, claro, escuro, alto-contraste |
| `src/lib/movimento.css` | Sim |
| `src/lib/estilos.ts` | Sim |
| `src/routes/ajustes/+page.svelte` | Sim |
| `docs/teste-de-uso.md` | Sim |
| `docs/apk-de-teste.md` | Sim. Agora a entrega padrão é o release do GitHub |
| `design/identidade/` | Sim. Só prévias PNG/HTML, de 14 a 16/11 |

## Escopo e método

- **Dentro do escopo:** tokens e temas, troca e persistência sem piscar, aparência de estados (foco, erro, sucesso, seleção, desabilitado), consistência entre telas, documentação de uso e de teste.
- **Fora do escopo:** leitor de tela (05), navegação (04), textos traduzidos (16), direitos (15), release (21).
- **Método:** revisão estática e cálculo de contraste.
- **Dados usados:** nenhum conteúdo de hino. Só tokens de cor e textos do repositório.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 3 | **P3:** 6
- **Riscos não verificados:** 3 (barra de status e piscar no Android; leitura das prévias; fonte grande em Ajustes)
- **Bloqueadores de publicação:** nenhum de design. A contradição de `apk-de-teste.md` sobre publicar (DOC-001) tem de ser resolvida junto com o REQ-001 da persona 01.

O sistema de tokens está sólido: as cores ficam só em `tema.css` (fora de lá, só dois véus `rgb(0 0 0 / 0.55)` de diálogo), as 6 paletas e o alto contraste passam em todos os 18 pares medidos, e o CI roda o verificador (`ci.yml:41`). A troca de tema é aplicada antes da primeira pintura (`app.html:11-19`) e tem teste (`tests/estilos.test.ts:49-56`). Os problemas estão em três lugares: na integração com a janela nativa do Android, numa seleção que ficou com dois visuais depois da #198, e numa documentação de uso que não acompanhou as últimas PRs.

## Achados

### [P2] A barra de status e a janela nativa do Android seguem o sistema, não o tema escolhido no app

- **ID:** DES-001
- **Status:** Risco a verificar (só se prova no aparelho)
- **Confiança:** Média. O código é claro; o efeito visual depende da versão do Android.
- **Ambiente:** `2260eac`, Android
- **Evidência:**
  - `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/MainActivity.kt:18`: `enableEdgeToEdge()` sem argumento. O padrão (`SystemBarStyle.auto`) escolhe ícones claros ou escuros pelo modo noturno **do sistema**.
  - `src-tauri/gen/android/app/src/main/res/values/themes.xml` e `values-night/themes.xml`: `Theme.Material3.DayNight.NoActionBar` sem `windowBackground` nem cor de barra.
  - Nada no front avisa o lado nativo da escolha: `aplicarTema` só mexe em `data-tema` (`src/lib/tema.svelte.ts:28-31`).
  - O próprio roadmap deixou isso aberto: `docs/archive/roadmap-uxui-inicial.md:106-108` ("A verificar no aparelho: se a barra de status e a barra de gestos do Android acompanham o tema escolhido no app").
- **Pré-condições:** aparelho no tema claro do sistema.
- **Passos:** 1. Ajustes → Aparência → Escuro (ou Alto contraste). 2. Olhar a barra de status (hora, bateria). 3. Fechar e abrir o app de novo, observando a primeira tela.
- **Esperado:** ícones da barra legíveis sobre o fundo do app, e nenhum clarão branco antes da primeira pintura.
- **Observado:** a verificar. Pelo código, os ícones continuam escuros sobre o fundo `#10151d` (ou `#000000` no alto contraste), e a janela abre com o fundo claro do Material3 antes de a WebView pintar. O caso inverso (sistema escuro, app Claro) dá ícones claros sobre fundo claro.
- **Impacto:** a hora e a bateria ficam ilegíveis em toda a sessão. Quem mais escolhe o Alto contraste (baixa visão) é quem mais sente. O "não piscar" que o `app.html` garante na WebView não vale para a janela nativa.
- **Recomendação:** expor uma ponte nativa (como `BmServico`) que o `aplicarTema` chame com "claro" ou "escuro" para ajustar `WindowInsetsControllerCompat.isAppearanceLightStatusBars`/`NavigationBars`, e definir `android:windowBackground` com o `--fundo` do normal em `values` e `values-night`.
- **Regressão sugerida:** roteiro no aparelho: as 4 combinações (sistema claro/escuro × app Claro/Escuro) mais o Alto contraste, com captura da barra de status e da abertura a frio.
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 18 (Android), 05 (baixa visão)

### [P2] `apk-de-teste.md` manda não publicar o APK e, na mesma página, define o release público como o canal padrão

- **ID:** DOC-001
- **Status:** Confirmado
- **Confiança:** Alta. Os trechos estão no mesmo arquivo.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `docs/apk-de-teste.md:1`: título "APK de teste fechado (**com conteúdo embutido**)". Mas `:13-14` diz que, "desde o 060, os APKs de teste saem SEM o hinário embutido".
  - `:5-7`: "O conteúdo são transcrições de terceiros, ainda sem autorização […] **Não publique** o APK (loja, redes, link aberto) antes da autorização."
  - `:87-89`: "Entrega pelo GitHub (padrão)" por tag, e `:124-127` dá links públicos de Releases (`v0.3.3-rc4` a `v0.3.6-rc7`).
  - `:15-16` ainda fala de "quem importou um hinário próprio", e `:234` (roteiro do 020) pede para conferir "Importar hinário", mas o botão de importar saiu do app (ver REQ-001/REQ-002 da 01).
- **Pré-condições:** nenhuma.
- **Passos:** ler o arquivo do começo até a tabela.
- **Esperado:** uma página que diga o estado atual: APK sem conteúdo, onde ele é publicado e o que ainda depende de autorização (o conteúdo que o app baixa, não o binário).
- **Observado:** o aviso proíbe o que a seção seguinte manda fazer.
- **Impacto:** um testador ou colaborador não sabe se pode repassar o link do release. A mesma ambiguidade esconde a pendência de direitos do REQ-001.
- **Recomendação:** trocar o título e o aviso do topo por: "O APK não leva conteúdo e sai pelo release do GitHub. O hinário e as partituras que o app baixa são transcrições de terceiros: não divulgue o link fora do grupo de teste enquanto a autorização não estiver registrada (ver `pacote-do-hinario.md`)." E mover o fluxo do zip e a tabela histórica para `docs/archive/`.
- **Regressão sugerida:** item no modelo de PR: "a PR muda a forma de entrega? Atualize o topo de `apk-de-teste.md`".
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 01 (REQ-001, REQ-002), 15, 21 (CICD-012)

### [P2] Quem recebe o APK não tem um guia: a instalação são duas linhas no fim de uma página de 243 linhas escrita para quem gera o build

- **ID:** DOC-002
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `docs/apk-de-teste.md:240-243` ("Instalar no celular") é toda a instrução para o testador: copiar o `.apk`, permitir "instalar apps desconhecidos" e ignorar o Play Protect. Não diz onde baixar o release, qual arquivo escolher (`.apk` e não `.aab`), como conferir o `SHA256SUMS`, nem que só serve para arm64 (isso está em `:66`, na parte de gerar).
  - `:89` avisa que a chave do release é outra e que é preciso "desinstalar antes, **exportando as gravações**". Não existe exportação em lote: o app só compartilha uma gravação por vez (Gravador → Enviar). Desinstalar apaga as gravações e os pacotes baixados, e o texto não diz isso.
  - `docs/release-e-apk-no-github.md:3` e `:86` ainda dizem que o APK do release "ainda não foi instalado no aparelho", mas o rc2 ao rc7 já foram entregues como APK de teste (`apk-de-teste.md:124-127`).
  - `docs/teste-de-uso.md:8` começa com o hinário "já baixado", sem tarefa de instalação limpa (a 01 apontou o mesmo).
- **Pré-condições:** testador não técnico que recebe só um link.
- **Passos:** 1. Abrir `apk-de-teste.md` procurando como instalar. 2. Tentar seguir.
- **Esperado:** uma seção curta para o testador, no topo ou numa página própria.
- **Observado:** a informação está espalhada em 4 lugares, misturada com `zipalign`, `adb` e `ssh`.
- **Impacto:** responde não à pergunta do perfil ("um testador não técnico consegue seguir a documentação sem ajuda?"). Há risco real de perder gravações na troca de chave.
- **Recomendação:** criar no topo de `apk-de-teste.md` a seção "Para quem vai testar", com 6 passos: (1) abrir a página do release `vX.Y.Z-rcN`; (2) baixar o `bibliotecamusical-X.Y.Z.apk`; (3) permitir instalar de fontes desconhecidas; (4) se tinha um APK de zip antigo, enviar para si as gravações que quiser guardar, porque desinstalar apaga as gravações e os pacotes; (5) abrir e aceitar o download do hinário; (6) a quem relatar defeito, informar a versão e o commit do fim de Ajustes.
- **Regressão sugerida:** fazer a próxima rodada de teste com um testador seguindo só essa seção.
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 02, 18, 21

### [P3] O roteiro de teste de uso descreve controles que mudaram nas PRs #193 e #198

- **ID:** DOC-003
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `docs/teste-de-uso.md:33` (tarefa 8) espera os botões "Primeira vez... Terceira vez · final". Na tela, as partes agora são "Intro", "1ª", "2ª", "3ª" e um ícone de bandeira (`src/lib/Player.svelte:189-195`, `pt.ts:494-503`). O texto longo ficou só no `aria-label` (`Player.svelte:84-88`).
  - `docs/teste-de-uso.md:47` (tarefa 22) pede "a caixa **Reduzir ruído**". Desde a #193 é uma pílula com Desligado, Baixo, Médio e Alto (`Gravador.svelte:636-639`). A #199 corrigiu o README, mas não o roteiro.
  - `docs/teste-de-uso.md:36` (tarefa 11, "Mude para o tema escuro"): em Ajustes o grupo chama "Modo" (`pt.ts:449`), e há dois grupos (Modo e Estilo). A tarefa não observa se a pessoa confunde os dois.
- **Pré-condições:** nenhuma.
- **Passos:** comparar as tarefas citadas com a tela do hino e do Gravador.
- **Esperado:** "o que observar" com os rótulos que a pessoa vai ver.
- **Observado:** como acima.
- **Impacto:** quem conduz anota "não achou" por causa de um nome que não existe mais, e a sessão perde valor.
- **Recomendação:** tarefa 8: "Entende os botões 1ª, 2ª, 3ª e a bandeira do final?". Tarefa 22: "Acha a escolha Reduzir ruído (Desligado, Baixo, Médio, Alto)?". Tarefa 11: acrescentar "Distingue Modo de Estilo?". Acrescentar uma tarefa "Mude o estilo de cor para Pergaminho" (I-02 e I-14 pedem ver no celular, `roadmap-pendencias.md:111`).
- **Regressão sugerida:** no modelo de PR de interface: "algum rótulo citado em `docs/teste-de-uso.md` mudou?".
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 02 (dona do teste de uso), 15 (PRIV-004, no mesmo roteiro)

### [P3] Duas aparências de "opção escolhida" depois da #198: Ajustes ficou fora das pílulas

- **ID:** DES-002
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/Segmentado.svelte:29,34` (Afinador, Gravador, Metrônomo, Qual nota é essa?) e as partes do hino (`Player.svelte:400`): uma pílula só, a escolhida com fundo tingido (`color-mix` de 18% do acento), anel interno de 2 px e negrito, **sem ✓**.
  - `src/routes/ajustes/+page.svelte:202-262,457-471` (Modo, Estilo, Notas, Saída de áudio): botões soltos com espaço entre eles, a escolhida com **✓**, borda de 2 px e negrito, **sem fundo**. Altura de 3rem contra 2,75rem nas pílulas.
  - A PR #198 se descreve como "pílulas e steppers padrão em todo o app" (mensagem do commit `bc87d29`), e não tocou em `ajustes/+page.svelte` (`git show --stat bc87d29`).
  - `docs/design-tokens.md:194` documenta só o modelo de Ajustes ("a aparência escolhida tem ✓ e borda dupla"). A borda é simples, de 2 px.
- **Pré-condições:** nenhuma.
- **Passos:** comparar Ajustes → Aparência com Metrônomo → compasso.
- **Esperado:** um padrão de escolha única em todo o app, documentado.
- **Observado:** dois padrões. Os dois passam em contraste (anel/fundo de 4,42:1 a 12,98:1, texto/fundo ≥ 7,64:1) e nenhum depende só de cor. É inconsistência, não falha de acessibilidade.
- **Impacto:** a pessoa aprende dois sinais de "escolhido". É baixo, mas a #198 queria acabar com isso.
- **Recomendação:** passar os quatro grupos de Ajustes para o `Segmentado` (o Modo com 4 opções já quebra linha no `Segmentado`), decidir se o ✓ entra no componente, e atualizar `design-tokens.md:194` com a regra única.
- **Regressão sugerida:** o e2e conferir que não sobra `fieldset.segmentos` fora do componente (ou um teste que procure a classe).
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 04

### [P3] Os alvos de toque das pílulas têm 44 px, e o README promete 48 px

- **ID:** DES-003
- **Status:** Confirmado
- **Confiança:** Alta (no CSS; o tamanho final depende da fonte do sistema)
- **Ambiente:** `2260eac`
- **Evidência:** `README.md:44` e `docs/roadmap-pendencias.md:64` ("alvos de toque de 48 px"). Em CSS, `min-height: 2.75rem` (44 px na fonte padrão) em `Segmentado.svelte:33`, nas partes do hino (`Player.svelte:400,435`), nos botões das gravações (`ItemGravacao.svelte:313,316,322,323,330`) e no link de `ajustes/+page.svelte:443`. A #198 reduziu para 2,75rem de propósito ("Alvo de toque de 2,75rem nas pílulas").
- **Pré-condições:** fonte do sistema no padrão.
- **Passos:** medir os controles citados.
- **Esperado:** documentação e código iguais.
- **Observado:** 44 px. Passa a WCAG 2.5.8 (24 px) e o mínimo da Apple (44 pt), mas não os 48 dp do Material que o README promete.
- **Impacto:** promessa pública maior que a entrega, num app cujo público inclui pessoas mais velhas.
- **Recomendação:** decidir um só número: ou voltar os controles a 3rem, ou escrever no README "alvos de toque de pelo menos 44 px".
- **Regressão sugerida:** um verificador (como o `verificar-movimento.py`) que avise `min-height`/`height` menor que o mínimo documentado em controles.
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 04, 05

### [P3] No "Qual nota é essa?", o aviso "toque uma nota" fica esmaecido abaixo de 4,5:1 nos temas claros

- **ID:** DES-004
- **Status:** Confirmado (por cálculo; falta ver na tela)
- **Confiança:** Média. A conta segue a fórmula do `tools/contraste.py` com a mistura da opacidade. A tela renderizada não foi vista.
- **Ambiente:** `2260eac`
- **Evidência:** `src/lib/QualNota.svelte:177,230`: o bloco `.leitura` recebe `opacity: 0.55` sempre que o estado não é "nota", inclusive no silêncio, quando ele mostra a instrução "Toque uma nota" (`:198`, `afinador.toque`). O texto `--texto` a 55% sobre `--superficie` fica em **3,62:1** (normal claro), **3,77:1** (pergaminho claro), **3,82:1** (marinho claro); o texto `--suave` do mesmo bloco cai para 2,40 a 2,80:1. Os escuros ficam entre 4,56 e 5,31:1 e o alto contraste em 5,87:1. `docs/design-tokens.md:186-189` já reconhece que o verificador mede tokens, não a tela.
- **Pré-condições:** tema claro, afinador ouvindo, sem som.
- **Passos:** Afinador → Qual nota é essa? → Ouvir, em silêncio.
- **Esperado:** instrução com ≥ 4,5:1 (WCAG 1.4.3). O esmaecido não é estado desabilitado: é texto que a pessoa precisa ler.
- **Observado:** 3,6:1 a 3,8:1 no texto principal.
- **Impacto:** quem tem visão reduzida, ou usa o celular no sol, lê mal a instrução justo na hora de começar.
- **Recomendação:** esmaecer só a nota grande e o medidor (`.nome`, `.trilha`), deixando `.detalhe` em opacidade 1.
- **Regressão sugerida:** acrescentar ao `tools/contraste.py` uma lista de pares "com opacidade" (token, fundo, alfa), para medir os casos de `opacity` em texto.
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 05

### [P3] As prévias de design e as tabelas de contagem não mostram o app atual

- **ID:** DOC-004
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `docs/design-tokens.md:51-52` aponta para `design/identidade/previa-estilos-ouvir.png` (de 15/11, `270e524`) como prévia dos estilos. A imagem mostra o layout antigo: botões "1st" e "2nd" separados, barra de progresso fora da pílula e só as abas Listen e Lyrics. Depois dela o `Player.svelte` mudou pelo menos 5 vezes (a última na #198).
  - `docs/archive/roadmap-uxui-inicial.md:93` fala em "15 pares" e `:147` em "18 pares, nos dois temas". Hoje são 18 pares × 3 estilos × 2 modos mais o alto contraste (saída do `tools/contraste.py`).
  - `README.md:41-42` fala em "modo automático, claro ou escuro" e não cita o **Alto contraste**, que é o quarto modo (`tema.svelte.ts:10`, `design-tokens.md:54-71`).
- **Pré-condições:** nenhuma.
- **Passos:** abrir a prévia e comparar com a aba Ouvir.
- **Esperado:** prévias datadas ou atualizadas, e o README com os 4 modos.
- **Observado:** como acima.
- **Impacto:** quem revisa o design (ou a pessoa de baixa visão de `roadmap-pendencias.md:119`) avalia uma tela que não existe mais.
- **Recomendação:** escrever na legenda de cada prévia "tirada em <data>, antes da #198", regenerá-las quando o layout se estabilizar, e corrigir o `README.md:41` para "modo automático, claro, escuro ou alto contraste".
- **Regressão sugerida:** —
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 01 (REQ-002)

### [P3] A tela diz "conteúdo importado" para o hinário, que agora é baixado

- **ID:** DOC-005
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:** `src/lib/i18n/pt.ts:425` ("Remover conteúdo importado?"), usado em `src/routes/ajustes/+page.svelte:296`; `pt.ts:28` ("Conteúdo importado removido."), usado em `:171`. A importação por arquivo saiu: o hinário vem pelo botão de download no mesmo cartão (`README.md:16-17`).
- **Pré-condições:** hinário instalado.
- **Passos:** Ajustes → Conteúdo → Remover.
- **Esperado:** o mesmo verbo do resto da tela ("baixado").
- **Observado:** "importado".
- **Impacto:** a pessoa pode achar que vai apagar outra coisa, que ela nunca importou.
- **Recomendação:** "Remover o hinário baixado?" e "Hinário removido. Mostrando o pacote de exemplo.", nos três idiomas.
- **Regressão sugerida:** `tools/verificar-traducoes.py` já pega a falta de chave; nada a acrescentar.
- **Responsável sugerido:** responsável do projeto
- **Persona(s) de apoio:** 16, 20 (restos da importação)

## O que foi conferido e está certo (nenhum achado)

- **Contraste dos tokens:** os 18 pares passam nos 3 estilos, claros e escuros, e o alto contraste passa nas metas AAA (`tools/contraste.py`, rodado agora; o resultado final está em `evidencias/py-contraste.txt`). A tabela de `design-tokens.md:88-182` bate número a número com a saída.
- **Pares fora do script que conferi:** ícone dos avisos (`Aviso.svelte:28,30,32`) tem o mesmo contraste dos pares medidos; a duração dentro do botão de tocar (`Player.svelte:383`, 85%) fica entre 4,61 e 14,38:1; o selecionado do `Segmentado` passa (acima). Estados desabilitados (opacidade 0,4 a 0,6) não têm exigência na WCAG, como diz `design-tokens.md:186`.
- **Cascata do CSS:** os escuros "do sistema" excluem `claro` e `alto-contraste` (`tema.css:42,107,168`), o alto contraste fica no fim (`:213`), e o e2e confere isso nos 3 estilos (`tests/e2e/karaoke.mjs:550-570`, não rodado por mim).
- **Sem piscar na WebView:** `app.html:11-19` aplica modo e estilo antes da pintura; `tests/estilos.test.ts` garante que a lista do script acompanha `estilos.ts`. Valores desconhecidos são ignorados.
- **Estado não só por cor:** avisos com ícone (✓, !, i) e borda; voz silenciada com borda tracejada; parte que toca com contorno; o 1º tempo do metrônomo é maior. Alto contraste desativa o grupo Estilo e explica por quê (`ajustes/+page.svelte:212,220`), nos três idiomas.
- **Movimento:** `evidencias/py-verificar-movimento.txt`: "tudo que se move respeita 'reduzir movimento'".
- **Documentação e conteúdo de terceiros (checklist 7):** nenhum documento de uso pede que se disponibilize conteúdo musical sem autorização. O que existe é a contradição do DOC-001.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `python3 -I tools/contraste.py` | desktop, só leitura | Passou (todos os pares) | saída no terminal; final em `evidencias/py-contraste.txt` |
| T-02 | Contraste com opacidade e `color-mix` (QualNota, botão de tocar, Segmentado) | Python avulso | QualNota abaixo de 4,5:1 nos claros (DES-004); o resto passa | DES-004, DES-002 |
| T-03 | Saída gravada do verificador de movimento | desktop | Passou | `evidencias/py-verificar-movimento.txt` |
| T-04 | Busca de cor fixa fora de `tema.css` | `grep` | Só 2 véus de diálogo `rgb(0 0 0 / 0.55)` | `ItemGravacao.svelte:326`, `AvisoHinario.svelte:69` |
| T-05 | Comparar o roteiro de teste e o README com os rótulos | estático | Divergências em DOC-003, DOC-004, DES-003 | citado nos achados |

## Testes não executados

- **Cenário 1 do perfil** (todos os estilos no escuro, com miniplayer e erro): exige o app rodando; o e2e e o build não estavam autorizados.
- **Cenário 2** (Ajustes com fonte grande): exige aparelho ou Chrome com zoom; não rodado.
- **Cenário 3** (seguir o guia do APK): exige aparelho e rede. Fiz só a leitura (DOC-002).
- **Barra de status e abertura a frio no Android** (DES-001): exige aparelho.
- **Leitura das cores no sol, "Pergaminho amarelado demais" e revisão por pessoa com baixa visão:** exige pessoas e aparelho (`roadmap-pendencias.md:111,119`).

## Riscos a verificar

- DES-001: barra de status ilegível e clarão na abertura com tema forçado. Verificar no aparelho nas 4 combinações. Dono: 22, apoio 18.
- DES-004: confirmar na tela renderizada (capturar e medir o pixel). Dono: 05.
- Fonte do sistema grande em Ajustes: o grupo Modo usa `minmax(8rem, 1fr)` e pode cair para 1 coluna; verificar se os nomes dos estilos ("Marinho e ouro") não cortam. Dono: 04.

## Plano de regressão

1. Depois do DES-001: no aparelho, sistema claro com app Escuro e Alto contraste, e sistema escuro com app Claro; capturar a barra de status e a abertura a frio.
2. Depois do DES-002: um teste que falhe se sobrar escolha única fora do `Segmentado`.
3. Depois do DES-004: par "com opacidade" no `tools/contraste.py`.
4. Depois do DOC-002/003: uma sessão com um testador novo seguindo só a seção "Para quem vai testar" e o roteiro.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 18 (DES-001), 01 e 15 (DOC-001), 02 (DOC-002, DOC-003), 04 (DES-002, DES-003), 05 (DES-004), 16 (DOC-005), 21 (DOC-001, DOC-002 com CICD-012).
- **Pendências do responsável:** decidir o texto de publicação do APK (DOC-001, junto com o REQ-001) e o número do alvo de toque (DES-003).
- **Recomendação de aceite:** aceite com condições.

## Veredito da persona

**Aceite com condições.** O sistema visual ajuda a perceber estado e ação: os tokens são coerentes, medidos e testados no CI, e nenhum estado depende só de cor. As exceções são a janela nativa do Android, que ignora o tema escolhido (a verificar), e um texto esmaecido no afinador. A documentação de uso é o ponto fraco: um testador não técnico **não** consegue instalar o APK só com o que está escrito, e o roteiro de teste cita controles que mudaram. As condições são DOC-001 e DOC-002 antes da próxima rodada com testadores, e DES-001 verificado no aparelho.

## Para o coordenador (00)

**As 5 mais importantes**

1. DES-001 (P2, risco a verificar): barra de status e janela nativa seguem o sistema, não o tema do app; afeta mais quem usa o Alto contraste.
2. DOC-001 (P2): `apk-de-teste.md` proíbe publicar o APK e manda publicar pelo release público.
3. DOC-002 (P2): não há guia de instalação para o testador, e o "exportando as gravações" sugere uma função que não existe.
4. DOC-003 (P3): o roteiro de teste de uso cita "Primeira vez…" e "caixa Reduzir ruído", que já não existem.
5. DES-002 (P3): a #198 padronizou a escolha única, mas Ajustes ficou com outro visual.

**O que duplica**

- DOC-001 toca o REQ-001 (01) e o achado P1 da 15 sobre distribuição pública; aqui o objeto é só a contradição do documento.
- DOC-002 e DOC-004 complementam o REQ-002 (01) e o CICD-012 (21), sem repetir os trechos deles (`release-e-apk-no-github.md:3,86` é o único em comum).
- DOC-003 é no mesmo roteiro do PRIV-004 (15), mas com outro defeito.
- DOC-005 é sobra da importação também apontada pela 20.

**Tratar primeiro:** DOC-001 e DOC-002 (são texto, baratos, e destravam a próxima rodada com testadores), depois a verificação no aparelho do DES-001.

## Resposta curta

Relatório em `docs/auditoria/rodada-202611/22-design-temas-documentacao-relatorio.md`. **P0: 0, P1: 0, P2: 3, P3: 6.** Principais: (1) DES-001, a barra de status e a janela nativa do Android seguem o sistema e não o tema escolhido (risco a verificar); (2) DOC-001, `apk-de-teste.md` proíbe publicar o APK e define o release público como padrão; (3) DOC-002, falta um guia de instalação para o testador, e a troca de chave pode apagar as gravações sem aviso claro. Tokens e contraste: tudo dentro da meta.
