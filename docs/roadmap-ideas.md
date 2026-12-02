# Ideias e pedidos para o futuro

Este arquivo guarda ideias, reclamações e pedidos que ainda **não** entraram no plano das etapas
([`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md)). Ele existe para nada se perder. Uma ideia só vira
trabalho depois de ser avaliada e priorizada.

Como usar: cada ideia tem um código (`I-01`, `I-02`…), a origem, o problema, o que se deseja e as perguntas
em aberto. Ao implementar, mude o status e aponte para a etapa ou o commit.

Status possíveis: **anotada** · **em análise** · **planejada** · **feita** · **descartada**.

**Conferido com o código em 2026-11-24:** as ideias abaixo seguem abertas (I-16, I-18, I-23, I-25, I-27 em parte, I-29 em parte, I-30, I-31 consolidada na I-34, I-32, I-34 e I-35); nenhuma delas tem código no app além do que cada texto diz (a I-27 só repete, no cartão Conteúdo, o que ela pedia). O Gravador (I-03), o Metrônomo (I-20), o "último hino" (I-17) e o negrito do coro e do final (I-33) já foram para o arquivo das implementadas.

**As ideias já implementadas saíram deste arquivo** (2026-11-16): o sumário, com onde está cada uma, é
[`archive/roadmap-implementadas.md`](archive/roadmap-implementadas.md); os textos originais completos estão em
[`archive/ideias-implementadas.md`](archive/ideias-implementadas.md); e o que ficou pendente dentro delas está na seção 7 de
[`roadmap-pendencias.md`](roadmap-pendencias.md). Quando uma ideia daqui for implementada, mova-a do mesmo jeito.

---

## I-16 — Repetir um trecho em laço

- **Status:** anotada
- **Origem:** ideia do assistente, 2026-11-15, ao fazer a barra de progresso que avança e retrocede.
- **Prioridade:** a definir

### O problema
Para estudar uma parte difícil, a pessoa tem de reposicionar a música à mão toda vez que ela passa.

### O que se deseja
Marcar um **início** e um **fim** na barra de progresso e a música repetir só esse trecho, até a pessoa desligar.

### Perguntas em aberto
1. Como marcar? (toque longo na barra, dois botões "A" e "B", ou arrastar uma faixa?)
2. O laço vale só para aquele hino e some ao parar, ou fica lembrado?

### Impacto técnico (hipóteses, não verificadas)
- Reaproveita `reproducao.irPara()` e o componente `Busca.svelte` (marcadores sobre a barra).
- O ponto delicado é a **emenda**: reagendar o trecho de novo leva ~0,1 s (`ATRASO_INICIAL` do sintetizador) e poderia deixar
  um vazio entre o fim e o começo; o ideal é agendar a repetição **antes** do fim, em vez de reagendar ao chegar nele.

### Critérios de aceitação (propostos)
- O trecho repete sem estalo nem silêncio perceptível na emenda, tocando ou, depois de pausar, ao continuar.

---

## I-18 — Pular uma parte inteira no miniplayer

- **Status:** anotada
- **Origem:** ideia do assistente, 2026-11-15.
- **Prioridade:** a definir

### O que se deseja
Botões "parte anterior" e "próxima parte" (Intro, 1ª, 2ª...) no miniplayer e no player, em vez de arrastar a barra.

### Perguntas em aberto
1. Só no "hino todo" (onde há várias partes) ou também nas partes tocadas sozinhas?
2. Quais ícones, e onde cabem no miniplayer sem apertar os botões que já existem?

### Impacto técnico (hipóteses)
- Os marcos das partes já existem (`atual.marcos`, em batidas, em `src/lib/reproducao.svelte.ts`) e `reproducao.irPara()` já
  reposiciona o som e a letra: o botão seria "ir ao início da parte seguinte ou anterior".

---

## I-23 — Equalizar o volume dos sons gravados, para encaixarem no conjunto

- **Status:** **etapa A (nivelar cada nota) tentada e REMOVIDA em 2026-11-16**: o responsável testou e **não sentiu diferença** na caixinha do celular ("serve para nada"). **Ele vai testar no fone de ouvido**; o resto (cadeia de saída, balanço entre vozes, amostras que acabam cedo) espera essa resposta. O rascunho foi revisado pelo subagente Opus 5 (seção "Revisão")
- **Origem:** pedido do responsável, 2026-11-16: "com os sons gravados precisamos ter uma espécie de equalização nos volumes para encaixar bem... algo que não é necessário nos sintetizados".
- **Prioridade:** a definir (mexe na qualidade percebida de **toda** audição com sons gravados)

> **Aviso do rascunho:** nada aqui foi **medido**. As amostras do banco ficam fora do Git (`sons-fonte/`) e não estavam à mão; o que vem
> do código está dito como fato, o resto está marcado como **hipótese**. A primeira etapa proposta é justamente medir.

### Respostas do responsável e a etapa A (tentada e removida, 2026-11-16)

**O que o responsável respondeu às perguntas em aberto**
- **Onde se ouve o problema:** não notou em nota longa nem em hino lento. O que percebe é que, quando as quatro vozes gravadas (soprano, contralto, tenor e baixo) ficam **"na mesma
  altura"**, fica **"bagunçado"**: falta uma equalização que ajuste o nível de cada voz. *(Interpretação registrada: "altura" = volume. Se era a altura do som, o tom, esta leitura está errada.)*
- **Balanço entre as vozes:** **não** pôr o soprano à frente; deixar como está. Ele pensou em algo **mais automático**, a desenvolver aos poucos, com a audição dele no meio.
- **Saída:** ouviu **no alto-falante do celular** (som aberto). **Não testou no fone de ouvido.** **Pendência dele: testar no fone**; a hipótese é que o problema seja do som aberto e o fone o resolva.

**Etapa A: nivelar cada nota (PR #50, APK 024).** Mediu-se toda nota de cada gravado e aplicou-se, pela `velocity` do smplr, a correção em dB que leva a nota ao nível médio do instrumento, com liga/desliga em
Ajustes. **A medição se confirmou** (reproduzida de forma independente: a amplitude entre as notas de cada instrumento é de 2,5 a 10 dB, média 6,1 dB; validada com outras janelas de tempo e a curva do
celular, ela cai para 0,8 a 1,2 dB). **Mas o responsável testou no celular e não sentiu diferença**, e pediu para **remover**; foi removida (app, ferramenta, mapa e testes) no mesmo dia.

**O que fica aprendido**
- A variação entre as notas **dentro** de cada instrumento é real, mas **não é o que ele ouve como "bagunçado"**, e na caixinha do celular, que quase não reproduz o grave, uma correção de poucos dB entre notas é inaudível.
- O que **continua hipótese, e não foi tentado**: o **compressor** que atua sempre e comprime a soma das vozes (etapa C), um **balanço automático entre as vozes** (B), e as **amostras que acabam cedo**, sem laço (0b).
- **Método:** a medição acertou o número e errou o alvo. A próxima tentativa **não deve começar por uma correção medida, e sim por prévias A/B renderizadas** para o responsável escolher de ouvido, como foi feito com os timbres
  (`tools/previas-timbres.mjs`): a cadeia atual contra variantes (sem o compressor, com margem, com o grave reforçado para a caixinha), no celular e no fone. Só depois do que ele escolher se implementa.

### Esclarecimento do responsável (2026-11-17): é um equalizador de CANAIS, não de um único áudio
O responsável pediu para registrar que **o nivelador não fez efeito** e que **o que é necessário é um equalizador de canais de som** (o balanço entre as vozes, a mistura de soprano, contralto, tenor e baixo, como numa mesa de
mixagem), **e não equalizar um único áudio** (o nível das notas dentro de **um** instrumento, que foi o que a etapa A fez). Isso muda o alvo da I-23: o que ficou sem tentar, e agora é o caminho, é a **mistura entre os canais**
(o balanço entre as 4 vozes, e a cadeia de saída que as soma: o compressor), e não o nível de cada nota de cada instrumento.

### Revisão (2026-11-16, subagente Opus 5)

**Como foi feita.** Leitura crítica do rascunho contra o código, mais uma **medição offline do revisor** nas amostras locais (`sons-fonte/`, fora do Git): `ffmpeg` e as
funções do próprio `tools/analisar-timbres.py`, janela de 0,45 a 1,2 s, curva A, ganho do app, **todas as notas** da faixa de vozes dos 16 gravados. Os números
abaixo são dessa medição e **não foram reproduzidos** por quem escreveu este doc. Quatro pontos centrais foram **conferidos no código** depois: o compressor é
criado sem parâmetros e o mestre é 0,9 (`sintetizador.ts:167-170`); o smplr soma um `extraGain` de 5 por padrão e o app **não** passa `loadLoopData`; cada nota é
renderizada com 2,6 s segurada + 0,5 s de cauda (`tools/renderizar-banco.mjs`); e andamento, tom e instrumento só mudam com a música parada ou pausada (`Player.svelte`).

**Veredito.** Não está pronta para virar tarefa. O diagnóstico parte de uma **cadeia de saída incompleta** (faltam os +3,8 dB do smplr, o ganho de compensação
automático do compressor, a referência de pico e a duração das amostras). Precisa de medição, que já dá para fazer em parte.

**Fatos do rascunho que estão errados ou imprecisos**
- **Nível do sintetizado "vem de medidas":** o `nivel` é `base.nivel × fator`, e o `fator` só corrige o fator de crista para manter o RMS da tabela antiga (limite 0,5 a 2;
  `timbres.ts:117-124`). O que foi medido é o **timbre**, não a sonoridade, e no **FluidR3**, enquanto os gravados de hoje são do **GeneralUser GS**. Os órgãos não têm timbre.
- **"Trecho de 0,75 s depois do ataque":** a janela vai de 0,45 a 1,2 s depois do **início** (5% do pico), e o nível é uma média de potência de 3 alturas, dominada pela mais forte
  (a flauta ficou com mediana −26,6 dB, 2 dB abaixo do alvo).
- **Cadeia do gravado:** velocity 90 → ganho `vel²/16129` (0,50) → canal com `extraGain` 5 e volume `100²/16129` (0,62) → pan → ganho do instrumento → ganho da voz → mestre 0,9 →
  compressor. O smplr soma **+3,8 dB (×1,557)**, que a calibração ignora. O pico real de uma voz na entrada do compressor é ≈ 0,85 × 1,557 × 0,9 ≈ **1,19** (acima de 0 dBFS), e não 0,85;
  com o banco atual o limite de pico nem atua (maior pico×ganho medido: 0,41, trompa).
- **"Contrabaixo mudo acima da 59":** valia para o FluidR3. No GeneralUser GS **não há nota muda** nas faixas de voz dos 16 instrumentos. (O próprio script se contradiz: linha 44 diz "até a 57", linha 311 diz 59.)
- **Os comentários do código discordam sobre a referência de volume:** `sintetizador.ts:140` ("iguala ao da síntese equivalente"), `realista.ts:13-16` (alvo absoluto de curva A) e
  `timbres.ts:116` ("calibrados contra a síntese"). Alguém precisa decidir qual é a referência.
- **"Ao vivo" (no descarte do LUFS):** só o **volume e o mudo** mudam ao vivo; andamento, tom e instrumento só parados ou pausados. O descarte continua certo (CPU, memória, karaokê), mas o argumento muda.
- **A ferramenta mede o banco errado por padrão:** `analisar-timbres.py` usa o FluidR3 (`FONTE`). Toda medição da I-23 precisa de `--fonte sons-fonte/GeneralUserGS/amostras`.

**Hipóteses**
1. **Variação dentro do instrumento: sustentada em parte.** Amplitude entre notas na faixa das vozes (curva A, dB): trompete 2,5 · violino 3,1 · viola 4,0 · trombone 4,4 · fagote 4,9 · trompa 4,9 ·
   clarinete 5,6 · violoncelo 5,6 · oboé 6,1 · sax tenor 6,1 · tuba 6,9 · contrabaixo 7,6 · sax alto 8,4 · órgão 8,7 · flauta doce 8,8 · **flauta 10,0**. O maior salto entre notas vizinhas fica em 1,2 a
   2,5 dB (só o sax tenor passa, com 3,1). Ou seja, é uma **inclinação** (o agudo mais forte; flauta e órgão têm o máximo na nota 81), **não** notas que saltam. Falta ouvir para confirmar.
2. **Entre instrumentos: não dá para concluir.** As medianas ficaram entre −24,5 e −26,6 dB A (nível médio razoavelmente igual). Região, ataque e mascaramento pedem a mistura renderizada e o ouvido.
3. **Compressor: fortemente sustentada pela aritmética.** Padrões do Web Audio (limiar −24 dB, joelho 30, razão 12, ataque 3 ms, soltura 250 ms), mais um **ganho de compensação automático**
   (`makeupGain`, estimado em ~+5 dB, **não verificado no navegador**) e 6 ms de atraso. Uma voz sustentada chega a ≈ −22 dB A (já no joelho) e 4 vozes a ≈ −16 dB: o compressor atua **sempre**, também
   no sintetizado. O que muda entre os modos é o envelope.
4. **Volume por voz muda o balanço: sustentada.** O volume e o mudo entram **antes** do mestre; como o compressor não é linear, baixar ou silenciar uma voz **aumenta as outras**. A calibração supõe volume 1 e uma voz sozinha.

**Lacunas que o rascunho não via**
- **As amostras acabam cedo (o candidato mais forte a "sumir").** São 2,6 s segurada + 0,5 s de cauda, **sem laço** (`loadLoopData` falso, e o README do smplr o marca "experimental, can produce clicks"). Uma mínima a
  40 bpm (3 s) ou uma semibreve a 90 bpm (2,67 s) se apaga antes de acabar, e **nenhum mapa de ganho resolve isso**. Alguns instrumentos também caem durante a nota segurada (trompete até −6,1 dB; sax tenor −2,5; trompa −2,7).
- **Notas curtas:** a janela da medida pula o ataque, e uma colcheia a 90 bpm (0,33 s) é quase só ataque; o nível sustentado não a representa.
- **Transposição:** o mapa precisa ser indexado pela altura que **soa** (`midi + transposição`, ±6), nas amostras 30 a 86, com o valor da borda nas pontas.
- **Ganho por nota pela `velocity`:** o `NoteEvent` do smplr não tem campo de ganho, então **não precisa de um `GainNode` por nota**: `velocity = 90·√g`, **limitada a 127** (acima disso a nota some: o casamento de regiões
  exige `velocity <= 127`), o que dá no máximo +6 dB a partir de 90.
- **As etapas C e D mexem no sintetizado também** (a cadeia é compartilhada). Trocar o compressor por um limitador tira o ganho de compensação automático (~+5 dB, estimado): **regressão provável do volume geral** nos dois modos.
- **Falta o critério** "alternar entre Sintetizado e Gravado não muda o volume" (a referência hoje é contraditória, ver acima).
- **Vazamento pequeno:** cada `tocar()` cria compressor e mestre novos, e `parar()` desconecta só o mestre.
- **Memória (já existe, fora da I-23):** o cache por (instrumento, voz) decodifica o mesmo instrumento uma vez por voz (órgão em 4 vozes ≈ 130 MB estimados).

**Plano revisado (a ordem muda)**
0. **Medir.** Dispersão por nota **já feita** pelo revisor (falta acrescentar notas curtas com ataque, a queda de 0 a 3 s e `ffmpeg ebur128` contra a curva A). A **mistura de 4 vozes e a redução do compressor só saem com o motor real**:
   estender `tools/previas-timbres.mjs` (Chrome headless **mudo**, `OfflineAudioContext`, código do app com o smplr, `ctx.suspend(t)` amostrando `reduction`), rodando em **dois motores** (Chromium e WebKit).
   Limiares a acrescentar: **inclinação** (dB por oitava) e **queda de nota longa** (por exemplo, mais de 6 dB antes do fim).
0b. **Decidir o laço ou a cauda maior** das notas longas (`loadLoopData` ou `renderizar-banco.mjs`): hoje é o jeito concreto de a voz "sumir".
C. **Cadeia de saída** (alvo explícito, sem o ganho de compensação implícito, limitador com margem), **antes** de A e B: o compressor muda o nível de tudo, e calibrar notas antes de fixá-lo mede sobre um alvo móvel.
A. **Mapa por nota** (uma inclinação, ou âncoras a cada 3 semitons: os saltos entre vizinhas são pequenos).
B. **Encaixe entre vozes**, de ouvido.
D. Equalizador por frequência **só** se houver mascaramento.

**Perguntas em aberto: o que o revisor recomenda**
1. **Só volume**, sem timbre (decisão técnica, pode ser do projeto).
2. **Balanço:** todas iguais, com um parâmetro opcional de +1 a +2 dB para o soprano. **Só o responsável decide.**
3. **Onde se ouviu o problema:** **só o responsável responde.** Vale perguntar se foi em **nota longa ou hino lento** (separa "a amostra acabou" de "o nível está errado").
4. **Alvo de volume:** manter o percebido atual, compensando o ganho de compensação que se perder ao trocar o compressor; subir o volume no celular é decisão de ouvido **do responsável**.
5. **Saída:** curva A como base e conferir no celular (a ferramenta mede os dois); priorizar o celular **se o responsável confirmar** que é o uso principal.

**O que não foi verificado:** o valor exato do ganho de compensação no Chromium e no WebKit; os filtros `ebur128` e `loudnorm` do `ffmpeg` na prática; boas práticas de limitador em Web Audio.

**Primeiro passo concreto:** estender o `previas-timbres.mjs` para renderizar 2 ou 3 hinos com 4 vozes gravadas e com o sintetizado, gravando o nível ao longo do tempo, a redução do compressor e a queda das notas com mais de 2,6 s; juntar com a tabela por nota já
medida e **perguntar ao responsável onde ouviu o problema**. Só então escolher entre laço/cauda, cadeia de saída e mapa por nota.

### O problema
**O que o código já mostra (fatos):**
- O **sintetizado** nivela **por instrumento e por nota**: `perfilDaNota(id, midi).nivel` (`src/lib/timbres.ts`) vem de medidas, com uma âncora a
  cada 3 semitons (`timbres.json`). Por construção, uma nota não salta mais que a vizinha.
- O **gravado** tem **um único** `ganho` por instrumento (`src/lib/realista.ts`), calculado por `tools/analisar-timbres.py --calibrar` para
  todos terem o **mesmo nível médio no ouvido** (curva A, alvo −24,6 dB), medido em **só 3 ou 4 alturas** por instrumento, num trecho de
  0,75 s depois do ataque. O `velocity` é **fixo em 90** (`sintetizador.ts`). **Não há nenhuma compensação por nota.**
- Cada voz pode ter um instrumento gravado **diferente** (I-09/I-10): o conjunto é uma mistura de até 4 instrumentos de bancos de amostras,
  cada um com o seu jeito.
- A cadeia de saída é: ganho da voz (o volume que a pessoa escolhe) → mestre (0,9) → um `DynamicsCompressor` **com os valores padrão** → saída.
- O script já limita o ganho pelo **pico** (`PICO_MAXIMO` = 0,85 de amplitude numa voz sozinha, "acima disso, 4 vozes somadas passam do que o compressor segura"): o compressor já foi uma preocupação ao calibrar.
- O próprio script registra que "o banco deixa algumas notas **mudas**" (por exemplo, o contrabaixo acima da nota 59): o banco **não é uniforme**.

**Hipóteses (não medidas):**
1. **Dentro de um instrumento**, o nível varia de nota para nota (camadas de amostras, regiões afinadas e gravadas em dias e microfones
   diferentes). Um ganho único acerta a **média** e deixa notas que **saltam** ou **somem**, o que se ouve como uma voz "irregular".
2. **Entre instrumentos**, "mesmo nível médio na curva A" não basta para **encaixar**: pesam também a **região** (o grave quase some no
   alto-falante do celular: o script já tem a medida "celular", com os graves cortados), o **ataque** (percussivo x sustentado) e a
   textura de **quatro vozes somadas**. Uma tuba e um violino no mesmo nível médio não se acomodam do mesmo jeito.
3. O **compressor padrão** do Web Audio (valores da especificação: limiar −24 dB, joelho 30, razão 12, ataque 3 ms, soltura 250 ms; **conferir**)
   pode estar **agindo de forma audível** quando as 4 vozes gravadas somam, "bombeando" o volume. Com sintetizado, as amplitudes mais
   previsíveis talvez o evitem.
4. O volume que a pessoa escolhe por voz **muda o balanço** que a calibração supôs.

### O que se deseja
Ouvir um hino com as vozes gravadas **sem nenhuma voz saltando ou sumindo**, em **qualquer combinação** de instrumentos escolhida, no alto-falante
do celular e no fone, **sem que o volume geral do app mude de modo perceptível** (o alvo atual de −24,6 dB se mantém, salvo decisão em contrário).

### Perguntas em aberto
1. **"Equalizar" é igualar volumes** (por nota e entre instrumentos), **ou também mexer no timbre** (um equalizador por frequência em cada voz,
   como numa mesa de mixagem)? Recomendação: **só volumes** primeiro; o filtro por voz só se a medição mostrar uma voz **mascarando** outra.
2. **Que balanço entre as vozes?** Todas iguais, ou a melodia (soprano) um pouco à frente? É decisão de **ouvido**, do responsável.
3. **Onde se ouviu o problema?** Um exemplo concreto (qual instrumento, qual nota ou hino, celular ou fone) encurta muito a medição.
4. **Alvo de volume geral:** manter −24,6 dB ou subir (celular costuma soar baixo)?
5. **Para qual saída calibrar:** alto-falante do celular, fone, ou os dois (a ferramenta já mede os dois)?

### Caminhos possíveis (hipóteses, do mais barato ao mais caro)
**Etapa 0, medir (sempre primeiro).** Estender `tools/analisar-timbres.py` (ou uma ferramenta irmã) para medir **cada nota** da faixa das vozes de
cada gravado (curva A e "celular", janela do trecho sustentado) e relatar: a **dispersão entre notas** de cada instrumento (desvio, nota mais forte
e mais fraca, notas mudas); o nível da **mistura de 4 vozes** de um hino de amostra, renderizada offline com o **mesmo grafo** do app; e a **redução de
ganho do compressor** (`DynamicsCompressorNode.reduction`) durante a música. Só então decidir. Limiares **propostos** (a validar de ouvido): uma
diferença de ~1 dB mal se nota e **mais de ~3 dB entre notas vizinhas** incomoda; o compressor que reduz **mais de ~3 dB** com frequência merece atenção.

**A. Mapa de ganho por nota (offline).** Medir o nível de cada nota de cada gravado e guardar uma tabela de ganho por altura (todas as notas, ou
âncoras a cada 3 semitons interpoladas, como o `timbres.json` do sintetizado), aplicada ao tocar. Mesmo desenho que o sintetizado já tem. A tabela
é pequena e **mora no app** (não exige regerar o pacote de sons); a calibração roda por script e se refaz quando o banco mudar (a nota do
`realista.ts` já pede isso). Cuidado com notas mudas ou artefatos: manter um **teto** (o script já limita o ganho pelo **pico**: `PICO_MAXIMO` = 0,85 de amplitude numa voz sozinha, para as 4 somadas não passarem do que o compressor segura). Depende de como o `smplr` aceita
um ganho por nota (ver "Pesquisar").

**B. Encaixe entre as vozes.** Ponderar a calibração entre instrumentos pela **região** e pelo **papel** (se a resposta à pergunta 2 for "melodia
à frente"). É só números na mesma tabela da etapa A.

**C. Cadeia de saída.** Trocar o compressor padrão por um **limitador transparente** (limiar perto do topo, razão alta, ataque curto) que só pegue os
picos, e dar **margem** (headroom) à soma de 4 vozes em vez de comprimir. Medir antes e depois com os mesmos hinos.

**D. Equalizador por frequência em cada voz** (só se a pergunta 1 pedir): filtros passa-alta abaixo da faixa da voz e uma prateleira leve; custo de CPU no
celular por voz.

**Descartada à partida: normalizar o hino inteiro para um alvo de loudness (LUFS).** Exigiria **renderizar o hino todo** antes de tocar, e hoje o som é
gerado **em tempo real**, para mudar andamento, tom, instrumento e silenciar vozes ao vivo; renderizar de novo a cada mudança mexe no player e no karaokê
(o mesmo custo já registrado na I-22).

### Pesquisar antes de construir (regra do projeto)
- Como o `smplr` (`Soundfont`) traduz `velocity` em ganho e se aceita **ganho por nota** (opções do `start`); sem isso, um `GainNode` por nota agendada.
- Medida de loudness por padrão (**EBU R128 / ITU-R BS.1770**, ReplayGain): o `ffmpeg` que o script já usa tem os filtros `ebur128` e `loudnorm`, que
  evitam reinventar a medida; comparar com a curva A que o script usa hoje.
- Os parâmetros do `DynamicsCompressorNode` no padrão do Web Audio e boas práticas de limitador em Web Audio.
- Registrar aqui o que for lido (fonte, data, o que serviu).

### Impacto técnico (hipóteses)
`src/lib/realista.ts` (tabela de ganho por nota, no lugar de um número), `src/lib/sintetizador.ts` (`real()` e o `start` de cada nota; a cadeia do
mestre), `tools/analisar-timbres.py` (a medição) e `docs/pacote-de-sons.md` (o registro da calibração). **Sem mudança no pacote de sons** se a
tabela morar no app. Relaciona-se com a **I-15** (o sintetizado já nivela por nota), a **I-07** (pacote de sons) e a **I-09/I-10** (trocar o
instrumento por voz): quanto mais combinações possíveis, mais a calibração **por instrumento sozinha** deixa de bastar.

### Critérios de aceitação (propostos)
- **Por instrumento:** a dispersão de nível **entre notas** da faixa das vozes dele fica dentro de **±1,5 dB** (medida da etapa 0 repetida depois).
- **Entre vozes:** num hino de amostra, com **qualquer par** de instrumentos gravados na mesma dinâmica, a diferença de nível (curva A e "celular")
  fica dentro de **2 dB** (ou do balanço escolhido na pergunta 2).
- **Volume geral:** o nível da mistura fica **dentro de ±1 dB do atual** (ou do novo alvo, se a pergunta 4 mudar).
- **Compressor:** nos hinos de amostra, a redução de ganho fica **abaixo de ~3 dB** na maior parte do tempo (ou o compressor é substituído).
- **De ouvido, no celular e no fone:** o responsável ouve 5 hinos com 3 combinações de instrumentos e **não aponta nenhuma voz saltando ou sumindo**.

---

## I-25 — Verificar atualização dos pacotes (sons gravados e partituras) ao abrir o app

- **Status:** anotada, **rascunho** (a revisar com o subagente Opus antes de implementar)
- **Nota (2026-11-23):** vale incluir o **hinário** (hoje troca-se de pacote com Remover e Baixar de novo) e um botão **"Atualizar"**. Com o nome por SHA-256 (`hinario-<sha8>.json`, `partituras-<sha8>.zip`), comparar o `sha256` instalado com o de um manifesto lido do **servidor** (o índice da I-34) diz se há versão nova; com o manifesto embutido no app, só um APK novo traz versão nova (e o manifesto dos sons só tem o SHA por arquivo, não por pacote).
- **Origem:** pedido do responsável, 2026-11-16: "seria interessante mais para frente, no importar partitura e importar sons gravados, que quando abrir ele fosse no servidor e visse se tem alguma atualização nesses pacotes .zip".
- **Prioridade:** a definir ("mais para frente"; depende da I-24 para ter onde mostrar o aviso)

### O problema
Os pacotes mudam (o banco dos sons já trocou uma vez, do FluidR3 para o GeneralUser GS; as partituras vão crescer de 5 para 480 hinos), mas **o app não sabe disso**:
- O manifesto dos sons (`src/lib/sons/manifesto.json`, com o SHA-256 de cada pacote) está **embutido no app**: um pacote novo no servidor **exige um APK novo**, e o APK antigo **recusa** o pacote novo (foi o que aconteceu no zip 010).
- As partituras **já têm** cartão próprio em Ajustes e um pacote de teste no servidor de arquivos (PR #42; as 5 partituras de amostra), baixado como os sons. O que falta é a **publicação de verdade**, que depende da autorização do autor das transcrições (ver a pergunta 6, abaixo).
- Quem instalou um pacote **não é avisado** de que há uma versão melhor, nem de que um arquivo foi corrigido.

### O que se deseja
**Ao abrir o app** (e no máximo uma vez por dia), ele pergunta ao servidor se há versão nova de cada pacote **instalado** e, se houver, **avisa sem atrapalhar** (por exemplo, o indicador "Atualização disponível" na linha do pacote em Ajustes e uma linha discreta na tela inicial), com o tamanho e uma frase do que mudou. **Nada baixa sozinho**: a pessoa toca em "Atualizar".

### Perguntas em aberto
1. **Onde mora a verdade sobre as versões?** Um **manifesto remoto** (um JSON pequeno no servidor, com versão, tamanho e SHA-256 de cada pacote, e uma frase de mudanças) que **substitui** o manifesto embutido: o app passa a aceitar pacotes novos **sem APK novo**. O embutido vira só o **plano B** offline.
2. **Como confiar no manifesto?** O SHA-256 que vem do **mesmo servidor** não protege contra um servidor comprometido. **Assinar o manifesto** (por exemplo minisign/Ed25519, com a chave pública dentro do app) fecha isso; é mais trabalho. Vale agora, ou só HTTPS e SHA-256 por enquanto?
3. **Dados móveis:** perguntar antes de baixar acima de X MB fora do Wi-Fi? (O app não sabe se a rede é paga no WebView; talvez só avisar o tamanho.)
4. **Frequência e custo:** uma consulta por dia, com `If-None-Match` (ETag) para o servidor responder "sem mudança" em poucos bytes. Sem trabalho em segundo plano (só ao abrir).
5. **Privacidade:** a consulta revela o **IP** e a **versão do app** ao servidor. Sem identificador, sem análise de uso, e o texto de privacidade do "Sobre" precisa dizer isso. Dá para **desligar** a verificação em Ajustes?
6. **Os direitos das partituras:** o servidor **só pode publicar** o pacote de partituras **depois da autorização do autor das transcrições** (ainda pendente). Antes disso, o mecanismo existe, mas o manifesto das partituras fica **vazio** (ou só em endereço privado, para teste).

### Caminhos possíveis (hipóteses)
- **Manifesto remoto** (`manifesto.json` no servidor de arquivos que já serve os sons), lido com o plugin de HTTP que o app já usa para baixar os sons; guardado no aparelho com a data da última consulta.
- **Atualização atômica:** baixa para uma pasta temporária, confere o SHA-256, e só então troca (como a importação de partituras já faz); se falhar, **fica a versão antiga**.
- **Versões:** cada pacote tem um número de versão (inteiro crescente) e, se o formato mudar, uma `versaoMinimaDoApp`; um APK velho **não** oferece um pacote que não entende (evita o "recusa o pacote novo").
- **Falha de rede é silenciosa:** sem internet, o app abre como sempre, sem erro na tela.

### Pesquisar antes de construir (regra do projeto)
Como o plugin de HTTP do Tauri trata cabeçalhos condicionais (ETag) no Android; padrões de atualização de conteúdo em apps offline-first; assinatura de manifesto leve (minisign) e verificação em Rust.

### Critérios de aceitação (propostos)
- Sem internet: o app abre **sem erro e sem demora** (a consulta tem tempo máximo curto).
- Com um pacote novo no servidor: a linha do pacote mostra **"Atualização disponível"** (texto, não só cor) e, ao tocar, baixa, **confere o SHA-256** e troca; com o arquivo corrompido, **fica a versão antiga** e mostra o erro.
- No máximo **uma consulta por dia**, e nenhuma se a verificação estiver desligada.
- Um **APK antigo** não oferece um pacote que não entende.
- O servidor de teste, com um manifesto de mentira, cobre isso num teste automatizado (o app não depende do servidor real para o CI passar).

---

## I-27 — Mostrar na tela de versão qual APK está instalado e em que estado

- **Status:** anotada, **em parte resolvida (2026-11-23):** o zip do APK leva o commit no nome (`BibliotecaMusical-teste-<commit7>.zip`) e Ajustes mostra `Versão (commit)`; **falta** reunir, junto da versão, o que o cartão Conteúdo de Ajustes já mostra (nome do hinário e quantidade de partituras).
- **Origem:** ideia do assistente, 2026-11-17, depois do incidente do APK 025 (a aba Partitura e o botão de baixar sumiram no aparelho; voltou ao limpar os dados; a causa não foi achada)
- **Prioridade:** a definir (pequena)
- **Nota (2026-11-20):** o responsável prefere nomear os zips de teste pelo **final do commit** (ver a I-34), e não por número; como Ajustes já mostra `Versão (commit)`, isso resolve boa parte desta ideia: falta só a linha de diagnóstico (qual hinário, quantas partituras).

### O problema
O número da versão (`0.3.0`) é o mesmo em todos os zips; só o **commit** os distingue, e o **número do zip** (025, 026) não aparece em lugar nenhum. Quando algo some, não há como saber **qual APK** está instalado nem **em que estado** (qual hinário, quantas partituras) o app está.

### O que se deseja
Na linha de versão, algo como **"0.3.0 · teste 026 (43449fe)"**, e uma linha de diagnóstico, por exemplo no card "Sobre": **"Hinário: amostra-teste · Partituras instaladas: 5"**.

### Perguntas em aberto
1. Só em APK de teste (o build recebe o número por uma variável) ou sempre?
2. O `id` do hinário e a contagem de partituras podem aparecer? (Não são dados pessoais.)

### Impacto técnico (hipóteses)
Uma variável de ambiente no build (por exemplo `BM_TESTE=026`) lida pelo `vite.config.js`; a linha em Ajustes; o texto nos 3 idiomas; um teste.

---

## I-29 — Filtro de ruído no Gravador (tipo Krisp)

- **Status:** anotada. **Pílula de filtros feita (2026-11-25, RC6):** a caixa virou a escolha **Desligado · Android · RNNoise · GTCRN** (`prefs.reduzir-ruido` guarda o nome; o antigo "1" vira Android). RNNoise e GTCRN rodam no aparelho por AudioWorklet + WebAssembly (`@sapphi-red/web-noise-suppressor`, tudo empacotado, nada baixado); se o filtro falhar, grava sem ele e avisa. O **DeepFilterNet3** foi trocado pelo **GTCRN** porque o pacote do DFN3 baixa o modelo de um CDN de terceiros. **Testado no aparelho do responsável (2026-11-27):** o AudioWorklet **roda** no WebView, a gravação **não sai muda**, e o custo de CPU e bateria **não foi medido** (sem problema percebido). Qualidade: Desligado deixa o ruído de fundo; **Baixo** some com o fundo e corta levemente notas longas; **Médio** corta notas longas de forma média; **Alto**, de forma agressiva: **o Alto filtra mais forte que o Médio** (a ordem dos nomes está certa). O Médio e o Alto abafam demais as notas longas de instrumento: ver a I-51 (ajuste fino de compilação, ainda em rascunho). **Nomes na tela (2026-11-26):** a escolha é uma pílula só, com **Desligado · Baixo · Médio · Alto** e o nome técnico numa linha miúda embaixo (Baixo = filtro do Android, Médio = RNNoise, Alto = GTCRN). Essa ordem por força era um palpite (o GTCRN é um modelo maior) e **foi confirmada no aparelho** (2026-11-27): o Alto soa mais forte que o Médio. Histórico: **Opção 1 feita (2026-11-24):** o Gravador tem a caixa **Reduzir ruído** (desligada por padrão, lembrada em `prefs.reduzir-ruido`), que liga `noiseSuppression: true` do aparelho na PRÓXIMA gravação. **Respondido no aparelho do responsável (2026-11-27):** o Baixo (a opção 1, o filtro do Android) tira o fundo e corta levemente as notas longas; as opções 2 e 3 já estão na pílula como Médio (RNNoise) e Alto (GTCRN; o DeepFilterNet3 foi trocado por ele). O medidor lê o mesmo fluxo filtrado (a ressalva "o medidor lê o sinal cru" só vale para as opções 2 e 3).
- **Origem:** pedido do responsável, 2026-11-19: "um filtro de som tipo Krisp; ele é de graça? dá uma verificada".
- **Prioridade:** a definir (depois de o Gravador estar estável no aparelho: ver a **I-03**, já implementada, em `archive/roadmap-implementadas.md`).

### O problema
Quem grava em casa ou no ensaio capta ventilador, trânsito, conversa ao fundo e chiado de microfone. Para mandar o áudio ao instrutor (botão **Enviar**), um fundo mais limpo ajuda a ouvir a voz ou o instrumento.

### O Krisp é de graça? (verificado 2026-11-19, só por pesquisa; **confirmar na fonte oficial antes de decidir**)
- **O aplicativo** do Krisp tem um plano gratuito limitado (as fontes citam cerca de **60 min por dia** de cancelamento de ruído; uma fonte fala só em teste de 7 dias). Isso é um app **para o computador e o celular**, não algo que dê para **embutir** no nosso app.
- **Para embutir** existe o **Krisp SDK** (C, JavaScript/WASM, Python, Node, Go, Rust). Ele é **comercial**, com preço e licença **à parte** (planos para desenvolvedores e empresas, sob contato); **não achei preço nem um plano gratuito para desenvolvedores**. É código fechado, e o app é de teste fechado, sem receita e sem servidor: **não serve** sem acordo comercial.
- Conclusão: **o Krisp em si não é uma opção gratuita para este app.** As opções abaixo fazem o mesmo trabalho sem custo.

### O que se deseja
Uma opção **"Reduzir ruído"** no Gravador, **desligada por padrão**, que grave com o ruído de fundo atenuado, **sem enviar áudio para fora do aparelho** (tudo local, como o resto do app).

### Alternativas gratuitas (a escolher)
1. **Supressão de ruído do próprio navegador/Android.** Hoje o app a **desliga de propósito** (`getUserMedia` com `noiseSuppression: false`, `echoCancellation: false`, `autoGainControl: false`, em `src/lib/gravador.ts`) para o áudio sair fiel. Ligar `noiseSuppression: true` é **uma linha**, sem biblioteca, sem peso no APK. Qualidade varia por aparelho (usa o filtro do sistema ou do WebRTC) e **não dá para ajustar**.
2. **RNNoise em WebAssembly** (rede neural pequena, **licença BSD**, feita para voz; há pacotes prontos para o navegador, como `@sapphi-red/web-noise-suppressor`, MIT, e o `@shiguredo/noise-suppression`, Apache-2.0, cujo `.wasm` do RNNoise tem aviso de licença próprio). Roda num `AudioWorklet` entre o microfone e o `MediaRecorder`, **local e offline**, com custo pequeno de CPU e de tamanho. Qualidade boa para fala. Conferir a manutenção do pacote (uma fonte diz que há projetos parados desde 2024) e **guardar o aviso de licença** no app.
3. **DeepFilterNet3** (rede neural aberta, **licença Apache-2.0 ou MIT**, a **mais próxima do Krisp em qualidade para fala** entre as gratuitas; o RNNoise é mais leve e mais simples, mas de qualidade menor). Há pacotes prontos para o navegador que rodam em `AudioWorklet` + WebAssembly (por exemplo `deepfilternet3-noise-filter`, feito para o LiveKit; pede Chrome 91+ e suporte a SIMD no WASM). Custo: modelo maior e mais CPU que o RNNoise, o que pesa em celular fraco e na bateria. **Não achei comparação direta de qualidade e de latência entre DeepFilterNet3, RNNoise e Krisp**: só um teste no aparelho do responsável decide. Verificar a licença no repositório oficial (a informação veio de pacotes de terceiros).

**Variação de momento (vale para qualquer das três):** **filtrar depois**, sobre a gravação guardada, em vez de ao vivo. A gravação original **fica intacta** e a pessoa gera uma cópia limpa e compara. É mais seguro para a qualidade e mais trabalho (decodificar, processar, recodificar em Opus), e ocupa o dobro de espaço. Não é uma quarta tecnologia: é *quando* o filtro roda.

### Comparação das três opções (qualitativa, 2026-11-19)

Notas tiradas da pesquisa e do que se sabe dessas tecnologias; **não achei teste lado a lado** entre elas. Só um teste no aparelho do responsável decide. A numeração é a da lista de alternativas acima; "filtrar depois" não entra na tabela porque é uma variação de momento, que vale para qualquer das três.

| | **1. Filtro do Android/navegador** | **2. RNNoise (WASM)** | **3. DeepFilterNet3 (WASM)** |
|---|---|---|---|
| **Custo** | Grátis | Grátis | Grátis |
| **Licença** | Já faz parte do sistema | BSD (pacotes de navegador em MIT ou Apache-2.0) | Apache-2.0 ou MIT (conferir no repositório oficial) |
| **Qualidade para fala** | Média, varia por aparelho | Boa | A melhor das três, perto do Krisp |
| **Ruído constante** (ventilador, chiado) | Bom | Bom | Muito bom |
| **Ruído variável** (conversa, trânsito) | Fraco a médio | Médio | Melhor |
| **Peso no APK** | Nenhum | Pequeno | Maior (modelo maior) |
| **CPU e bateria** | Baixo (feito pelo sistema) | Baixo (cerca de 10 ms de atraso) | Mais alto: pesa em celular fraco |
| **Esforço para implementar** | Uma linha (`noiseSuppression: true`) | Médio: `AudioWorklet` entre o microfone e o gravador | Médio a alto: igual ao RNNoise, mais teste de desempenho |
| **Dá para ajustar** | Não | Pouco | Pouco |
| **Funciona offline** | Sim | Sim | Sim |
| **Risco para música** (notas longas de instrumento) | Médio | Médio a alto (feito para fala) | Médio a alto (feito para fala) |
| **Quando escolher** | Primeiro teste, sem custo nenhum | Se a opção 1 não bastar | Se o RNNoise ainda ficar fraco e o celular aguentar |

**Para decidir:** voz em casa, a 1 pode bastar e a 3 é o teto de qualidade. Instrumento ou coro: nenhuma é segura; vale manter o **original** e gerar uma **cópia limpa** para comparar. Celular fraco ou bateria: ficar na 1 ou na 2. **Não se sabe** o quanto a 3 é melhor que a 2 no celular do responsável nem quanto pesa na bateria.

### Risco principal: é um app de **música**, não de reunião
Esses filtros foram feitos para **fala** e tratam som contínuo e estável como ruído. **Notas longas de instrumento** (órgão, violino, flauta) e vozes em coro podem sair **apagadas ou "aguadas"**. Por isso: desligado por padrão, rótulo claro, e, se possível, **ouvir antes e depois** (filtrar depois faz isso naturalmente). O **medidor** deve continuar lendo o sinal **original**, para o aviso de "sem som" não depender do filtro.

### Perguntas em aberto
1. O uso é para **voz** (cantar, falar) ou também **instrumento**? Se for instrumento, vale mais **filtrar depois** (ouvir os dois) do que o filtro ao vivo.
2. Começar pela opção **1** (uma linha, ver se já basta no celular do responsável), depois o **RNNoise** (2) e, se ainda ficar fraco, o **DeepFilterNet3** (3)?
3. Filtrar **ao vivo** (o que se grava já sai limpo) ou **depois** (cópia limpa ao lado da original)?
4. O **Afinador** nunca usa o filtro (precisa do som cru)? (Hipótese: sim.)
5. A escolha fica lembrada nos Ajustes ou por gravação?

### Impacto técnico (hipóteses, a verificar)
- `src/lib/gravador.ts`: o fluxo do microfone passaria por um nó de filtro (`AudioWorkletNode`) até um `MediaStreamAudioDestinationNode`, que alimenta o `MediaRecorder`; o `AnalyserNode` do medidor liga no microfone **cru**.
- Pacote do filtro e do `.wasm` no front (sem CDN, o app funciona offline), carregados **só ao ligar a opção**; teste de peso do APK.
- Teste: o filtro com um sinal de ruído branco sintético (a energia cai) e com um tom puro (a energia se mantém), no Vitest; no Chrome de teste, `--use-fake-device-for-media-stream`.
- i18n nos 3 idiomas; licença do filtro em `docs/` e na tela "Sobre".

### Critérios de aceitação (propostos)
- Há uma opção **Reduzir ruído**, desligada por padrão; ligada, uma gravação com ventilador ao fundo sai nitidamente mais limpa **no aparelho do responsável**.
- Uma nota longa de instrumento ou o canto continuam audíveis e sem distorção evidente (teste de ouvido, ligado e desligado).
- Nada sai do aparelho; funciona offline.
- O medidor e o aviso de "sem som" continuam como hoje.
- O Afinador não muda.

---

## I-30 — Gerar o hinário completo a partir dos projetos do Enéias

- **Status:** **em andamento** (2026-11-20): os **480 hinos do Dó estão convertidos** (hinário `3d349101…`: 1.121 correções de letra, coro e final em blocos, ligaduras unidas, introdução até a última nota), as **480 partituras estão geradas** e o app as baixa do servidor (hoje `partituras-fcb6ca0f.zip`, com o hinário `hinario-eca41c3f.json`; os APKs até o 045 as levavam embutidas); o processo é reproduzível por `pipeline-480/run.sh` (fora do Git). **Falta:** a autorização do Enéias, os outros 10 tons, os coros 1 a 6 e as letras pendentes (61, 62, 185, 189, 198, 238 e 475).
- **Origem:** o responsável, 2026-11-19: o **Enéias respondeu** e é o **dono dos repositórios de onde tiramos os arquivos do MuseScore (`.mscx`)**. Falta registrar aqui o que ele respondeu.
- **Prioridade:** a definir
- **Projetos do Enéias (fonte dos `.mscx`), um repositório por tonalidade** (lista dada pelo responsável em 2026-11-19). **Clonados em 2026-11-19** (clone raso) em `~/Development/auxiliar/` (fora do Git do app). **Cada um tem o hinário nº 5 inteiro** (486 `.mscx`: `hino-1` a `hino-480` e `coro-1` a `coro-6`, ~120 MB), **transposto** para os instrumentos da tonalidade: não é uma divisão por hinos. Os 5 hinos de amostra do app são **idênticos, byte a byte, aos do repositório Dó** (`do/musescore/xml/hino-N.mscx`, commit `0f6ab3d` na clonagem); os outros 6 diferem (transposição). Há também PDFs prontos (`<tom>/pdf/final.pdf`) e capa (`misc/capa.png`):
  - [`ccb-hinario-5-do`](https://github.com/eneiasramos/ccb-hinario-5-do) (Dó; o único que os docs já citavam, "todos os direitos reservados", sem licença; ver `docs/pacote-de-partituras.md`)
  - [`ccb-hinario-5-re`](https://github.com/eneiasramos/ccb-hinario-5-re) (Ré)
  - [`ccb-hinario-5-mib-2s`](https://github.com/eneiasramos/ccb-hinario-5-mib-2s) (Mi bemol, 2 s)
  - [`ccb-hinario-5-fa`](https://github.com/eneiasramos/ccb-hinario-5-fa) (Fá)
  - [`ccb-hinario-5-sol`](https://github.com/eneiasramos/ccb-hinario-5-sol) (Sol)
  - [`ccb-hinario-5-la`](https://github.com/eneiasramos/ccb-hinario-5-la) (Lá)
  - [`ccb-hinario-5-sib`](https://github.com/eneiasramos/ccb-hinario-5-sib) (Si bemol)
  - *A preencher (depois da autorização, sem baixar antes):* quais hinos estão em cada repositório, a pasta dos `.mscx`, o ramo e o commit usados, e o que significa o `2s` em `mib-2s`. **Este card existe para apontar para eles.** Já foi extraído antes: os **5 hinos de amostra** (`content/amostras/`, fora do Git) e o conversor `tools/mscx2json`. Hinários 1 a 4: nenhuma fonte encontrada.

### Já está no plano (não duplicar)
Este card **executa a "Etapa 5 — Conteúdo completo"** de [`archive/roadmap-fase-2.md`](archive/roadmap-fase-2.md) (e a seção 3 de [`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md)), que já prevê: converter os 480 hinos; **decidir sobre os coros 1 a 6** (hoje ignorados pelo conversor); revisar o que só foi testado com partituras fictícias (ligaduras, repetições, quiálteras, finais diferentes do 457); escrever o `correcoes.json` dos defeitos de letra (I-05); confirmar direitos de letras e partituras com a CCB.

