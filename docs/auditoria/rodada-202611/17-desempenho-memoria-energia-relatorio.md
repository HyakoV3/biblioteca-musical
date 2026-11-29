# 17 — Desempenho, memória e consumo de energia (relatório)

## Identificação

- **Persona / auditor:** 17, desempenho, memória e energia
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** leitura do código. Medições curtas no Node 24 (desktop i7-11800H). Sem aparelho Android.
- **Artefatos analisados:** `src/lib/sintetizador.ts`, `reproducao.svelte.ts`, `metronomo.ts`, `metronomo.svelte.ts`, `Metronomo.svelte`, `Partitura.svelte`, `notas.ts`, `compassos.ts`, `karaoke.ts`, `routes/hino/[numero]/+page.svelte`, `routes/+page.svelte`, `busca-hinos.ts`, `gravador.ts`, `ruido.ts`, `Gravador.svelte`, `escuta.ts`, `detector.ts`, `QualNota.svelte`, `suavizador.ts`, `tom.ts`, `sons/{baixar,extrair,armazenamento,pacotes.svelte}.ts`, `partituras/{baixar,partituras.svelte}.ts`, `pacote.ts`, `servico.ts`, `MainActivity.kt`, `ServicoAudio.kt`, `node_modules/smplr/dist/index.mjs` (1.2.0), `docs/pacote-de-sons.md`, `docs/apk-de-teste.md`, `docs/roadmap-pendencias.md`.
- **Ambiente e pré-requisitos:** cópia só de leitura. Nenhum build, e2e ou instalação.

### Caminhos do perfil (escrito para a 0.3.0)

Todos existem: `reproducao.svelte.ts`, `sintetizador.ts`, `Partitura.svelte`, `sons/extrair.ts`, `sons/armazenamento.ts`, `partituras/baixar.ts`, `src-tauri/src/pacote.rs`, `docs/roadmap-pendencias.md`. Entraram no escopo, por serem novos desde a 0.3.0: o metrônomo, o afinador (`escuta.ts`, `detector.ts`, `QualNota.svelte`, `tom.ts`), o gravador com o filtro neural (`gravador.ts`, `ruido.ts`), a busca (`busca-hinos.ts`) e a ponte Android (`ServicoAudio.kt`, `MainActivity.kt`).

## Escopo e método

- **Dentro do escopo:** laços de `requestAnimationFrame`, temporizadores, ciclo de vida dos `AudioContext`, agendamento de notas, cache dos sons gravados, medidor e filtro neural do gravador, detector do afinador, lista de 480 hinos e índice da busca, lista de gravações, download e instalação de pacotes.
- **Fora do escopo:** correção musical (06/07/08), segurança do zip (13/14), lifecycle Android em si (18), comando síncrono no Rust (ARQ-001, dono 20).
- **Método:** revisão estática, com contas de memória sobre os números documentados. Uma medição de tempo no Node com dados **fictícios** (480 hinos de sílabas aleatórias, 24 linhas cada, 640.922 caracteres de letra), sem gravar arquivo nenhum.
- **Dados usados:** só fictícios.

## Resumo executivo

- **Veredito:** Aceite com condições. O app é cuidadoso com temporizadores e microfone (todos têm parada, o afinador desliga sozinho em 2 min, o gravador fecha o contexto). Os pontos fracos são **memória dos sons gravados**, **contextos de áudio que ficam ligados depois de parar** e **trabalho síncrono grande na thread principal** (índice da busca, agendamento de todas as notas, descompactação).
- **Achados P0:** 0 | **P1:** 0 | **P2:** 5 | **P3:** 3
- **Riscos não verificados:** todos os impactos em aparelho (tempo, MB, bateria) ficam como `Risco a verificar` até medição em Android.
- **Bloqueadores de publicação:** nenhum.

## Respostas às perguntas do perfil

