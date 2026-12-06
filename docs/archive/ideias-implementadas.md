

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