**Trava vigente:** *"Sem a autorização, não baixar mais nada"* e *"não baixar mais arquivos dele enquanto isso"*. Então **nenhum subagente clona ou baixa os `.mscx` antes de a resposta do Enéias estar registrada** (o que ele autoriza e como quer o crédito) e de o responsável liberar.

### O problema
Hoje só há 5 hinos de amostra (`content/amostras/`). O app precisa do hinário todo, e o conteúdo vem de terceiros.

### O que se deseja
Converter **todos** os `.mscx` dos repositórios do Eneas (`tools/mscx2json`, depois `tools/gerar-partituras.py`) e montar o hinário e os pacotes, com um relatório do que converteu e do que foi recusado.

### Plano proposto (subagentes)
- **Fonte única: o repositório Dó** (som real, sem transposição de instrumento; é de onde saíram as amostras). Os outros 6 são o mesmo livro transposto para instrumentos; o app já transpõe (Andamento e Tom), então **não precisam ser convertidos** (servem, no máximo, para conferir um hino). *Hipótese a confirmar com o responsável.*
- **Lotes de 30 hinos, no máximo, por subagente:** os 480 hinos do Dó em 16 lotes (1–30 … 451–480) e um 17º lote com os 6 coros (ainda sem decisão, ver acima).
- Cada subagente **só roda o pipeline do seu lote e devolve um relatório**: não edita código nem arquivos compartilhados; escreve numa pasta própria (`lote-NN/`).
- O relatório lista: hinos convertidos; hinos recusados e o motivo; anomalias (final expandido, repetições, pausas, ligaduras, letra sem sílabas, defeitos de letra para o `correcoes.json`).
- **Lote-piloto primeiro** (hinos 1–30) para validar o formato do relatório; depois os outros em paralelo.
- A consolidação (manifesto, pacote, PR) fica numa só sessão, no fim.