- **O app mantém resposta fluida nos casos suportados?** No desktop, sim. No Android de entrada, há três pontos de travada previsíveis: voltar de um hino à lista (PERF-003), tocar/buscar/mudar andamento num hino longo (PERF-004) e instalar os pacotes (PERF-005). Nenhum foi medido no aparelho.
- **Há crescimento persistente de memória após limpar recursos?** Sim, por desenho, nos sons gravados: cada par (instrumento, voz) usado fica decodificado na memória até a saída de áudio mudar (PERF-001). Fora disso não achei vazamento: rAF, intervalos e ouvintes têm limpeza.

## Achados

### [P2] Os sons gravados ficam decodificados por voz e nunca são soltos: cerca de 34 MB por par (instrumento, voz)

- **ID:** PERF-001
- **Status:** Provável (o mecanismo está no código; o número é conta, não medição)
- **Confiança:** Média. A conta usa os números de `docs/pacote-de-sons.md`. A taxa real do `decodeAudioData` depende da taxa do contexto (44,1 ou 48 kHz).
- **Evidência:**
  - `src/lib/sintetizador.ts:127` e `:138-146`: o cache `reais` tem a chave `` `${id}#${voz}` ``. Cada voz cria o seu `Soundfont(ctx, …)`.
  - `node_modules/smplr/dist/index.mjs:4274-4316` (smplr 1.2.0): cada instância lê o `.js` inteiro e faz `decodeAudioData` de todas as notas. Nada é compartilhado entre instâncias.
  - `docs/pacote-de-sons.md:33,42`: notas MIDI 30 a 86 (57 notas), cada uma com 2,6 s + 0,5 s de cauda, mono. São cerca de 177 s de áudio por instrumento. Em Float32 a 48 kHz, isso dá **cerca de 34 MB de PCM por instância**.
  - `sintetizador.ts:162-170`: o cache só é limpo em `descartarContexto()`, ou seja, quando a rota ou o modo de saída mudam. Remover o pacote não limpa o cache (já apontado por 08).
- **Pré-condições:** pacote de sons instalado.
- **Passos:** 1. Pôr o órgão gravado nas quatro vozes e tocar. 2. Trocar a voz de soprano para flauta, clarinete e oboé gravados, tocando um trecho a cada troca. 3. Trocar o baixo para tuba e contrabaixo.
- **Esperado:** memória proporcional aos instrumentos **distintos** em uso, com os que saíram de uso soltos.
- **Observado (pela conta):** 4 vozes no órgão dão cerca de 136 MB de PCM. Cada troca do passo 2 e do passo 3 soma mais 34 MB e nada é solto. Depois do passo 3, são uns 300 MB no processo do renderizador.
- **Impacto:** num aparelho de 2 a 3 GB, o Android pode matar o renderizador do WebView (a tela fica branca e o app reinicia) ou fechar o app em segundo plano. O teste "4 vozes gravadas" foi aprovado num aparelho (`roadmap-pendencias.md:138`), mas não com trocas sucessivas.
- **Recomendação:** guardar **uma** instância por instrumento (chave `id`) e ligar a saída de cada voz por um `GainNode` próprio. Soltar (`disconnect` e tirar do mapa) os instrumentos que nenhuma voz usa há mais de N trocas.
- **Regressão sugerida:** em `tests/sintetizador.test.ts`, tocar com o mesmo gravado nas 4 vozes e exigir 1 chamada ao `Soundfont`. No aparelho, medir `adb shell dumpsys meminfo br.pro.bibliotecamusical` (e o processo `sandboxed_process*` do WebView) antes, com 4 órgãos e depois de 6 trocas.
- **Responsável sugerido:** 17 (dono). Apoio: 08 (mistura e timbres), 18 (morte do renderizador).

### [P2] Os contextos de áudio do hino e do metrônomo ficam ligados (`running`) depois de parar

