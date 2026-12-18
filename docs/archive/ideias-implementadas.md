

---

# Movidas de `roadmap-ideas.md` em 2026-12-03 (texto original, sem alterações)

## I-56 — Rolagem proativa da partitura no karaokê (linha tocada no topo)

- **Status:** anotada e revisada (2026-12-02); falta decidir a data de implementar. Uma revisão técnica de um Opus conferiu o desenho no código e nos SVGs (cópia fora do repositório) e corrigiu a primeira versão desta ideia: os itens abaixo já a incorporam.
- **Origem:** o responsável, 2026-12-02: "na maioria das vezes, no karaokê da partitura, sempre alinhar a linha que está sendo tocada para cima, no topo, para impedir que a gente não consiga ver as notas da próxima linha. Na primeira não precisa."
- **Prioridade:** a definir

### O problema
Hoje a aba Partitura decide a rolagem **a cada troca de compasso** (`garantirVisivel`, em `src/lib/partituraDestaque.ts`): só rola se o compasso aceso **saiu da tela** (passou do cabeçalho ou das barras de baixo) e então faz `scrollIntoView({ block: "center", inline: "center" })`. Dois defeitos:
- **Vertical:** centraliza o compasso no meio da janela inteira, e **não olha a linha seguinte**: a linha tocada fica no meio e a de baixo, com as próximas notas, fica cortada. Na prática rola a cada duas linhas, e tarde (depois de o compasso já ter passado da borda).
- **Sem pausa depois de rolar à mão:** a aba Letra espera 4 s (`ESPERA_ROLAGEM_MANUAL_MS`) depois de a pessoa rolar; a Partitura não, e o app pode brigar com ela.

O mesmo `scrollIntoView` também rola a `.rolagem` na **horizontal** (zoom acima de 100%): isso precisa continuar, por compasso.

### O que se deseja
Uma rolagem vertical **por linha de música** (`g.system`; confirmado nos SVGs de exemplo: cada `g.measure` é filho direto de um `g.system`, sem aninhamento, 7 a 14 linhas em retrato e 3 a 6 em paisagem):
1. **Rola ao entrar numa linha nova**, sem antecipar: a invariante abaixo já mostra a linha seguinte durante toda a linha atual, e antecipar tiraria do olhar o fim da linha que ainda toca.
2. **A linha tocada vai para o topo** da área útil (logo abaixo do cabeçalho), com folga fixa de **0,5 rem** (o compasso tem a altura do sistema inteiro, 150 a 220 px: "meio compasso" seria grande demais).
3. **Linha 0: o alvo é o topo da página** (zoom e instrumentos à vista). No começo do hino isso não move nada. A regra vale para **qualquer troca de linha, para frente ou para trás**: cada estrofe, a introdução e as repetições voltam ao compasso 0, e a tela precisa voltar ao topo.
4. **Última linha:** não precisa de regra; o limite da rolagem da janela resolve.
5. **Não rola se a linha atual e a seguinte cabem inteiras** entre a base do cabeçalho e o topo do miniplayer e da barra de abas. É medido (não pela orientação), e responde a tela larga, a primeira linha no começo e a última.
6. **Respeita quem rola à mão:** o mesmo intervalo de 4 s da letra, e depois leva a tela à linha **de agora**. Mas: (a) o `touchmove` na **barra de progresso não conta** como rolagem manual (hoje conta, e também na letra: defeito que existe e se corrige junto); (b) um **salto** (`revisaoDoPonto`: arrastar a barra, pausar e retomar) zera a pausa e alinha na hora, tocando ou pausado; (c) pausado, não rola sozinho depois de uma rolagem manual; (d) retomar marca a decisão como pendente.
7. **A rolagem horizontal continua por compasso**, só na `.rolagem`, com a mesma pausa.
8. **Mudar o zoom realinha** (hoje não realinha), e **voltar à aba Partitura ou à retomada com o hino tocando: o karaokê vence a rolagem lembrada**. A decisão roda **só dentro do laço de quadros**, nunca no passo síncrono que a aba e a retomada cancelam.
9. **`scrollTo` sem `behavior`:** a suavidade ou o corte instantâneo vêm do CSS (`movimento.css`), então "reduzir movimento" já vale.
10. **Linha mais alta que a tela** (zoom alto): alinha o topo e não rola de novo dentro da linha.
11. **Pacote antigo, sem o tempo das notas** (só o compasso): igual. **SVG sem `g.system`** (o fixture do e2e atual): cada compasso é a própria linha e nada quebra.

### Decisões da revisão para as perguntas que estavam abertas
Folga **fixa de 0,5 rem**; **não antecipar**, rolar ao entrar na linha; "alto o bastante" **medido** pela condição do item 5; pacote antigo **igual**; linha mais alta que a tela **alinha o topo**.

### Impacto técnico (hipóteses, conferidas na revisão)
- Novo `src/lib/rolagemPartitura.ts` com funções **puras e testáveis em vitest, sem DOM**: `mapaDeLinhas` (índice da linha de cada compasso, montado **uma vez por SVG**; sem `g.system`, cada compasso é uma linha), `alvoDaRolagem` (para onde rolar a janela, ou nulo), `alvoHorizontal` e `precisaDecidir`. Extrair também `faixaUtil()` (cabeçalho e barras de baixo) de `foraDaVistaVertical`.
- A pausa depois da rolagem manual vai para `src/lib/rolagemManual.ts`, usada pela letra e pela partitura (corrige o `touchmove` na barra).
- Integração em `Partitura.svelte` (`destacar` e o laço `aCadaQuadro`); sem mudança no formato do pacote nem no Rust. **Nada de `getBoundingClientRect` por quadro.**

### Critérios de aceitação (propostos)
- Ao entrar numa linha em que a seguinte não cabe, a linha tocada fica no topo da área útil (a 0,5 rem) e a seguinte aparece abaixo, inteira, num celular em pé.
- A estrofe 2 (e qualquer volta ao compasso 0) leva a tela ao topo. No começo do hino a tela não se move.
- Rolar à mão não é desfeito por 4 s; depois, a tela volta à linha de agora. Arrastar a barra de progresso alinha na hora (tocando e pausado).
- Mudar o zoom realinha; voltar à aba tocando alinha; com zoom acima de 100% o compasso segue à vista na horizontal.
- Com "reduzir movimento", a rolagem é instantânea. O e2e antigo (SVG sem `g.system`) continua passando. Nenhuma leitura de layout por quadro.
- **Testes:** vitest nas funções puras (mapa de linhas com SVG real, sem sistema e com sistema faltando; alvos de rolagem nos casos acima; detector manual que ignora `input[type=range]`); e2e com um fixture de 6 a 8 `g.system` empilhados e `compassos` com uma volta ao 0, em 412×600. **Só no aparelho:** a suavidade no WebView, as alturas reais com recorte e barra de gestos, o arrasto e a inércia do dedo, e o TalkBack.

### Fora do escopo (anotado)
A letra adotar "linha no topo" depois (reaproveitando `faixaUtil` e `alvoDaRolagem`); `scroll-padding` global como melhoria de foco; o botão de troca rápida continuar escondendo ao descer (decisão consciente).

## I-57 — Diagnóstico de som: segunda etapa tocando um trecho do soprano e captando pelo microfone

- **Status:** implementada (2026-12-02), branch `feat/diagnostico-musica`; falta só calibrar os limiares num aparelho real (anotada e revisada antes, no mesmo dia). Uma revisão técnica de um Opus conferiu o desenho no código (cópia fora do repositório) e corrigiu quatro premissas da primeira versão desta ideia: os itens abaixo já a incorporam.
- **Origem:** o responsável, 2026-12-02, depois do relatório do rc29 no Motorola edge 30 pro (`tudo_ok`, 3 tons detectados): "tenta tocar a música só um soprano, e captar pelo microfone para ver se vai".
- **Prioridade:** a definir; **calibrar com mais de um aparelho** (hoje só há o Motorola), então vale esperar o relatório do Redmi 12C.

### O problema
O diagnóstico de hoje prova que o aparelho emite e capta **três bipes** gerados à parte. Isso não prova que o **som sintetizado do app** chega ao microfone.

**O que a etapa pega e o que não pega:** os bipes e a música passam pelo mesmo `criarContexto()`, então um defeito que deixa o bipe passar e barra a música só pode estar no `PeriodicWave`, na envoltória, no `BiquadFilter` ou nas amostras gravadas. A etapa usa uma **instância nova** do sintetizador e **não testa o player global do karaokê**, onde vivem os defeitos de contexto velho (`chaveDoCtx`, `descartarContexto`). Ela pega "a síntese do app não soa", não "o player daquela hora travou".

### O que se deseja
Uma **segunda etapa** do mesmo teste, só **depois** de os 3 tons serem detectados:
1. **Gate:** só roda se `acustico === "detectado"` e sem repetição pendente. Senão, `musica = pulado` (motivo `tons`); com fone ou Bluetooth, motivo `fone`. Perguntar "ouviu a música?" no fone fica fora do escopo.
2. **Trecho:** as **8 primeiras notas do soprano da Ode à Alegria** (hino 5 do pacote de exemplo, domínio público), MIDI `71 71 72 74 74 72 71 69`, todas de 1 batida, **a 80 bpm** (0,75 s por nota, 6 s no total), no `orgao_principal` **sintetizado e fixo** (sem vibrato e com a fundamental mais forte, e sem carregar amostras com o microfone aberto), **uma oitava acima** (`transposicao: 12`, de 880 a 1175 Hz, a faixa em que a caixinha do celular rende, a mesma dos bipes).
3. **Medir em harmônicos, não só na fundamental:** em cada nota, até 3 harmônicos (`k·f0`, k = 1 a 3, dentro de 500 a 4000 Hz); a nota conta se **qualquer um** passa. Vizinhança **relativa** de ±½ semitom (fator 2^(±1/24)), não os 60 Hz fixos dos bipes.
4. **Piso com as frequências da música:** calcular as frequências do trecho **antes** da fase de silêncio e passá-las ao `medirPiso` (hoje só mede os tons e o controle, e o `medirTom` dá "nao" para frequência sem piso: toda nota sairia "nao").
5. **Alinhar pelo `audivel()` do player** (o tempo ouvido, descontada a latência de saída, a mesma régua do karaokê), não por `setTimeout`: cada bloco de 60 ms vale para a nota *i* só se couber inteiro em `[ini_i + 0,15 s, fim_i − 0,08 s]`. Isso absorve o ataque, o eco da nota anterior e a solta do órgão, e de quebra valida a régua do karaokê.
6. **Controle** no trítono (`f0 · 2^(6/12)`), para pegar ruído que passaria por nota.
7. **Continua sem gravar nada:** só números no relatório.

### Regra de decisão (valores iniciais, a calibrar como os dos bipes)
- Uma frequência *f* passa num bloco quando `nivel(f) ≥ −75 dBFS`, `nivel(f) − piso(f) ≥ 10 dB` (`SNR_DETECTADO_DB`) e fica 6 dB acima da média das duas vizinhas (`MARGEM_VIZINHANCA_DB`). "Fraco" se só atinge 3 dB (`SNR_FRACO_DB`).
- Nota `detectada` se ≥ 50% dos blocos válidos passam (`FRACAO_DE_QUADROS`); `fraca` se ≥ 50% passam ao menos fraco; senão `nao`. Nota com menos de 2 blocos válidos fica `sem_janela` e sai do denominador.
- Conjunto: `inconclusivo` se menos de 5 notas têm janela, se o piso RMS passa de −35 dBFS ou se o controle voltou em 2 ou mais notas; `detectada` com 6 de 8 (em geral `⌈0,75·y⌉`); `parcial` com `detectadas + fracas ≥ ⌈y/2⌉`; senão `nao`.

### Vereditos
Só no ramo `acustico === "detectado"` e `ouviu === "sim"` (o resto da ordem de `veredito()` não muda):
- `detectada` → `tudo_ok` (a descrição passa a citar a música);
- `nao` com eco aplicado → **`inconclusivo_eco`** (o cancelamento de eco pode apagar a música, que vem uns 3 s depois dos bipes);
- `nao` sem eco → **`musica_nao_chega`** ("o bipe chegou, a música do app não: problema na síntese do app");
- `parcial` → **`musica_parcial`** (causa provável: volume baixo);
- `inconclusivo` → mantém `tudo_ok`, com uma linha de detalhe (o bipe já provou o caminho);
- `erro` (o `tocar` lançou: contexto não subiu em 1,5 s) → `musica_nao_chega`, com `erro: "contexto"`.
Cada código novo precisa das chaves `diag.veredito.*` e `diag.veredito_desc.*` nos 3 idiomas.

### Relatório `bibliotecamusical-diagnostico/2`
O conjunto de vereditos cresce, e quem lê o `/1` não conhece os códigos novos: subir para **`/2`**, com o campo novo `musica` (lista branca em `normalizar`): `resultado` (`detectada`, `parcial`, `nao`, `inconclusivo`, `pulado`, `erro`), `motivo` (`tons`, `fone`), `erro` (`contexto`, `interrompido`), `origem` (`sintetizado` ou `gravado`), `instrumento`, `transposicao`, `andamento`, `detectadas`, `validas` e `notas` (até 8, com `midi`, `nivelDb`, `snrDb` e `resultado`). Relatórios antigos guardados são lidos com `musica: null`. O tamanho não preocupa (~600 caracteres a mais, contra o teto de 40 000).

### Impacto técnico (conferido na revisão)
- **O trecho é uma constante no TS** (`TRECHO_DO_DIAGNOSTICO`, em `diagnosticoSom.ts`), **não** lido do pacote de exemplo em tempo de execução: o exemplo some quando o hinário completo está instalado (`docs/pacote-de-exemplo.md`, `hinario.rs`). Um teste vitest confere a constante contra `src-tauri/exemplo/hinario.json` (público, pode ir para o CI).
- **Tem de ser `new Sintetizador()`.** O player global (`sint`) não serve: o `tocar()` dele chama `parar()` e mataria um hino **pausado**, que o bloqueio da tela deixa passar. `reproducao.tocar` também não serve: liga a notificação e o serviço de mídia.
- **Duas adições pequenas e aditivas ao `Sintetizador`** (o karaokê não muda): `fechar()` público (hoje `descartarContexto` é privado e cada teste deixaria um `AudioContext` aberto) e `origens()` (hoje a falha do som gravado é engolida e nada diz o que tocou). Cobertas em `tests/sintetizador.test.ts`.
- **Testabilidade:** `Deps.criarPlayer()` injetável em `diagnosticoSomTeste.ts`, com player falso nos testes (o mundo falso atual não tem `createPeriodicWave` nem `createBiquadFilter`). Funções puras em `diagnosticoSom.ts`: `frequenciasDoTrecho`, `medirNota`, `juntarNotas`.
- **Cancelamento e conflitos:** registrar `player.fechar` em `abertos` **antes** do `await player.tocar`; `checar(c)` a cada leitura de 60 ms; `audivel()` parado por mais de 300 ms vira `inconclusivo` com `erro: "interrompido"`; cancelar se o estado do hino virar `"tocando"` (ou incluir `"pausado"` no bloqueio), porque a janela com o microfone ligado passa de ~3 s para ~10 s.

### Textos e privacidade
- Trocar "cerca de 5 segundos" por "cerca de 10 segundos" em `diag.explica` e `diag.aviso_mic` nos 3 idiomas, e acrescentar o passo `diag.passo.musica` ("Tocando um trecho de música… fique em silêncio") e `diag.det_musica` ("Trecho de música: {x} de {y} notas").
- A política no repositório da landing só diz que o diagnóstico "não guarda áudio, só números", sem duração: **não precisa mudar**.
- **Defeito à parte, já existente:** `sobre.privacidade` (`pt.ts:525`, idem en e es) diz que o microfone só é usado ao gravar ou ao tocar em "Ouvir" no afinador e **não cita o diagnóstico**. Corrigir junto.

### Riscos
- **Volume:** o órgão sintetizado sai uns 9 dB mais baixo que os bipes (pico perto de −15 contra −6 dBFS). **O relatório do rc29 já responde:** os bipes tiveram SNR de 50 a 64 dB, então a música deve ficar com folga. Se preciso, `volumes: [2]` (o compressor segura).
- Dois `AudioContext` ao mesmo tempo (o do microfone e o do player): funciona no Chrome (a repetição já abre dois), mas aparelhos com poucos fluxos de saída podem recusar o segundo (`erro: contexto`).
- AGC e eco ligados à força apesar do pedido: o piso medido antes da música pode não valer durante; o relatório já registra `autoGainControl`.
- O **som gravado fica de fora** na primeira versão (a primeira carga é lenta e aconteceria com o microfone ligado); se o problema real de alguém for o pacote de sons, a etapa não pega.
- **Um só aparelho para calibrar:** os limiares (6 de 8, 10 dB) são chute educado até haver relatórios de mais celulares.