### Tamanho e divisão (estimativa a partir dos 5 hinos de amostra; ~480 hinos, a confirmar)
| Peça | Amostra (5 hinos) | Por hino | ~480 hinos |
|---|---|---|---|
| `.mscx` (fonte, **não** vai ao app) | 524 KB | ~105 KB | ~50 MB |
| Hinário `.json` (letra, compassos) | 35 KB (49,9 KB com sincronia e karaokê) | 7 a 10 KB | **3,4 a 4,8 MB** |
| Partituras `.zip` (retrato + paisagem) | 228 KB | ~46 KB | **~22 MB** (só retrato: ~11 MB, a medir) |
| Sons gravados (já existe) | | | 38 MB |

A amostra tem hinos de 42 a 178 KB de `.mscx`, então o total real pode variar uns ±30%.

**Proposta de divisão (a decidir):**
- **Nada de hino embutido no APK** (regra de direitos já vigente: o APK público sai sem conteúdo). O APK segue pequeno.
- **Hinário em um pacote só** (~5 MB): é texto, cabe em um download, e a lista de hinos precisa estar completa para a busca.
- **Partituras em pacotes por faixa de 100 hinos** (5 zips de ~4,5 MB cada), baixados **sob demanda** (por faixa ou "todas"), com Remover por faixa. Motivos: 22 MB num zip só vira ~29 MB de texto base64 na ponte do Tauri (o `FORMATO.md` já avisa do peso), pesa para quem só quer alguns hinos, e um erro no meio obriga a baixar tudo de novo.
- **Mudança no app:** hoje a instalação **troca a pasta `partituras/` inteira**; com várias faixas ela precisa **acrescentar** (e o card mostrar "faixas instaladas"). O manifesto passa a listar as faixas, cada uma com tamanho e SHA-256.
- Se o servidor ficar caro de manter, a alternativa é **retrato só** no pacote base e a paisagem como faixa à parte.