- **ID:** PERF-002
- **Status:** Confirmado (o contexto não é suspenso nem fechado); o gasto de energia é Risco a verificar
- **Confiança:** Alta no código. Média no impacto: o Chromium pode trocar uma saída silenciosa por uma saída falsa, mas o grafo continua sendo calculado.
- **Evidência:**
  - `src/lib/sintetizador.ts:269-296`: `parar()` para as fontes e desliga o mestre, mas não chama `suspend()` nem `close()`. Só `pausar()` suspende (`:255-257`). `reproducao.svelte.ts:110` chama `parar()` quando o hino termina sozinho, e `:280-290` faz o mesmo no Parar. O contexto fica `running` com o compressor ligado ao `destination` (`:185-186`).
  - `src/lib/metronomo.ts:244-253`: `parar()` deixa o contexto ("O contexto fica"). Só `fechar()` (`:255-263`, `metronomo.svelte.ts:103-108`) fecha, e **nenhuma tela chama `metronomo.fechar()`**: `grep` acha só a definição.
  - Em contraste, `tom.ts:79`, `escuta.ts:71` e `gravador.ts:414` fecham o seu contexto.
  - `MainActivity.kt:27-29`: o renderizador mantém a prioridade "importante" mesmo sem estar à vista (`waivedWhenNotVisible = false`), então o sistema congela menos o processo em segundo plano.
- **Pré-condições:** tocar um hino ou ligar o metrônomo uma vez na sessão.
- **Passos:** 1. Tocar um hino até o fim (ou Parar). 2. Ligar e desligar o metrônomo. 3. Deixar o app na lista, ou em segundo plano, por 30 min.
- **Esperado:** sem som, nenhum contexto `running`. A thread de áudio e a saída de áudio ficam livres.
- **Observado:** pelo código, dois contextos continuam `running` até o app ser fechado. A thread de renderização segue calculando quadros de silêncio (128 amostras a cada ~2,7 ms).
- **Impacto:** gasto de bateria e CPU parado, inclusive com a tela apagada, e talvez a saída de áudio aberta no AudioFlinger. É o caso do uso prolongado do perfil.
- **Recomendação:** em `Sintetizador.parar()` (chamado de `reproducao.parar`), suspender o contexto (`ctx.suspend()`) sem fechá-lo, para manter o cache. No metrônomo, fazer o mesmo em `parar()` ou chamar `fechar()` ao desmontar a aba.
- **Regressão sugerida:** testes com contexto falso: depois de `reproducao.parar()` e do fim natural, exigir `suspend` chamado. Depois de `metronomo.parar()`, exigir `suspend` ou `close`. No aparelho: `adb shell dumpsys media.audio_flinger` (trilhas ativas do uid do app) e `adb shell top -H -p <pid do renderizador>` (thread `AudioOutputDevice`/`WebAudio`) com o app parado na lista, antes e depois de tocar um hino. Por fim, `dumpsys batterystats --charged br.pro.bibliotecamusical` numa sessão de 30 min.
- **Responsável sugerido:** 17 (dono). Apoio: 07 (estado do motor e retomada), 18 (segundo plano).

### [P2] O índice da busca é refeito a cada volta à lista: ~120 ms no desktop, provavelmente 0,5 a 1 s num celular de entrada

- **ID:** PERF-003
- **Status:** Confirmado (refeito a cada montagem; tempo medido no desktop); o tempo no aparelho é Risco a verificar
- **Confiança:** Alta no mecanismo e na medida no desktop. O fator de 5 a 10× para um celular de entrada é estimativa.
- **Evidência:**
  - `src/routes/+page.svelte:43`: `const indice = $derived(biblioteca.pacote ? indexar(...) : null)` vive **no componente da página**. Ir para `/hino/N` desmonta a página, e voltar a monta de novo e recalcula.
  - `src/lib/busca-hinos.ts:56-66`: `normalizarComMapa` chama `normalize("NFD")`, um `replace` com regex e `toLowerCase` **por caractere**. `:173-186`: isso vale para todas as linhas de todos os hinos.
  - Medida (Node 24, i7-11800H, 480 hinos fictícios, 641 mil caracteres de letra): `indexar` levou **125 ms** (119 ms com o JIT quente). Cada busca depois do índice levou de 0,4 a 6,1 ms ("sol" casa com os 480 pelo tom).
  - Além do índice, a página renderiza as 480 linhas (`+page.svelte:180-210`) sem virtualização, também a cada volta.