### Critérios de aceitação (propostos)
- Com os tons detectados, o teste toca o trecho e informa "x de y notas"; sem os tons (ou com fone), a etapa é pulada e o relatório diz `pulado` com o motivo.
- Cancelar durante a música para o áudio, fecha o player e o microfone, e não deixa nenhuma faixa `live`.
- Hino pausado antes do teste continua pausado depois (a etapa não usa o player global).
- **Vitest (sem áudio):** a regra acima com sinais sintéticos (soma dos 3 harmônicos com ruído de −80 dBFS dá `detectada`; sem a fundamental continua `detectada`; nota deslocada de um semitom dá `nao`; ruído largo forte faz o controle voltar e dá `inconclusivo`; 3 de 8 dá `nao` e 5 de 8 dá `parcial`; blocos que atravessam a borda da nota são descartados); `frequenciasDoTrecho`; trecho igual ao `hinario.json` do exemplo; tabela de verdade do `veredito`; lista branca (`musica` com campos a mais some; `/1` antigo vira `musica: null`); executor com `criarPlayer` falso (caminho feliz, `musica_nao_chega`, `inconclusivo_eco`, cancelamento, `tocar` lançando, `audivel` parado, gate fechado).
- **e2e (Chrome com microfone falso e `--mute-audio`):** pode passar a clicar em "Rodar teste" e conferir que o fluxo termina, que o JSON tem o formato `/2` e `musica` com resultado válido, e que nenhuma faixa fica `live`. Não valida a detecção, porque a saída não volta ao microfone falso.
- **Só no aparelho:** a calibração (SNR das notas, latência real, efeito do cancelamento de eco), o tempo de partida do segundo contexto, `outputLatency` mal informado e chamada recebida no meio. O emulador tem microfone mudo: o teste para em `mic_mudo` e a etapa nem roda.

## I-58 — Diagnóstico de som, fase 2: o app grava a si mesmo e confere se detecta

- **Status:** implementada (2026-12-03), branch `feat/diagnostico-fase-2`; falta calibrar os limiares e ver no aparelho (o áudio gravado para ouvir/compartilhar, o item 6, ficou de fora)
- **Origem:** pedido do Eduardo, 2026-12-03 ("o teste era simples e ficamos de fazer uma segunda fase": tocar o beep, gravar pelo próprio microfone e ver se detecta, usando o microfone e a caixinha do celular). A ideia não tinha sido registrada antes.
- **Prioridade:** a definir

### O problema
A fase 1 do diagnóstico (Ajustes, 0.3.27; com a música da I-57 na 0.3.30) prova que o aparelho **emite** sons pela caixinha e que o microfone os **capta**: três bipes e as 8 notas do soprano, medidos por Goertzel contra o piso de ruído. É um teste simples de propósito. O que ele **não** exercita é o caminho real dos recursos que dependem do microfone: **gravar** (o `MediaRecorder` do Gravador, com o formato que o aparelho escolhe) e **detectar a altura** (o detector do Afinador e do Karaokê). Hipótese a conferir: um aparelho pode passar a fase 1 com `tudo_ok` e ainda assim falhar ao gravar ou ao afinar (formato sem suporte, filtro do microfone, permissão, sessão de áudio no iOS).

### O que se deseja
Uma segunda etapa, **só com a caixinha e o microfone do próprio celular** (nada externo), que feche o laço do jeito que a pessoa usa o app:
1. **Tocar** uma nota conhecida pela caixinha.
2. **Gravar** o que o microfone ouve pelo **mesmo caminho do Gravador** (`gravacaoMicrofone.ts`, `recorderDoGravador.ts`), no formato que o aparelho oferece.
3. **Conferir a gravação:** decodificar o arquivo e ver se a nota está lá (a mesma medida da fase 1, agora sobre o que foi gravado).
4. **Conferir a detecção:** passar a captação pelo **detector do Afinador** (`detector.ts`) e ver se ele acusa a nota certa, dentro de uma tolerância em cents.
5. **Dizer no relatório** o que falhou e onde (não tocou, não gravou, gravou mudo, gravou mas não detectou), em novos campos do relatório do diagnóstico (versão `/3`), com mensagem em pt, en e es.
6. Opcional, ficou de fora na I-57: **guardar o áudio gravado** para a pessoa ouvir e compartilhar junto com o relatório, só no aparelho e só quando ela pedir.