### Resultado dos 16 lotes (2026-11-19, fora do Git em `~/Development/auxiliar/saida/`)
- **480 de 480 hinos do Dó convertidos, 0 recusados** (coros fora). Cada `lote-NN/relatorio.md` traz o detalhe. Os SVG passaram só no `verifica_svg.py` dos subagentes: **o `svg::limpar` do app ainda não rodou**.
- **Correções da letra:** os subagentes propuseram **1.121 correções em 354 hinos** (627 trocar, 250 quebrar_antes, 195 juntar, 49 separar), unidas em `correcoes-unificado.json`; o conversor as aplicou todas (0 "NÃO aplicada"), mas **"aplicada" só prova que casou com o texto, não que a letra ficou certa** (no hino 130 uma quebra aplicada não surtiu efeito). **(Os hinos 1 a 30 ganharam as suas em 2026-11-19: ver "Estado do `hinario.json`".)**
- **Letras trocadas pelo OCR** (`I` por `l`, `c`/`ç`/`q` por `o`: "Iuz", "peIo", "mãc"...): 24 trocas de mesmo tamanho aplicadas em `hinario-480-v2.json`. Sobram `Escu`, `Visia`, `Quanê`, `Ede`, `Ee` (dúvida).
- **Dúvidas para o responsável:** cerca de 300 nos relatórios (grafia, texto que falta na fonte, hífen de pronome "Faz-me"/"Dá-nos", que entrou por regra de ortografia e não por evidência do `.mscx`).
- **Limites do formato de correções / conversor** (pedidos repetidos pelos subagentes): sem verbo para **mover sílaba entre estrofes** (ex.: refrão do 475), **juntar linhas**, **recuperar sílaba que está fora das notas** (finais de estrofe dos hinos 61 e 62), nem casar `_` literal; falta um `--mostrar-silabas`, tratar sílaba terminada em ` -` e dizer o compasso nos avisos de "notas do meio omitidas"; `varrer_letra.py` e `verifica_svg.py` têm o caminho do lote 01 fixo.

### Estado do `hinario.json` (2026-11-19, `hinario-480-final.json`, fora do Git)
**Atualização (hinos 1 a 30):** o piloto não tinha tido a etapa de correções. Um subagente propôs **218 correções em 29 hinos** (o 12 não precisa; 99 trocar, 59 juntar, 53 quebrar_antes, 7 separar), todas aplicadas (0 "NÃO aplicada"), e o `run.sh` foi refeito com elas (hinos 1 a 30 mudaram, só na letra; os demais ficaram iguais; 480 hinos válidos). **45 são hífen de pronome ("Faz-nos")**, marcadas no `comentario` como "ortografia, sem evidência no .mscx" para o responsável vetar em bloco. **Sobram sem correção possível:** `_-` literal nos hinos 19, 24 e 25, e linhas quebradas no meio da frase (hino 2, estrofe 2). **Dúvidas do lote 1** (14, em `lote-01/relatorio-correcoes.md`): texto faltando nos hinos 6, 26, 28 e 29; grafia ou sentido em 17, 21, 23, 24 e 26; quebras de verso sem pista em 13, 18, 21 e 25; o acento do título do 28 ("ceú").
**SVG:** os 60 SVG do lote 01 foram refeitos com o gerador de depois da PR #82 (tinham sido gerados antes, sem `data-t`, então o app só marcaria o compasso). Os 960 SVG do pacote têm `data-t` (retrato e paisagem com a mesma contagem), o limpador do app os aceitou (`svgs_gerados`) e o pacote passou no `conteudo_real`.

Os 480 hinos do Dó, com as 1.121 correções dos lotes, as letras trocadas pelo OCR e correções manuais do responsável por cima (hinos 2, 61, 62, 83, 96, 110, 143, 178, 185, 189, 198, 238 e 475). **Validado** (480 números, 1 a 480; marcas do karaokê dentro de cada linha; mesmo número de linhas que a letra). **Reproduzível (2026-11-19):** `bash ~/Development/auxiliar/ferramentas/pipeline-480/run.sh` regera o arquivo do zero (fora do Git): une as correções dos lotes, converte com o `mscx2json`, aplica por cima, em ordem, os ajustes do responsável (letras trocadas pelo OCR, finais truncados, refrão partido) e valida. Cada ajuste confere o texto que vai trocar e **falha** se não bater. O resultado saiu **idêntico byte a byte** ao arquivo anterior (SHA-256 `e6dacd03…`, antes das correções dos hinos 1 a 30). **O app já leu este arquivo** (teste `conteudo_real`, ver abaixo). **O que os ajustes manuais ainda precisam do conversor:** verbos para mover sílaba entre estrofes, juntar linhas e recuperar sílaba fora das notas. **Atualização (2026-11-20):** o `run.sh` ganhou o passo `10-coro.py` (separa o coro de 309 hinos) e o `11-final.py` (separa o final de 33 hinos), depois dos ajustes manuais, porque estes dependem do número da linha; o conversor usado por ele é o da `main` com o coro e o final em bloco desligados, e o hinário atual é o `3d349101…`.
- **Partituras dos 480 hinos conferidas no app (2026-11-19):** zip único `partituras-480.zip` (480 partituras, todas com paisagem, 18,7 MiB, SHA-256 `7e761027…`, fora do Git) montado com `tools/montar-pacote.py` das 16 pastas de lote. Pelo teste `conteudo_real` (leitor e `svg::limpar` do app, ver `docs/pacote-de-partituras.md`): **o hinário de 480 hinos foi lido, 480 partituras importadas, 0 recusadas, todas lidas de volta (retrato e paisagem)**. **Não testado:** num celular (22 MB de zip viram ~29 MB de texto na ponte do Tauri) nem a divisão em faixas de 100; **não publicado** (sem acesso ao servidor e sem a autorização do Enéias).
- **Causa de vários defeitos (responsável):** a **ligadura por baixo das notas confunde o OCR** do autor, e o final da estrofe vem escrito uma vez, sob a estrofe 1 (hinos 61, 62, 189, 198).
- **Pendente (o responsável decidiu deixar como está por enquanto):** 61 (frase "Contigo na luz, ó meu Redentor…"), 62 ("implo-re Ti" e a quebra da estrofe 4), 189 (fim da estrofe 1), 185 (trecho partido da estrofe 1), 238 ("nhor," solto e fim da estrofe 3), 475 (fim da estrofe 3 e "O sano Evangelho"), as dúvidas de grafia dos relatórios de lote.

### Regra do refrão no conversor (2026-11-19)
O refrão vem escrito depois das estrofes, na camada da estrofe 1, mas com as primeiras sílabas marcadas como estrofe 2 (hino 5: "A Ro cha" como estrofe 2). O conversor ganhou a regra
`refrao_com_estrofe_trocada` (`tools/mscx2json/src/main.rs`, com 5 testes e descrita no README do conversor): depois do último instante com mais de uma estrofe cantando, o que sobra é refrão
e vai para uma estrofe só. Medido nos 480 hinos do Dó: **131 recebem a correção** (aviso "refrão com estrofe trocada"), e só a letra muda. Sem essa regra o hino 5 sai com "celestial" colado no fim
da linha 4 e "A Rocha" no fim da estrofe 2.

### Perguntas em aberto
1. O que o Enéias respondeu, e **o que ele autoriza** (uso, redistribuição, crédito)? Define o que pode entrar no repositório **e se os pacotes podem ficar num repositório público do GitHub (Releases) ou só no servidor próprio** (ver I-31).
2. URLs, ramos e estrutura dos repositórios dele; os nomes dos arquivos seguem a numeração do hinário?
3. Total de hinos e se há hinos com mais de uma versão ou sem partitura.
4. Como acompanhar atualizações dele (clonar numa pasta de trabalho, ou submódulo)?

### Impacto técnico (hipóteses, a verificar)
- **Direitos:** conteúdo de terceiros **nunca** entra no CI nem em *release* público (`BM_PACOTE`, ver `docs/release-e-apk-no-github.md`); os `.mscx` ficam fora do repositório, numa pasta local, e só os zips/JSON gerados seguem o fluxo atual.
- O pipeline já existe; o risco está nas **anomalias** dos hinos reais (a I-26 já listou pausas, enfeites e ligaduras).
- Tamanho do pacote de partituras e do hinário completo (hoje 155 KB para 5 hinos).

### Critérios de aceitação (propostos)
- Todos os hinos convertidos ou com **motivo de recusa registrado**.
- Relatório consolidado por lote e um total.
- Nenhum conteúdo de terceiros no repositório nem no CI.
- Crédito ao Eneas e a origem registrados (`docs/licencas-de-terceiros.md` e tela "Sobre").

---

## I-31 — Servir hinário e partituras em produção (GitHub, com nginx no Vidar como reserva)