- **Pré-condições:** hinário completo instalado.
- **Passos:** 1. Abrir um hino. 2. Voltar. 3. Repetir 10 vezes, como no cenário "alternar entre 30 hinos".
- **Esperado:** índice calculado uma vez por hinário e lista de volta sem travada perceptível (menos de 100 ms no aparelho).
- **Observado:** no desktop, 120 ms de thread principal só no índice, a cada volta. No aparelho, a verificar.
- **Impacto:** travada ao voltar à lista, que é a navegação mais repetida do app, com bateria gasta à toa. A primeira abertura também paga esse custo.
- **Recomendação:** guardar o índice no módulo `biblioteca` (ou num `WeakMap` com o `pacote` como chave), para ele ser calculado uma vez por hinário.
- **Regressão sugerida:** teste que conta as chamadas a `indexar` montando a página duas vezes com o mesmo pacote (espera 1). No aparelho, trace do `chrome://inspect` → Performance ao voltar de um hino, olhando as tarefas longas acima de 50 ms (p50 e p95 em 20 voltas).
- **Responsável sugerido:** 17 (dono). Apoio: 04 (navegação).

### [P2] Tocar, buscar posição ou mudar o andamento agenda o hino inteiro de uma vez: milhares de nós de áudio na thread principal

- **ID:** PERF-004
- **Status:** Risco a verificar (o padrão está no código; o custo depende do hino e do aparelho)
- **Confiança:** Média.
- **Evidência:**
  - `src/lib/sintetizador.ts:213-234`: para cada nota de cada voz, `agendarNota` (`:46-105`) cria de 2 a 5 nós (oscilador, envoltória, filtro nos metais, LFO e ganho do vibrato), com 4 a 6 eventos de automação. Tudo isso fica ligado ao grafo até o fim (`this.fontes`).
  - `reproducao.svelte.ts:141-146`: "tudo" monta todas as vezes do hino. `:279-283` e `:203-218`: cada busca na barra de progresso, cada mudança de andamento, tom ou instrumento na pausa reagenda tudo de novo (`notasAPartirDe`).
  - Ordem de grandeza: 4 vozes × 5 estrofes × ~60 notas dão ~1.200 notas, ou seja, de 2.500 a 6.000 nós por agendamento.
- **Pré-condições:** hino longo com várias estrofes, instrumentos sintetizados com vibrato ou metais.
- **Passos:** 1. Tocar "tudo". 2. Arrastar a barra 5 vezes seguidas. 3. Mudar o andamento na pausa e continuar.
- **Esperado:** início e busca em menos de 100 ms e áudio sem falhas.
- **Observado:** a verificar. O custo cai na thread principal na hora do toque (criação dos nós) e na thread de áudio enquanto os nós ainda não começados estão ligados ao grafo. O app já tem histórico de estalos no aparelho (`docs/apk-de-teste.md`, linhas do 068 ao c732025).
- **Impacto:** demora para começar e para buscar, possível estalo em aparelho fraco e memória proporcional ao tamanho do hino.
- **Recomendação:** agendar em janelas (por exemplo, os próximos 2 a 4 s, com um temporizador de olhar adiante, como o metrônomo já faz em `metronomo.ts:291-312`) em vez do hino inteiro.
- **Regressão sugerida:** teste que conta os `createOscillator` por `tocar` num hino fictício de 1.200 notas (limite fixo). No aparelho: medir `performance.now()` em volta de `sint.tocar`, e no `chrome://inspect` → WebAudio olhar "render capacity" e "callback interval" durante "tudo" e depois de 5 buscas.
- **Responsável sugerido:** 17 (dono). Apoio: 07 (agendamento e busca), 08 (estalo).