### Perguntas em aberto
- "Detecta" quer dizer o detector de altura do Afinador (`detector.ts`) ou só a medida Goertzel sobre o arquivo gravado? Proposta: as duas, em sequência, para separar "não gravou direito" de "gravou, mas o detector não reconhece".
- Qual nota tocar? A caixinha de um celular barato rende pouco abaixo de ~800 Hz (por isso os bipes da fase 1), e o detector é pensado para voz e instrumentos. A nota precisa servir às duas coisas; calibrar no aparelho.
- Guardar o áudio? Se sim, a pessoa decide a cada teste, e nada é enviado pelo app.
- Com **fone** ligado a caixinha não toca: a etapa se aplica, é pulada ou usa o fone como saída?
- No **iOS**, o `getUserMedia` só grava com a sessão de áudio em `play-and-record` (achado da sonda, #455): a etapa precisa definir a sessão antes de gravar e restaurá-la depois.
- Quanto tempo a mais é aceitável? A fase 1 já dura alguns segundos; esta pode ser opcional ("Teste completo").

### Impacto técnico (hipóteses)
- Reaproveitar `diagnosticoSomAudio.ts`, `diagnosticoSomExecucao.ts` e `diagnosticoSomFase.ts`, mais `gravacaoMicrofone.ts`, `recorderDoGravador.ts` e `detector.ts`; a análise pura fica em módulo próprio, testável com sinais sintéticos no Vitest.
- Nenhuma dependência nova nem rede; o áudio gravado para o teste não sai do aparelho.
- Textos novos em `src/lib/i18n/{pt,en,es}.ts`; o relatório sobe de versão sem quebrar a leitura do `/2`.
- Tezcat do código novo sem FAIL (módulos pequenos, como nas I-56 e I-57).

### Critérios de aceitação (propostos)
- Com a caixinha e o microfone normais, a etapa toca, grava e detecta a nota, e o relatório diz `tudo_ok` para o laço completo.
- Com o microfone tapado ou o volume em zero, o relatório aponta **em qual passo** o laço quebrou.
- Testes com sinais sintéticos cobrem cada veredito (não tocou, gravou mudo, gravou sem a nota, nota fora da tolerância, tudo certo).
- O áudio gravado, se guardado, nunca é enviado sem ação da pessoa.
- Calibrado em pelo menos dois aparelhos reais (o Motorola e o Redmi já usados na fase 1).

## I-48 — Registrar o nível de filtragem na gravação (em `MetaGravacao`, fora do contexto)

- **Status (ao ser feita, 2026-12-03):** implementada; os pontos abaixo foram decididos assim: a linha aparece também com o filtro **desligado** ("Sem filtro de ruído") e o nome é o de Ajustes e do Gravador (Baixo, Médio, Alto). Status anterior: anotada e **revisada** (2026-11-27, subagente Opus): o filtro a registrar é o **efetivo**, num campo próprio de `MetaGravacao`, fora do `contexto`.
- **Origem:** o responsável, 2026-11-27, ao testar o envio da gravação com contexto: "anota aí, no contexto gravar o nível de filtragem".
- **Prioridade:** a definir.

### O problema

O contexto da gravação (I-38, `contexto.ts`) diz o que tocava no fone (metrônomo ou hino), mas não diz **como o som foi captado**. Quem recebe o áudio não sabe se havia filtro de ruído, e o filtro muda o que se ouve: o Médio e o Alto são feitos para voz falada e podem abafar notas longas de instrumento e vozes em coro (`gravador.ruido_aviso`).

### O que se deseja

Guardar, **junto da gravação** (campo próprio de `MetaGravacao`, não dentro do `contexto`), o filtro de ruído que **de fato valeu** (`desligado`, `android`, `rnnoise` ou `gtcrn`, de `filtroDeRuido.ts`) e mostrá-lo como mais uma linha do texto enviado e do card, por exemplo "Filtro de ruído: desligado" ou "Filtro de ruído: Médio (RNNoise)".

### Perguntas em aberto

1. ~~Registrar também quando não há metrônomo nem hino?~~ **Resolvida pela revisão:** o `contexto` é nulo sem fone ou sem nada tocando (`contexto.ts:64-100`) e `contextoValido` só aceita `origem` metrônomo ou hino, então o filtro **não cabe dentro do contexto**; vai em `MetaGravacao` e vale para toda gravação. Resta decidir se a linha aparece também quando não há contexto.
2. Mostrar a linha também com o filtro **desligado** (é a informação de que o som está fiel), ou só quando ligado?
3. O nome na tela: o de Ajustes ("Médio", "Alto") ou o técnico (RNNoise, GTCRN)?

### Impacto técnico (hipóteses)

- `MetaGravacao` (`gravacoes.ts:10`) ganha um campo opcional `filtro` (só acrescentar; gravações antigas não o têm). **Gravar o filtro efetivo, não o escolhido:** o filtro pode falhar e a gravação seguir sem ele (`gravador.ts:252-254`, `filtroFalhou` em `Gravador.svelte:108`); registrar o escolhido mentiria. O "android" pode não se aplicar no aparelho: conferir com `track.getSettings()`.
- `linhasDoContexto` e `textoDoContexto` (ou um texto à parte, já que não há contexto sem fone) ganham a linha; chaves novas em pt, en e es. O valor vem do que o gravador aplicou ao começar, não de `preferencias`.
- O filtro vale para a gravação inteira (a escolha só vale na próxima), então não entra em `mudouDurante`.

### Critérios de aceitação (propostos)

- Uma gravação feita com cada filtro mostra a linha certa no card e no texto enviado.
- Gravações antigas continuam abrindo, sem a linha.
- Teste unitário de `contexto.ts` para o campo e para a linha, nos 3 idiomas.

---

## I-47 — Controles de mídia na notificação (miniplayer fora do app)

- **Status:** implementada (2026-12-05); a conferir no aparelho (`roadmap-pendencias.md`, seção 7).
- **Origem:** o responsável, 2026-11-27: "hoje na notificação só tem o parar; queria um miniplayer, e a partir dele navegar na música, alternar para o metrônomo, alternar para a gravação". Referências citadas: Spotify e Feishin.
- **Prioridade:** a definir.

### O problema

Com a tela bloqueada ou o app em segundo plano, a única coisa que a pessoa vê é a notificação do serviço de áudio (`ServicoAudio.kt`): o título, uma linha de estado ("tocando", "metrônomo", "gravando") e **um botão, Parar**. Não dá para pausar e continuar, ir a outra parte do hino, trocar de hino nem ver em que ponto está. O miniplayer que existe dentro do app (`.mini`) só funciona com o app aberto.

### Como isso se chama no Android

Não é só uma notificação comum: é uma **notificação de mídia** (estilo `MediaStyle`) ligada a uma **`MediaSession`**. É o que o Spotify, o YouTube Music e o Feishin usam, e ela dá de graça, no mesmo conjunto:

- os **controles na tela bloqueada** e na gaveta de notificações (play/pausa, anterior, próximo, **barra de progresso arrastável**, título, arte);
- o **player de mídia nas Configurações rápidas** (Android 11 em diante) e a escolha da saída de áudio;
- os **botões do fone** (Bluetooth e com fio), do carro e do relógio, que chegam como eventos da sessão;
- o reconhecimento do app como "tocando agora", com a categoria de transporte que o serviço já declara.

No Media3 (a biblioteca do Android para isso) o nome é `MediaSession` com `MediaSessionService`. A alternativa sem a biblioteca é o `android.media.session.MediaSession` do próprio sistema.

### O que se deseja

1. **Hino:** a notificação passa a ser de mídia, com título (número e nome do hino no idioma da interface), a parte que toca, **play/pausa**, **hino anterior e seguinte** (na ordem da lista) e **barra de progresso** que leva à parte tocada.
2. **Metrônomo:** a mesma notificação mostra o andamento e a fórmula de compasso, com play/pausa e, se couber, os botões de mais e menos 1 bpm.
3. **Gravação:** a mesma notificação mostra o tempo gravado, com **parar** (e pausar, se o Android permitir no tipo de serviço de microfone). Gravar **não é mídia**, então os controles de progresso e de hino não se aplicam.
4. **Alternar entre os três** a partir da notificação: um hino tocando e uma gravação em andamento (a gravação com o hino no fone já existe, I-38) mostram os dois estados, sem esconder o botão de parar a gravação.
5. O que a pessoa faz na notificação e o que o app mostra aberto têm de estar **sempre iguais** (uma única fonte da verdade, como na Onda 3).

### Perguntas em aberto

1. **Uma sessão ou três?** Uma `MediaSession` para o hino e o metrônomo, e uma notificação à parte (sem mídia) para a gravação, ou uma só notificação com modos?
2. **Anterior e seguinte:** na ordem da lista, entre os favoritos, ou entre os recentes? O que fazer no último hino?
3. **Barra de progresso do hino:** o hino toca por partes (introdução, vezes, final) e pode ter repetições. Mostrar o tempo total previsto ou o tempo da parte?
4. **Quem manda:** hoje o estado vive no JavaScript (`reproducao.svelte.ts`), e o Kotlin só mantém o serviço. Os botões da notificação precisam chamar o JavaScript (pela `PonteServico`) com o app em segundo plano e a WebView possivelmente suspensa.
5. **Biblioteca ou sistema:** o Media3 traz muita coisa pronta, mas aumenta o APK e as dependências; o `MediaSession` do sistema é menor e já basta para os controles.
6. **Arte:** usar o logo do app, ou a clave, como imagem do "álbum"?
7. **Fone e carro:** os botões físicos (play/pausa, próximo) devem valer? No fone com botão único, o duplo toque costuma ser "próximo".

### Impacto técnico (hipóteses)

- `ServicoAudio.kt`: trocar o `Notification.Builder` simples por um com `MediaStyle` e `setSessionToken`; manter o canal `IMPORTANCE_LOW`, a categoria de transporte e os tipos `mediaPlayback|microphone`.
- Novo caminho de volta, do Kotlin para o JavaScript (play, pausa, anterior, seguinte, buscar), pela ponte que já existe, e do JavaScript para o Kotlin (estado, posição e duração).
- Android 13 em diante: a permissão de notificações (`POST_NOTIFICATIONS`) passa a importar mais, porque a notificação vira o controle principal.
- Testes: a lógica de "qual botão aparece em cada estado" pode ficar pura e testada no Vitest; o resto só se confere no aparelho (tela bloqueada, fone, Configurações rápidas).

### Critérios de aceitação (propostos)

- Com a tela bloqueada, a notificação de um hino mostra título, play/pausa, anterior, seguinte e a barra de progresso, e cada botão funciona.
- A barra de progresso arrasta e o som e a letra vão para o ponto escolhido.
- O mesmo vale para o metrônomo (play/pausa e andamento) e para a gravação (tempo e parar).
- O estado da notificação e o do app aberto nunca divergem (testado ao pausar por um e voltar pelo outro).
- O botão do fone (play/pausa) pausa e continua o hino.
- Nada novo exige permissão além das notificações; o app continua sem rede para isso.
- A notificação aparece em pt, en e es.

---

### Decisões e o que foi feito (2026-12-05)

Já existiam antes (etapas 1 e 2): notificação `MediaStyle` com `MediaSession` do sistema, play/pausa e parar (hino e metrônomo), parar na gravação, barra de progresso arrastável do hino, botão do fone (play/pausa) e a fonte única da verdade no JavaScript. Nesta etapa entraram o **hino anterior e seguinte**, o **texto do metrônomo** e o **duplo toque do fone**.

1. **Uma sessão ou três?** Uma só `MediaSession` e uma só notificação, com botões conforme o estado (`botoesDaNotificacao`); a gravação só mostra "Parar".
2. **Anterior e seguinte:** na ordem da lista do hinário carregado (sem filtro de busca nem favoritos). No primeiro hino não há "anterior" e no último não há "seguinte": o botão some, sem dar a volta. Toca o hino todo, do começo.
3. **Barra de progresso:** a do hino todo (posição e duração previstas), como já era.
4. **Quem manda:** o JavaScript; o Kotlin só avisa (`AvisosDoServico`) e reflete.
5. **Biblioteca ou sistema:** `android.media.session.MediaSession` do sistema, sem Media3.
6. **Arte:** o logo do app (`ic_notificacao_grande`), como já era.
7. **Fone:** play/pausa e o duplo toque ("próximo", `ACTION_SKIP_TO_NEXT`) valem.
- **Metrônomo:** a segunda linha mostra "96 bpm · 4/4" (sem palavras: vale nos três idiomas); os botões de mais e menos 1 bpm **ficaram de fora** (a notificação tem no máximo 3 botões compactos e o andamento se muda no app).
- **Gravação:** só "Parar"; o tempo gravado não aparece na notificação (decidido por simplicidade: exigiria atualizar a notificação a cada segundo), nem "pausar".
- **Código:** `src/lib/midiaVizinhos.ts` (puro, `tests/midiaVizinhos.test.ts`), `EstadoDaMidia.kt` (botões por estado), `PonteServico.kt` (`navegacao`, `textoDoMetronomo`), textos em pt/en/es (`strings.xml`). Sem permissão nova.

---

## I-46 — Créditos do pacote de exemplo em Ajustes

- **Status:** **implementada** (2026-12-06; PR desta ideia).
- **Origem:** o assistente, 2026-11-27: a procedência dos 5 hinos (Mutopia Project e Wikisource) está só em `licencas-de-terceiros.md`, não no app.
- **Prioridade:** baixa (domínio público não exige crédito).

### O que se deseja

Uma linha em Ajustes, "Créditos e licenças" (`src/lib/licencas.ts`), citando o Mutopia Project (digitadores Steve Dunlop e Peter Chubb) e as edições das letras, com o link da página de cada peça. Decisão do responsável: vale como cortesia?

### O que foi feito (2026-12-06)

- Dois créditos novos em `src/lib/licencas.ts`: **Mutopia Project** (Steve Dunlop, hinos 1 a 4; Peter Chubb, hino 5) e **Wikisource** (as edições das letras de Luther, Mohr, Heber, Newton e Schiller), cada um com o link da página das 5 peças (`paginas`), tipo de texto `dominio` e o rótulo traduzido "Domínio público".
- **Vale como cortesia, não como obrigação**: o domínio público não exige crédito (decisão registrada aqui). A harmonização em quatro vozes de cada edição não tem autor confirmado: o crédito diz "não confirmado" e não a atribui a ninguém.
- `tests/licencas.test.ts` confere que cada página e cada digitador citados estão em `docs/licencas-de-terceiros.md`, que os links são https e que os textos existem em pt, en e es.


# Movidas de `roadmap-ideas.md` em 2026-12-06 (texto original, com a seção "Implementada" no fim)

## I-43 — Explicações atrás do ⓘ no Gravador e no Afinador

- **Status:** anotada (2026-11-26).
- **Origem:** o responsável, 2026-11-26, depois de ver o ⓘ de Ajustes → Conteúdo e o de Saída de áudio: "cabe fazer o ⓘ com a informação" nos outros lugares com texto fixo.
- **Prioridade:** baixa.

### O problema

Alguns cartões mostram sempre parágrafos que só servem a quem quer entender o porquê. Em Ajustes → Conteúdo e em Saída de áudio isso já foi para trás de um botão ⓘ (`button.info`, com `aria-expanded`), que deixa a tela limpa e a explicação a um toque.

### O que se deseja

Usar o mesmo botão ⓘ nestes lugares, sem esconder o que a pessoa precisa ver (erros, avisos de permissão, "Microfone ligado. Nada é gravado."):

1. **Gravador, Reduzir ruído:** o aviso de que Médio e Alto são feitos para voz falada e podem abafar notas longas de instrumento (`gravador.ruido_aviso`) e a linha técnica (RNNoise, GTCRN, `gravador.ruido_tec_*`) ficam atrás de um ⓘ.
2. **Afinador, temporizador:** "Vale para o tom de referência e para outra nota." (`afinador.temporizador_vale`) atrás de um ⓘ ao lado de "Parar sozinho depois de:".
3. **Afinador, som real (concerto):** `afinador.som_real` atrás de um ⓘ no instrumento que transpõe.

Fora da proposta: Ajustes → Sobre (a pessoa já abre a seção para ler), o aviso do hinário de exemplo, os erros (`*.erro_*`) e o texto do Alto contraste.

### Textos já removidos em PRs anteriores (para rever junto)

Levantados em 2026-11-26 no histórico do git (`src/lib/i18n/pt.ts`, últimos 200 commits que tocaram o arquivo), só as chaves **apagadas por inteiro** e com 60 caracteres ou mais. Texto encurtado ou reescrito não aparece aqui. Ao mexer neste assunto, decidir um a um se volta atrás de um ⓘ, se fica de fora de propósito ou se já está dito em outro lugar (por exemplo, no Sobre).

| Saiu em | Chave | Texto (pt) | Onde ficava |
|---|---|---|---|
| #327 | `gravarhino.sem_fone` | Sem fone de ouvido o hino não toca junto: o som do alto-falante entraria na gravação: conecte um fone para tocar e gravar. Para gravar sem o hino, use o botão de troca rápida, que leva ao Gravador. | Ouvir, linha **visível** embaixo do círculo de gravar, sem fone (o círculo agora fica desligado e o toque nele faz o botão de troca rápida piscar). **Segue só para o leitor de tela** (`so-leitor`, ligada ao círculo por `aria-describedby`) |
| #328 | `gravarmetro.sem_fone` | Sem fone de ouvido o clique do metrônomo entraria na gravação: conecte um fone para gravar com ele. Para gravar sem o clique, use o botão de troca rápida, que leva ao Gravador. | Metrônomo, linha **visível** embaixo do círculo de gravar, sem fone. **Segue só para o leitor de tela** (`so-leitor`, ligada ao círculo por `aria-describedby`) |
| #327 | `player.parar_para_alterar` | Pause ou pare a reprodução para alterar andamento, tom e instrumentos. | Ouvir, linha **visível** embaixo da barra de progresso, com o hino tocando (segue só para o leitor de tela) |
| #327 | `player.mudancas_ao_continuar` | Andamento, tom e instrumentos podem ser alterados agora. As mudanças valem quando você continuar. | Ouvir, linha **visível** embaixo da barra de progresso, com o hino pausado (segue só para o leitor de tela) |
| #192 | `gravador.privacidade` | As gravações ficam só neste aparelho, guardadas no app, até você apagá-las. | Gravador, aviso fixo |
| #188 | `afinador.privacidade` | O microfone só abre quando você toca em Ouvir. Nada é gravado nem sai do aparelho. | Afinador |
| #188 | `afinador.inst_concerto` | Concerto, som real (voz, trombone, bombardino em clave de fá, tuba, órgão, cordas) | Afinador, lista de instrumentos |
| #183 | `gravador.reduzir_ruido_dica` | Usa o filtro do aparelho. Pode abafar notas longas de instrumento e vozes em coro: ouça a gravação antes de enviar. Vale na próxima gravação. | Gravador, Reduzir ruído |
| #117 | `metronomo.explica` | Um clique regular para estudar no tempo. Ele continua com a tela bloqueada e só para quando você tocar em Parar. | Metrônomo, abertura |
| #117 | `afinador.explica` | Toque uma nota de referência para afinar de ouvido. O som para ao sair desta aba. | Afinador, abertura |
| #117 | `gravador.explica` | Grave a sua voz ou o seu instrumento e ouça depois. As gravações ficam guardadas no app, só neste aparelho. No Android, a gravação em andamento segue ao trocar… | Gravador, abertura |
| #112 | `metronomo.status_on_um` | Metrônomo ligado: {bpm} batidas por minuto, 1 tempo por compasso. | Metrônomo, aviso para leitor de tela |
| #110 | `gravador.explica` (versão anterior) | …As gravações ficam guardadas no app, só neste aparelho. A gravação em andamento para ao sair desta aba. | Gravador, abertura |
| #74 | `gravador.explica` (versão anterior) | Grave a sua voz ou o seu instrumento para ouvir depois. Nada sai do aparelho. A gravação para ao sair desta aba. | Gravador, abertura |
| #74 | `gravador.privacidade` (versão anterior) | A gravação fica só neste aparelho e some ao descartá-la ou fechar o app. | Gravador |
| #53 | `sons.nivelar_ajuda` | Iguala o volume de cada nota dos instrumentos gravados, para as vozes se encaixarem. Vale na próxima vez que tocar. | Sons gravados (o nivelador foi removido) |
| #16 | `creditos.uso.fluidr3` | Banco de sons cujas gravações foram medidas para melhorar os instrumentos sintetizados. | Créditos |
| #11 | `creditos.uso.soundfonts` | Amostras do FluidR3 já convertidas em MP3, baixadas no pacote de sons. | Créditos |
| (antigo) | `app.aviso` | App não oficial, sem vínculo com a Congregação Cristã no Brasil. | Sobre (hoje o aviso tem outra forma) |
| (antigo) | `vez.dica` | A última vez termina de forma diferente (o final). No hino todo há uma pausa de 2 segundos entre as partes. | Player, vezes da letra |

Os de **privacidade** e de **microfone** (`gravador.privacidade`, `afinador.privacidade`) são os que mais valem rever: dizem o que o app faz com o áudio, e hoje isso só aparece no Sobre.

<details>
<summary>Lista completa: todas as 204 chaves de texto apagadas por inteiro na história do repositório (2026-11-26)</summary>

Levantada no histórico inteiro do git (`src/lib/i18n/`, 596 commits da `main`) e conferida com as PRs do GitHub (`gh pr list`). Entram todas as chaves que existiram e não existem mais (nem com o mesmo texto em outra chave). Muitas são rótulos curtos de telas que mudaram; as de explicação são as que interessam a este assunto. Uma chave que aparece em mais de uma linha teve versões diferentes.

| Data | Saiu em | Chave | Texto (pt) |
|---|---|---|---|
| 2026-11-26 | #223 | `letra.justificar` | Justify |
| 2026-11-26 | #223 | `letra.justificar` | Justificar |
| 2026-11-26 | #215 | `ajustes.confirmar_remocao` | Remove |
| 2026-11-26 | #215 | `ajustes.confirmar_remocao` | Quitar |
| 2026-11-26 | #214 | `gravador.apagar_todas_mesmo` | ¿Borrar de verdad las {n}? |
| 2026-11-26 | #214 | `gravador.apagar_todas_mesmo` | Really delete all {n}? |
| 2026-11-26 | #192 | `gravador.privacidade` | Recordings stay only on this device, saved in the app, until you delete them. |
| 2026-11-26 | #192 | `gravador.privacidade` | Las grabaciones quedan solo en este dispositivo, guardadas en la app, hasta que las borre. |
| 2026-11-26 | #192 | `gravador.privacidade` | As gravações ficam só neste aparelho, guardadas no app, até você apagá-las. |
| 2026-11-25 | #188 | `afinador.privacidade` | The microphone only opens when you tap Listen. Nothing is recorded or leaves the device. |
| 2026-11-25 | #188 | `afinador.privacidade` | O microfone só abre quando você toca em Ouvir. Nada é gravado nem sai do aparelho. |
| 2026-11-25 | #188 | `afinador.privacidade` | El micrófono solo se abre cuando tocas Escuchar. No se graba nada ni sale del dispositivo. |
| 2026-11-25 | #188 | `afinador.inst_si_bemol` | Si♭ (trompete, clarinete, sax soprano) |
| 2026-11-25 | #188 | `afinador.inst_si_bemol` | Si♭ (trompeta, clarinete, saxo soprano) |
| 2026-11-25 | #188 | `afinador.inst_si_bemol` | B♭ (trumpet, clarinet, soprano sax) |
| 2026-11-25 | #188 | `afinador.inst_mi_bemol` | Mi♭ (saxo alto, genis) |
| 2026-11-25 | #188 | `afinador.inst_mi_bemol` | Mi♭ (sax alto, genis) |
| 2026-11-25 | #188 | `afinador.inst_mi_bemol` | E♭ (alto sax, genis) |
| 2026-11-25 | #188 | `afinador.inst_fa` | Fá (trompa) |
| 2026-11-25 | #188 | `afinador.inst_fa` | Fa (trompa) |
| 2026-11-25 | #188 | `afinador.inst_fa` | F (horn) |
| 2026-11-25 | #188 | `afinador.inst_concerto` | Concierto, sonido real (voz, trombón, bombardino en clave de fa, tuba, órgano, cuerdas) |
| 2026-11-25 | #188 | `afinador.inst_concerto` | Concerto, som real (voz, trombone, bombardino em clave de fá, tuba, órgão, cordas) |
| 2026-11-25 | #188 | `afinador.inst_concerto` | Concert pitch, real sound (voice, trombone, bass-clef euphonium, tuba, organ, strings) |
| 2026-11-25 | #183 | `gravador.reduzir_ruido_dica` | Uses the device's own filter. It can muffle long instrument notes and choir voices: listen to the recording before sending it. Applies to the next recording. |
| 2026-11-25 | #183 | `gravador.reduzir_ruido_dica` | Usa o filtro do aparelho. Pode abafar notas longas de instrumento e vozes em coro: ouça a gravação antes de enviar. Vale na próxima gravação. |
| 2026-11-25 | #183 | `gravador.reduzir_ruido_dica` | Usa el filtro del propio dispositivo. Puede apagar notas largas de instrumento y voces en coro: escucha la grabación antes de enviarla. Vale para la próxima grabación. |
| 2026-11-25 | #183 | `gravador.carregando_mais` | Loading more recordings… |
| 2026-11-25 | #183 | `gravador.carregando_mais` | Carregando mais gravações… |
| 2026-11-25 | #183 | `gravador.carregando_mais` | Cargando más grabaciones… |
| 2026-11-25 | #168 | `player.restaurar_andamento` | Restore {n} bpm |
| 2026-11-25 | #168 | `player.restaurar_andamento` | Restaurar {n} bpm |
| 2026-11-25 | #168 | `player.restaurar_andamento` | Restablecer {n} bpm |
| 2026-11-22 | 06f149c | `gravador.formato_webm` | Send as .webm (works in more places) |
| 2026-11-22 | 06f149c | `gravador.formato_webm` | Enviar como .webm (funciona en más lugares) |
| 2026-11-22 | 06f149c | `gravador.formato_webm` | Enviar como .webm (funciona em mais lugares) |
| 2026-11-22 | 06f149c | `gravador.formato_weba` | Send as .weba (audio only) |
| 2026-11-22 | 06f149c | `gravador.formato_weba` | Enviar como .weba (só áudio) |
| 2026-11-22 | 06f149c | `gravador.formato_weba` | Enviar como .weba (solo audio) |
| 2026-11-22 | 06f149c | `gravador.formato` | Formato do arquivo enviado |
| 2026-11-22 | 06f149c | `gravador.formato` | Formato del archivo enviado |
| 2026-11-22 | 06f149c | `gravador.formato` | Format of the file sent |
| 2026-11-21 | e0dd68a | `metronomo.status_on_um` | Metrônomo ligado: {bpm} batidas por minuto, 1 tempo por compasso. |
| 2026-11-21 | e0dd68a | `metronomo.status_on_um` | Metrónomo encendido: {bpm} pulsos por minuto, 1 tiempo por compás. |
| 2026-11-21 | e0dd68a | `metronomo.status_on_um` | Metronome on: {bpm} beats per minute, 1 beat per bar. |
| 2026-11-21 | e0dd68a | `metronomo.recente_um` | {bpm} bpm · 1 tiempo |
| 2026-11-21 | e0dd68a | `metronomo.recente_um` | {bpm} bpm · 1 tempo |
| 2026-11-21 | e0dd68a | `metronomo.recente_um` | {bpm} bpm · 1 beat |
| 2026-11-21 | e0dd68a | `metronomo.compasso_um` | 1 tiempo |
| 2026-11-21 | e0dd68a | `metronomo.compasso_um` | 1 tempo |
| 2026-11-21 | e0dd68a | `metronomo.compasso_um` | 1 beat |
| 2026-11-21 | a3bcc30 | `metronomo.explica` | Un clic regular para estudiar a tiempo. Sigue con la pantalla bloqueada y solo se detiene cuando tocas Detener. |
| 2026-11-21 | a3bcc30 | `metronomo.explica` | Um clique regular para estudar no tempo. Ele continua com a tela bloqueada e só para quando você tocar em Parar. |
| 2026-11-21 | a3bcc30 | `metronomo.explica` | A steady click to practise in time. It keeps going with the screen locked and only stops when you tap Stop. |
| 2026-11-21 | a3bcc30 | `gravador.explica` | Record your voice or instrument and listen later. Recordings are saved in the app, only on this device. On Android, a recording in progress keeps going when you switch tabs; when you leave the home screen it stops and is saved. In the browser, it stops when you leave this tab. |
| 2026-11-21 | a3bcc30 | `gravador.explica` | Grave a sua voz ou o seu instrumento e ouça depois. As gravações ficam guardadas no app, só neste aparelho. No Android, a gravação em andamento segue ao trocar de aba; ao sair da tela inicial, ela para e é guardada. No navegador, ela para ao sair desta aba. |
| 2026-11-21 | a3bcc30 | `gravador.explica` | Grabe su voz o su instrumento y escúchelo después. Las grabaciones se guardan en la app, solo en este dispositivo. En Android, la grabación en curso sigue al cambiar de pestaña; al salir de la pantalla de inicio se detiene y se guarda. En el navegador, se detiene al salir de esta pestaña. |
| 2026-11-21 | a3bcc30 | `afinador.explica` | Toque uma nota de referência para afinar de ouvido. O som para ao sair desta aba. |
| 2026-11-21 | a3bcc30 | `afinador.explica` | Toca una nota de referencia para afinar de oído. El sonido se detiene al salir de esta pestaña. |
| 2026-11-21 | a3bcc30 | `afinador.explica` | Play a reference note to tune by ear. The sound stops when you leave this tab. |
| 2026-11-21 | 2fd252c | `importar.remover` | Remover importação |
| 2026-11-21 | 2fd252c | `importar.remover` | Remove import |
| 2026-11-21 | 2fd252c | `importar.remover` | Quitar importación |
| 2026-11-21 | 2fd252c | `importar.ok` | Imported: {total} from “{nome}”. |
| 2026-11-21 | 2fd252c | `importar.ok` | Importado: {total} de “{nome}”. |
| 2026-11-21 | 2fd252c | `importar.erro` | Não foi possível importar: {erro} |
| 2026-11-21 | 2fd252c | `importar.erro` | No se pudo importar: {erro} |
| 2026-11-21 | 2fd252c | `importar.erro` | Could not import: {erro} |
| 2026-11-21 | 2fd252c | `importar.botao` | Importar hinário |
| 2026-11-21 | 2fd252c | `importar.botao` | Importar himnario |
| 2026-11-21 | 2fd252c | `importar.botao` | Import hymnal |
| 2026-11-21 | 1d6acdc | `afinador.la` | Lá 440 Hz |
| 2026-11-21 | 1d6acdc | `afinador.la` | La 440 Hz |
| 2026-11-21 | 1d6acdc | `afinador.la` | A 440 Hz |
| 2026-11-20 | #109 | `gravador.explica` | Record your voice or instrument and listen later. Recordings are saved in the app, only on this device. A recording in progress stops when you leave this tab. |
| 2026-11-20 | #109 | `gravador.explica` | Grave a sua voz ou o seu instrumento e ouça depois. As gravações ficam guardadas no app, só neste aparelho. A gravação em andamento para ao sair desta aba. |
| 2026-11-20 | #109 | `gravador.explica` | Grabe su voz o su instrumento y escúchelo después. Las grabaciones se guardan en la app, solo en este dispositivo. La grabación en curso se detiene al salir de esta pestaña. |
| 2026-11-17 | fb004ef | `gravador.privacidade` | The recording stays only on this device and goes away when you discard it or close the app. |
| 2026-11-17 | fb004ef | `gravador.privacidade` | La grabación queda solo en este dispositivo y desaparece al descartarla o cerrar la app. |
| 2026-11-17 | fb004ef | `gravador.privacidade` | A gravação fica só neste aparelho e some ao descartá-la ou fechar o app. |
| 2026-11-17 | fb004ef | `gravador.explica` | Record your voice or instrument to listen to later. Nothing leaves the device. The recording stops when you leave this tab. |
| 2026-11-17 | fb004ef | `gravador.explica` | Grave a sua voz ou o seu instrumento para ouvir depois. Nada sai do aparelho. A gravação para ao sair desta aba. |
| 2026-11-17 | fb004ef | `gravador.explica` | Grabe su voz o su instrumento para escucharlo después. Nada sale del dispositivo. La grabación se detiene al salir de esta pestaña. |
| 2026-11-17 | ecb50f3 | `player.duracao_tudo` | Whole hymn: {tempo} |
| 2026-11-17 | ecb50f3 | `player.duracao_tudo` | Hino todo: {tempo} |
| 2026-11-17 | ecb50f3 | `player.duracao_tudo` | Himno completo: {tempo} |
| 2026-11-17 | 2a72e56 | `afinador.volume` | Volumen |
| 2026-11-17 | 2a72e56 | `afinador.volume` | Volume |
| 2026-11-17 | 2a677f9 | `ajustes.fonte_atual` | Current content: {nome} ({total}) |
| 2026-11-17 | 2a677f9 | `ajustes.fonte_atual` | Conteúdo atual: {nome} ({total}) |
| 2026-11-17 | 2a677f9 | `ajustes.fonte_atual` | Contenido actual: {nome} ({total}) |
| 2026-11-17 | 2a677f9 | `ajustes.biblioteca` | Library |
| 2026-11-16 | f5b88ac | `sons.nivelar_ligado` | On |
| 2026-11-16 | f5b88ac | `sons.nivelar_ligado` | Activado |
| 2026-11-16 | f5b88ac | `sons.nivelar_desligado` | Off |
| 2026-11-16 | f5b88ac | `sons.nivelar_desligado` | Desactivado |
| 2026-11-16 | f5b88ac | `sons.nivelar_ajuda` | Iguala o volume de cada nota dos instrumentos gravados, para as vozes se encaixarem. Vale na próxima vez que tocar. |
| 2026-11-16 | f5b88ac | `sons.nivelar_ajuda` | Iguala el volumen de cada nota de los instrumentos grabados para que las voces encajen. Se aplica la próxima vez que toques. |
| 2026-11-16 | f5b88ac | `sons.nivelar_ajuda` | Evens out the volume of each note of the recorded instruments so the voices blend. Applies the next time you play. |
| 2026-11-16 | f5b88ac | `sons.nivelar` | Nivelar las notas |
| 2026-11-16 | f5b88ac | `sons.nivelar` | Nivelar as notas |
| 2026-11-16 | f5b88ac | `sons.nivelar` | Even out the notes |
| 2026-11-16 | d8321a3 | `importar.recusadas` | Scores that were not imported: {total} (hymns {lista}). First reason: {motivo} |
| 2026-11-16 | d8321a3 | `importar.recusadas` | Partituras que no entraron: {total} (himnos {lista}). Primer motivo: {motivo} |
| 2026-11-16 | d8321a3 | `importar.ok_partituras` | Imported: {total} from “{nome}”, with {partituras}. |
| 2026-11-16 | d8321a3 | `importar.ok_partituras` | Importado: {total} de “{nome}”, con {partituras}. |
| 2026-11-16 | d8321a3 | `importar.ok_partituras` | Importado: {total} de “{nome}”, com {partituras}. |
| 2026-11-16 | d8321a3 | `erro.rust.zip_sem_json` | The package does not have the hinario.json file. |
| 2026-11-16 | d8321a3 | `erro.rust.zip_sem_json` | O pacote não tem o arquivo hinario.json. |
| 2026-11-16 | d8321a3 | `erro.rust.zip_sem_json` | El paquete no tiene el archivo hinario.json. |
| 2026-11-15 | 3fa27c1 | `creditos.uso.soundfonts` | Muestras de FluidR3 ya convertidas a MP3, descargadas en el paquete de sonidos. |
| 2026-11-15 | 3fa27c1 | `creditos.uso.soundfonts` | FluidR3 samples already converted to MP3, downloaded in the sound pack. |
| 2026-11-15 | 3fa27c1 | `creditos.uso.soundfonts` | Amostras do FluidR3 já convertidas em MP3, baixadas no pacote de sons. |
| 2026-11-15 | 3fa27c1 | `creditos.uso.fluidr3` | Sound bank the instrument recordings come from (recorded sounds). |
| 2026-11-15 | 3fa27c1 | `creditos.uso.fluidr3` | Banco de sonidos de donde vienen las grabaciones de los instrumentos (sonidos grabados). |
| 2026-11-15 | 0aaa2e4 | `creditos.uso.soundfonts` | Muestras de FluidR3 en MP3, usadas solo en esas mediciones. |
| 2026-11-15 | 0aaa2e4 | `creditos.uso.soundfonts` | FluidR3 samples in MP3, used only for those measurements. |
| 2026-11-15 | 0aaa2e4 | `creditos.uso.soundfonts` | Amostras do FluidR3 em MP3, usadas só nessas medições. |
| 2026-11-15 | 0aaa2e4 | `creditos.uso.fluidr3` | Sound bank whose recordings were measured to improve the synthesized instruments. |
| 2026-11-15 | 0aaa2e4 | `creditos.uso.fluidr3` | Banco de sons cujas gravações foram medidas para melhorar os instrumentos sintetizados. |
| 2026-11-15 | 0aaa2e4 | `creditos.uso.fluidr3` | Banco de sonidos cuyas grabaciones se midieron para mejorar los instrumentos sintetizados. |
| 2026-11-14 | f4aaf89 | `player.tocar` | ▶ Tocar |
| 2026-11-14 | f4aaf89 | `player.tocar` | ▶ Reproducir |
| 2026-11-14 | f4aaf89 | `player.tocar` | ▶ Play |
| 2026-11-14 | f4aaf89 | `player.parar` | ■ Stop |
| 2026-11-14 | f4aaf89 | `player.parar` | ■ Parar |
| 2026-11-14 | f4aaf89 | `player.parar` | ■ Detener |
| 2026-11-14 | f4aaf89 | `player.andamento` | Tempo: {bpm} bpm |
| 2026-11-14 | eec9cc4 | `vez.dica` | ⚑ The last time ends differently (the final). The whole hymn has a 2-second pause between parts. |
| 2026-11-14 | eec9cc4 | `vez.dica` | ⚑ La última vez termina distinto (el final). En el himno completo hay una pausa de 2 segundos entre las partes. |
| 2026-11-14 | eec9cc4 | `vez.dica` | ⚑ A última vez termina de forma diferente (o final). No hino todo há uma pausa de 2 segundos entre as partes. |
| 2026-11-14 | d7e53ae | `vez.dica_pausa` | The whole hymn has a 2-second pause between parts. |
| 2026-11-14 | d7e53ae | `vez.dica_pausa` | Entre las partes del himno completo hay una pausa de 2 segundos. |
| 2026-11-14 | d7e53ae | `vez.dica_pausa` | Entre as partes do hino todo há uma pausa de 2 segundos. |
| 2026-11-14 | d7e53ae | `vez.dica` | The last time ends differently (the final). The whole hymn has a 2-second pause between parts. |
| 2026-11-14 | d7e53ae | `vez.dica` | La última vez termina distinto (el final). En el himno completo hay una pausa de 2 segundos entre las partes. |
| 2026-11-14 | d7e53ae | `vez.dica` | A última vez termina de forma diferente (o final). No hino todo há uma pausa de 2 segundos entre as partes. |
| 2026-11-14 | beec51b | `importar.remover` | Remover conteúdo importado |
| 2026-11-14 | beec51b | `importar.remover` | Remove imported content |
| 2026-11-14 | beec51b | `importar.remover` | Quitar contenido importado |
| 2026-11-14 | beec51b | `importar.botao` | Importar hinário (.json) |
| 2026-11-14 | beec51b | `importar.botao` | Importar himnario (.json) |
| 2026-11-14 | beec51b | `importar.botao` | Import hymnal (.json) |
| 2026-11-14 | aed267d | `player.silenciar` | Silenciar {voz} |
| 2026-11-14 | aed267d | `player.silenciar` | Mute {voz} |
| 2026-11-14 | aed267d | `player.ativar` | Unmute {voz} |
| 2026-11-14 | aed267d | `player.ativar` | Ativar {voz} |
| 2026-11-14 | aed267d | `player.ativar` | Activar {voz} |
| 2026-11-14 | 96a9b1a | `lista.vazio` | No se encontró ningún himno. |
| 2026-11-14 | 96a9b1a | `lista.vazio` | No hymns found. |
| 2026-11-14 | 96a9b1a | `lista.vazio` | Nenhum hino encontrado. |
| 2026-11-14 | 96a9b1a | `lista.exemplo` | sample package |
| 2026-11-14 | 96a9b1a | `lista.exemplo` | paquete de ejemplo |
| 2026-11-14 | 96a9b1a | `lista.exemplo` | pacote de exemplo |
| 2026-11-14 | 96a9b1a | `importar.confirmar` | Confirmar remoção |
| 2026-11-14 | 96a9b1a | `importar.confirmar` | Confirmar eliminación |
| 2026-11-14 | 96a9b1a | `importar.confirmar` | Confirm removal |
| 2026-11-14 | 96a9b1a | `hino.voltar` | ← Volver |
| 2026-11-14 | 96a9b1a | `hino.voltar` | ← Voltar |
| 2026-11-14 | 96a9b1a | `hino.voltar` | ← Back |
| 2026-11-14 | 96a9b1a | `app.idioma` | Language |
| 2026-11-14 | 96a9b1a | `app.idioma` | Idioma |
| 2026-11-14 | 8121a5b | `inst.real_orgao_palheta` | Órgão de palhetas gravado (teste) |
| 2026-11-14 | 8121a5b | `inst.real_orgao_palheta` | Recorded reed organ (test) |
| 2026-11-14 | 8121a5b | `inst.real_orgao_palheta` | Armonio grabado (prueba) |
| 2026-11-14 | 8121a5b | `inst.real_orgao` | Órgão gravado (teste) |
| 2026-11-14 | 8121a5b | `inst.real_orgao` | Órgano grabado (prueba) |
| 2026-11-14 | 8121a5b | `inst.real_orgao` | Recorded organ (test) |
| 2026-11-14 | 8121a5b | `grupo.reais` | Sons gravados (teste) |
| 2026-11-14 | 8121a5b | `grupo.reais` | Sonidos grabados (prueba) |
| 2026-11-14 | 8121a5b | `grupo.reais` | Recorded sounds (test) |
| 2026-11-14 | 7352f99 | `vez.dica` | The last time is the one that ends differently (the final). |
| 2026-11-14 | 7352f99 | `vez.dica` | La última vez es la que termina distinto (el final). |
| 2026-11-14 | 7352f99 | `vez.dica` | A última vez é a que termina de forma diferente (o final). |
| 2026-11-14 | 61ae09b | `player.semitons` | {n} semitonos |
| 2026-11-14 | 61ae09b | `player.semitons` | {n} semitones |
| 2026-11-14 | 61ae09b | `importar.ok` | Imported: {n} hymns from “{nome}”. |
| 2026-11-14 | 61ae09b | `importar.ok` | Importado: {n} hinos de “{nome}”. |
| 2026-11-14 | 61ae09b | `importar.ok` | Importado: {n} himnos de “{nome}”. |
| 2026-11-14 | 61ae09b | `ajustes.fonte_atual` | Current content: {nome} ({n} hymns) |
| 2026-11-14 | 61ae09b | `ajustes.fonte_atual` | Conteúdo atual: {nome} ({n} hinos) |
| 2026-11-14 | 61ae09b | `ajustes.fonte_atual` | Contenido actual: {nome} ({n} himnos) |
| 2026-11-14 | 380f5dc | `plural.passadas.um` | {n} passada |
| 2026-11-14 | 380f5dc | `plural.passadas.um` | {n} pass |
| 2026-11-14 | 380f5dc | `plural.passadas.um` | {n} pasada |
| 2026-11-14 | 380f5dc | `plural.passadas.outros` | {n} passes |
| 2026-11-14 | 380f5dc | `plural.passadas.outros` | {n} passadas |
| 2026-11-14 | 380f5dc | `plural.passadas.outros` | {n} pasadas |
| 2026-11-14 | 380f5dc | `player.passadas_rotulo` | Passes |
| 2026-11-14 | 380f5dc | `player.passadas_rotulo` | Passadas |
| 2026-11-14 | 380f5dc | `player.passadas_rotulo` | Pasadas |
| 2026-11-14 | 380f5dc | `player.com_final_dica` | The last pass plays the hymn's ending. |
| 2026-11-14 | 380f5dc | `player.com_final_dica` | La última pasada toca el final del himno. |
| 2026-11-14 | 380f5dc | `player.com_final_dica` | A última passada toca o final do hino. |
| 2026-11-14 | 380f5dc | `player.com_final` | Terminar con el final |
| 2026-11-14 | 380f5dc | `player.com_final` | Terminar com o final |
| 2026-11-14 | 380f5dc | `player.com_final` | End with the final |
| 2026-11-14 | 380f5dc | `estado.ligado` | On |
| 2026-11-14 | 380f5dc | `estado.ligado` | Activado |
| 2026-11-14 | 380f5dc | `estado.desligado` | Off |
| 2026-11-14 | 380f5dc | `estado.desligado` | Desactivado |
| 2026-11-14 | 0c09fd3 | `app.aviso` | Unofficial app, not affiliated with the Christian Congregation in Brazil. |
| 2026-11-14 | 0c09fd3 | `app.aviso` | App não oficial, sem vínculo com a Congregação Cristã no Brasil. |
| 2026-11-14 | 0c09fd3 | `app.aviso` | App no oficial, sin vínculo con la Congregación Cristiana en Brasil. |

</details>


### Perguntas em aberto

1. O aviso do Médio e Alto deve aparecer sozinho quando um deles é escolhido (como hoje) **e** ter o ⓘ, ou só o ⓘ?
2. Extrair o botão para um componente (`BotaoInfo.svelte`) antes de usar em mais de dois lugares?

### Critérios de aceitação (propostos)

- O ⓘ tem alvo de pelo menos 2,75 rem, `aria-expanded` e `aria-label` traduzidos em pt, en e es.
- Fechado por padrão; `aria-controls` só quando aberto.
- Nenhum erro nem aviso de permissão fica escondido.
- O e2e abre e fecha cada ⓘ.

### Implementada (2026-12-06)

- **Feito:** o botão ⓘ virou o componente `src/lib/BotaoInfo.svelte` (resposta à pergunta 2: extraído, pois passou de dois lugares), usado no Gravador (`RuidoGravador.svelte`: `gravador.ruido_tec_*` e `gravador.ruido_aviso`, fora do `fieldset` para o ⓘ não travar durante a gravação nem entrar no nome do grupo) e no Afinador (`afinador.temporizador_vale` ao lado de "Parar sozinho depois de:"; `afinador.som_real` atrás de um ⓘ numa linha nova, `afinador.som_real_rotulo`, que só existe no instrumento que transpõe). Rótulo do botão: `ajustes.explicacao` (pt, en, es). Fechado por padrão; `aria-controls` só aberto. Os dois ⓘ de Ajustes (`ajustes/+page.svelte`, `CartaoSaida.svelte`) seguem com a marcação própria, sem mudança.
- **Não escondido:** erros, avisos de permissão e "Microfone ligado. Nada é gravado.".
- **Testes:** `tests/botaoInfo.test.ts` (estrutura e rótulos) e o e2e (`tests/e2e/karaoke.mjs`: o ⓘ do Reduzir ruído abre a explicação; o som real é conferido pela linha do ⓘ).
- **Decisão sobre os "Textos já removidos" (um a um): nenhum volta atrás de um ⓘ.** `gravarhino.sem_fone`, `gravarmetro.sem_fone`, `player.parar_para_alterar` e `player.mudancas_ao_continuar` seguem só para o leitor de tela (a tela já diz com o círculo desligado e com o botão de troca rápida piscando). `gravador.privacidade`, `afinador.privacidade`, `gravador.reduzir_ruido_dica`, `afinador.inst_concerto` e os `*.explica` das abas ficam de fora: o microfone ligado já diz "Nada é gravado." e o Sobre diz o que o app faz com o áudio; o resto é repetição do que as telas já mostram. Os demais (créditos, `vez.dica`, `app.aviso`, etc.) eram de telas que mudaram.

---

---

## I-50 — Faixa "afinado" maior e com cor por proximidade, no "Qual nota é essa?"

- **Status:** rascunho **revisado** (2026-11-27, subagente Opus; correções incorporadas abaixo); as **cores foram aprovadas** pelo responsável. **Extensão em 2026-12-05** (escala ampliada no centro, altura de 1,8 rem e marcas), **revisada** (subagente Opus, 2026-12-05; correções incorporadas abaixo).
- **Origem:** o responsável, 2026-11-27: "o retângulo central podia ser ligeiramente maior e um pouco mais alto que a bola, e quando estivermos dentro dele ele pode mudar de cor, levemente esverdeado; quando fora, mais próximo, levemente alaranjado; perto das extremidades fica como é hoje".
- **Prioridade:** baixa a média (acabamento do medidor).

### O problema

No medidor do "Qual nota é essa?" (`QualNota.svelte`), a faixa "afinado" é uma caixa de 1 rem de altura (±5 cents, 10% da trilha) e a bola tem 1,5 rem: **a bola cobre a faixa justamente quando a pessoa acerta**, e o único sinal de "acertei" é a palavra "Afinado" e a posição. A cor não ajuda a ver, de relance, se está longe, perto ou dentro.

### O que se deseja

1. A faixa fica **mais alta que a bola** (cerca de 2,25 rem, contra 1,5 rem; a trilha tem 2,5 rem, então cabe). *(Substituído por **1,8 rem** (120% da bola) na extensão de 2026-12-05, abaixo.)*
2. A faixa muda de fundo conforme a **distância da afinação**, em três zonas:

| Zona | Distância | Fundo da faixa |
|---|---|---|
| Dentro | ≤ 5 cents (`AFINADO_CENTS`) | esverdeado, com a borda cheia (0,125 rem sólidos) |
| Perto | 5 a ~15 cents | alaranjado leve |
| Longe | > 15 cents | como hoje (só a borda) |

3. Novo token `--aviso` (laranja), porque `tema.css` só tem `--sucesso` e `--perigo`. O fundo é `color-mix` de **22%** da cor sobre a `--superficie`.

**Cores aprovadas (2026-11-27):**

| Tema | Verde (`--sucesso`) | Laranja novo (`--aviso`) |
|---|---|---|
| Normal claro | `#1a7f37` (atual) | `#c2570c` |
| Normal escuro | `#56d364` (atual) | `#ffa657` |
| Pergaminho claro | `#1d6a35` (atual) | `#c2570c` |
| Pergaminho escuro | `#6fd183` (atual) | `#ffa657` |
| Marinho claro | `#1b7a3a` (atual) | `#c2570c` |
| Marinho escuro | `#62d67a` (atual) | `#ffa657` |
| Alto contraste | sem tinta | sem tinta (só a borda mais grossa quando afinado) |

**Contraste calculado (WCAG, recalculado pela revisão):** a bola (`--ouro-linha`) sobre o fundo tingido fica entre **3,9 e 5,3:1** em todas as paletas (mínimo para interface: 3:1). Não há texto dentro da faixa. A borda laranja `#c2570c` sobre a superfície clara dá **4,3 a 4,5:1** e, **sobre o próprio fundo laranja**, cai para **3,2 a 3,4:1** nas paletas claras: passa de 3:1, mas com pouca folga.

### Largura da faixa: decisão a tomar

A largura de hoje (10% da trilha) **é** a tolerância (±5 cents). Alargar só o desenho faria a cor dizer "afinado" enquanto a palavra ainda diz "baixo". Duas saídas: (a) **manter ±5** e aumentar só a altura (recomendado); (b) subir `AFINADO_CENTS` (por exemplo ±7) e a largura **juntos**, na mesma constante.

### Acessibilidade

- **A cor nunca é o único sinal:** a palavra (Afinado, Baixo, Alto), a posição da bola e a forma da faixa continuam. Verde e laranja são um par que o daltonismo vermelho-verde confunde, então a **borda cheia** marca "dentro" e o laranja só pinta o fundo.
- A mudança de cor leva uma transição curta (~150 ms) e **nenhuma** com "reduzir movimento" (reaproveitar `movimento.css`, que já trata `prefers-reduced-motion`).
- Sem leitura (zona nula), a faixa fica **sem tinta** (a trilha já esmaece a 0,55 de opacidade).
- O leitor de tela já ouve "nota, afinado/baixo/alto" (`aria-live`); não muda.

### Perguntas em aberto

1. Largura: manter ±5 cents (só altura) ou subir a tolerância (a opção b)? *(Terceira saída, **(c) escala ampliada** (tolerância em ±5 e a faixa maior no desenho): ver a extensão de 2026-12-05.)*
2. O limite de "perto" em 15 cents é bom? (hipótese; testar com o trompete e o vibrato.)
3. Degraus com transição curta, ou mistura contínua entre as cores?
4. ~~O verde do Marinho escuro~~ **Resolvida pela revisão:** o `--sucesso` atual é `#62d67a` (`tema.css:180,200`).
5. A borda laranja basta (4,3 a 4,5:1 sobre a superfície; 3,2 a 3,4:1 sobre o fundo laranja), ou escurecer um pouco o `#c2570c`?
6. **Histerese nos limites.** Com vibrato, um degrau fixo em 15 cents pisca entre laranja e nada. A zona sai do valor **calmo** (`suave.mostrado`, o mesmo da palavra), com folga na entrada e na saída de cada zona (por exemplo entra em 4 e sai em 6 cents)?

### Impacto técnico (hipóteses)

- `afinador.ts`: uma função pura `zonaDeAfinacao(cents)` ("dentro" | "perto" | "longe" | null para leitura inválida), com os limites em constantes junto de `AFINADO_CENTS`; testável sem áudio.
- `QualNota.svelte`: a zona vem do valor **calmo** que alimenta a palavra (`suave.mostrado`), **não** do que move a bola (`suave.suave`, `QualNota.svelte:154-156`), senão a cor e a palavra discordam; a `.faixa` ganha `data-zona` e a altura nova; o CSS usa `color-mix(in srgb, var(--sucesso) 22%, var(--superficie))` e o equivalente com `--aviso`.
- `color-mix` já é usado no app (`Segmentado.svelte:39`), então o suporte do WebView não é risco novo (pede WebView 111 ou mais nova; `minSdk` 24).
- `tema.css`: `--aviso` nas seis paletas (e no alto contraste, igual ao amarelo, sem tinta); `docs/design-tokens.md` ganha a linha do token.
- Teste unitário da função e do CSS por zona; e2e confere que a faixa muda de zona ao mexer nos cents.

### Critérios de aceitação (propostos)

- A faixa é mais alta que a bola (1,8 rem, ver a extensão de 2026-12-05) e continua cabendo em 20 rem (320 px) com a fonte a 100%.
- Dentro de ±5 cents o fundo fica esverdeado e a borda cheia; entre 5 e 15, alaranjado; fora, como hoje.
- Contraste da bola sobre cada fundo de pelo menos 3:1 nas seis paletas (verificado por conta, como acima).
- No alto contraste não há tinta, só a borda mais grossa.
- Com "reduzir movimento", a cor troca sem transição.
- A palavra, a posição da bola e o leitor de tela continuam iguais.
- A cor e a palavra nunca discordam (a zona usa o mesmo valor calmo da palavra) e não pisca com vibrato (histerese testada na função pura).
- Sem leitura, a faixa não tem tinta.

### Extensão (2026-12-05): escala ampliada no centro e marcas na trilha

**Origem:** o responsável, 2026-12-05: o quadradinho do meio podia ficar **mais largo, e não só fisicamente: o espaço de dentro também fica maior**. "Dentro é 10, fora de cada lado 45; dentro continua 10, mas visualmente tem 20", para dar espaço e a pessoa entender; e talvez uma **divisão central** `|`, ou `[  |  |  |  ]`, para ajudar. Só uma sugestão, a rascunhar.

**Pedido de altura (2026-12-05, mesmo dia):** a caixinha também está "pouco alta"; o responsável pediu uns **120% da bolinha que corre ali**. Lido como 120% do **tamanho** da bola (1,5 rem), isto é, **1,8 rem** (e não do raio, 0,75 rem, que daria 0,9 rem, menos que a faixa de hoje, 1 rem). **Isso substitui os ~2,25 rem do item 1 da I-50** (150% da bola); a trilha tem 2,5 rem, então cabe. *A confirmar com ele: 1,8 rem de tamanho da bola, e não do raio.*

**Estado (2026-12-05): implementado** (escala por partes, faixa de 20%, 1,8 rem de altura confirmados pelo responsável, linha central; sem cor nem zonas, que ficam para a I-50). A conferir com o instrumento: a pergunta 1 (joelho com vibrato).

**Em uma frase:** a tolerância continua ±5 cents (10 cents de largura), mas a faixa passa a ocupar **20% da trilha** em vez de 10% e a ter **1,8 rem de altura** (120% da bola), e as marcas ajudam a ler a posição.

**Hoje** (`QualNota.svelte`, `afinador.ts`): a trilha vai de −50 a +50 cents, linear (`posicaoNaTrilha(c) = c / 50`, preso em ±1); a faixa tem `left: 45%; width: 10%`; a bola fica em `50% + posição × 50%`. Cada cent vale 1% da trilha em qualquer ponto, e a bola (1,5 rem) cobre quase toda a faixa (~1,7 rem em 20 rem de tela, com a fonte a 100%) e a cobre inteira com fonte grande.

**Proposta: escala linear por partes** (função pura em `afinador.ts`, ao lado de `posicaoNaTrilha`):

| Faixa de cents | Posição (−1 a 1) | Largura na trilha | Rendimento |
|---|---|---|---|
| \|c\| ≤ `AFINADO_CENTS` = 5 (dentro) | `c / AFINADO_CENTS × FAIXA_VISUAL` (= `c / 5 × 0,2`) | 20% (±10% do centro) | 2% da trilha por cent (hoje 1%) |
| 5 < \|c\| ≤ 50 (fora) | `±(FAIXA_VISUAL + (\|c\| − AFINADO_CENTS) / (PONTA_CENTS − AFINADO_CENTS) × (1 − FAIXA_VISUAL))` (= `±(0,2 + (\|c\| − 5) / 45 × 0,8)`) | 40% de cada lado (hoje 45%) | ~0,89% da trilha por cent (hoje 1%) |
| \|c\| > 50 | preso em ±1 | | |

É contínua nos dois pontos de junção (±5 cents ficam em ±0,2) e simétrica. A faixa passa a `left: 40%; width: 20%`. A **zona de tolerância não muda**: a palavra "Afinado" continua em ±5 cents (`AFINADO_CENTS`); só o desenho cresce. Uma constante `FAIXA_VISUAL = 0,2` junto de `AFINADO_CENTS` guarda a **meia-largura da faixa em unidades de posição** (de −1 a 1; coincide com "20% da trilha" porque a trilha mede 2 unidades). A função usa `AFINADO_CENTS` e `PONTA_CENTS` (e, melhor, recebe a tolerância como parâmetro, como `palavraDeAfinacao(cents, tolerancia)`): se a tolerância mudar (opção b da I-50), a faixa visual segue em 20%. Resolve a pergunta 1 e a opção (c) da I-50 na largura.

**Marcas (decorativas, `aria-hidden`):**
```
(fora de escala; os números não aparecem na tela)
 -50                 -5     0     +5                  +50
  |-------+----------[------|------]----------+--------|
         -25            faixa (20%)            +25
```
- **Linha central** fina em 0 (a divisão `|` que a pessoa sugeriu): ajuda a ver quanto falta para o centro quando a bola está dentro da faixa. **Com a altura da trilha inteira (2,5 rem), e não da faixa (1,8 rem)**, para aparecer acima e abaixo da bola, como uma mira (senão some sob a bola justamente quando a pessoa está afinada).
- **Bordas da faixa** em ±5 (a própria borda da faixa já marca).
- **Marcas pequenas em −25 e +25** (opcional, a 22,2% e 77,8% da trilha), para dar noção de "meio caminho"; e as pontas em ±50.
- Marcas em `rem`, na cor `--borda-controle` (feita para 3:1) e **não** `--borda` (divisória decorativa, bem abaixo de 3:1), com a cor definida também no alto contraste, e sem depender de cor (são traços); o CSS fica **escopado no `<style>` do `QualNota`**: a classe `.trilha-pendulo` é compartilhada com o metrônomo (`comum.css:26-28`, `PainelMetronomo.svelte`) e não se mexe nela nem no `::before` da trilha; nada novo para o leitor de tela (o número de cents, a palavra e o `aria-valuenow` continuam vindo do valor calmo, em cents).

**Perguntas em aberto:**
1. A escala por partes tem um "joelho" em ±5: a bola anda 2× mais rápido por cent dentro da faixa e um pouco mais devagar fora. Isso incomoda, ou ajuda a afinar fino? A alternativa contínua (potência, `(|c|/50)^0,7`, que também leva ±5 cents a ±0,2) não tem joelho, mas é sensível demais perto do zero (1 cent move 3,2% da trilha, 6,5% da meia-trilha), o que com vibrato fica nervoso. **Recomendação:** por partes. **Risco do joelho com vibrato:** a bola passa por um suavizador (constante de tempo de 150 ms); um vibrato de ±25 cents deixa um resíduo de uns ±5 cents, que cai justamente na zona de ganho 2×, então o tremor visível da bola dobra quando a pessoa está afinada. **Testar com o trompete antes de fechar;** se incomodar, a largura cai para 15% ou 16%.
2. Largura visual de 20% é a certa? **Revisão:** 20% é o teto (25% ou 30% dariam ganho de 2,5× a 3× e mais tremor); se o teste com vibrato incomodar, 15% ou 16%.
3. Marcas: só a linha central, ou `[ | | | ]` com as de ±25 também? **Revisão:** linha central (altura da trilha) e as bordas da própria faixa; as de ±25 ficam para depois (poluem em tela estreita e não guiam a afinação).
4. ~~A mesma trilha aparece em outro lugar?~~ **Resolvida pela revisão:** `posicaoNaTrilha` só é usada no `QualNota` (e nos testes), mas a **classe** `.trilha-pendulo` é do metrônomo também (ver as marcas acima).
5. Com a cor da I-50 (esverdeado dentro, alaranjado perto), a faixa de 20% muda de cor junto: a "zona perto" (5 a 15 cents) agora cai de 20% a 37,8% da meia-trilha. Vale desenhar também o limite de 15? **Revisão:** não; a cor da faixa já diz "perto", e uma marca em 31,1% e 68,9% da trilha (37,8% da meia-trilha) competiria com a borda da faixa.

**Impacto técnico (hipóteses):**
- `afinador.ts`: `posicaoNaTrilha` vira linear por partes (constante `FAIXA_VISUAL`; o comentário da função e o de `.faixa` em `QualNota.svelte` passam a citar a escala); teste da função pura: contínua em ±5 (±0,2), 15 cents em ~0,378, simétrica, crescente, ±50 em ±1, preso acima, `NaN` em 0, tolerância como parâmetro. **O teste de hoje (`tests/afinador.test.ts`, `posicaoNaTrilha(25) === 0.5`) passa a dar 5/9** e precisa de `toBeCloseTo`.
- `QualNota.svelte`: `.faixa` com `left: 40%; width: 20%; height: 1.8rem` (hoje `1rem`, com `top: calc(50% - 0.9rem)` para centralizar na trilha de 2,5 rem); as marcas como `span`s absolutos na `.trilha-pendulo` (CSS em `rem`); a bola segue em `50% + posição × 50%`.
- e2e: **o `karaoke.mjs` não simula microfone** (só tem os ganchos `__bmTom`, `__bmGravacao…` e `__bmServico…`, e nenhum teste do medidor do `QualNota`). Ou entra um gancho novo (injetar o estado do `QualNota` ou um `getUserMedia` falso com oscilador), ou o e2e confere só o CSS (`.faixa` com 20% de largura e 1,8 rem de altura, marcas com `aria-hidden`) e a posição fica só no teste unitário.
- Interação com a I-50: a altura, as cores e as zonas valem sobre a faixa de 20%. **Ordem sugerida pela revisão:** primeiro esta extensão (função pura, largura, altura e marcas, sem token novo nem cor), pequena e testável com o instrumento; depois a I-50 (`--aviso`, `zonaDeAfinacao`, histerese, `data-zona`), cujas zonas dependem da geometria nova.

**Critérios de aceitação (propostos):**
- A faixa ocupa 20% da trilha, centralizada, com 1,8 rem de altura (120% da bola, 1,5 rem; sobram só ~0,025 rem entre a bola e a borda da faixa, o que se aceita porque a largura já resolve o "a bola esconde a faixa"), e a bola dentro dela fica visível dos dois lados em 20 rem (320 px) com a fonte a 100%. Com a fonte a 200% a faixa pode ficar do tamanho da bola (aceito).
- ±5 cents caem nas bordas da faixa; a palavra "Afinado" e o número de cents não mudam.
- A posição é contínua e simétrica (testada na função pura), sem salto ao cruzar ±5 cents. A bola segue o valor contínuo e a palavra o valor calmo (zona morta de ~1,5 cent): a bola pode aparecer até ~1,5 cent fora da borda com a palavra ainda "Afinado", e isso é aceito.
- As marcas não aparecem no leitor de tela, têm contraste de pelo menos 3:1 e não dependem de cor.

### Estado final (2026-12-06): implementado

- **Decisões das perguntas em aberto:** "perto" fica em **15 cents** (`PERTO_CENTS`, hipótese a conferir com o instrumento); **degraus** com transição de ~150 ms (`var(--duracao)`, 0 com movimento reduzido), e não mistura contínua; histerese de **1 cent** (`ZONA_FOLGA_CENTS`) só entre perto e longe (perto entra a 14 e sai depois de 16); a borda de "dentro" segue a palavra (±5, sem histerese) para cor e palavra nunca discordarem; **sem borda laranja**: `--aviso` só tinge o fundo e a borda segue `--borda-destaque` (as notas de contraste da borda laranja acima ficam superadas); a borda de "dentro" fica mais grossa (0,25 rem) em todas as paletas, porque verde e laranja se confundem no daltonismo vermelho-verde.
- **Código:** `zonaDeAfinacao(cents, anterior)` em `src/lib/afinador.ts` (constantes `PERTO_CENTS` e `ZONA_FOLGA_CENTS` junto de `AFINADO_CENTS`); `QualNota.svelte` guarda a zona a partir de `suave.mostrado` (o valor da palavra) e a põe em `data-zona` na `.faixa`; `--aviso` nas seis paletas e no alto contraste em `src/lib/tema.css` (alto contraste sem tinta, só borda de 0,25 rem quando dentro); a transição está em `src/lib/movimento.css`; linha do token em `docs/design-tokens.md`; testes em `tests/afinador.test.ts`.


# Movidas de `roadmap-ideas.md` em 2026-12-08 (texto original, com a seção "Implementada" no fim)

## I-52 — Revisar todo o Python (`tools/`) com o Tezcat

- **Status:** **em parte** (2026-12-06). O Python de `tools/` está com **0 FAIL** no perfil strict (eram 61 em 2026-11-27) e a catraca `tools/tezcat.sh` passa; restam **WARN** (212 em `tools/`, contando o conversor em Rust e os testes, conferido em 2026-12-06) e a duplicação medida com `--dup`. O que falta é decidir quais WARN valem o redesenho. A pasta `content/hinario-480/pipeline/` (que o Git ignora) saiu da varredura: `content/*` entrou em `skip_files` no `tezcat.toml` em 2026-12-03 (PR #447), então os 9 FAIL dela não aparecem mais.
- **Origem:** o responsável, 2026-11-27, ao fechar a refatoração do app: "revisar tudo do Python com o Tezcat, para a gente fazer depois".
- **Prioridade:** baixa (os scripts não rodam no app; mexer neles não muda nada para quem usa).

### O problema
- O Python ficou **fora da meta** da refatoração do Tezcat (que cobriu Kotlin, Svelte/TypeScript e Rust). Medido em 2026-11-27 no perfil `strict`: **74 unidades, nota média 91,5, 61 FAIL**. Os piores: `tools/analisar-timbres.py` e `tools/gerar-partituras.py` (13 cada), `tools/contraste.py` (5, com um `main` de 86 linhas e 32 ramos), `tools/test_gerar_partituras.py` (630 linhas, `falso` com 9 parâmetros), `tools/montar-manifesto-sons.py`, `tools/preparar-sons.py`, `tools/verificar-*.py`.
- Nove desses FAIL estavam em `content/hinario-480/pipeline/`, que o Git **ignora** e o Tezcat varria mesmo assim (apareciam como "regressões" fixas só na máquina do responsável). **Resolvido em 2026-12-03:** `content/*` entrou em `skip_files` no `tezcat.toml`.
- O bloco "🔬 Code Quality" que o `tools/bump.py` injeta no `CHANGELOG.md` conta o Python: um release com o app em 0 FAIL ainda mostra "❌ OCP 31" por causa dos scripts.

### O que se deseja
- O **mesmo tratamento do app**: refatorar em blocos menores (funções curtas, `main` que só orquestra), deduplicar o que se repete e **testes de caracterização** antes de mexer. PRs pequenas, **uma por arquivo**, baseline só encolhendo, nota média do Python acima de 90 com 0 FAIL.
- Em vez de hash da saída em memória, a caracterização dos geradores (`gerar-partituras.py`, `montar-pacote.py`, `montar-manifesto-*.py`) deve comparar a **saída gerada** (arquivos, com hash) antes e depois, para provar que o conteúdo não mudou.

### Perguntas em aberto
- ~~O `content/hinario-480/pipeline/` entra?~~ **Decidido:** saiu da varredura (`skip_files = ["content/*"]` no `tezcat.toml`, com o motivo escrito).
- Os scripts de `tools/` devem aparecer na nota do release? Alternativa: tirá-los da varredura de release (o bloco do `CHANGELOG.md` passa a refletir só o app) e medi-los à parte.
- Vale unificar o que os scripts têm em comum (leitura do manifesto, `main` com `argparse`, escrita de arquivos) num módulo pequeno de `tools/`?

### Impacto técnico (hipóteses)
- O risco é regredir o conteúdo gerado (partituras, pacotes, manifestos), não o app: os testes de `tools/test_*.py` cobrem parte; o resto pede a caracterização por saída acima.
- `tools/test_gerar_partituras.py` (630 linhas) pede o mesmo fatiamento que se fez nos testes de gravações: arquivos por tema com um `apoio` compartilhado.

### Critérios de aceitação (propostos)
- 0 FAIL e média acima de 90 no Python, com o baseline só encolhendo.
- Nenhuma mudança na saída gerada (hash igual antes e depois) e `python3 -m unittest` verde.
- A decisão sobre `content/…/pipeline` e sobre o bloco do release registrada em `tezcat.toml` e em `docs/archive/tezcat-violacoes.md`.

### Implementada (2026-12-08)

- O "restam WARN" do status acima ficou superado: `tzt . --profile strict --no-baseline --dup --dup-include-tests` em 2026-12-08: **856 classes, 0 FAIL, 0 WARN**, um só `tezcat:ignore` e duplicação de ~197 linhas (eram ~425); a catraca `tools/tezcat.sh` passa (o `tezcat-baseline.json` está vazio desde a #613).
- Feito nas PRs #615 a #634 e na rodada de duplicações #629 a #635 (lotes 1 a 5). O sumário está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-52).

---

## I-67 — "Só a minha voz": atalho para destacar uma voz, com memória por hino

- **Status:** anotada; **conferida com o código em 2026-12-07: em parte.** Silenciar e volume por voz já existem, valem **ao vivo**, no sintetizado e no gravado, e **já são lembrados**, para todos os hinos. Faltam o atalho de um toque e, se o responsável quiser, a memória **por hino**.
- **Origem:** proposta de Claude em 2026-12-07, aprovada pelo responsável para rascunho.
- **Prioridade:** a definir

### O problema
Quem estuda uma voz (soprano, contralto, tenor ou baixo) quer ouvi-la mais alta que as outras, ou tirá-la para cantar no lugar. Isso já é possível no cartão **Vozes** do player, mas custa vários toques: abrir o cartão (recolhível, e só um fica aberto por vez), desligar três interruptores e ligá-los de novo depois. "Redefinir" volta ao conjunto, mas também zera os volumes escolhidos. A escolha **é lembrada, só que para todos os hinos**: silenciar o tenor no hino 10 deixa o tenor mudo no hino 20.

### O que se deseja
Um atalho no player: tocar numa voz para destacá-la (as outras ficam baixas) ou deixar só ela, e um toque para voltar ao conjunto **como estava antes**. Opcionalmente, o app lembra a escolha **por hino**.

### O que já existe (conferido no código, 2026-12-07)
- **Os controles:** no cartão Vozes (`Player.svelte`), cada voz tem um interruptor (`cfg.mudas`) e um volume de 0 a 1 em passos de 0,05 (`cfg.volumes`). O resumo do cartão fechado (`VozesLetras.svelte`, as letras S C T B) é **só indicador, não botão**. O miniplayer não tem controle de voz.
- **Ao vivo, nos dois sons:** `reproducao.volumeAoVivo` chama `sint.volume`, que faz `setTargetAtTime` no `GainNode` da voz (`montarCadeia`, em `sintetizadorApoio.ts`). O gravado (`carregarGravados`) e o sintetizado (`agendarSintetizada`) saem pelo **mesmo ganho por voz**, então o atalho funciona nos dois sem reagendar. Silenciar só zera o ganho: a voz continua agendada e não poupa CPU.
- **Onde fica guardado:** a cada mudança, um `$effect` do `Player.svelte` grava em `prefs.vozes` (`salvarVozes`, `preferencias-voz.ts`), com chave **por tipo de voz** (ou pelo nome, se não for reconhecido). A `cfg` de cada hino (`config()`, em `reproducaoEstado.svelte.ts`) nasce dessas preferências na primeira vez da sessão. O mapa `configs` guarda os ajustes por hino **só na memória**, até fechar o app ou trocar o conteúdo (`limpar`). **Não há nenhuma chave por hino** no `localStorage`: nem andamento nem tom são lembrados por hino.
- **O compressor no fim da cadeia** (`DynamicsCompressor`): baixar as outras vozes sobe um pouco a que ficou (achado 4 da revisão da I-23). O destaque soa menor do que a conta diz, e não há volume acima de 1.
- **A gravação com contexto (I-38)** registra quais vozes tocavam (`contexto.ts`, `vozes[].muda`).

### Perguntas em aberto
1. "Destacar" deixa as outras mudas ou só mais baixas? Proposta: dois modos, **"só esta"** (as outras mudas) e **"esta à frente"** (as outras em ~0,3, valor a acertar de ouvido por causa do compressor).
2. ~~Silenciar vale só para o hino atual ou para todos?~~ **Hoje vale para todos** (global, por tipo de voz). A pergunta passa a ser: o atalho é **lembrado por hino**, **global** como o resto, ou **só da sessão**? Por hino é a opção mais cara (ver abaixo).
3. Onde fica o atalho? O mais barato e à vista: tornar botões as letras S C T B do resumo do cartão Vozes, que já aparecem com o cartão fechado. O miniplayer não tem controle de voz e é estreito (320 px); fica fora na primeira versão.
4. Convivência com a I-23 (só anotada): o "equalizador de canais" que ela pede mexe no **mesmo ganho por voz**. Se a I-23 criar um balanço automático, o atalho deve **multiplicar** por ele, não substituí-lo.

### Impacto técnico (conferido no código)
- **O atalho não pode escrever direto em `cfg.mudas`/`cfg.volumes`:** o `$effect` gravaria em `prefs.vozes`, e o próximo hino abriria já em solo, e "voltar ao conjunto" perderia os volumes de antes. O caminho é um estado à parte (a sobreposição "solo"), aplicado em `efetivo()` (`reproducaoPlano.ts`), que já decide o ganho de cada voz. Ele não vai para `prefs.vozes`, e desligá-lo devolve o que estava.
- **Memória por hino é coisa nova:** uma chave `prefs.*` com um mapa (hino → escolha), validada ao ler como as outras. A chave precisa distinguir o hinário do pacote de exemplo, se os números se repetirem (a conferir). A memória também precisa ser limpa quando o conteúdo muda.
- **O resumo e o contexto seguem o efetivo:** `VozesLetras` e o contexto da gravação (I-38) devem mostrar a voz como ouvida, com a sobreposição aplicada.
- **Riscos:** nenhum no relógio do áudio, no laço ou com a tela apagada, porque só mexe em ganho, ao vivo. No modo leve, nada muda (silenciar não poupa CPU hoje e continuaria não poupando).

### Critérios de aceitação (propostos)
- Um toque deixa só a voz (ou a põe à frente), ao vivo, no som sintetizado e no gravado, sem cortar nem reagendar.
- Um toque volta ao conjunto **com os volumes e mudos de antes**.
- O atalho não altera as preferências globais de voz (`prefs.vozes`): outro hino abre como hoje, salvo se a memória por hino estiver decidida e houver escolha para ele.
- O resumo S C T B e o contexto da gravação mostram o estado ouvido; o leitor de tela lê "Tenor, só esta voz" (ou equivalente).
- Hino sem escolha toca como hoje.

### Implementada (2026-12-08)

- **Decisões:** os dois modos da pergunta 1, com os nomes **Destacar** (a voz no volume dela e as outras a **25%**, `GANHO_DAS_OUTRAS`) e **Tirar** (só a voz escolhida muda); a memória é **por hino** (pergunta 2), na chave `prefs.solo-por-hino`, com no máximo **200 hinos** (`LIMITE_DE_HINOS`; os mais antigos saem) e a chave do hino feita do id do hinário e do número; o atalho (pergunta 3) ficou num bloco próprio do player, à vista, entre "Andamento e Tom" e o cartão Vozes, e não nas letras S C T B (o resumo fica dentro do `<summary>` do cartão, onde um botão não pode entrar); o miniplayer ficou de fora.
- O estado à parte é `Config.solo`, aplicado só em `efetivo()`; ele não vai para `prefs.vozes`, e voltar ao conjunto devolve os mudos e volumes de antes. A pergunta 4 (I-23) segue em aberto, mas o atalho já multiplica o volume de cada voz.
- O sumário está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-67).

---

## I-69 — Qualidade do som em 4 níveis (levíssimo 16 kHz, leve 24 kHz, médio 32 kHz, alto na taxa do aparelho), com leve como padrão

- **Status:** **implementada no código** (PR da branch `feat/i-69-niveis-de-som`, 2026-12-17); **falta conferir de ouvido e medir** no aparelho antes de dar o padrão por validado. Decisões do responsável e da revisão técnica incorporadas abaixo; **taxas, limites e o Leve como padrão para todos são palpites a conferir de ouvido e medidos** (ver `medicoes-redmi-12c.md`, cenários C, D e E).
- **Origem:** o responsável, 2026-12-16: "transformar isso num levíssimo 16 kHz, leve 24 kHz, médio 36 kHz, alto 48 kHz... por padrão 24 kHz; se a pessoa quiser, muda para mais ou menos. Vai atender a maioria sem estalos."
- **Prioridade:** a definir

### O problema
Hoje havia só um interruptor (modo leve, LEVE-08): desligado = taxa do aparelho e sem limite de vozes gravadas; ligado = 24 kHz, `latencyHint: "playback"` (**só no Automático**) e no máximo 2 vozes gravadas. Dois estados não cobrem aparelho muito fraco nem quem quer o melhor som, e o padrão (desligado) era o mais pesado, que é justamente o que pode estalar em aparelho modesto.

### O que se faz
Um seletor de **4 níveis** em Ajustes (substitui o interruptor), com **Leve como padrão** para quem nunca escolheu. Tabela única `NIVEIS` em `src/lib/modoLeve.ts`:

| Nível | Taxa | Vozes com instrumento gravado | latencyHint (só no Automático) |
|---|---|---|---|
| Levíssimo | 16 kHz | 0 (tudo sintetizado; nem baixa instrumento gravado) | playback |
| **Leve (padrão)** | 24 kHz | 2 | playback |
| Médio | 32 kHz | 3 (4 já seria sem limite) | playback |
| Alto | a do aparelho (**não** se força 48 kHz) | sem limite | nenhum (como o "desligado" de antes) |

Só o som do **hino** (o `Sintetizador`) muda; gravador (48 kHz), afinador e metrônomo continuam como estão. O Diagnóstico não muda o som, mas o teste do tom passa a usar o mesmo nível do hino e o relatório e o "Copiar estado" dizem o nível. A constante do nível padrão (`NIVEL_PADRAO`) fica num lugar só, fácil de reverter.

### Decisões
1. **Níveis e números** como na tabela; **palpites a conferir de ouvido** e em aparelho fraco (Redmi 12C).
2. **Preferência:** só ESCOLHAS EXPLÍCITAS (`{ nivel?, dispensado }`), chave nova `prefs.qualidade-som`; o padrão nunca é gravado na leitura. Ordem de leitura: sessão em memória, chave nova válida, chave antiga `prefs.modo-leve` (migrada, pura e idempotente; a antiga não é apagada), padrão. Migração: antigo ligado vira Leve; antigo desligado e dispensado (ambíguo: desligou o interruptor ou disse "Agora não") vira Alto **só** com RAM desconhecida ou acima de 4 GB, senão fica sem escolha; sem nada ou lixo, padrão. **Lixo na chave nova cai no padrão, mesmo com a chave antiga presente** (a antiga é de antes de uma escolha já feita). Se ler o armazenamento lança erro, vale o padrão (Leve): **mudança de comportamento** (antes o modo ficava desligado).
3. **Sugestão:** com a RAM conhecida e até 2 GB, sem escolha e sem dispensar, Ajustes sugere o Levíssimo ("Agora não" dispensa). Acima disso, nenhuma sugestão (o padrão já é Leve).
4. **Contexto:** a chave do contexto inclui o nível, sem sufixo no Alto. Trocar entre quaisquer dois níveis fecha o contexto antigo e limpa gravados e ondas. O nível vale a partir do **próximo agendamento** (`tocar`, que também roda no salto da barra e na troca de andamento), não "no próximo hino". Se o navegador recusar a taxa, refaz sem ela (qualquer nível com taxa); a taxa pedida e a que valeu (`ctx.sampleRate`) ficam na medida e aparecem em Ajustes e no relatório do Diagnóstico.
5. **Limite de vozes:** conta só vozes **audíveis** (volume > 0; a muda e o "Só a minha voz" zeram o ganho). Reativar uma voz no meio do hino a deixa sintetizada até o próximo `tocar`.
6. **UI:** `CartaoModoLeve.svelte` virou um seletor (componente `Segmentado`, num grupo rotulado), mantendo o id `cartao-leve`; rótulos com os kHz ("Leve · 24 kHz"; "Alto · taxa do aparelho"); ajuda curta (nível menor pesa menos e muda o timbre; 16 kHz corta o brilho acima de 8 kHz, rotulado "mais simples"; vale no próximo agendamento; gravador, afinador e metrônomo não mudam). Textos `leve.*` em pt, en e es.
7. **Diagnóstico:** o nível e a taxa pedida entram no relatório (`contexto.nivel`, `contexto.taxaPedidaHz`, junto do `sampleRate`) e no "Copiar estado".

### Correções da revisão técnica (registradas)
- "Ligado = 24 kHz + playback" só vale no **Automático**: um modo escolhido para a rota prevalece sobre o hint.
- **32 kHz não é divisor de 48 kHz**: o argumento para o Médio é a convenção, não o divisor limpo (a primeira versão do texto errava).
- O limite de vozes é alavanca de **memória e decodificação**, não de CPU.
- Leve como padrão para todos ainda **sem medição**: ver `medicoes-redmi-12c.md`, cenários D e E; medir os 4 níveis contra o Alto antes de dar o padrão por validado.
- Médio com 3 vozes porque 4 = sem limite (os hinos têm 4 vozes).
- A taxa também reduz a memória: `decodeAudioData` reamostra para a taxa do contexto.
- 16 kHz corta acima de 8 kHz: corpo do som fica, brilho some.

### Em aberto
- Conferir de ouvido cada nível e os limites; medir no Redmi 12C (e em iOS, onde a taxa pedida pode ser ignorada: a diferença aparece na medida).
- Médio em 32 ou 36 kHz? (feito com 32; a decidir com o responsável se quiser 36.)

### Critérios de aceitação
- Sem preferência salva, o hino nasce em 24 kHz com 2 vozes gravadas e `latencyHint: "playback"` no Automático.
- Cada nível aplica taxa, limite de vozes e hint da tabela, no próximo agendamento; gravador, afinador e metrônomo não mudam.
- Migração conforme a decisão 2, e preferência com lixo vira o padrão.
- Se o navegador recusar a taxa, o contexto é refeito sem ela, e a diferença fica registrada.
- Seletor com os 4 níveis e textos nos 3 idiomas; testes cobrindo a tabela, a migração, a validação e o limite só de vozes audíveis.
- Nota de versão: **o padrão do som do hino passa a ser 24 kHz para todos** (o `CHANGELOG.md` é gerado a partir das PRs, então a nota vai no título e na descrição da PR).

### Implementada (2026-12-17)

- **Primeira PR (#656):** o interruptor virou o seletor de 4 níveis com a tabela `NIVEIS` e `NIVEL_PADRAO = "leve"` em `src/lib/modoLeve.ts`, a preferência `prefs.qualidade-som` (com a migração de `prefs.modo-leve`), o limite de vozes só das audíveis, a sugestão do Levíssimo com até 2 GB de RAM, o nível e a taxa pedida no relatório do Diagnóstico e no "Copiar estado", e os textos nos 3 idiomas.
- **Ajuste final da interface (#659):** os 4 botões mostram só a taxa (16 kHz, 24 kHz, 32 kHz, Aparelho); o nome do nível (Levíssimo, Leve, Médio, Alto) vai para a linha de cima e muda com a escolha; a descrição e a ajuda ficam atrás do ⓘ (`BotaoInfo`), como no cartão Saída de áudio. O nome acessível de cada botão segue o completo ("Leve · 24 kHz"). O Diagnóstico, na PR #660, passou a mostrar o resultado em Markdown numa caixa com "Copiar resultado" (o `.json` com o nível e a taxa segue em Compartilhar).
- **Onde:** `src/lib/modoLeve.ts`, `src/lib/nivelDeSom.ts`, `src/lib/qualidadeSom.svelte.ts`, `src/lib/CartaoModoLeve.svelte`, `tests/modoLeve.test.ts`, `tests/qualidadeSom.svelte.test.ts`, `tests/componentes/CartaoModoLeve.svelte.test.ts`. **PRs #656 e #659.**
- **Pendente:** o padrão Leve (24 kHz para todos) **ainda não foi medido** no Redmi 12C nem no iOS, nem ouvido de ouvido (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md); cenários C, D e E de [`../medicoes-redmi-12c.md`](../medicoes-redmi-12c.md)). Para reverter o padrão: `NIVEL_PADRAO`.
- O sumário está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-69).

---

## I-66 — Laço com velocidade progressiva (começar devagar e subir a cada volta)

- **Status:** anotada; **conferida com o código em 2026-12-07: sem código.** O laço (I-16) e a troca de andamento por reagendamento existem; a subida volta a volta, não.
- **Origem:** proposta de Claude em 2026-12-07, aprovada pelo responsável para rascunho. Estende a I-16 (laço de trecho, já feita).
- **Prioridade:** a definir

### O problema
Para ensaiar uma passagem difícil, a pessoa toca o laço da I-16 na velocidade do hino e erra. Baixar o andamento "à mão" hoje custa caro: o andamento **só muda com a música parada ou pausada** (`editavel` em `Player.svelte`; o `continuar` reagenda com o valor novo), então cada degrau é pausar, tocar −5 e continuar, e é fácil esquecer de subir de volta.

### O que se deseja
No laço, um modo opcional em que o trecho começa mais devagar (por exemplo 70% do andamento) e sobe um degrau a cada N voltas, até chegar a 100%. Valores propostos para discussão: ponto de partida de 50% a 90%, degrau de 5% ou 10%, N de 1 a 8 voltas. Ao chegar a 100%, o laço segue nele (ou para, a decidir).

### O que já existe (conferido no código, 2026-12-07)
- **O andamento é aplicado reagendando as notas, não por `playbackRate`:** `Sintetizador.tocar` (`sintetizador.ts`) converte batidas em segundos com `seg = 60 / andamento`, para o sintetizado e para o gravado. Mudar o andamento **não muda o tom nem o timbre** dos gravados.
- **Mudar o andamento hoje é `reagendar`** (`reproducaoAgenda.svelte.ts`): cala tudo e agenda de novo, com `ATRASO_INICIAL` de 0,1 s mais os `await` do áudio. É o vazio que o comentário de `reproducaoLaco.ts` recusa na emenda do laço.
- **O laço agenda à frente, num andamento só:** `primeiroBloco` monta `n` voltas (`voltasPorBloco`: no mínimo 2 e pelo menos 120 s, `BLOCO_S`) e `seguirLaco` (`reproducaoEstado.svelte.ts`) acrescenta **o mesmo `l.bloco`** com `sint.acrescentar` quando falta menos de 60 s (`FOLGA_S`). Tudo vai na mesma `Cena`, com um `seg` só.
- **A dobra do tempo supõe voltas iguais:** `noHino`, `dobrarNoLaco` e `voltaNoLaco` usam uma largura fixa `L = b − a`. A barra, o karaokê, a partitura, a pausa e o reagendar leem a posição por `noHino`.
- **As voltas já são contadas** (`motor.laco.volta`, a cada tique). Mas, ao pausar e continuar com algo mudado, ou ao buscar dentro do trecho, `reagendar` recalcula a volta por `voltaNoLaco(batida)` com a batida já dobrada, e ela volta a 0. Hoje isso não importa. No modo progressivo, voltaria ao degrau inicial.

### Perguntas em aberto
1. ~~Degrau por voltas ou por tempo?~~ **Por voltas:** o motor já conta voltas; por tempo, o degrau cairia no meio de uma volta.
2. Ao chegar a 100%, repete nele para sempre (como o laço de hoje, que nunca para sozinho) ou para? **Decisão do responsável.**
3. ~~Muda sem estalo nem salto de tom?~~ **Tom: sim, não muda** (sem `playbackRate`). **Sem estalo: sim, desde que as voltas lentas sejam montadas já esticadas dentro do bloco** (ver abaixo). Reagendar a cada degrau deixaria o vazio de ~0,1 s.
4. **Referência dos 100%:** o laço agenda com `cfg.andamento`, o andamento **escolhido** no controle, e não o do hino. É a referência natural: quem baixou para 80 bpm começa em 56 (70%). Falta decidir se o degrau inicial respeita o mínimo do controle (`ANDAMENTO_MIN` = 40 bpm; 50% de 60 bpm daria 30).
5. **Nova:** os parâmetros (partida, degrau, N) ficam lembrados como preferência? O laço em si não é lembrado.

### Impacto técnico (conferido no código)
- **Caminho viável:** esticar cada volta lenta dentro do próprio bloco. A volta `k`, com fator `f_k`, tem início e duração das notas multiplicados por `1/f_k`, na `Cena` do andamento de 100%. A emenda continua exata por construção, como hoje. Muda: `vozesEmLaco`/`primeiroBloco` (fator por volta); `seguirLaco`, que passa a montar cada bloco na hora enquanto sobe (não pode repetir `l.bloco`; ao chegar em 100% volta a repetir); e a dobra do tempo, que passa a ser **por trechos** (soma das larguras das voltas), para a barra e o karaokê seguirem certos.
- **O degrau vem do motor, não da batida:** guardar a volta absoluta (ou o degrau) e preservá-la em `reagendar` (pausa, busca dentro do trecho), senão o degrau volta ao início.
- **Gravados nas voltas lentas:** as notas ficam mais longas. As amostras do pacote têm 2,6 s segurada mais 0,5 s de cauda (ver I-23): uma nota longa a 50% pode acabar antes da hora. Isso já acontece hoje em andamento baixo; conferir de ouvido.
- **Tela apagada:** sem risco novo. Os blocos continuam agendados à frente, e a emenda não depende de temporizador. Com voltas lentas, um bloco de 120 s cobre menos voltas, mas a folga de 60 s continua valendo.
- **Modo leve (LEVE-08):** sem custo novo relevante (blocos diferentes em vez do mesmo, de poucos KB).
- **Tela:** um interruptor "subir aos poucos" junto do botão de 3 estados (`LacoDoTrecho.svelte`) e a leitura do degrau ("volta 3 · 80%"). O leitor de tela é avisado só na troca de degrau, num `role=status`, para não falar por cima da música. No miniplayer e na notificação, nada além do indicador do laço que já existe.
- **Testes:** os puros em `tests/reproducao-laco.test.ts` (o bloco com fator por volta e a dobra por trechos).
- **Sem duplicação:** nenhuma ideia aberta trata disso; estende só a I-16.

### Critérios de aceitação (propostos)
- Com o modo ligado, cada volta toca no andamento do seu degrau, sem estalo nem silêncio na emenda, no gravado e no sintetizado, e sem mudar o tom.
- A barra, o karaokê e a partitura acompanham as voltas lentas sem salto.
- Pausar e continuar, ou buscar dentro do trecho, mantém o degrau em que estava.
- A pessoa vê em que degrau está e consegue sair do modo sem perder o laço marcado; o leitor de tela anuncia só a troca de degrau.
- Com a tela apagada por 5 min, os degraus continuam subindo (o mesmo teste da I-16 na seção 7 de `roadmap-pendencias.md`).
- Desligado, o laço se comporta exatamente como hoje.

### Implementada (2026-12-17)

- **Decisões:** (1) ao chegar a 100% o laço **segue** repetindo nele; (2) partida, degrau e voltas **não são lembrados** (valem enquanto a tela existe; o laço também não é lembrado); (3) a referência dos 100% é o andamento **escolhido** (`cfg.andamento`) e a primeira volta nunca fica abaixo de `ANDAMENTO_MIN` (40 bpm): 50% de 60 bpm parte de 40 bpm (67%). Valores: partida de 50% a 90% (padrão 70%), degrau de 5% ou 10% (padrão 10%), de 1 a 8 voltas por degrau (padrão 2).
- Cada volta lenta é esticada dentro do próprio bloco (`reproducaoLacoSubida.ts`, com a rampa em `reproducaoRampa.ts`): sem `playbackRate` (o tom não muda), sem reagendar por degrau e com a emenda exata. A dobra do tempo passou a ser por trechos (larguras diferentes) em `reproducaoLaco.ts`, e a volta absoluta vem do relógio do motor, preservada em `reagendar` (pausar, continuar e buscar dentro do trecho mantêm o degrau). Desligado, o laço é o de sempre (coberto por teste).
- Tela: o interruptor "Subir aos poucos" em `LacoDoTrecho.svelte`, com a leitura "volta N · X%" e um `role="status"` só na troca de degrau; textos em pt, en e es. Testes: `tests/reproducao-laco-subida.test.ts` e o e2e. **PR #673.**
- **Pendente:** só no aparelho, a tela apagada por 5 min com os degraus subindo e ouvir o gravado em 50% (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).
- O sumário está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-66).

---

## I-61 — Afinador: instrumentos em qualquer tonalidade, não só os quatro fixos

- **Status:** anotada (sem código)
- **Origem:** sugestão recebida em 2026-12-04, repassada pelo responsável. Resumo (feito por IA, a pedido dele): a pessoa sugere que o sistema não fique limitado a quatro tipos fixos de instrumentos, como em dó ou em si bemol; que permita o cadastro ou uso de instrumentos em várias tonalidades, possivelmente nas doze. Cita a gaita como exemplo: normalmente há uma gaita específica para cada tonalidade. Na opinião dela, implementar não seria muito complexo, então seria melhor deixar a configuração mais aberta. É uma sugestão para ampliar as possibilidades, não uma exigência.
- **Prioridade:** a definir

### O problema
Hoje `DESLOCAMENTO_ESCRITO` em `src/lib/afinador.ts` tem só `concerto`, `si_bemol`, `mi_bemol` e `fa`. Quem toca um instrumento em outra tonalidade não consegue fixar o dele.

### O que se deseja
Escolher o instrumento por tonalidade (as 12) no cartão "Fixar o meu instrumento", e ver a nota que ele lê.

### Leitura
- Parece pequeno: `notaEscrita` já só soma um número de semitons, então o tipo passa de 4 nomes para um valor de 0 a 11, mais a lista de opções e o que o cartão guarda.
- O trabalho está no rótulo ("Si♭" sozinho engana: trombone em clave de fá, sax tenor etc.) e na gaita, que é "em Sol" porque a escala dela começa em Sol, o que **não** é transposição de partitura. A tabela de transposições e o rótulo por instrumento já estão em [`archive/ideia-detectar-nota-tocada.md`](archive/ideia-detectar-nota-tocada.md) (seção "Transposição").

### Perguntas em aberto
1. O que se espera da gaita: dizer em qual gaita tocar cada hino, ou só ler a nota?
2. As 12 tonalidades ou só as que a orquestra usa de fato?
3. Mostrar a linha de todas ao mesmo tempo (modelo Band Toolbox) ou só a do instrumento fixado?

### Impacto técnico (hipóteses)
- `Transposicao` vira um número (semitons) em vez de quatro nomes; manter os nomes antigos como atalhos e converter o que já está guardado.
- Testes de `notaEscrita` para as 12 e para a conversão do valor antigo.

### Critérios de aceitação (propostos)
- Escolher uma das 12 tonalidades mostra a nota escrita certa, com a oitava.
- Quem já tinha Si♭, Mi♭ ou Fá fixado continua com o mesmo instrumento depois da mudança.

### Implementada (2026-12-17)

- **Decisões do responsável** (as três perguntas): só ler a nota na gaita (o app não diz em qual gaita tocar); as 12 tonalidades; só a linha do instrumento fixado.
- `Transposicao` passou a ser o deslocamento em semitons (0 a 11, o complemento da tonalidade: Dó = 0, Si♭ = 2, Fá = 7, Mi♭ = 9); `notaEscrita` soma como antes, então os 4 casos antigos dão o mesmo resultado (`DESLOCAMENTO_ESCRITO` ficou como os 4 atalhos). As contas estão em `afinadorTransposicao.ts` e a preferência em `afinadorInstrumento.ts` (módulos pequenos para o Tezcat não piorar).
- O que já estava guardado (`concerto`, `si_bemol`, `mi_bemol`, `fa`) é convertido ao ler; valor inválido volta a Dó; o valor novo é gravado como número.
- O cartão "Meu instrumento" ganhou `TonalidadeDoInstrumento.svelte`: 12 botões de rádio em grade (4 por linha a 320 px, alvo de 44 px), rótulo por tonalidade ("em Si♭" para o leitor de tela) e a linha "quando soa Dó4, ele lê …", com a oitava. A lista de instrumentos de exemplo existe só para Dó, Si♭, Mi♭ e Fá (a tabela não sustenta nomes nas outras 8). Dó♯ e Fá♯ seguem a grafia fixa do app.
- Testes: unidade (as 12 tonalidades, a conversão do valor antigo, valor inválido, ida e volta) e um bloco no e2e. **PR #674.** Não foi conferida no aparelho (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).
- O sumário está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-61).