- **Status:** anotada, **rascunho** (2026-11-19). **Consolidada na [I-34](#i-34--distribuição-pelo-github-apk-ios-futuro-sons-gravados-partituras-e-hinário)** (2026-11-20), que junta esta ideia, o APK por tag e o iOS.
- **Origem:** o responsável, 2026-11-19: "quando for para produção de fato, subir nginx com compose para servir esses dados do Vidar"; endereço provável **`bm.driit.co`** ou **`bibliotecamusical.driit.co`**.
- **Prioridade:** a definir (depende da autorização do Enéias, I-30)

### O problema
Hoje os pacotes (partituras e sons) saem de um link público do File Browser (`fb.hm.hv2.xyz`), que baixa a **pasta inteira em zip** e não é feito para servir arquivo. Com o hinário completo (hinário ~4 MB, partituras ~20 MB em zip, sons 38 MB) e publicação de verdade, o servidor precisa de endereço próprio e estável.

### O que se deseja
**Principal: GitHub Releases** (ver a seção abaixo). **Reserva opcional:** um **nginx num `docker-compose`, no Vidar**, servindo só arquivos estáticos: o hinário, os pacotes de partituras (por faixa de 100 hinos, ver I-30) e os sons, com os manifestos. Endereço **`bm.driit.co`** (curto) ou **`bibliotecamusical.driit.co`** (claro).

### Alternativa gratuita: servir de dentro do GitHub (ideia do responsável, 2026-11-19)
Dá para hospedar os pacotes **sem servidor**, em um **repositório público só dos pacotes** (separado do código, para o CI e o histórico do código ficarem sem conteúdo de terceiros):
- **GitHub Releases (a melhor):** até **2 GiB por arquivo**, sem cota de banda declarada, URL estável por arquivo (`github.com/<dono>/<repo>/releases/download/<tag>/partituras-001.zip`, ou `releases/latest/download/…`), sem zip de pasta. Cabem folgados o hinário (~4 MB), as partituras (~19 MB) e os sons (38 MB).
- **GitHub Pages:** site de até 1 GB e ~100 GB/mês de banda (limite flexível), com **domínio personalizado** (`bm.driit.co` poderia apontar para ele).
- **Não servem:** `raw.githubusercontent.com` (limita requisições, é para texto pequeno), **Git LFS** (1 GB/mês de banda) e **repositório privado** (o app não sabe se autenticar).
- **No app:** `capabilities/default.json` passa a liberar `github.com` e o domínio para onde ele redireciona os downloads (`objects.githubusercontent.com`; a verificar), o que pede **APK novo**; o SHA-256 do manifesto continua valendo.
- **O que decide é a autorização do Enéias (I-30):** publicar num repositório público é **distribuir** o trabalho dele (hoje "todos os direitos reservados") e o GitHub pode derrubar o conteúdo se houver reclamação. A regra vigente (nada de terceiros em *release* público) vale até ele autorizar.
- **Decisão do responsável (2026-11-19): servir pelo GitHub, que fica melhor que o servidor próprio** (sem custo nem manutenção, mais banda e disponibilidade). **GitHub Releases é o principal**; o **nginx no Vidar vira reserva opcional** (bm.driit.co), caso o conteúdo seja derrubado ou o GitHub mude as regras. **Riscos:** ponto único (uma reclamação de direitos derruba o repositório inteiro, então **guardar uma cópia local dos pacotes**) e a **autorização do Enéias antes de publicar**. O app poderia tentar um endereço e cair no outro (a verificar; hoje o manifesto tem um endereço só).

### Perguntas em aberto
0. **Reserva:** vale subir o nginx no Vidar como segunda fonte (e o app cair nele), ou só o GitHub e uma cópia guardada?
1. **Nome do domínio:** `bm.driit.co` ou `bibliotecamusical.driit.co`?
2. **Acesso:** público, ou atrás de alguma proteção? O app não sabe pedir senha; o conteúdo é de terceiros (I-30), então a **autorização do Enéias** decide se pode ser público.
3. **Onde vive o proxy reverso e o TLS** no Vidar (já há um, ou o compose traz o seu)?
4. **Cache e ETag:** o nginx entrega `ETag`/`Last-Modified`, o que ajuda a atualização automática de pacotes (I-25).
5. **Estrutura de pastas e nomes** estáveis (`/partituras/partituras-<sha8>.zip`, `/sons/`, `/hinario/`), em vez do zip de pasta do File Browser; o app hoje acha o zip de dentro pelo nome.

### Impacto técnico (hipóteses, a verificar)
- `src-tauri/capabilities/default.json` hoje só libera `https://fb.hm.hv2.xyz/*`: o endereço novo entra ali e nos manifestos (`src/lib/partituras/manifesto.json`, `src/lib/sons/manifesto.json`), o que pede **APK novo**.
- Com arquivo servido direto (não zip de pasta), o app pode baixar o arquivo certo sem abrir o zip de fora.
- Compose enxuto: `nginx:alpine`, um volume só-leitura com os pacotes, cabeçalhos de cache, `Content-Type` correto, sem listagem de diretório.
- Nada de conteúdo de terceiros no Git nem no CI (regra vigente).

### Critérios de aceitação (propostos)
- O app baixa hinário, partituras e sons do endereço novo, conferindo tamanho e SHA-256 do manifesto.
- Trocar um pacote no servidor não exige mexer no compose.
- O endereço não lista diretórios nem expõe nada além dos pacotes.

---

## I-32 — Afinador: ouvir e medir (etapa 2 da I-13)

- **Status:** anotada (2026-11-20). A etapa 1 (dar o tom) está feita e arquivada ([`archive/roadmap-implementadas.md`](archive/roadmap-implementadas.md), I-13); o texto completo da especificação
  (decisões, esboço da tela, critérios de aceitação da etapa 2) está em [`archive/ideias-implementadas.md`](archive/ideias-implementadas.md), seção I-13.
- **Origem:** pedido do responsável, 2026-11-14: com **fone de ouvido**, escutar a voz ou o instrumento e mostrar num **medidor** se a nota está **baixa ou alta**.
- **Prioridade:** a definir
- **O que falta:** o teste do microfone no aparelho (permissões, fone com fio e Bluetooth), o detector de altura (`pitchy`), os filtros e o ponteiro do medidor; **dar o tom continua funcionando** se a permissão for negada.
  O `afinador.ts` já tem as contas de cents (`centsEntre`, `notaMaisProxima`).

---

## I-34 — Distribuição pelo GitHub: APK, iOS (futuro), sons gravados, partituras e hinário

- **Status:** anotada, **rascunho** (2026-11-20). **Sons gravados feitos (2026-11-24):** estão no repositório público `HyakoV3/biblioteca-musical-pacotes` (Release `sons-a9501573`) e o app baixa de lá ([`pacote-de-sons.md`](pacote-de-sons.md)); hinário e partituras seguem no servidor até a autorização do Enéias. **Em andamento (2026-11-24):** o **workflow de release do app** está escrito ([`release-e-apk-no-github.md`](release-e-apk-no-github.md)) e falta ligar a chave e os segredos; os pacotes seguem o plano **dividido**: **sons gravados** num repositório público de pacotes (a licença do banco permite), **hinário e partituras no servidor** até haver autorização do Enéias (um repositório público seria distribuição pública de conteúdo de terceiros). Junta o que estava espalhado: a **I-31** (servir hinário e partituras pelo GitHub Releases, com o nginx no Vidar como reserva),
  [`release-e-apk-no-github.md`](release-e-apk-no-github.md) (o APK por tag), a nota "Depois: GitHub Releases" de [`pacote-de-sons.md`](pacote-de-sons.md) e o iOS de
  [`roadmap-pendencias.md`](roadmap-pendencias.md) (seção 2). Do que está aqui, **só os nomes dos arquivos foram feitos** (ver "Nome dos arquivos" abaixo); o resto não roda ainda.
- **Origem:** o responsável, 2026-11-19 (servir pelo GitHub, "melhor que o servidor próprio") e 2026-11-20 ("fazer release também, vários dias sem release"; "disponibilizar os pacotes no GitHub:
  APK, iOS no futuro, sons gravados, partituras").
- **Prioridade:** a definir. **Trava de tudo o que é conteúdo:** a **autorização do Enéias** (I-30). O que é só código (o APK sem hinos) não depende dela.

### O problema
Hoje cada coisa sai de um lugar: o APK de teste vai para o Nextcloud, na mão (sem o hinário embutido desde o 060: o hinário é **baixado** de uma pasta própria do File Browser, `BibliotecaMusicalHinario`, ver [`pacote-do-hinario.md`](pacote-do-hinario.md)); as partituras e os sons saem de um **link público do File Browser** que baixa a **pasta inteira em zip**
(`fb.hm.hv2.xyz`, ~500 KB/s); e **não há tag nem release** (a versão é `0.3.0` em todos os zips). Não há endereço estável por arquivo, nem jeito de uma pessoa de fora instalar o app sem pedir o zip ao responsável.

### O que se deseja
**Um só lugar, o GitHub, para tudo o que o app e as pessoas baixam**, em dois tipos de release:

| Tipo | Onde | Tag (exemplo) | O que leva |
|---|---|---|---|
| **Release do app** | repositório do código | `v0.4.0` (pré-lançamento enquanto for `0.x`) | **APK assinado, sem hinos embutidos**, com o SHA-256; no futuro o **iOS** (build do CI para TestFlight) |
| **Release de conteúdo** | **repositório público só dos pacotes** (nome a definir, por exemplo `biblioteca-musical-pacotes`), separado do código para o CI e o histórico do código ficarem sem conteúdo de terceiros | `partituras-006`, `sons-orgao-001`, `hinario-001` | o `.zip` do pacote, o manifesto e o SHA-256 |

- **URL estável por arquivo:** `github.com/<dono>/<repo>/releases/download/<tag>/<arquivo>`, sem zip de pasta (o app deixa de abrir o zip de fora). Até **2 GiB por arquivo**, sem cota de banda declarada: o hinário (~4 MB),
  as partituras (~19 MB) e os sons (~38 MB) cabem folgados.
- **Atualização automática (I-25):** um release fixo `indice` guarda os manifestos (`partituras.json`, `sons.json`, `hinario.json`), trocados a cada publicação; o app lê esse índice ao abrir e oferece o pacote novo.
  Sem isso, trocar de pacote exige **APK novo** (o manifesto vai dentro do app, como hoje).
- **Quem publica o conteúdo é a máquina do responsável, não o CI:** o conteúdo é de terceiros e **nunca entra no CI**. Um script local (`tools/publicar-pacote.sh`: gera o manifesto, `gh release create`, baixa de volta e confere o SHA-256)
  faz o envio; o GitHub só hospeda. O CI fica só com o **APK sem hinos** (`apk.yml`, de [`release-e-apk-no-github.md`](release-e-apk-no-github.md)).
- **iOS (futuro):** o GitHub tem máquinas macOS (de graça em repositório público), então o CI consegue **compilar**; **instalar** exige a conta do **Apple Developer Program** (~US$ 99 por ano), com certificado e perfil nos segredos.
  Sem a conta só sai build de simulador. A alternativa é uma **PWA** instalável. Fica fora desta ideia até haver conta.

### Nome dos arquivos: o fim do commit, e não um número (pedido do responsável, 2026-11-20; **feito em 2026-11-22, PR #135**)
**Feito:** os zips de APK de teste são `BibliotecaMusical-teste-<commit7>.zip` (a partir do 072; a tabela de `docs/apk-de-teste.md` é por commit) e os pacotes baixáveis levam o SHA-256 no nome (`hinario-<sha8>.json`, `partituras-<sha8>.zip`). **Ficou diferente do proposto:** o nome do pacote usa só o início do SHA-256 (sem o commit do gerador), porque as fontes não estão no Git. **Falta:** o nome `<versão>-<commit>` do release no GitHub (ainda não há release).
O responsável **não gosta da numeração sequencial** dos zips de teste (`...-teste-045.zip`) e prefere **terminar o nome com o final do commit que os gerou**. Proposta:
- **APK:** `BibliotecaMusical-<versão>-<commit curto>.zip` (por exemplo `BibliotecaMusical-0.4.0-038df34.zip`), e o mesmo no release do GitHub. O nome diz de que commit o APK saiu, sem tabela de números.
- **Só com a árvore limpa:** um APK compilado com mudanças sem commit (hoje o commit sai com `+`, por exemplo `038df34+`) **não teria nome válido**; é uma vantagem: o que se entrega é sempre reproduzível a partir de um commit.
- **Pacotes de conteúdo:** o conteúdo também depende das **fontes** (`.mscx`), que não estão no Git; então o nome leva o commit do **gerador** e, para ficar inequívoco, o início do SHA-256 do zip
  (por exemplo `partituras-<commit>-<sha8>.zip`). O manifesto continua guardando o SHA-256 inteiro.
- **Combina com a I-27:** Ajustes já mostra `Versão (commit)`; com o commit no nome do arquivo, quem testa confere o APK instalado com o nome do zip, e a I-27 (mostrar qual APK está instalado) fica quase resolvida.
- **O que muda:** `docs/apk-de-teste.md` (a tabela deixa de ser por número e passa a ser por commit, mais recente primeiro), a pasta do Nextcloud (manter só os 5 mais recentes (eram 10 até 2026-11-22) continua valendo) e, nos pacotes, `tools/montar-pacote.py` e `tools/montar-manifesto-partituras.py` (hoje o nome vem do argumento). Os zips antigos (003 a 006) ficam como estão no servidor.

### Por que isto também resolve um limite de hoje (2026-11-23)
Hoje o link público do servidor entrega a **pasta inteira em zip** (não há link por arquivo), e o app recusa zip acima de **100 MiB**: cada pacote novo
de partituras (~19 MB) aproxima do teto, e em 2026-11-22 o download das partituras quebrou por isso (ver [`roadmap-pendencias.md`](roadmap-pendencias.md), seção 8).
Com os pacotes em **GitHub Releases** o link é **por arquivo** (a URL de cada versão é estável), o app baixa só o arquivo do manifesto e o limite da
pasta deixa de existir. **Ideia ligada:** baixar **o arquivo** e não a pasta, mesmo no servidor atual: o app **já aceita** link de arquivo (`zipConferido` em `src/lib/partituras/baixar.ts`); bastaria o servidor oferecê-lo e o manifesto apontar para ele (APK novo).

### Passos propostos (nesta ordem)
0. **Autorização do Enéias** registrada (só para os releases de conteúdo). Sem ela, **só o release do app**, sem hinos.
1. **Release do app sem conteúdo:** subir a versão (`0.4.0`) nos três arquivos, notas da versão, tag como **pré-lançamento**, sem APK (já combinado com o responsável: "ainda não", 2026-11-20).
2. **Chave de assinatura própria** (criada e guardada pelo responsável; segredos no GitHub) e o `apk.yml`: primeiro só sob demanda (`workflow_dispatch`), depois por tag, anexando o APK e o SHA-256; testar com `v0.4.0-rc1`.
3. **Repositório de pacotes** + `tools/publicar-pacote.sh`: publicar o pacote de partituras (hoje `partituras-fcb6ca0f.zip`), o hinário (`hinario-eca41c3f.json`) e os sons; manifestos do app apontando para as URLs novas; `capabilities/default.json` libera `github.com` e o domínio de onde ele redireciona os downloads
   (`objects.githubusercontent.com`, a verificar). Pede **APK novo**. Manter o servidor atual como **espelho** durante a troca.
4. **Índice e atualização (I-25):** o release `indice` e o app lendo-o ao abrir.
5. **iOS:** só depois de a conta da Apple existir.

### Riscos
- **Ponto único:** uma reclamação de direitos derruba o repositório de pacotes inteiro. **Guardar cópia** de todos os zips (o servidor atual e/ou o nginx no Vidar, `bm.driit.co`, como reserva opcional da I-31).
- **Direitos:** publicar num repositório público é **distribuir** o trabalho do Enéias (hoje "todos os direitos reservados"); a regra vigente ("nada de terceiros em release público") vale até ele autorizar.
- **APK com a chave de depuração** não atualiza por cima de outro APK do responsável: só o release com a chave própria serve a quem não é o responsável.
- **Perder a chave própria** impede atualizar o app para sempre: guardar em dois lugares.

### Perguntas em aberto
1. **Nome e dono** do repositório de pacotes (a conta pessoal ou uma organização).
2. **Repositório separado ou o mesmo?** Separado é o recomendado (CI e histórico do código sem conteúdo de terceiros); o mesmo seria mais simples, com tags por prefixo.
3. **Domínio** próprio na frente (`bm.driit.co` apontando para o GitHub Pages) ou a URL do GitHub direto.
4. **Só arm64** (o que os zips de teste já usam) ou também x86_64 (emulador) no APK do release?
5. **O que o Enéias autoriza** (uso, redistribuição, crédito)? Define se os pacotes podem ser públicos.
6. **Hinário no release:** vai como pacote próprio (`hinario-<sha8>.json`, como hoje no servidor) ou embutido no APK? Hoje o hinário embutido é só de teste fechado.
7. **Nome dos pacotes:** o commit do gerador mais o início do SHA-256 (proposta acima) ou só o commit? O pacote muda também quando mudam as fontes, que não estão no Git.

### Critérios de aceitação (propostos)
- Uma pessoa de fora instala o app só com o link do release, e o app baixa o que precisar, conferindo o **SHA-256** do manifesto.
- Trocar um pacote não exige APK novo (com o índice) nem mexer em servidor.
- O release do app **não leva nenhum hino** e o CI nunca vê conteúdo de terceiros.
- Há cópia de todos os pacotes fora do GitHub.

---

## I-35 — Tocar uma nota e o app dizer qual é (sem escolher o instrumento)

- **Status:** **implementada na v1** (2026-11-25, `v0.3.3-rc4`): detector `pitchy` com mediana, regra de oitava e histerese, card "Qual nota é essa?", instrumentos que transpõem; falta calibrar com gravações reais do responsável e testar no aparelho. Texto original: rascunho revisado (2026-11-24). Expande a **I-32**: o centro da tela passa a ser o **nome da nota**, com a transposição (Si♭, Mi♭, Fá) já na primeira versão, mostrada **sem a pessoa escolher** (como o Band Toolbox).
- **Origem:** pedido do responsável, 2026-11-24.
- **Prioridade:** a definir
- **Medidor (pedido do responsável, 2026-11-24):** um **pêndulo de vizinhas**, como o do Metrônomo: no centro a nota que soa, à esquerda a nota logo abaixo, à direita a logo acima, e a bola mostra os cents.
- **Onde está o desenho:** [`ideia-detectar-nota-tocada.md`](ideia-detectar-nota-tocada.md) (outros apps, a tela, a transposição, faixa e janela, comportamento, etapas e perguntas). A conta da janela de 2048 amostras da I-13 estava errada para baixo: dois períodos cabem até ~47 Hz, e não ~65 Hz.

---

## I-39 — Organizar muitas gravações (busca, filtros, favoritas, paginação)

- **Status:** **PR 1 e PR 2 implementadas** (2026-11-25; a PR 2 traz renomear, favoritas, o filtro Favoritas, o nome padrão derivado e o contexto no card): busca, filtro de origem, grupos por dia, "Mostrar mais (20)", leitura única com mesclagem e a recém-gravada e a que toca sempre visíveis. Falta a PR 3 (lotes, "apagar as mais antigas", `persist()`), e a medida de desempenho no aparelho. Rascunho revisado (2026-11-25): o texto completo, com a pesquisa, o modelo de dados, a tela e as perguntas, está em [`ideia-organizar-gravacoes.md`](ideia-organizar-gravacoes.md).
- **Origem:** o responsável, 2026-11-25: hoje são 4 gravações, mas com 100 ou 1000 é preciso organizar e paginar.
- **Prioridade:** a definir.
- **Em uma frase:** ler todos os metadados (o áudio fica fora), buscar, filtrar, ordenar e agrupar por dia na memória com funções puras, guardar nome, nota e favorita como campos opcionais, e trocar a rolagem infinita por "Mostrar mais (20)" com o total à vista.

---

## I-40 — Player próprio para as gravações, no miniplayer do app

- **Status:** anotada, **rascunho revisado** (2026-11-25). O texto completo, com o estado atual, a pesquisa, o módulo do `<audio>` global, o serviço em segundo plano, a tela, os riscos e as perguntas, está em [`ideia-player-das-gravacoes.md`](ideia-player-das-gravacoes.md).
- **Origem:** o responsável, 2026-11-25: os hinos já têm player próprio; as gravações podiam ter controles do app e usar o miniplayer.
- **Prioridade:** a definir.
- **Em uma frase:** um `<audio>` global (módulo `gravacaoTocando`) que o miniplayer mostra como mostra o hino, com botão Ouvir/Pausar e barra no item ativo, o serviço de reprodução em segundo plano e, a decidir, velocidade e pular.

---

## I-41 — Suavizar o movimento do "Qual nota é essa?"

- **Status:** **primeira fatia implementada** (2026-11-25): suavizador puro (`suavizador.ts`, `τ` = 150 ms), transição de ~60 ms só na bola, número com zona morta de 1,5 cent e leitor de tela com o mesmo valor calmo. **Falta ajustar os números no aparelho** (APK de teste com o trompete) e, só se ele pedir, a mediana maior e a histerese da palavra. O texto completo, com o pipeline de hoje, a pesquisa, a proposta, os testes e as perguntas, está em [`ideia-suavizar-afinador.md`](ideia-suavizar-afinador.md).
- **Origem:** o responsável, 2026-11-25: a bola e os números do "Qual nota é essa?" se movem rápido demais, como a barra do gravador. Paga uma dívida do I-35 (que prometia o número de cents suavizado).
- **Prioridade:** a definir.
- **Em uma frase:** um suavizador puro com estado (média exponencial simétrica dos cents, `τ` ≈ 150 ms a ajustar no aparelho; salta na troca de nota e na volta do silêncio; segura no "congelada"), mais uma transição curta de CSS só na bola (que já resolve o "reduzir movimento"), o número com zona morta de 1,5 cent e o leitor de tela com o mesmo valor calmo.

---

## I-37 — Busca inteligente (número, autoria, letra e tom; vários acervos)

- **Status:** **implementada** (PR #177, 2026-11-25; a testar no aparelho). Antes: rascunho revisado. O texto completo, com a pesquisa, os números do hinário e as perguntas, está em [`ideia-busca-inteligente.md`](ideia-busca-inteligente.md).
- **Origem:** o responsável, 2026-11-25: a busca só acha por número exato e por trecho do título; deve achar por número de forma esperta ("1" ajuda a chegar no 1, 10, 100), por autoria, por letra e por tom, e preparar-se para o Hinário 4 e outras bibliotecas.
- **Prioridade:** a definir.
- **Em uma frase:** o exato do número fica fixo no topo e o prefixo vem limitado; a letra só com palavras (curtas inteiras, a partir de 3 letras por início de palavra); o tom por botões; e o número deixa de ser a chave única do app antes de entrar um segundo acervo.

---

## I-38 — Gravar com contexto (o que tocava no fone: metrônomo ou hino)

- **Status:** **implementada** (PR #180, 2026-11-25; vai no RC4, a testar no aparelho). Antes: rascunho. O texto completo, com a pesquisa, o modelo JSON, o texto para o professor, os canais de envio e as perguntas, está em [`ideia-gravacao-com-contexto.md`](ideia-gravacao-com-contexto.md).
- **Origem:** o responsável, 2026-11-25: ao gravar ouvindo o metrônomo ou um hino no fone, o app deve guardar isso (etiquetas em JSON) para o aluno dizer ao professor, no envio, "tocando com metrônomo 65 bpm, quaternário simples" ou "hino 10, vozes soprano, tenor e baixo, 60 bpm, +1 semitom".
- **Prioridade:** a definir.
- **Em uma frase:** guardar um `contexto` versionado junto de cada gravação (instantâneo do início), gerar daí um texto curto em pt/en/es e levá-lo no envio (`EXTRA_TEXT`, nome do arquivo e `OpusTags`), com o canal que o professor de fato vê decidido por teste no aparelho.

---

## I-42 — Comando de linha de comando para o bump e o RC (estilo release-it com Conventional Commits)

- **Status:** anotada (2026-11-26).
- **Origem:** o responsável, 2026-11-26: o bump da versão e a tag do RC foram feitos à mão (sete arquivos, a linha do histórico de versões, a PR de bump e depois a tag). Quer um comando no próprio computador, no estilo do `release-it` com Conventional Commits, para fazer isso sozinho.
- **Prioridade:** a definir.

### O problema

Cada versão pede os mesmos passos, e é fácil esquecer um: `package.json` e `package-lock.json`, `src-tauri/Cargo.toml` e `Cargo.lock` (só o pacote do app, e não crates de terceiros com o mesmo número), `src-tauri/tauri.conf.json`, a linha "Estado" do README nos três idiomas, o histórico de versões em `docs/release-e-apk-no-github.md`, o exemplo de nome do APK nos três guias, a PR de bump, a tag `vX.Y.Z-rcN` (com o contador de RCs global, que não reinicia a cada versão) e depois a linha do RC em `docs/apk-de-teste.md`. O `versionCode` do Android sai da versão (`1000 × minor + patch`) e não tem arquivo próprio.

### O que se deseja

Um comando, por exemplo `npm run release`, que:

1. **Lê os commits** desde a última tag (Conventional Commits: `feat` sobe o menor, `fix` e `perf` sobem o patch, `!` ou `BREAKING CHANGE` sobe o maior; enquanto for 0.x, o `feat` também pode subir só o patch, como se faz hoje) e **sugere a próxima versão**, que a pessoa confirma ou troca.
2. **Atualiza os sete arquivos** e o histórico de versões de uma vez, confere que as três versões batem (a mesma regra que o `release.yml` aplica) e roda `cargo metadata --locked` para ver que o `Cargo.lock` ficou coerente.
3. **Gera o trecho de notas** (changelog) a partir dos commits, agrupado por tipo, para a PR e para o Release.
4. **Abre a branch e a PR** `chore(release): versão X.Y.Z` (com assignee e etiqueta), sem co-autoria, e **espera o merge**.
5. Depois do merge, **cria e envia a tag** `vX.Y.Z-rcN` na `main` (sugerindo o próximo `N`) e acompanha o release até o fim, conferindo APK, AAB, `SHA256SUMS` e o certificado.
6. Com `--dry-run`, só mostra o que faria, sem escrever nada.

### Perguntas em aberto

1. **Ferramenta pronta ou script próprio?** O `release-it` (ou o `commit-and-tag-version`) resolve os commits, a versão, o changelog e a tag; os arquivos do Rust e do Tauri e a linha do histórico exigiriam um plugin ou um *hook* de `after:bump`. Um script próprio em `tools/` (Node, sem dependência nova) é mais simples de entender, mas faz o trabalho do zero. Decidir pelo custo de manter.
2. **Quem abre a PR?** O `main` é protegido, então o bump entra por PR. O comando pode usar o `gh` (já instalado no host do responsável) ou só preparar a branch e deixar o `gh pr create` para a pessoa.
3. **Onde fica o contador de RCs?** Hoje é só a convenção (rc9 depois do rc8). Pode sair da última tag (`git describe`) em vez de ser digitado.
4. **O comando deve exigir o portão do release?** O `release.yml` já recusa tag fora da `main` ou sem os 4 checks verdes; o comando pode avisar antes, para a tag não nascer para falhar.
5. **Versão final:** o RC leva `-rcN` e a tag final não. O comando precisa dos dois caminhos, e a final também fala com a Play Store (`ENVIAR_PLAY_STORE`).

### Impacto técnico (hipóteses)

- Um script em `tools/` (ou a configuração do `release-it` no `package.json`), com testes que montam um repositório de mentira e conferem os sete arquivos (o mesmo estilo de `tools/test_*.py` e de `tests/`).
- A regra do `versionCode` (`1000 × minor + patch`) vive no `release.yml`; o comando deve usar a mesma conta e dizer o resultado.
- Nenhum segredo: o comando roda no computador do responsável, com o `gh` autenticado por ele.

### Critérios de aceitação (propostos)

- `npm run release -- --dry-run` mostra a versão sugerida, os arquivos que mudariam e o texto da PR, sem alterar nada.
- Um bump feito pelo comando produz **o mesmo diff** que o bump manual da 0.3.8 (#219).
- Se as três versões (`package.json`, `Cargo.toml`, `tauri.conf.json`) não baterem, ou o `Cargo.lock` não for coerente, o comando para antes de abrir a PR.
- A tag só é criada na `main`, depois do merge, e o comando mostra o link do release e o resultado da conferência dos artefatos.
- Há um teste automático para a escolha da versão a partir dos commits e para a edição dos arquivos.

---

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

---

## I-44 — Letras em português no pacote de exemplo

- **Status:** anotada (2026-11-27).
- **Origem:** o responsável, 2026-11-26/27, ao pedir os 5 hinos de exemplo: "usar o idioma original, a menos que se ache tradução em português com fonte datada".
- **Prioridade:** baixa.

### O problema

O pacote de exemplo traz as letras no idioma original (alemão e inglês), porque nenhuma tradução em português teve a licença confirmada. Quem testa em português lê o título em português, mas canta letra estrangeira.

### O que se deseja

Uma tradução em português de cada letra, **só** de autor falecido há mais de 70 anos e com fonte datada e citável. O candidato achado é o "Castelo Forte é o Nosso Deus", de Jacob Eduardo von Hafe (1886, a partir da versão espanhola de Cabrera), na pt.wikisource.

### Perguntas em aberto

1. **Qual a data de morte do Hafe?** Não achei a página de autor; sem ela não dá para afirmar domínio público.
2. **O texto da Wikisource é o de 1886?** Os hinários imprimem variações; precisa de uma fonte melhor.
3. **E os outros quatro hinos?** "Noite Feliz", "Santo, Santo, Santo", "Maravilhosa Graça" e "Ode à Alegria" não foram pesquisados.
4. **A música cabe na letra traduzida?** O alinhamento sílaba a nota (`letras.json`) refaz-se por tradução.

### Critérios de aceitação (propostos)

- Cada letra nova traz autor, ano, fonte e a prova da data de morte em `licencas-de-terceiros.md`.
- O hinário passa a ter letra por idioma, ou o exemplo escolhe uma só (decisão a tomar; o formato hoje tem uma `letra` por hino).

---

## I-45 — Partituras do exemplo fora da biblioteca nativa (APK menor)

- **Status:** anotada (2026-11-27).
- **Origem:** medida do `v0.3.9-rc10`: os 10 SVG (~0,87 MB) entram por `include_str!`, e o APK guarda a biblioteca nativa **sem compressão** e **uma vez por arquitetura**. No APK universal isso foi +1,8 MB.
- **Prioridade:** baixa.

### O problema

O exemplo pesa cerca de +0,9 MB por arquitetura no APK, quando comprimido seriam ~0,15 MB.

### O que se deseja

Levar os SVG como **recurso comprimido** do APK (assets do Android, lidos pelo lado nativo) em vez de texto dentro do binário, ou comprimi-los no próprio binário e descomprimir na leitura. Cada um continua passando por `svg::limpar`.

### Perguntas em aberto

1. **Quanto realmente pesa o exemplo?** Falta medir o `main` sem o exemplo contra o `main` com ele (a comparação feita incluiu duas outras PRs).
2. **Asset do Tauri ou do Android?** O primeiro mantém uma só implementação; o segundo comprime melhor no APK.
3. **Vale a complexidade?** O ganho é de uns 0,7 MB por arquitetura; um APK arm64 tem 11,4 MiB.

### Critérios de aceitação (propostos)

- Mesmo conteúdo, mesma limpeza, e os testes do `exemplo.rs` seguem valendo.
- O APK universal encolhe o equivalente ao exemplo duplicado.

---

## I-46 — Créditos do pacote de exemplo em Ajustes

- **Status:** anotada (2026-11-27).
- **Origem:** o assistente, 2026-11-27: a procedência dos 5 hinos (Mutopia Project e Wikisource) está só em `licencas-de-terceiros.md`, não no app.
- **Prioridade:** baixa (domínio público não exige crédito).

### O que se deseja

Uma linha em Ajustes, "Créditos e licenças" (`src/lib/licencas.ts`), citando o Mutopia Project (digitadores Steve Dunlop e Peter Chubb) e as edições das letras, com o link da página de cada peça. Decisão do responsável: vale como cortesia?

---

## I-47 — Controles de mídia na notificação (miniplayer fora do app)

- **Status:** anotada (2026-11-27).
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

## I-48 — Registrar o nível de filtragem na gravação (em `MetaGravacao`, fora do contexto)

- **Status:** anotada e **revisada** (2026-11-27, subagente Opus): o filtro a registrar é o **efetivo**, num campo próprio de `MetaGravacao`, fora do `contexto`.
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

## I-49 — Troca rápida entre o hino e o Gravador (e gravar sem sair do hino)

- **Status:** **decidida em 2026-11-28: duas fases, a B e depois a D** (rascunhos na seção "Decisão", abaixo). A C fica fora do plano. Nada implementado ainda.
- **Origem:** o responsável, 2026-11-27: "preciso de um fastswitch entre estar dentro do hino e o gravador e vice-versa, ou algum tipo de abordagem para iniciar a gravação dentro do hino; e já é possível iniciar pelo miniplayer".
- **Prioridade:** a definir.

### O problema

Quem pratica um hino com o fone ouve o hino na tela do hino (aba Ouvir) e grava na aba **Gravador**, da tela inicial. Para gravar, a pessoa sai do hino, vai ao Gravador, toca em Gravar (o contexto do hino entra sozinho) e volta ao hino para seguir. Cada ida e volta perde o lugar (rolagem, aba, a vez do hino) e custa vários toques, justo na hora em que as mãos estão no instrumento.

### Como é hoje (conferido no código, 2026-11-27)

- A gravação em curso é **uma só para o app** (`gravacaoEmCurso.svelte.ts`, `emCurso`): ela segue com a tela do hino aberta, e a faixa "● Gravando 0:34 · Parar" (`AvisoGravando.svelte`) já aparece na tela do hino (`hino/[numero]/+page.svelte:298`) e nas abas da tela inicial, menos no Gravador.
- Começar a gravar é `emCurso.alternar(filtro)` / `emCurso.iniciar(filtro)`; **só o `Gravador.svelte` inicia** (`Gravador.svelte:105`). `QualNota` e `Metronomo` apenas leem o estado ou param a gravação (`QualNota.svelte:69,114`, `Metronomo.svelte:69`). O filtro de ruído vem de `preferencias`.
- O miniplayer (`Miniplayer.svelte:45-58`) tem Tocar/Pausar, o título (link para `/hino/N`) e Parar; **não tem botão de gravar**, nem a notificação do Android (só Parar, `ServicoAudio.kt:217`). O que o responsável chama de "iniciar pelo miniplayer" é, provavelmente, que o miniplayer **aparece sobre a aba Gravador** (só some no painel Ouvir do próprio hino, `Miniplayer.svelte:14`): toca-se o hino por ele e aperta-se Gravar ali, sem entrar no hino.
- **Metade da B já existe:** o título do miniplayer volta ao hino em 1 toque, e o Voltar do hino usa `history.back()` (`navegacao.ts:13`), que reabre `inicio.aba` (pode ser o Gravador, `inicio.svelte.ts:5`). O que falta é a aba e a rolagem do hino, que são estado local do componente e voltam a Ouvir/topo ao montar de novo (`hino/[numero]/+page.svelte:198,205,217-218`).
- A gravação **só segue** com a tela do hino aberta quando está `protegida`, isto é, com o serviço do Android ligado (`gravacaoEmCurso.svelte.ts:188,261-264`). O `Gravador` fica sempre montado na tela inicial; se a gravação começou no hino sem `protegida` e a pessoa volta a outra aba, o efeito chama `emCurso.sair()` e **para a gravação** (`Gravador.svelte:375-382`).
- Gravar a partir do hino deixa `aoTerminar` nulo: a gravação guardada não avisa ninguém, e uma que falha vira `perdida`, que só aparece na tela inicial (`gravacaoEmCurso.svelte.ts:341-349`, `+page.svelte:135`).
- Com o hino **pausado** no início, o contexto sai nulo (`lerContextoReal`): a gravação fica sem contexto.
- O contexto da gravação (I-38) só existe com **fone**; sem fone o hino para ao gravar.
- As abas do hino (`Ouvir | Letra | Partitura`, esta quando há) usam o mesmo componente `Abas.svelte`; a proposta C chegaria a **4 abas** (`+page.svelte:43`).

### Propostas

**A. Botão Gravar no próprio hino (começar sem sair).** Um botão ● no cabeçalho ou no painel Ouvir do hino liga `emCurso.alternar`. A pessoa continua no hino; a faixa de gravando e o Parar já existem. O contexto do hino entra como hoje.
- *Prós:* menor mudança (reaproveita `emCurso` e `AvisoGravando`); um toque; não perde o lugar.
- *Contras:* o resultado (ouvir, enviar, renomear) só aparece no Gravador; sem fone o botão precisa explicar que o hino vai parar; mais um botão no cabeçalho, que já tem o karaokê.

**B. Atalhos de ida e volta com memória do lugar.** No hino, "Ir ao Gravador"; no Gravador, um chip "Voltar ao hino 10" (o último hino aberto ou o do contexto da gravação em curso), que devolve a pessoa à mesma aba e rolagem.
- *Prós:* resolve a ida **e** a volta com o Gravador completo; não mexe no motor de gravação.
- *Contras:* ainda troca de tela (mesmo que com um toque); precisa guardar o hino e a posição de forma confiável (ao matar o app, sem hino lembrado, o chip some).

**C. Aba "Gravar" dentro do hino (`Ouvir | Letra | Gravar`).** Um painel enxuto com o botão Gravar, o medidor, o tempo e a última gravação deste hino (ouvir e enviar). A lista completa continua no Gravador.
- *Prós:* gravar, conferir e enviar sem deixar o hino; combina com o contexto (as gravações do hino ficam juntas); usa o padrão de abas que já existe.
- *Contras:* o maior trabalho (duplica parte do `Gravador.svelte` e do `ItemGravacao.svelte`); mais uma aba em tela pequena (20 rem); risco de duas telas mostrarem a mesma gravação em estados diferentes.

**D. "Gravar com este hino" (um toque: tocar e gravar).** Variante da A, proposta pela revisão: o botão dá play no hino **e** começa a gravar no mesmo toque, e o contexto (I-38) fica garantido. Sem isso, se o hino estiver pausado quando a gravação começa, a gravação sai sem contexto.
- *Prós:* é o caso de uso real (praticar com o hino no fone); contexto sempre certo.
- *Contras:* esconde duas ações num botão (precisa de um rótulo claro); sem fone, o hino não pode tocar junto.

### Recomendação (a rever pelo responsável) — superada pela Decisão de 2026-11-28, abaixo

> Esta recomendação (A na forma da D) foi substituída: o plano agora é a **B primeiro e depois a D**. Fica aqui como registro do raciocínio.

Começar pela **A, na forma da D** (gravar com o hino, em um toque), mais o que falta da **B**: guardar a aba e a rolagem do hino fora do componente (como `inicio` faz) e tornar visível o caminho do miniplayer. Antes de ligar o botão, resolver duas regras que a revisão apontou: o que fazer quando o serviço do Android recusa (avisar ou bloquear, para a gravação não parar sozinha ao trocar de aba) e dar um **retorno ao parar** (um aviso "Guardada · Ver no Gravador"), porque hoje gravar no hino termina em silêncio. Deixar a **C** para depois. Sem fone, preferência da revisão: manter o botão habilitado, com o aviso de que o hino vai parar.

### Decisão (2026-11-28): duas fases, B e depois D

O responsável pediu rascunhar a **B** e, depois, a **D**, para fechar o problema. A B resolve **já** a perda do lugar (aba, rolagem, hino) a cada ida e volta; a D tira a troca de tela do próprio ato de gravar. A B vem primeiro porque é pequena e segura, e porque a memória do lugar que ela cria é a base da D. A **C** (aba Gravar dentro do hino) fica fora do plano: só entra se, depois da D, fizer falta ver e enviar a gravação sem sair do hino.

> As referências de linha das seções acima são de 2026-11-27. Desde então o `Gravador.svelte` e a gravação em curso foram divididos em módulos menores (limpeza do Tezcat): procure pelos **nomes** (`emCurso`, `protegida`, `AvisoGravando`, `inicio`), não pelas linhas.

#### Fase 1: B, atalhos de ida e volta com memória do lugar

**O que a pessoa vê**

- No hino, um botão **Gravador** (ícone de microfone) leva à tela inicial já na aba Gravador.
- No Gravador, um chip **Voltar ao hino N** (número e nome curto) reabre o último hino aberto **na aba e na rolagem em que estava**, e o Voltar do hino continua devolvendo à aba da tela inicial de onde veio (comportamento de hoje, que já funciona: `usarVoltar` usa `history.back()` e `inicio.aba` reabre a aba certa).

**Regras propostas**

- **Memória do lugar fora do componente.** Hoje a aba do hino (`aba`) e a rolagem de cada aba são estado local da página do hino e voltam ao começo quando ela é montada de novo. Um módulo `.svelte.ts` guarda o **último hino, a aba e a rolagem de cada aba**, no mesmo molde de `inicio.svelte.ts`: vale durante o uso do app; ao abri-lo de novo começa limpo. Este módulo é a peça que a Fase 2 reaproveita.
- **Quando o chip aparece:** sempre que houver hino lembrado nesta sessão (proposta; responde à pergunta 4, e é o caso comum: o chip não deve sumir só porque a gravação ainda não começou). Some ao reiniciar o app.
- **Gravação em curso ao trocar de tela:** a gravação **só segue** fora do Gravador quando está `protegida` (serviço de áudio do Android ligado). Sem o serviço (navegador, desktop), sair da aba Gravador **para a gravação**. Proposta: nesses ambientes, enquanto grava, o chip e o botão "Gravador" do hino avisam antes ("sair daqui para a gravação"), em vez de parar em silêncio. No Android com o serviço, nada muda: a faixa "Gravando · Parar" (`AvisoGravando`) já aparece no hino.
- **Não mexe** no motor de gravação, no contexto (I-38) nem no miniplayer.

**Onde mexe (hipóteses)**

- Novo módulo de estado do hino lembrado (aba, rolagem por aba, número).
- `src/routes/hino/[numero]/+page.svelte`: gravar e restaurar `aba` e a rolagem pelo módulo; o botão **Gravador**.
- A tela inicial ou o `Gravador.svelte`: o chip **Voltar ao hino**.
- Textos pt/en/es (rótulo do botão, rótulo do chip, o aviso de "sair para a gravação" e o nome acessível de cada um).

**Critérios de aceitação**

- Do hino, um toque abre o Gravador; do Gravador, um toque volta ao **mesmo hino, na mesma aba e na mesma rolagem**.
- Vale para as três abas (Ouvir, Letra, Partitura) e para a aba que não existe no hino (sem partitura importada): nunca restaura uma aba que o hino não tem.
- Reiniciar o app limpa a memória; o chip não aparece sem hino lembrado.
- Com a gravação em curso e o serviço ligado, a gravação **sobrevive** à ida e à volta; sem o serviço, a pessoa é avisada antes e a gravação não para em silêncio.
- Alvos de toque de pelo menos 2,75 rem, nomes acessíveis em pt, en e es, tudo cabe em 20 rem.
- Teste do módulo de estado (guardar, restaurar, limpar); a troca real de telas se confere no aparelho.

**Fora da Fase 1:** botão Gravar dentro do hino, tocar e gravar num toque, retorno ao parar.

#### Fase 2: D, "Gravar com este hino" (tocar e gravar num toque)

**O que a pessoa vê**

- No painel **Ouvir** do hino, um botão **Gravar com este hino**: dá play no hino **e** começa a gravar no mesmo toque, com o contexto (I-38) garantido. Para parar, o mesmo botão ou o **Parar** da faixa de gravando, que já aparece no hino.
- Ao parar, um retorno **"Guardada · Ver no Gravador"**; uma gravação que se perdeu também é avisada fora da tela inicial (hoje `perdida` só aparece lá, e gravar no hino termina em silêncio porque `aoTerminar` fica nulo).

**Regras propostas (respondem às perguntas 2, 3, 5 e 6 abaixo; o responsável confirma ou muda)**

- **Sem fone:** o botão continua habilitado, mas vira só **Gravar**, **sem tocar o hino** (o hino sairia pelo alto-falante e entraria no microfone), com uma linha explicando por quê. O contexto da gravação só existe com fone (I-38), como hoje.
- **Hino pausado no início:** o botão toca o hino e a gravação sai **com** contexto (hoje, com o hino pausado, o contexto sai nulo).
- **Serviço do Android recusa:** avisar e **não iniciar** (ou bloquear o botão), para a gravação não parar sozinha ao trocar de aba. É a regra que a revisão marcou como obrigatória antes de ligar o botão.
- **"Qual nota é essa?" ouvindo o microfone:** o botão fica desabilitado, com a explicação.
- **Onde cabe em 20 rem:** no painel Ouvir, junto do controle de tocar; **não** no cabeçalho, que já leva o andamento e o karaokê.
- **Leitor de tela:** anuncia que a gravação começou e que foi guardada.
- **Notificação de mídia (I-47):** com o hino tocando e a gravação em curso, a notificação mostra os dois estados e **nunca esconde o Parar da gravação**; a gravação continua só com Parar (não responde aos botões do fone).

**Onde mexe (hipóteses)**

- `src/routes/hino/[numero]/+page.svelte`: o botão e a decisão do que fazer.
- A regra de decisão (fone? serviço? "Qual nota" ouvindo? hino pausado?) numa **função pura** com testes, no molde de `foraDaVistaVertical` (`src/lib/partituraDestaque.ts`).
- `gravacaoEmCurso.svelte.ts`: iniciar com o hino já tocando, contexto garantido, e um `aoTerminar` que avise o retorno.
- `AvisoGravando.svelte` ou um aviso novo "Guardada · Ver no Gravador"; textos pt/en/es.
- Reaproveita a memória do lugar da Fase 1 (o "Ver no Gravador" leva ao Gravador e o chip traz de volta).

**Riscos**

- Hino e microfone ao mesmo tempo: com fone aberto ou mal encaixado o som vaza para a gravação.
- Dois estados de áudio em um botão: o rótulo precisa dizer as duas coisas, e a notificação não pode confundi-las.
- Em segundo plano, a gravação depende do serviço do Android e do `AudioContext`; só se confere no aparelho.

**Critérios de aceitação**

- Do hino com o fone ligado, gravar e parar em no máximo **2 toques**, sem sair da tela.
- Gravar com o hino pausado **toca o hino** e a gravação sai **com contexto**.
- Uma gravação iniciada no hino **sobrevive** à volta a qualquer aba e à troca de tela; se o serviço recusar, a pessoa é avisada e a gravação não para sozinha.
- Ao parar, aparece **"Guardada · Ver no Gravador"**; uma gravação perdida também é avisada fora da tela inicial.
- A gravação em curso nunca fica sem o **Parar** visível (no hino, na faixa e na notificação).
- Sem fone, o botão grava sem tocar o hino e explica por quê.
- Alvos de toque de pelo menos 2,75 rem, nomes acessíveis em pt, en e es, e tudo cabe em 20 rem.
- Testes da função de decisão; o restante (fone, serviço, tela bloqueada) se confere no aparelho.

**Depende de:** Fase 1 (memória do lugar) e, para a parte da notificação, da I-47 testada no aparelho.

### Ajuste (2026-11-28): botão flutuante

A pedido do responsável, a faixa **Gravador** do hino e o chip **Voltar ao hino** do Gravador (Fases 1 e 2 acima) foram trocados por **um botão flutuante de troca rápida** (`BotaoTroca.svelte`, montado no layout). Motivo: a faixa gastava uma linha de tela em 20 rem, e o chip só aparecia depois de abrir um hino.

- Redondo, pequeno, no canto direito, acima da barra de abas e do miniplayer; ícone de duas setas (⇄) com um selo minúsculo do destino (microfone no hino, nota no Gravador); sem texto visível, com o destino no nome acessível.
- Esconde ao rolar para baixo e volta ao rolar para cima (sempre visível no topo). A regra (`trocaRapida.ts`) é pura e testada.
- No hino aparece sempre (leva ao Gravador). Na tela inicial só na aba Gravador e só com hino lembrado presente no hinário instalado (reabre no mesmo lugar).
- Mantido o aviso de "sair para a gravação" (sem o serviço do Android): um balão junto ao botão, com "Parar e voltar ao hino" e "Ficar no Gravador".
- A posição era fixa no canto direito; a Fase 3 (abaixo) a tornou escolhível.

### Fase 3: botão arrastável (feita, 2026-11-28)

- **Encaixe em 6 posições** (2 lados × 3 alturas); o botão sempre para numa delas. Padrão: direita, baixa. A lógica pura está em `posicaoTroca.ts` (posições dado o espaço livre, mais próxima, validação do valor guardado, regra do toque longo), testada em `tests/posicaoTroca.test.ts`.
- **Arrastar por toque longo** (450 ms parado, tolerância de 0,5 rem; vibração curta se houver): `arrastoTroca.ts`, Pointer Events com captura. O toque curto continua trocando de tela e a rolagem não é disputada (o `touch-action` só é desligado depois do toque longo). Durante o arrasto aparecem as 6 posições (`AlvosDaTroca.svelte`), a mais próxima destacada; ao soltar, encaixa (animação só sem "reduzir movimento", em `movimento.css`).
- **Alternativa sem arrastar** em Ajustes > Aparência: lado (esquerda/direita) e altura (alta/média/baixa), no mesmo estado (`posicaoTroca.svelte.ts`, guardado em `troca.posicao`).
- **Geometria** (`espacoLivre.ts`): mede o espaço livre em rem (barra de abas, miniplayer, trilho lateral do celular deitado, áreas seguras, cabeçalho reservado de 3,5 rem) e reencaixa ao girar ou quando o miniplayer aparece. O balão do aviso se ancora ao lado do botão (e desce na posição alta).
- **Ficou de fora:** posição livre (as 6 bastaram); colisão com a faixa "Gravando" (as posições só descontam barra de abas e miniplayer); nenhuma conferência em aparelho: o arrasto por toque só se prova no celular.

### Perguntas em aberto

1. O caminho "pelo miniplayer" é o descrito acima (miniplayer sobre a aba Gravador)? O responsável confirma?
2. Sem fone, o botão Gravar no hino deve **parar o hino** e gravar, ou ficar desabilitado com a explicação?
3. Ao parar a gravação dentro do hino, o que a pessoa vê: só a faixa some, ou aparece um aviso "Gravação guardada · Ouvir"?
4. O chip "Voltar ao hino" vale só durante a gravação, ou sempre que houve um hino aberto há pouco?
5. E se o **Qual nota é essa?** estiver ouvindo o microfone: o botão Gravar no hino fica desabilitado?
6. Na largura de 20 rem, onde cabe o botão, com o cabeçalho do hino já ocupado pelas ações de andamento e pelo karaokê?

### Impacto técnico (hipóteses)

- A: `emCurso` já vive fora da tela; falta o botão (`Icone` de microfone/ponto), a regra do fone e os textos nos 3 idiomas.
- B: guardar o último hino e a aba (`navegacao.ts`/`inicio.svelte.ts` já guardam a aba da tela inicial); o hino precisa restaurar rolagem e aba.
- C: extrair do `Gravador.svelte` um painel reutilizável; testes e2e para a troca de aba com gravação em curso.

### Critérios de aceitação (propostos)

- Do hino com o fone ligado, gravar e parar em no máximo 2 toques, sem sair da tela.
- Voltar do Gravador ao hino deixa a aba Ouvir e a posição como estavam.
- Alvos de toque de pelo menos 2,75 rem, nomes acessíveis em pt, en e es, e tudo cabe em 20 rem.
- A gravação em curso nunca fica sem o Parar visível.
- Uma gravação iniciada no hino **sobrevive** à volta a qualquer aba e à troca de tela.
- Se o serviço do Android recusar, a pessoa é avisada (ou o botão é bloqueado); a gravação não para sozinha.
- Ao parar, aparece um retorno ("Guardada · Ver no Gravador"); uma gravação perdida também é avisada fora da tela inicial.
- Voltar do Gravador ao hino preserva a rolagem, além da aba.
- O leitor de tela anuncia que a gravação começou.
- Gravar com o hino pausado toca o hino e a gravação sai com contexto.

---

## I-50 — Faixa "afinado" maior e com cor por proximidade, no "Qual nota é essa?"

- **Status:** rascunho **revisado** (2026-11-27, subagente Opus; correções incorporadas abaixo); as **cores foram aprovadas** pelo responsável.
- **Origem:** o responsável, 2026-11-27: "o retângulo central podia ser ligeiramente maior e um pouco mais alto que a bola, e quando estivermos dentro dele ele pode mudar de cor, levemente esverdeado; quando fora, mais próximo, levemente alaranjado; perto das extremidades fica como é hoje".
- **Prioridade:** baixa a média (acabamento do medidor).

### O problema

No medidor do "Qual nota é essa?" (`QualNota.svelte`), a faixa "afinado" é uma caixa de 1 rem de altura (±5 cents, 10% da trilha) e a bola tem 1,5 rem: **a bola cobre a faixa justamente quando a pessoa acerta**, e o único sinal de "acertei" é a palavra "Afinado" e a posição. A cor não ajuda a ver, de relance, se está longe, perto ou dentro.

### O que se deseja

1. A faixa fica **mais alta que a bola** (cerca de 2,25 rem, contra 1,5 rem; a trilha tem 2,5 rem, então cabe).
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

1. Largura: manter ±5 cents (só altura) ou subir a tolerância (a opção b)?
2. O limite de "perto" em 15 cents é bom? (hipótese; testar com o trompete e o vibrato.)
3. Degraus com transição curta, ou mistura contínua entre as cores?
4. ~~O verde do Marinho escuro~~ **Resolvida pela revisão:** o `--sucesso` atual é `#62d67a` (`tema.css:180,200`).
5. A borda laranja basta (4,3 a 4,5:1 sobre a superfície; 3,2 a 3,4:1 sobre o fundo laranja), ou escurecer um pouco o `#c2570c`?
6. **Histerese nos limites.** Com vibrato, um degrau fixo em 15 cents pisca entre laranja e nada. A zona sai do valor **calmo** (`suave.mostrado`, o mesmo da palavra), com folga na entrada e na saída de cada zona (por exemplo entra em 4 e sai em 6 cents)?

### Impacto técnico (hipóteses)

- `afinador.ts`: uma função pura `zonaDeAfinacao(cents)` ("dentro" | "perto" | "longe" | null para leitura inválida), com os limites em constantes junto de `AFINADO_CENTS`; testável sem áudio.
- `QualNota.svelte`: a zona vem do valor **calmo** que alimenta a palavra (`suave.mostrado`), **não** do que move a bola (`suave.suave`, `QualNota.svelte:148-150`), senão a cor e a palavra discordam; a `.faixa` ganha `data-zona` e a altura nova; o CSS usa `color-mix(in srgb, var(--sucesso) 22%, var(--superficie))` e o equivalente com `--aviso`.
- `color-mix` já é usado no app (`Segmentado.svelte:34`), então o suporte do WebView não é risco novo (pede WebView 111 ou mais nova; `minSdk` 24).
- `tema.css`: `--aviso` nas seis paletas (e no alto contraste, igual ao amarelo, sem tinta); `docs/design-tokens.md` ganha a linha do token.
- Teste unitário da função e do CSS por zona; e2e confere que a faixa muda de zona ao mexer nos cents.

### Critérios de aceitação (propostos)

- A faixa é mais alta que a bola e continua cabendo em 20 rem e com fonte grande.
- Dentro de ±5 cents o fundo fica esverdeado e a borda cheia; entre 5 e 15, alaranjado; fora, como hoje.
- Contraste da bola sobre cada fundo de pelo menos 3:1 nas seis paletas (verificado por conta, como acima).
- No alto contraste não há tinta, só a borda mais grossa.
- Com "reduzir movimento", a cor troca sem transição.
- A palavra, a posição da bola e o leitor de tela continuam iguais.
- A cor e a palavra nunca discordam (a zona usa o mesmo valor calmo da palavra) e não pisca com vibrato (histerese testada na função pura).
- Sem leitura, a faixa não tem tinta.

---

## I-51 — Intensidade interna dos filtros de ruído (escala 1 a 12, só para quem desenvolve)

- **Status:** rascunho **revisado** (2026-11-27, subagente Opus; correções abaixo; o que o 1 a 12 significa, em dB, espera decisão do responsável).
- **Origem:** o responsável, 2026-11-27, depois de testar os filtros no aparelho (RC6 e seguintes): o Médio e o Alto "ficaram muito agressivos e cortavam notas longas, como previsto". Pedido: uma **escala de 1 a 12, para os desenvolvedores controlarem o nível aplicado** (não para a pessoa ajustar), com o Alto de 11 para **10** e o Médio de 8 para **6**; o Baixo (Android) fica em **3**.
- **Prioridade:** média (o resultado atual abafa instrumento).

### O problema

No Gravador, **Reduzir ruído** tem quatro níveis. Testados no aparelho do responsável (2026-11-27): **Desligado** deixa o ruído de fundo; **Baixo** some com o fundo e corta levemente notas longas; **Médio** corta notas longas de forma média; **Alto** de forma agressiva. O AudioWorklet roda no aparelho e a gravação não saiu muda; o custo de CPU e bateria não foi medido, "mas por enquanto está tranquilo".

O Médio (RNNoise) e o Alto (GTCRN) são redes neurais que o app liga **inteiras**: o pacote `@sapphi-red/web-noise-suppressor` não tem parâmetro de intensidade (os nós só aceitam `maxChannels` e o binário), então hoje não há como atenuar o corte das notas longas, que é o defeito para quem toca instrumento.

### O que se deseja

Uma **escala interna de 1 a 12**, **sem tela**, que diz quanto do filtro entra no som gravado. Ela é um **ajuste fino de compilação**: quem gera o APK (ou o RC) escolhe os valores na hora do build, sem mexer na lógica, para a equipe afinar de ouvido e comparar APKs de teste com valores diferentes. Os valores padrão (a coluna "proposta") ficam no código; um valor de ambiente os substitui. **Atenção (revisão):** com a mistura linear `m = nivel / 12`, o ruído cai **no máximo** `−20·log10(1 − m)`: o Médio em 6 deixa 50% do original e só tira **~6 dB**; o Alto em 10, **~15,6 dB**. O Médio em 6 provavelmente tira **menos ruído que o Baixo**. Por isso a escala deve representar a **atenuação máxima em dB** (`m = 1 − 10^(−dB/20)`), e não uma fração linear; o responsável decide o que o 1 a 12 significa (ver as perguntas).

| Nível na tela | Tecnologia | Escala hoje (sensação do responsável) | Escala proposta |
|---|---|---|---|
| Desligado | sem filtro | — | — |
| Baixo | filtro do Android | 3 | **3** (o filtro é do sistema, não tem intensidade: fica como está) |
| Médio | RNNoise | 8 | **6** |
| Alto | GTCRN | 11 | **10** |

**No frontend nada muda** (confirmado pelo responsável): a pessoa vê **sempre** os mesmos quatro níveis, Desligado, Baixo, Médio e Alto, com os mesmos nomes e o mesmo aviso; a escala de 1 a 12 não aparece na tela nem em Ajustes. Só o que cada nível faz por baixo fica mais suave, e só quem compila o APK mexe nos números.

Os números são **sensação de ouvido**, não medida: servem de ponto de partida a testar.

### Como (hipótese)

Misturar o som **filtrado** com o **original** (seco e molhado) antes do gravador: `saída = m · filtrado + (1 − m) · original`, com `m` saindo da escala (por exemplo `nivel / 12`, ou uma curva a calibrar de ouvido). O original devolve a nota longa que a rede cortaria.

- **O atraso precisa casar.** O filtro atrasa o som; o caminho do original ganha um `DelayNode` com o mesmo atraso, senão a soma vira um som "oco" (filtro de pente). O `AudioWorkletNode` **não informa** a latência; estimativa da revisão a partir do código (não medida): **RNNoise ~21 ms** (buffer em anel de 512 amostras mais ~480 do algoritmo); **GTCRN** com quadro de 768 amostras a 48 kHz, mais reamostragem e STFT, **desconhecido e provavelmente maior**. Os dois são **fixos e diferentes**: medir por **correlação cruzada** (um clique gravado), não de ouvido. Até o `.wasm` carregar o filtro devolve silêncio, e só o original passa.
- **Fase:** o RNNoise aplica ganhos reais por banda (risco pequeno de som oco com o atraso certo); o GTCRN usa máscara complexa (mexe na fase) e **pode soar oco mesmo com o atraso certo**. Clipping é risco baixo (os pesos somam 1).
- **Fora do alcance da escala:** o Baixo (Android) e o Desligado.
- Nível 12 equivale a "só filtrado" (como hoje); a escala nunca passa de 12.
- **Alternativas a testar para instrumento:** o mesmo pacote traz um `NoiseGateWorkletNode` (`openThreshold`, `closeThreshold`, `holdMs`) e o Speex; um gate, ou um filtro só nos graves/médios, pode tirar o chiado sem cortar a nota longa.

### Perguntas em aberto

1. Como se escolhe o valor na compilação? Hipótese: variáveis de ambiente (por exemplo `RUIDO_NIVEL_RNNOISE` e `RUIDO_NIVEL_GTCRN`, inteiros de 1 a 12) lidas no `vite.config.js` e repassadas por `define`, como o `__APP_COMMIT__` (`vite.config.js:34`); **nenhuma `VITE_` é usada hoje**, só `import.meta.env.DEV` em `tom.ts:59`. Os padrões (6 e 10) ficam no código; valor ausente, fora de 1 a 12 ou não inteiro **volta ao padrão** (nunca quebra o build). O Tauri roda `npm run build` como `beforeBuildCommand` (`tauri.conf.json:9`) e o `release.yml` builda **duas vezes** (APK em `:143`, AAB em `:150`): a variável precisa ficar no `env` do **job**, senão o APK e o AAB saem diferentes. O `workflow_dispatch` hoje não tem entradas (`:16`): o RC passa a aceitar as duas como entrada (para gerar APKs de teste com valores diferentes), ou só o build local? E a tela **Sobre**, junto do commit, deve mostrar os valores usados, para saber qual APK é qual? (Seria um número na tela, só no Sobre.)
2. **O que o 1 a 12 significa?** Mistura linear (`nivel / 12`, que dá só ~6 dB no Médio) ou **atenuação máxima em dB** (recomendação da revisão)? Em dB, o responsável escolhe, por exemplo, "Médio tira até 10 dB, Alto até 18 dB", e a mistura sai da conta.
3. Os atrasos do RNNoise e do GTCRN são diferentes e fixos (estimativas acima): medir por correlação cruzada, com tolerância de 1 ms, e conferir se mudam com o aparelho.
4. O gravador mede o nível do som **depois** do filtro (o medidor lê a saída dele): ler a mistura, não só o filtrado.
5. O texto do aviso ("Médio e Alto são feitos para voz falada e podem abafar notas longas") continua verdadeiro com a mistura? Revisar, e nos 3 idiomas, se a mistura mudar o que ele promete.

### Impacto técnico (hipóteses)

- `gravador.ts` (`ligarFiltro`): hoje `fonte → filtro → destino`. Passa a ter também `fonte → atraso → ganho seco → destino` e `filtro → ganho molhado → destino`, com os dois ganhos vindos da escala. O **medidor** (`ligarMedidorEm`, `gravador.ts:278`) deve ler a **mistura**, não só o filtrado, e o `soltar` (`:410-414`) e o `destroy` desligam o atraso e os ganhos novos.
- `filtroDeRuido.ts`: a escala (padrões 6 e 10, com leitura validada das variáveis de build) e uma função pura `misturaDoFiltro(filtro)` (0 a 1), testável sem áudio; `vite.config` repassa as variáveis. O valor vira constante do bundle: **não há ajuste em tempo de execução**.
- Teste unitário da função; a parte de áudio só se prova no aparelho.

### Critérios de aceitação (propostos)

- O Médio e o Alto, nos níveis propostos, deixam notas longas de instrumento mais inteiras que hoje, e ainda tiram uma parte do ruído de fundo (conferido de ouvido, no aparelho, com instrumento e com voz).
- Gerar o APK com outro valor de ambiente muda a mistura daquele APK, sem tocar na lógica e sem mexer na tela; sem valor (ou com um inválido), o padrão vale.
- A tela e os textos não mostram a escala em nenhum lugar.
- A soma não soa "oca" (sem filtro de pente audível): o atraso do original casa com o do filtro.
- O Baixo e o Desligado ficam como estão; a mistura em 12 equivale ao filtrado de hoje.
- A gravação continua não saindo muda; o CPU/bateria não piora de forma perceptível (a mistura soma poucos nós).
- **O atraso de cada filtro é medido** (correlação cruzada com um clique) e o do original casa com tolerância de **no máximo 1 ms**.
- **A redução de ruído em dB num trecho de silêncio é medida por nível** e confere com a escala escolhida.
- Teste unitário do valor padrão e do valor inválido (ausente, fora de 1 a 12, não inteiro: volta ao padrão).

---

## I-52 — Revisar todo o Python (`tools/`) com o Tezcat

- **Status:** anotada
- **Origem:** o responsável, 2026-11-27, ao fechar a refatoração do app: "revisar tudo do Python com o Tezcat, para a gente fazer depois".
- **Prioridade:** baixa (os scripts não rodam no app; mexer neles não muda nada para quem usa).

### O problema
- O Python ficou **fora da meta** da refatoração do Tezcat (que cobriu Kotlin, Svelte/TypeScript e Rust). Medido em 2026-11-27 no perfil `strict`: **74 unidades, nota média 91,5, 61 FAIL**. Os piores: `tools/analisar-timbres.py` e `tools/gerar-partituras.py` (13 cada), `tools/contraste.py` (5, com um `main` de 86 linhas e 32 ramos), `tools/test_gerar_partituras.py` (630 linhas, `falso` com 9 parâmetros), `tools/montar-manifesto-sons.py`, `tools/preparar-sons.py`, `tools/verificar-*.py`.
- Nove desses FAIL estão em `content/hinario-480/pipeline/`, que o Git **ignora** e o Tezcat varre mesmo assim: eles aparecem como "regressões" fixas no `tools/tezcat.sh` da máquina do responsável e nunca nos worktrees nem no CI.
- O bloco "🔬 Code Quality" que o `tools/bump.py` injeta no `CHANGELOG.md` conta o Python: um release com o app em 0 FAIL ainda mostra "❌ OCP 31" por causa dos scripts.

### O que se deseja
- O **mesmo tratamento do app**: refatorar em blocos menores (funções curtas, `main` que só orquestra), deduplicar o que se repete e **testes de caracterização** antes de mexer. PRs pequenas, **uma por arquivo**, baseline só encolhendo, nota média do Python acima de 90 com 0 FAIL.
- Em vez de hash da saída em memória, a caracterização dos geradores (`gerar-partituras.py`, `montar-pacote.py`, `montar-manifesto-*.py`) deve comparar a **saída gerada** (arquivos, com hash) antes e depois, para provar que o conteúdo não mudou.

### Perguntas em aberto
- O `content/hinario-480/pipeline/` entra? Hoje é ignorado pelo Git (vive só na máquina do responsável): ou se versiona, ou sai da varredura (`skip_dirs` no `tezcat.toml`, com o motivo escrito). Sem isso, os 9 FAIL ficam para sempre.
- Os scripts de `tools/` devem aparecer na nota do release? Alternativa: tirá-los da varredura de release (o bloco do `CHANGELOG.md` passa a refletir só o app) e medi-los à parte.
- Vale unificar o que os scripts têm em comum (leitura do manifesto, `main` com `argparse`, escrita de arquivos) num módulo pequeno de `tools/`?

### Impacto técnico (hipóteses)
- O risco é regredir o conteúdo gerado (partituras, pacotes, manifestos), não o app: os testes de `tools/test_*.py` cobrem parte; o resto pede a caracterização por saída acima.
- `tools/test_gerar_partituras.py` (630 linhas) pede o mesmo fatiamento que se fez nos testes de gravações: arquivos por tema com um `apoio` compartilhado.

### Critérios de aceitação (propostos)
- 0 FAIL e média acima de 90 no Python, com o baseline só encolhendo.
- Nenhuma mudança na saída gerada (hash igual antes e depois) e `python3 -m unittest` verde.
- A decisão sobre `content/…/pipeline` e sobre o bloco do release registrada em `tezcat.toml` e em `docs/tezcat-violacoes.md`.

---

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

---

## I-57 — Diagnóstico de som: segunda etapa tocando um trecho do soprano e captando pelo microfone

- **Status:** anotada e revisada (2026-12-02); falta decidir a data de implementar. Uma revisão técnica de um Opus conferiu o desenho no código (cópia fora do repositório) e corrigiu quatro premissas da primeira versão desta ideia: os itens abaixo já a incorporam.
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

---

## Modelo para novas ideias

```markdown

---

## I-53 — Partituras por instrumento (tom), com a opção de baixar vários

- **Status:** em implementação (2026-12-01): os 6 pacotes estão publicados (Dó já existia) e o app (Rust por tom, manifesto, Ajustes e a aba Partitura) está na branch `feat/partituras-por-tom`. Antes: rascunho (2026-11-30). Os **4 pacotes de partituras já foram gerados e publicados** (Si♭, Lá, Mi♭ 2s e Fá, em `biblioteca-musical-pacotes`); falta o app deixar a pessoa escolher e baixar vários. O texto completo, com a ideia, o espaço em disco (cerca de 130 MB por tom instalado) e **todos os locais impactados**, está em [`ideia-partituras-por-instrumento.md`](ideia-partituras-por-instrumento.md).
- **Origem:** o responsável, 2026-11-30.

## I-54 — Escolha múltipla das partituras, troca de instrumento no hino e aviso de atualização

- **Status:** feita (2026-12-01), junto do I-53, na branch `feat/partituras-selecao-e-atualizacao`.
- **Origem:** o responsável, 2026-12-01 (depois de testar o rc19).
- **O que mudou:** (1) **Ajustes → Partituras:** a lista de 7 instrumentos tem uma caixa de seleção em cada linha (no lugar de um botão Baixar por linha) e **um botão único** embaixo ("Baixar (38 MB)", "Atualizar (19 MB)" ou "Baixar e atualizar (57 MB)"), que baixa os marcados e atualiza os desatualizados, um de cada vez (para no primeiro erro). Remover continua por linha, com a confirmação. (2) **Aba Partitura do hino:** botões com os instrumentos instalados que têm aquele hino (marcado = o que aparece, lembrado no aparelho) e um "+" que leva a Ajustes. (3) **Aviso de atualização:** o app guarda o SHA-256 do pacote que instalou de cada tom (`localStorage`, chave `partituras.versoes`) e compara com o do manifesto embutido: se for outro, a linha diz "Atualização disponível" e o botão único oferece Atualizar. Instalação anterior ao aviso (sem registro) conta como desatualizada, uma vez. As partituras embutidas do exemplo não entram.
- **Ajuste (rc21, 2026-12-01):** depois de testar o rc20, a lista de 7 linhas ainda era comprida. O card Partituras virou um **resumo** ("Instaladas: Dó, Si♭", "Atualização disponível: …", "Mostrar partitura em") com o botão **Gerenciar instrumentos…**, que abre a lista com as caixas de seleção e o botão único. A lista abre sozinha enquanto nada está instalado e durante um download ou erro.
- **Ajuste (rc23, 2026-12-01):** o botão "Gerenciar instrumentos…" virou um **chevron** (para baixo fechada, para cima aberta) na linha do título, na mesma coluna dos chevrons dos cartões; o resumo ficou **numa linha** ("Instaladas: Dó · ● 1 atualização") e um **segundo ⓘ** (só com pacote novo) explica quais instrumentos e o que a atualização faz; a caixa de seleção virou um **interruptor (toggle) no desenho do ToggleSwitch do PrimeVue 4** (tema Aura: 2,5 × 1,5 rem, miolo de 1 rem, cores em `tema.css`).
- **Limite conhecido:** a fonte da versão é o manifesto **embutido** no app, então o aviso só aparece depois de uma versão nova do app com o manifesto atualizado (o fluxo "publicar o pacote → `montar-manifesto-partituras.py --aplicar` → versão do app" já existia). Avisar sem atualizar o app exigiria um manifesto remoto (uma consulta pequena por dia), deixado para depois.

## I-55 — Landing page em bibliotecamusical.app (domínio, DNS e certificado)

- **Status:** em andamento (2026-12-01): domínio comprado e **DNS pronto e propagado**; o site (landing e política em pt, en e es) está pronto no repositório `biblioteca-musical-landingpage`; falta o deploy, o certificado e a caixa de e-mail do contato.
- **Origem:** o responsável, 2026-12-01 (handoff do DNS).
- **Prioridade:** a definir; destrava a URL da política de privacidade (exigida pela Play Console) e a página de download do APK.

### O que já está feito
- **Domínio:** `bibliotecamusical.app`, comprado e com o **DNS pronto e propagado** (conferido em resolvedores públicos).
- **Sem e-mail por enquanto:** o domínio foi configurado só para a landing page, então ainda **não envia nem recebe e-mail**. O contato público da política de privacidade (`contato@bibliotecamusical.app`) depende de criar a caixa e os registros de e-mail.
- **Detalhes de infraestrutura** (onde o DNS roda, como mexer na zona, runbooks) ficam **fora deste repositório**, que é público: estão no repositório privado de infraestrutura do responsável.

### O que falta
1. **Cadastrar o domínio no Dokploy** da landing, com `bibliotecamusical.app` e `www`; o Traefik emite o certificado Let's Encrypt.
2. **Certificado antes de divulgar:** o `.app` é HSTS preloaded, então só abre por HTTPS e **sem certificado válido o site não carrega**.
3. **Decidir o redirecionamento** de `www` para o raiz (ou o contrário); hoje os dois resolvem para o servidor.
4. **Publicar a landing e a política de privacidade** (o site está pronto no repositório `HyakoV3/biblioteca-musical-landingpage`; falta o deploy e a caixa de e-mail do contato) e, no app, mostrar o endereço na tela Sobre quando a página estiver no ar (vale um release).

### Observações
- Domínio novo, **separado** do projeto antigo BibliotecaMusical-CCB.
- O ID do app (`app.bibliotecamusical`) é este domínio ao contrário (decidido em 2026-12-01; ver `roadmap-pendencias.md`).

---

## I-NN — Título curto

- **Status:** anotada
- **Origem:** quem pediu e quando
- **Prioridade:** a definir

### O problema
### O que se deseja
### Perguntas em aberto
### Impacto técnico (hipóteses)
### Critérios de aceitação (propostos)
```