### [P2] Instalar os pacotes descompacta na thread principal e segura de 3 a 4 cópias dos dados ao mesmo tempo

- **ID:** PERF-005
- **Status:** Risco a verificar (o código é síncrono e copia; o pico no aparelho não foi medido)
- **Confiança:** Média.
- **Evidência:**
  - `src/lib/sons/baixar.ts:31-55`: mantém `partes` e `saida` ao mesmo tempo (2× o zip).
  - `src/lib/sons/extrair.ts:149`: `unzipSync` (fflate) é síncrono, na thread principal. Para os sons, são ~38 MB extraídos (`docs/pacote-de-sons.md:46`).
  - `sons/pacotes.svelte.ts:50-56` e `armazenamento.ts:198`: cada arquivo vira um `Blob` novo (mais uma cópia) para o Cache API.
  - Partituras (~19 MB): `partituras/baixar.ts:80-82` e `pacote.ts` (base64, 4/3 do tamanho) e depois a cópia do IPC. A 13 já estimou o pico (`13-…-relatorio.md:224,231`).
  - A barra de progresso não anda durante o `unzipSync` (a tela fica parada na fase "conferindo").
- **Pré-condições:** baixar os sons ou as partituras num aparelho de entrada.
- **Passos:** 1. Ajustes → Sons → Baixar. 2. Observar a tela na fase "conferindo". 3. Repetir com as partituras.
- **Esperado:** a tela responde ao toque durante toda a instalação e o pico fica abaixo de ~2× o pacote.
- **Observado:** pela conta, o pico dos sons fica entre ~26,5 × 2 + 38 + 38 MB, perto de 130 MB de JS e de buffers. Tempo de travada a verificar.
- **Impacto:** a tela congela por alguns segundos (possível ANR se vier junto com ARQ-001) e há risco de o renderizador morrer sem memória num aparelho fraco.
- **Recomendação:** descompactar e conferir num Web Worker (o fflate tem `unzip` assíncrono, com worker) e soltar `partes` e o zip assim que não servirem mais.
- **Regressão sugerida:** teste que confere que a extração usa a API assíncrona. No aparelho: `adb shell dumpsys meminfo` em intervalos de 1 s durante a instalação (pico de PSS), e no `chrome://inspect` → Performance a maior tarefa longa.
- **Responsável sugerido:** 17 (dono do desempenho). Apoio: 13 (fluxo do pacote), 18 (ANR).

### [P3] O pêndulo do metrônomo anima `left` e escreve um atributo a cada quadro

- **ID:** PERF-006
- **Status:** Confirmado (código)
- **Confiança:** Alta no mecanismo. O ganho de energia é pequeno e precisa ser medido.
- **Evidência:** `src/lib/Metronomo.svelte:37-44` (rAF a cada quadro enquanto a aba está à vista e o metrônomo ligado, o que está certo). `:112` (`data-posicao={posicao.toFixed(3)}`) e `:116` (`style:left`): a cada quadro há uma mudança de atributo, um layout e uma pintura, em vez de só composição.
- **Esperado:** animação só no compositor (`transform: translateX`), sem atributo que mude a cada quadro.
- **Observado:** recálculo de layout a 60 Hz durante todo o estudo com o metrônomo.
- **Impacto:** mais CPU e GPU numa sessão longa com a tela ligada (cenário 3 do perfil).
- **Recomendação:** mover a bola com `transform` e tirar o `data-posicao` (ou só escrevê-lo nos testes).
- **Regressão sugerida:** no `chrome://inspect` → Rendering → "Paint flashing" e "Layout Shift Regions": a bola não pode gerar layout.
- **Responsável sugerido:** 17. Apoio: 22 (design).