---

## I-70 — CI/CD mais rápido e mais enxuto (cortar o `cache: npm`, desligar o iOS hospedado, não perder runs na `main`, pular o que o diff não toca)

- **Status:** **revisada** (2026-12-17; revisão de um Opus 5 conferida contra o código e a API do GitHub, somente leitura) e **em implementação por PRs pequenas** (ver "Plano"). Os tempos são do CI da `main` (run `50155156374`).
- **Origem:** o responsável, 2026-12-17: "poderíamos trabalhar um pouco no CI/CD... está com muitos [checks]; ver quais são realmente necessários, ajustar, paralelizar para ficar mais rápido, as melhores práticas".
- **Prioridade:** alta (a máquina de CI está saturada e a fila atrasa toda PR).

### O problema
- **Tempo por job** (App 10,2 min, Leitor 10,8, Karaokê 12,3, Conversor 0,7): `actions/setup-node` com `cache: npm` leva **7,3 / 6,4 / 5,9 min**; o `rust-cache` do Leitor 3,9 min; o e2e em si 6,2 min; o Vitest, segundos.
- **A causa do `setup-node` lento:** o Node 22 já está no cache de ferramentas do runner (0,1 s); o que demora é restaurar **965 MB de cache npm pela internet** (~2,7 MB/s, 4 jobs ao mesmo tempo), extraídos com `tar -P` **por cima do `~/.npm` do usuário** (2,1 GB, compartilhado com outros projetos). O `npm ci` com o cache local quente leva 2 s.
- **O cache do GitHub está estourado** (11,1 GB em 34 entradas; o limite é 10 GB) e se apaga sozinho: a chave do `rust-cache` inclui o hash do `CARGO_HOME`, que é diferente em cada runner (uma entrada de 747 MB por runner), e grava cópias de 750 a 970 MB em `refs/pull/N/merge`.
- **O gargalo real é a FILA, não o tempo de job:** só **6** runners levam o rótulo `biblioteca-musical` (o `-7` é só `claude-review`), e os 7 aceitam `claude-review`, então o review e o resolve-threads também ocupam o CI. Jobs esperam 10 a 15 min por runner. Os runners **não** são compartilhados com nicska, infra-aesir e signworkhub (cada um tem os seus); o que se compartilha é a **máquina** (16 núcleos para ~29 runners): carga 13 a 14 nos picos, e o Karaokê estourou o `timeout-minutes: 15` (cancelado aos 387 de ~448 `ok`). **Dividir jobs piora a vazão.**
- **Bug na concorrência da `main`:** `ci.yml:14-17` usa `group: ci-${{ github.ref }}` com `cancel-in-progress: false` no push; o GitHub guarda só **um** run pendente por grupo, então o 3º push cancela o 2º, e esse commit fica sem os 4 `success` e **não pode receber tag**. Nos últimos 60 pushes na `main` houve 6 `cancelled`.
- **iOS hospedado:** `ios-pr`, `ios-sonda` e `ios-aparelho` (`macos-26`) falham ou ficam 15 min na fila sem minutos (até janeiro de 2027) e deixam toda PR que toca `src-tauri/**` em `UNSTABLE`. Nenhum é check obrigatório (obrigatórios: só os 4 do `ci`, `strict: false`, conversas resolvidas).
- **O teste mais lento das ferramentas:** `pytest tools` leva 124 s, dos quais **118 s num só arquivo**, `tools/test_analisar_timbres.py` (abre um Python com numpy por nota, pelo ffmpeg falso). O `pip install` do venv leva só ~18 s.

### O que se deseja (ordem do plano)
1. **`setup-node` sem cache do npm** (`cache` removido e `package-manager-cache: false` explícito, porque a v7 liga o cache sozinha se alguém puser `packageManager` no `package.json`), mantendo a **mesma versão de Node em todo o CI**. Meta: ~5 a 6 min a menos por job. Junto: grupo de concorrência da `main` por commit (`ci-${{ github.event_name == 'pull_request' && github.ref || github.sha }}`), `persist-credentials: false` nos checkouts do `ci.yml`, `cargo fmt --check` logo no começo do Leitor (falha rápida) e **`npm run build` no job App** (hoje só o Leitor roda `vite build`).
2. **iOS hospedado só com a variável `IOS_HOSPEDADO == 'true'`** (ou `workflow_dispatch`), por `if:` **no job**: o check fica `skipped` (neutro) e a PR deixa de ficar `UNSTABLE`. No `ios-sonda.yml` só o job `sonda`; o `sem-sonda` (runner local) continua. O `ios-aparelho` do release também fica desligado (hoje é desejável: o `publicar` já trata o pulado). Documentar em `CONTRIBUTING.md` e `docs/release-e-apk-no-github.md`.
3. **Acelerar `tools/test_analisar_timbres.py`** (118 s → menos de 20 s): guardar o sinal por nota ou usar menos notas, sem perder a cobertura.
4. **Pular Rust e Karaokê em PR só de documentação, sem pular o JOB.** O release exige a conclusão `success` nos 4 checks do commit da tag (`release.yml:67`, `tools/release_versao.py:13`); um job pulado por `if:` fica `skipped` e **reprova a tag**. Por isso o job roda sempre, e só os passos caros levam `if: steps.mudancas.outputs.rodar == 'true'` (o check fica `success`, com uma linha "pulado: só documentação" no log; ~10 s de runner). **Push na `main`, `workflow_dispatch` e qualquer erro no cálculo: rodar tudo.** O cálculo fica **dentro de cada job** (sem job `mudancas` e sem `needs`: se o job de cálculo falhasse, os dependentes ficariam `skipped`, que conta como verde, e uma PR entraria sem teste). Em PR, `fetch-depth: 2` e `git diff --name-only --no-renames HEAD^1 HEAD` (o checkout de PR é o commit de merge; `--no-renames` lista o caminho antigo e o novo). Desenho seguro: **só pula se TODOS os arquivos casarem com a lista do que pode pular**: `docs/**`, os `.md` da raiz (`README*`, `CONTRIBUTING*`, `SECURITY*`, `CHANGELOG.md`), `LICENSE`, `.github/ISSUE_TEMPLATE/**`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/FUNDING.yml`, `.github/CODEOWNERS` (nunca `**/*.md`, que pegaria `.md` dentro de `src/` e `tools/`). O App **nunca** pula (o Vitest lê `docs/licencas-de-terceiros.md`: `tests/licencas.test.ts`, `tests/autorizacao.test.ts`). O script do cálculo é testável (`tools/ci_mudancas.py` com teste no `pytest tools`).
5. **Depois, e só se medir:** `CARGO_TARGET_DIR` persistente por runner e por job, definido **só no `ci.yml`** (nunca no `.env` do runner: vazaria para o `release.yml` e o `android-pr`, que evitam cache de propósito), com o `rust-cache` só no hospedado e gravando só na `main`, e faxina por tamanho. O `actions/checkout` roda `git clean -ffdx` (o `target/` some a cada run), e os 3,9 min do `rust-cache` são o download de 748 MB. Num repositório **público** com runner próprio, um `target` persistente é um vetor de persistência: hoje a aprovação de fork está em `all_external_contributors`, o que reduz o risco.
6. **Higiene (pequena):** fixar por SHA as actions ainda soltas (`ci.yml`, `claude-code-review.yml`, `claude-resolve-threads.yml`; o `anthropics/claude-code-action@v1` mexe com segredo e escrita), rodar `actionlint` local antes de cada PR de workflow, e (ação do responsável) apagar as entradas `node-cache-*` e `v0-rust-leitor-*` velhas do cache depois do merge.

### O que NÃO vale a pena (e por quê)
- **Dividir o App em dois jobs:** sem o `setup-node` lento ele cai para ~3 min, abaixo do Karaokê; o custo é um runner a mais numa máquina saturada.
- **Fatiar o Karaokê em 2 ou 3 jobs:** o `karaoke.mjs` tem ~3.000 linhas sequenciais com estado acumulado (preferências, zoom, um `location.reload()`), e os ~6 min são, na maior parte, **espera em tempo real** (o hino toca a 120 bpm; temporizadores de 10 a 14 s). A preparação fixa (Vite + Chrome + sonda) é só ~10 s. Antes disso: marcas de tempo por bloco e esperas configuráveis em modo e2e. Só fatiar se, **sem fila**, ainda passar de ~6 min.
- **`actions/cache` para pip/venv:** repete o download pela internet; o `~/.cache/pip` já está quente.
- **`npm ci --prefer-offline`** (o `npm ci` já leva 2 s), **action composta** (uma action local exige checkout antes: tiraria 3 linhas), **workflow reutilizável** (complexidade demais para 4 jobs), **`permissions` por job** (o `contents: read` global já é o mínimo) e **reduzir `timeout-minutes`** (o build frio do Leitor precisa dos 30 min).

### Perguntas (respondidas pela revisão)
1. **Node:** o `package.json` não tem `engines`, nem há `.nvmrc`; os pisos vêm do lockfile (`@sveltejs/kit` 3.5.2 ≥22.17; `jsdom` 31.3 ^22.22.2 || ^24.15 || ≥26; `vitest` 5.1.2 ^22.12 || ^24; `vite` 8.4.2 ≥22.12). O 24 (dos runners) é aceito por todos. **Remover o `setup-node` é ruim:** o CI hospedado usaria o Node da imagem (pode ficar abaixo de 22.17), e `release.yml:82-84` e `android-pr` continuam no 22. **Manter o `setup-node`, só sem cache**, com a mesma versão em todos os workflows (de preferência `node-version-file` e um `engines.node` registrado).
2. **Job pulado em check obrigatório:** conta como verde na proteção da `main`, mas **reprova a tag** (item 4). Um job com `needs` de outro pulado também fica pulado.
3. **PR só de documentação sem o CI inteiro:** aceito, pelo desenho do item 4 (o App sempre roda, o check fica `success`).
4. **`CARGO_TARGET_DIR` persistente:** só depois de medir (item 5), definido no `ci.yml`.
5. **Quanto paralelismo os runners aguentam:** pouco. A máquina tem 16 núcleos para ~29 runners; o ganho vem de cortar tempo, não de multiplicar jobs.

### Critérios de aceitação
- Uma PR típica leva **≤ 7 min de execução** (o Karaokê é o caminho crítico: ~6,2 min do e2e mais ~20 s de preparação), **medida à parte da fila**: duração de cada passo e de cada job, e fila (`created_at` até `started_at`, pela API) em 3 PRs antes e 3 depois.
- Nenhuma PR fica `UNSTABLE` por causa do iOS enquanto não houver minutos hospedados; `IOS_HOSPEDADO=true` religa tudo sem editar workflow.
- Nenhum push na `main` perde a rodada por concorrência (zero `cancelled` por substituição); o `tools/release.py tag` (simulação) acha os 4 `success` em todo commit da `main`.
- PR só de documentação passa nos 4 checks obrigatórios com "pulado" no log; PR que mexe em `src/`, em `.github/workflows/**` ou em renomeação de `src/` para `docs/` roda tudo.
- Os nomes dos 4 checks obrigatórios **não mudam** (estão fixos em `release.yml:67`, `tools/release_versao.py:13` e na proteção da `main`).
- O `release.yml` continua passando por `workflow_dispatch` num branch e, depois, numa tag (o `ios-aparelho` do release só roda em tag: validar por leitura e `actionlint`).

### Plano (PRs pequenas; cada PR roda o próprio `ci.yml` alterado)
1. `ci: Node sem cache do npm e grupo de concorrência por commit na main` (+ `persist-credentials`, `cargo fmt` cedo, `npm run build` no App).
2. `ci: iOS hospedado só com IOS_HOSPEDADO`.
3. `test(tools): teste de caracterização de timbres mais rápido`.
4. `ci: pular Rust e Karaokê em PR só de documentação` (passos com `if`, `tools/ci_mudancas.py` com teste).
5. (Se medir) `ci: target do Rust persistente nos runners locais`.
6. (Se, sem fila, o Karaokê passar de ~6 min) marcas de tempo por bloco e esperas configuráveis no `karaoke.mjs`.

### Implementada (2026-12-17, em parte)

- **O que entrou:** `setup-node` sem cache do npm, com `package-manager-cache: false`, o grupo de concorrência da `main` por commit (nenhum push cancela o run de outro), `persist-credentials: false` nos checkouts, `cargo fmt --check` cedo no Leitor e `npm run build` no job App (#671); o iOS hospedado só com `IOS_HOSPEDADO` nas PRs, sem a PR ficar `UNSTABLE` (#672 e uma correção em seguida: a variável desliga só o iOS das PRs; a tag e a execução manual sempre geram o `.ipa`); o karaokê com portas livres em vez das fixas 5199 e 9340 (#663, a causa das falhas intermitentes de "sem resposta do Chrome"); a conferência da árvore limpa antes de compilar o APK do release (#665, para o commit do app não sair com `+`); e o registro e a revisão da ideia (#670).
- **Medido no run da PR #671** (duração do job, sem a fila):

| Job | Antes | Depois |
|---|---|---|
| App | 10,2 min | 3,4 min |
| Leitor | 10,8 min | 5,5 min |
| Karaokê | 12,4 min | 6,9 min |
| `setup-node` | ~6 min (5,9 a 7,3) | 0 (0 a 1 s) |

- **O que não foi feito, e por quê:** está na seção 2 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md): pular Rust e Karaokê em PR só de documentação (só por passo, sem pular o job), o teste de timbres mais rápido, o `CARGO_TARGET_DIR` persistente (só se medir), a fixação por SHA das actions soltas, o Karaokê abaixo de 6 min e a fila de CI.
- O sumário está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-70).