### [P3] O karaokê da partitura mede a escala da tela a cada quadro por ligadura acesa

- **ID:** PERF-007
- **Status:** Risco a verificar
- **Confiança:** Baixa a média. Depende de quando o navegador invalida o layout do SVG.
- **Evidência:** `src/lib/Partitura.svelte:265-277`: a cada quadro (rAF em `:388-394`) e para cada curva acesa, chama `getScreenCTM()` e escreve 3 atributos (`width` do recorte, `cx` e `cy` do ponto). A escrita de um quadro seguida da leitura do quadro seguinte pode forçar estilo e layout num SVG grande (centenas de KB, `Partitura.svelte:43`). O resto do laço é barato: busca binária em `compassos.ts:17-27` e `notas.ts:68-83`, e o desenho só é refeito quando o conjunto muda (`:154`, `:198`).
- **Esperado:** quadro abaixo de 4 ms no aparelho com o karaokê da partitura ligado.
- **Observado:** a verificar (`apk-de-teste.md`, linha 036, item "e": "o som não engasga (muitas notas acesas por quadro)", ainda sem resultado).
- **Impacto:** possível quadro perdido e mais gasto durante o estudo com a partitura.
- **Recomendação:** medir a escala só quando o zoom ou a janela mudam (`ResizeObserver` e mudança de `passo`), e não a cada quadro.
- **Regressão sugerida:** trace no `chrome://inspect` → Performance com um hino de muitas ligaduras: procurar "Forced reflow" dentro de `quadro`.
- **Responsável sugerido:** 17. Apoio: 10 (partitura).

### [P3] O filtro neural recarrega o worklet e o WebAssembly em cada gravação, e o custo de CPU no aparelho não foi medido

- **ID:** PERF-008
- **Status:** Risco a verificar
- **Confiança:** Média.
- **Evidência:** `src/lib/gravador.ts:219` e `:337-347`: cada gravação abre um `AudioContext` novo de 48 kHz e o fecha ao soltar (`:448`). Em `src/lib/ruido.ts:15,20-25`, o `modulosCarregados` é um `WeakMap` por contexto, então `addModule` roda de novo a cada gravação. O `.wasm` lido fica guardado (`:14,26-31`), mas é instanciado de novo em cada nó. O GTCRN é uma rede maior que o RNNoise. O próprio roadmap pede "ver CPU e bateria no aparelho" (`roadmap-pendencias.md:153`; `apk-de-teste.md`, v0.3.5-rc6).
- **Esperado:** gravação de 30 min com filtro sem falhas de áudio, com CPU do renderizador estável.
- **Observado:** a verificar.
- **Impacto:** atraso de início em cada gravação e, se o processamento não couber no quantum de 2,7 ms, a gravação sai com falhas. Também há gasto de bateria numa gravação longa com a tela apagada (serviço com wake lock sem limite, `ServicoAudio.kt:175`).
- **Recomendação:** medir antes de mudar. Se o início pesar, manter um contexto de 48 kHz só para o gravador (suspenso entre as gravações), para carregar o módulo uma vez.
- **Regressão sugerida:** no aparelho, gravar 10 min com cada filtro (desligado, android, rnnoise, gtcrn) e registrar o `top` do renderizador (CPU média e p95), a temperatura (`dumpsys battery`) e o tempo do toque até "gravando" (rastro `gravador:` no logcat).
- **Responsável sugerido:** 17. Apoio: 18 (aparelho), 08 (qualidade do filtro).

## O que foi conferido sem achado

- **Laços de rAF:** karaokê da letra (`hino/[numero]/+page.svelte:138-157`), partitura (`Partitura.svelte:358-395`), metrônomo (`Metronomo.svelte:46-56`) e `ListaRecentes.svelte:44-48`. Todos só rodam com a aba à vista e o som tocando, e todos fazem `cancelAnimationFrame` na limpeza. O rAF também para sozinho com a tela apagada. As buscas do karaokê são binárias (`karaoke.ts:69-81`) e as marcas ficam em cache por vez (`+page.svelte:115-130`).
- **Temporizadores:** o relógio do motor (200 ms) só corre tocando (`reproducao.svelte.ts:101-112`). Os do gravador (250 ms e 80 ms) param em `pararRelogio` e no `onDestroy` (`Gravador.svelte:103-110`, `:603-611`). A renovação de "Hoje" a cada 60 s tem limpeza (`:520-527`). O metrônomo usa 25 ms com janela de 2 s escondido (`metronomo.ts:21-24`). Os anúncios usam `setTimeout` com `clearTimeout`.
- **Afinador:** `escuta.ts` lê 4096 amostras a cada 50 ms (o pitchy custa pouco), solta o microfone e fecha o contexto em `parar`. Desliga sozinho depois de 2 min sem som (`QualNota.svelte:25`, `:81`), ao esconder a página, ao sair da aba e quando um hino ou o gravador começam (`:102-127`). O tom de referência fecha o seu contexto (`tom.ts:72-80`).
- **Gravador:** os pedaços de 1 s não ficam retidos (`gravador.ts:412-419`), as URLs são revogadas (`Gravador.svelte:213-221`), o microfone, os nós do filtro e o contexto são soltos em `soltar` (`gravador.ts:422-450`).
- **Lista de gravações:** só os metadados ficam na memória (`$state.raw`). A chave de busca é calculada uma vez por registro (`WeakMap`) e a página tem 20 itens (`organizar.ts:8`). O áudio só é lido ao tocar em Ouvir.
- **Wake lock:** um hino tem limite de 1 h. Gravação e metrônomo não têm limite, o que é proposital, e o lock é solto ao parar (`ServicoAudio.kt:171-182`). Com o áudio acabado e o app em segundo plano, a WebView é pausada (`MainActivity.kt:57-59`).
- **Compressor por `tocar`** (apontado pela 08): sem entradas e sem referência, o coletor o recolhe (regra de vida dos `AudioNode`). Não abri achado. Ele entra na medição de PERF-002.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Tempo de `indexar` e `buscar` com 480 hinos fictícios | Node 24, i7-11800H, `--experimental-strip-types`, sem arquivos | Feito: indexar 125 ms (119 ms com JIT quente); buscas de 0,4 a 6,1 ms | PERF-003 |
| T-02 | Conta do PCM por instância de som gravado | Números de `docs/pacote-de-sons.md` | Feito: ~177 s de áudio, ~34 MB por (instrumento, voz) | PERF-001 |
| T-03 | Suíte Vitest (rodada pelo coordenador) | Linux | Passou: 40 arquivos, 550 testes | `evidencias/vitest.txt` |
| T-04 | Busca de quem chama `metronomo.fechar()` | `grep` | Nenhuma chamada fora da definição | PERF-002 |

## Testes não executados

- **Todos os do aparelho**, por falta de Android: abertura do app, primeira busca, primeira reprodução e troca de hino (checklist 1). Responsividade durante download, SHA-256, extração e SVG (checklist 2). Memória com os sons e hinos longos (checklist 3). Sessão de 30 min com temperatura e bateria (checklist 5). Pouca memória, rotação e armazenamento quase cheio (checklist 6).
- **Como medir (roteiro mínimo):** APK de release (não de depuração: o de depuração tem ~270 MB e distorce, `apk-de-teste.md:67`) e um aparelho de entrada (2 a 3 GB). Anotar modelo, Android, versão do WebView, build e tamanho dos dados. Usar `chrome://inspect` (Performance e o painel WebAudio), `adb shell dumpsys meminfo`, `dumpsys media.audio_flinger`, `top -H`, `dumpsys batterystats --reset` e depois `--charged`, e `dumpsys battery` para a temperatura. Fazer 20 repetições por cenário e registrar p50 e p95. Separar o emulador (as quedas registradas em `roadmap-pendencias.md:90-93` vieram da pilha de Bluetooth do emulador e de um build de depuração) do aparelho real.
- **Pendência de ANR documentada:** só há registro do emulador, sem ANR do app. A janela de ANR plausível é a de ARQ-001 (comandos Rust síncronos) somada à de PERF-005. Fica para a 18 medir.
- Não rodei e2e, build nem `cargo`, por regra do briefing.

## Riscos a verificar

- Gasto real do contexto `running` parado (PERF-002): depende de o WebView manter a saída física aberta. Medir com `audio_flinger` e `batterystats` (17/18).
- Morte do renderizador por memória com sons gravados (PERF-001) e na instalação (PERF-005): medir PSS no aparelho de entrada (17/18).
- Estalos ligados ao agendamento total (PERF-004): comparar a capacidade de renderização num hino curto e num longo (17/08).
- CPU do GTCRN e do RNNoise (PERF-008) (17/18).

## Plano de regressão

1. Uma instância de `Soundfont` por instrumento (PERF-001), com o teste unitário de contagem.
2. `suspend` no Parar e no fim do hino, e `fechar` ou `suspend` no metrônomo (PERF-002), com o teste de contexto falso.
3. `indexar` uma vez por pacote (PERF-003), com o teste de contagem.
4. No aparelho, o cenário 1 do perfil (30 hinos alternados): tendência de PSS e tarefas longas ao voltar à lista.
5. No aparelho, o cenário 3 (30 min de estudo): bateria e temperatura, com e sem PERF-002 corrigido.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 07 (PERF-002, PERF-004), 08 (PERF-001, PERF-004, PERF-008), 10 (PERF-007), 13 (PERF-005), 18 (todas as medições no aparelho, ANR), 20 (ARQ-001 junto com PERF-005), 22 (PERF-006).
- **Pendências do responsável:** rodar o roteiro de medição num aparelho de entrada com o APK de release.
- **Recomendação de aceite:** aceite com condições: PERF-001 e PERF-002 antes de ampliar o teste fechado.

## Para o coordenador (00)

**As 5 mais importantes:**

1. **PERF-001 (P2):** os sons gravados são decodificados uma vez **por voz**, cerca de 34 MB cada, e nunca soltos. Quatro vozes no órgão dão ~136 MB, e as trocas somam sem limite.
2. **PERF-002 (P2):** os contextos do hino e do metrônomo ficam `running` depois de parar (`metronomo.fechar()` nunca é chamado). Gasto de energia parado.
3. **PERF-003 (P2):** o índice da busca é refeito a cada volta à lista (125 ms medidos no desktop; no celular, provavelmente de 0,5 a 1 s).
4. **PERF-004 (P2):** o hino inteiro é agendado de uma vez (milhares de nós) a cada toque, busca ou mudança de andamento.
5. **PERF-005 (P2):** a descompactação é síncrona na thread principal, com pico de ~130 MB ao instalar os sons.

**Possíveis duplicações:** PERF-005 com OFF-002 e a nota de memória de pico da 13 (aqui fica o desempenho; o teto do zip é da 13). PERF-002 encosta no achado da 07 sobre o contexto criado sem suspender (`07-…:87-100`), mas é outro caminho, o do Parar e do fim. PERF-001 completa a observação da 08 sobre o cache `reais` (`08-…:91`): a 08 fala do pacote removido, aqui o assunto é o volume e a falta de liberação. A janela de ANR soma com ARQ-001 (20) e com a 18.

**Tratar primeiro:** PERF-002 (correção de poucas linhas, ganho de bateria em todo uso) e PERF-003 (mudança pequena e localizada, travada medida). Depois PERF-001, que reduz o maior risco de memória.
