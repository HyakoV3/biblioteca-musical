# Ideias e pedidos para o futuro

Este arquivo guarda ideias, reclamações e pedidos que ainda **não** entraram no plano das etapas
([`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md)). Ele existe para nada se perder. Uma ideia só vira
trabalho depois de ser avaliada e priorizada.

Como usar: cada ideia tem um código (`I-01`, `I-02`…), a origem, o problema, o que se deseja e as perguntas
em aberto. Ao implementar, mude o status e aponte para a etapa ou o commit.

Status possíveis: **anotada** · **em análise** · **planejada** · **feita** · **descartada**.

**Conferido com o código e com os PRs em 2026-12-02** (auditoria de todas as ideias): as ideias abaixo são as que seguem **abertas ou em parte** (I-16, I-18, I-23, I-25, I-27, I-30, I-39, I-40, I-42, I-43, I-44, I-45, I-46, I-47, I-50, I-51, I-52, I-59 e I-60). As que estavam feitas (I-29, I-31, I-32, I-34, I-35, I-37, I-38, I-41, I-48, I-49, I-53, I-54, I-55, I-56, I-57 e I-58) foram para [`roadmap-implementadas.md`](roadmap-implementadas.md). A I-36 nunca foi criada (aparece só como "futura" em `docs/ideia-detectar-nota-tocada.md`).

**As ideias já implementadas saíram deste arquivo** (2026-11-16): o sumário, com onde está cada uma, é
[`roadmap-implementadas.md`](roadmap-implementadas.md); os textos originais completos estão em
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

## I-30 — Gerar o hinário completo a partir dos projetos do Enéias

- **Status:** **em parte** (2026-12-02). Feito: os 480 hinos do Dó convertidos e publicados (hinário `eca41c3f`), as partituras dos **7 tons** publicadas no `biblioteca-musical-pacotes` (cada uma com os 480 hinos), e a **autorização do Enéias** registrada em `docs/licencas-de-terceiros.md` (2026-11-26); o responsável confirmou em 2026-12-02 que ela **vale para todos os tons** e que os **direitos estão resolvidos**. **Falta:** converter os **coros 1 a 6** (o conversor os ignora; decidido em 2026-12-02 que serão feitos), fechar as **letras pendentes** (61, 62, 185, 189, 198, 238 e 475; o bloco Final que falta em 61, 162, 185 e 238; o 283, que precisa da foto do impresso; os 45 hífens de pronome dos hinos 1 a 30; cerca de 300 dúvidas de grafia dos relatórios dos lotes) e pôr o `pipeline-480/run.sh` no Git ou documentá-lo. Os hinários 1 a 4 não têm fonte.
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

## I-59 — Mashup de áudios: juntar várias gravações da mesma música num só

- **Status:** anotada (viabilidade avaliada, sem código)
- **Origem:** o responsável, 2026-12-03: tocar um instrumento que faz Soprano e Contralto, cantar por cima, pedir a um amigo o Baixo e o Tenor, e "com os 5 áudios unificar tudo".
- **Prioridade:** a definir

### O problema
Hoje cada gravação é um arquivo isolado. Quem monta o hino em partes (um instrumento, a voz, um amigo) só consegue ouvir uma de cada vez ou juntar tudo fora do app, num editor de áudio.

### O que se deseja
Escolher de 2 a 6 gravações da biblioteca (ou importadas), alinhá-las no tempo, ajustar o volume de cada uma e gerar **um arquivo só** (mix), que entra na biblioteca como uma gravação nova e pode ser compartilhada como as outras.

### Veredito: viável, e o difícil não é misturar, é alinhar
- **Misturar é fácil e local.** `decodeAudioData` + `OfflineAudioContext` somam as faixas com um ganho por faixa; o resultado sai em WAV (codificador pequeno, sem dependência) ou é regravado em ogg/opus/m4a pelo `MediaRecorder`. Tudo no aparelho, sem rede, no espírito do app.
- **Alinhar é o risco.** Duas gravações feitas separadas não começam no mesmo instante e, em Bluetooth, o que se ouve no fone chega 100 a 300 ms atrasado, então quem canta ou toca "em cima do guia" fica fora do tempo em relação ao que o app tocou. Três caminhos, do mais barato ao mais robusto:
  1. **Ajuste manual** (obrigatório de qualquer forma, e é o que resolve o atraso do Bluetooth): cada faixa tem um deslocamento em ms, para frente ou para trás, com passos de 10 ms e atalhos de ±100 e ±200 ms, mais a forma de onda e um botão "ouvir junto". Mover uma faixa é só trocar o ponto onde ela entra na soma (custa quase nada, e o deslocamento é guardado, não aplicado ao arquivo original). Cobre também a gravação de outra pessoa.
  2. **Guia em comum:** quando as faixas foram feitas **ouvindo o mesmo guia** do app (hino ou metrônomo no fone, a Gravação com contexto da I-38), guardar na gravação **o instante, dentro do arquivo, em que o guia começou** (`inicioDoGuiaMs`, campo opcional em `MetaGravacao`). O alinhamento automático vira uma subtração; sobra só a latência do fone (calibrável uma vez, ou "use fone com fio").
  3. **Marca sonora de entrada:** uma contagem ou bipe no começo de cada gravação para o amigo (que grava em outro celular, sem o app) e para o ajuste fino por correlação da contagem. Só vale se for barato.
- **Memória.** Quatro minutos em mono a 48 kHz, em float, são ~46 MB por faixa decodificada; 5 faixas passam de 200 MB num aparelho modesto. Mitigar: decodificar em mono, rebaixar para 24 a 32 kHz no mix (a voz e os instrumentos do hinário cabem) e liberar cada faixa depois de somada.
- **Níveis.** Faixas gravadas com filtros e volumes diferentes (I-48) pedem normalização por faixa e um limitador no fim, senão a soma distorce.

### Exportar o mix (para vídeo ou outro uso)
O mix pronto pode sair do app para virar vídeo (a pessoa junta com uma imagem ou filmagem num editor), pelo mesmo caminho de compartilhar das gravações. Duas formas, da mais simples à mais ambiciosa:
- **Só o áudio** (WAV ou m4a/opus), que qualquer editor de vídeo aceita. É o que a fase 1 entrega.
- **Vídeo simples dentro do app** (áudio + capa estática ou a letra/partitura do hino na tela, gerado com `MediaRecorder` sobre um canvas). Fica como fase posterior: o suporte a vídeo no WebView muda por aparelho, e no iOS o formato gravado difere, então vale medir antes.
Em ambos, o arquivo exportado leva o título e o número do hino; o contexto (I-38) pode virar a legenda.

### Perguntas em aberto
1. As faixas do amigo vêm **de dentro do app** (ele grava num celular com o app e manda o arquivo) ou de **qualquer gravador**? Isso exige **importar áudio** (hoje não há) e aceitar m4a/ogg/webm/mp3.
2. O mix guarda só o resultado ou também **a lista de faixas e ajustes** (para reabrir e refazer)? Guardar a lista é mais útil e custa um campo `mix` em `MetaGravacao`.
3. Privacidade: a voz de outra pessoa entra no arquivo; o app só avisa que o consentimento é de quem grava, ou não diz nada?
4. Limite de faixas e de duração (sugestão: 6 faixas, 8 minutos).
5. Fica na tela das gravações (junto do player, `ideia-player-das-gravacoes.md`) ou numa tela própria?

### Impacto técnico (hipóteses)
- Função pura de mix (entrada: faixas com deslocamento em ms e ganho; saída: buffer) testável sem áudio real, com sinais sintéticos (senoides) e conferência de amplitude e de deslocamento.
- `MetaGravacao` ganha, opcionais, `inicioDoGuiaMs` (gravações novas) e `mix` (origem do arquivo gerado); gravações antigas seguem válidas.
- O instante do guia sai do `Gravador`/`GravacaoEmCurso` (hoje o relógio de 250 ms e o início do hino já existem); medir o atraso real entre "tocar" e "primeiro pedaço do arquivo".
- Importar áudio é uma frente à parte (seletor de arquivo, limites de tamanho, formatos); pode ser a **fase 1** se o foco for gravar com o app dos dois lados.

### Fases sugeridas
1. Misturar gravações da própria biblioteca com ajuste manual e volume por faixa; sai WAV.
2. Guardar `inicioDoGuiaMs` nas gravações novas e alinhar sozinho as que partilham o guia.
3. Importar o áudio do amigo e a marca sonora de entrada.
4. Exportar vídeo simples (áudio + imagem ou letra), depois de medir o suporte nos aparelhos.

### Critérios de aceitação (propostos)
- Duas faixas sintéticas com deslocamento conhecido saem alinhadas dentro de 10 ms.
- Mix de 5 faixas de 4 minutos sem travar num aparelho modesto (Redmi) e sem estourar a memória.
- O arquivo gerado abre no player e compartilha como qualquer gravação, e o app continua sem rede.
- Mudar o deslocamento de uma faixa em 100 ms ou 200 ms muda o mix exatamente nessa medida, sem alterar o arquivo original.

### Feedback recebido (2026-12-04): a ideia é boa, mas só como brincadeira entre pessoas, nunca como conteúdo fixo do app

**Resumo (feito por IA, a pedido do responsável):**
A pessoa considera boa a ideia de permitir que várias pessoas gravem suas próprias partes (voz ou instrumento) e depois juntar tudo numa mixagem, de forma livre e recreativa, para quem quiser participar e experimentar.

Ela recomenda não transformar essas gravações em algo fixo dentro do sistema: gravar hinos ou músicas completas e deixá-los permanentemente disponíveis como referência no aplicativo não seria uma boa ideia. Juntar gravações de pessoas diferentes pode dar problemas:
- as notas podem ter durações diferentes e não se encaixar;
- pode haver problemas de afinação;
- uma pessoa pode tocar ou cantar até o fim de um tempo, enquanto outra interrompe antes;
- sem seguir um metrônomo, cada participante mantém um ritmo diferente;
- a mixagem e o alinhamento podem ficar trabalhosos e resultar num áudio desorganizado.

Portanto, a ideia de gravações colaborativas é boa, desde que seja opcional, temporária e voltada à brincadeira ou à experimentação; o cuidado principal é não evoluir para um sistema de gravações fixas e padronizadas, porque a qualidade e a sincronização seriam difíceis de garantir.

(Observação minha: o resumo acima não traz um ponto da fala original, o de que quem grava para juntar **deve obrigatoriamente ouvir o metrônomo no fone**; ele entra abaixo.)

**O que isso muda na ideia (leitura minha):**
- Reforça o caminho 2 (guia em comum, `inicioDoGuiaMs`) e o ajuste manual como obrigatórios; sem guia no fone, o alinhamento fica por conta do usuário.
- A fase 1 segue como está (mistura de gravações da própria biblioteca, uso pessoal). Fica registrado como **decisão de escopo**: o app não distribui nem embute gravações de pessoas; o mix é sempre do usuário e fica no aparelho dele.
- Pergunta nova para quando chegar na fase 3 (importar áudio do amigo): avisar na tela, antes de gravar para juntar, que o metrônomo no fone é o que faz as partes encaixarem.
- Ligação com a pergunta 3 (privacidade): o app não guarda nem publica a voz de ninguém, e o direito sobre a voz é de quem grava.

**Fala original (sem edição):**

> Sim, essa ideia é muito boa, mas tem que ter algum certo cuidado, que é o seguinte: essa parte de fazer pra todo mundo conseguir gravar a sua parte, juntar e fazer essa mixagem é bom, mas ela não deve ficar fixo no sistema, né? A gente não deve usar um áudio de outras pessoas e ficar algo fixo. Deve ser algo totalmente assim pra, como é que eu posso dizer, as pessoas quiserem brincar, quiser tocar assim, cada um gravando sua voz, aí beleza, aí todo mundo consegue gravar sua voz, encaixar ali certinho, beleza. Mas se futuramente pensar em colocar algo como alguém tocando e ficar fixo, aí tem que ter um cuidado bem maior, principalmente pela questão do tamanho das notas, que muitas vezes a pessoa não faz certinho e aí não encaixa. Aí tem a questão de afinação, que tem que melhorar muito na igreja, que a maioria não tem afinação, então dá muitos problemas. E às vezes um toca um tempo completo, outro não toca o tempo completo, e aí fica essa bagunça. E o músico que for tocar, ele tem que obrigatoriamente estar com o metrônomo ali no ouvido, porque senão ele não vai tocar certinho no tempo e aí pra juntar depois dá um problemão. Então a ideia é boa, mas cuidado pra não expandir pra esse lado de ficar fixo, sabe? Não ficar tipo, ah, o irmão foi lá e gravou todos os hinos, vou colocar aqui como referência no aplicativo. Eu acho que não seria uma boa ideia. Mas essa ideia é boa em si, a questão de as pessoas conseguirem gravar e tudo mais, depois fazer essa mixagem. Então essa ideia só em si ela é boa, só cuidado com essa parte que eu falei também, de misturar e acabar não encaixando, né? Porque as pessoas normalmente não conseguem encaixar direito em gravações, por isso que gravação costuma ser bem complexa e chatinha de fazer, sabe?

---

## I-60 — Diagnóstico de som, fase 3: sons sintetizados de verdade, gravados e conferidos

- **Status:** anotada
- **Origem:** o responsável, 2026-12-03: "na fase 3 a ideia seria tocar sons sintetizados e gravados e ver se o microfone capta corretamente". Esclarecido no mesmo dia: os sons **gravados** (as amostras do pacote "Sons gravados") entram **só se o pacote estiver instalado**; os sintetizados estão sempre disponíveis.
- **Prioridade:** a definir (depende de calibrar as fases 1 e 2 no aparelho: Motorola edge 30 pro e Redmi)

### O problema
As fases 1 e 2 do diagnóstico usam **tons puros** (bipes e notas de Lá). Eles dizem se a caixinha toca e se o microfone ouve **uma frequência**, mas o app, de verdade, toca **instrumentos** (timbres com harmônicos) e grava **vozes e instrumentos de verdade**. Um aparelho pode passar nos tons puros e ainda assim captar mal um timbre real: o filtro de ruído abafa notas longas (o aviso do Gravador já diz que Médio e Alto "podem abafar notas longas de instrumento"), o controle automático de ganho achata a dinâmica, ou o microfone corta os agudos de uma flauta.

### O que se deseja
Uma terceira etapa, **opcional**, que toca pela caixinha **sons sintetizados pelo próprio app** (os instrumentos do sintetizador, em notas curtas e longas, de dinâmica variada) e, **se o pacote "Sons gravados" estiver instalado**, também as **amostras gravadas** dos mesmos instrumentos (sem o pacote, essa parte é pulada e o relatório diz que foi, sem tratar como falha), **grava** pelo caminho do Gravador e **confere** se o microfone captou corretamente:
1. **Timbre:** se os harmônicos esperados de cada instrumento chegam, para o sintetizado e para a amostra gravada (a mesma nota nos dois dá uma comparação útil: se o sintetizado passa e o gravado não, o problema é de captação de timbre rico; se os dois falham igual, é do aparelho) (a relação entre o fundamental e os 2º e 3º harmônicos), e não só a frequência.
2. **Nota longa:** se o nível se mantém ao longo de uns 4 s (um filtro de ruído que abafa a nota derruba o nível no fim).
3. **Dinâmica:** se um trecho suave e um forte saem com a diferença esperada (sem o ganho automático achatar), e se há distorção (clipping).
4. **Filtros de ruído do Gravador:** repetir a mesma nota com cada filtro (desligado, Baixo, Médio e Alto) e mostrar o que cada um faz com ela (nível e estabilidade da frequência), para a pessoa escolher com dado e não só com o aviso.
5. **Latência de ida e volta:** quantos ms entre o app tocar e o microfone ouvir. É a medida de que a I-59 (mashup de áudios) precisaria para alinhar as faixas e que mostra quanto o Bluetooth atrasa.

### Perguntas em aberto
1. Quais instrumentos testar (um por família: tecla, madeira, metal, cordas)? Todos os 16 do pacote de sons alongariam o teste demais. As amostras gravadas só existem para quem baixou o pacote: o resultado precisa dizer "não testado" e não "reprovado" quando ele falta.
2. O teste dos **filtros de ruído** carrega os modelos neurais (RNNoise e GTCRN) só para medir; vale o custo e o tempo de carga?
3. O resultado é um **veredito** ("seu aparelho capta bem" / "o filtro Alto abafa notas longas aqui") ou só uma tabela de números no relatório?
4. Só com a caixinha como saída (como a fase 2, que pula com fone ou Bluetooth), ou também uma variante com fone para a latência?
5. Duração aceitável: as fases 1 e 2 somam cerca de 30 s; a fase 3 pode passar de 1 minuto?

### Impacto técnico (hipóteses)
- Reaproveita o laço da fase 2: `Gravador` (sem filtro, e depois com cada filtro), decodificação do arquivo, `Medidor` e `Estabilizador` do Afinador, e o Goertzel da fase 1. A análise nova é **pura** e testada com sinais sintéticos (um timbre com harmônicos conhecidos, uma nota que decai, um sinal com clipping).
- O sintetizador (`sintetizador.ts`) já tem as vozes dos instrumentos; a etapa usa uma instância própria, como a etapa da música (I-57). As amostras gravadas vêm do pacote de sons já instalado (a mesma origem do player); a etapa checa se ele está instalado antes e pula a parte gravada se não estiver.
- O relatório ganha um campo opcional (sobe para `/4` só se o formato mudar de forma incompatível; campos novos opcionais cabem no `/3`).
- Os limiares de timbre e de nota longa só se acertam **medindo em aparelho real**: as constantes ficam nomeadas, como nas fases 1 e 2.

### Critérios de aceitação (propostos)
- Um timbre com harmônicos conhecidos, gravado sem alteração, passa; o mesmo com um filtro passa-baixa forte falha em "timbre".
- Uma nota longa que decai 12 dB ao longo de 4 s é apontada como "abafada".
- A latência medida com um atraso conhecido injetado bate com ele dentro de 10 ms.
- Rodado em pelo menos dois aparelhos reais, com os limiares ajustados a eles.
- O áudio gravado fica só na memória e nunca é enviado sem ação da pessoa.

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
- O trabalho está no rótulo ("Si♭" sozinho engana: trombone em clave de fá, sax tenor etc.) e na gaita, que é "em Sol" porque a escala dela começa em Sol, o que **não** é transposição de partitura. A tabela de transposições e o rótulo por instrumento já estão em [`ideia-detectar-nota-tocada.md`](ideia-detectar-nota-tocada.md) (seção "Transposição").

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

---

## I-62 — App leve em celulares modestos (alvo: Redmi 12C)

- **Status:** em andamento: LEVE-03, LEVE-02, LEVE-01a e LEVE-07a estão na `main` e no rc32 (PRs #475 a #478); LEVE-05a está na `main` (#486), ainda sem APK; LEVE-05b está na `main` (smplr e fflate sob demanda; ver abaixo), então nada mais falta sem depender de medição; roteiro de medição em [`medicoes-redmi-12c.md`](medicoes-redmi-12c.md) (#479); **nada medido em aparelho ainda**.
- **Origem:** revisão do código, do build do frontend, de um teste de bancada no Node e do relatório de desempenho da auditoria (`docs/auditoria/rodada-202611/17-desempenho-memoria-energia-relatorio.md`, da 0.3.6), em 2026-12-04. Decisão do responsável: LEVE-01, LEVE-03 e LEVE-04 críticos; **esta avaliação rebaixou o LEVE-04 até a medição** (ver abaixo).
- **Prioridade:** alta

### O aparelho e o objetivo
O app abrir, tocar e instalar pacotes sem travar, sem tela branca e sem gastar bateria à toa num aparelho de entrada. Redmi 12C: Helio G85 (2 núcleos rápidos e 6 lentos), 3 a 4 GB de RAM, eMMC, Android 12 com MIUI 13 (o modelo `2212ARNC4L` do relatório do diagnóstico, no Android 14). **Memória é o gargalo:** passou do limite, o Android mata o renderizador do WebView (tela branca e o app reinicia).

### Já estava bom (não refazer) e o que não fazer
- Já bom: `lto`, `codegen-units = 1`, `panic = "abort"` e `strip` no Rust; R8 no release; `adapter-static` com `ssr = false`; índice da busca por pacote; pêndulo do metrônomo com `transform`; sons descompactados em worker; comandos Rust `async`; CSS sem `backdrop-filter`; uma fonte só; filtro de ruído desligado por padrão.
- **Não mexer** no `opt-level` do Rust, **não tirar o `armv7`** (há aparelhos de 64 bits com sistema de 32), não trocar o smplr, e não mexer no contexto de 48 kHz do gravador nem no do afinador.

### Os itens

| ID | Item | Dif. | Ganho | Estado |
|---|---|---|---|---|
| LEVE-03 | Suspender o áudio ao parar (hino e metrônomo) | 2 | Médio | **feito** (#475) |
| LEVE-02 | Hinário em `$state.raw` | 1 | Alto | **feito** (#476) |
| LEVE-01a | Sons gravados: só as notas do hino por voz; solta o instrumento que a voz deixou | 2 | Alto | **feito** (#477) |
| LEVE-07a | `content-visibility: auto` na lista de hinos | 2 | Médio | **feito** (#478); corrigido o corte do anel em #482 |
| LEVE-04 | Agendar as vozes sintetizadas em janelas, não o hino inteiro | 4 | A medir | **só se** o cenário D mostrar mais de ~300 ms até o som ou estalos: tocar com a tela apagada é o uso principal, e agendar o hino todo de uma vez não depende de temporizador (em janelas, depende do freio do navegador com a página escondida); se for feito, janelas grandes (~30 s) |
| LEVE-01b | Amostras decodificadas uma vez por instrumento e divididas entre as vozes (`Sampler`) | 4 | Alto | só se a 01a não bastar; pode mudar o timbre (comparar de ouvido) |
| LEVE-05a | Idiomas sob demanda (só o escolhido; `pt` fica estático como reserva) | 2 | Médio | **feito** (#486, na `main`, ainda sem APK); ~85 KB minificados a menos; carrega no `load` do layout para não piscar |
| LEVE-05b | smplr e fflate sob demanda (`timbres.json` e o `Sintetizador` ficam como estão) | 3 | Médio | **feito** (na `main`, ainda sem APK); no build o smplr (~75 KB minificado) e o fflate (~8 KB) viraram `import()` dinâmico, fora do pacote inicial; o `timbres.json` (~60 KB) é lido de forma síncrona pela síntese, então só sairia com o `Sintetizador` lazy, que pede `await` no caminho de tocar: não vale o risco sem medir |
| LEVE-06 | Partituras baixadas e conferidas no Rust (sem base64 no JS) | 5 | Alto | **só se** o cenário F mostrar o app morrendo ao instalar um tom; maior superfície de segurança (endereços permitidos, limites, SHA-256 em streaming) |
| LEVE-08 | "Modo leve" em aparelho com pouca RAM (24 kHz, `latencyHint: playback`, limite de instrumentos) | 3 | Médio | **decidido (2026-12-05, o responsável): só SUGERIR, nunca ligar sozinho.** Em aparelho com pouca RAM (`navigator.deviceMemory` ≤ 4, quando o WebView informa) aparece uma sugestão em Ajustes ("Ativar modo leve?"), e a pessoa liga se quiser; fica desligado por padrão e some depois de ligado ou dispensado. Muda o som (teste de ouvido) e precisa do Redmi 12C para medir o ganho antes de implementar |
| LEVE-09 | Hinário: índice leve na abertura e o hino completo sob demanda | 5 | A medir | adiar; faz `biblioteca.hino()` virar assíncrono no player, no karaokê e na partitura |
| LEVE-10 | APK do GitHub por arquitetura (`--split-per-abi`) | 1 | Baixo | **não recomendado:** os testadores recebem um APK só, e quem tem sistema de 32 bits em aparelho de 64 instalaria o errado; a Play já separa pelo AAB |
| LEVE-11 | Karaokê da partitura: escala por quadro (`getScreenCTM`) | 2 | A medir | medir antes |
| LEVE-12 | CPU do filtro de ruído neural | 2 | A medir | medir antes |

### Cuidados que a avaliação achou
- **LEVE-03:** o áudio só inicia depois de um gesto no WebView/iOS, e antes o contexto nunca suspendia. O "Tocar" da notificação do metrônomo agora depende de `resume()` sem toque na tela (o do hino já faz isso); cada "tocar depois de parar" ganha ~200 ms no Android. **A conferir no aparelho.**
- **LEVE-01a:** trocar o tom com o hino pausado pede nota fora do conjunto carregado e redecodifica o instrumento (a mais próxima toca no lugar). **A conferir:** timbre igual ao de antes e trocar o tom com o hino pausado ainda tocar. Fica de fora: soltar os gravados ao remover o pacote de sons.
- **LEVE-05a:** o idioma escolhido carrega antes da primeira tela (`load` do layout); se o arquivo do idioma falhar ao abrir, volta ao português; trocar de idioma espera a carga e a última escolha vence. **A conferir no aparelho:** abrir em inglês e espanhol sem piscar o português.
- **LEVE-05b:** o smplr carrega na primeira vez que um instrumento gravado é pedido (`Gravados.carregarAgora`), e o fflate na primeira extração de pacote (`descompactar`, antes do limite de tempo do worker). **A conferir no aparelho:** o primeiro toque com instrumento gravado e a instalação de um pacote de sons funcionam como antes (só o primeiro uso pode demorar um pouco mais).
- **Medir com o inspetor** (cenários A, B e D) exige um build tipo release com a feature `devtools` do `tauri` nas duas pontas da comparação: sem ela o APK de release provavelmente não aparece no `chrome://inspect`.

### Próximo passo
Nada mais a fazer sem medir. Medir os cenários A a F de `medicoes-redmi-12c.md` com o APK rc31 (linha de base) e o rc32; os números decidem LEVE-04, 06, 01b e 08 (o 08 pede também a decisão do responsável: ligar sozinho em até 4 GB ou só sugerir). Seguem condicionados à medição: LEVE-09, 11 e 12; o LEVE-10 não é recomendado.

---

## I-63 — Player de músicas à parte (leve), com playlist, para hinários e outras obras em domínio público

- **Status:** em análise (sem código; revisão de viabilidade feita por um Opus 5 em 2026-12-05, ver "Revisão": recomenda **junto por enquanto**; a decisão final é do responsável)
- **Origem:** o responsável, 2026-12-05: "um player das músicas à parte ou embutido no app? Que o cara pode fazer playlist etc., uma versão super leve talvez? Hoje tem 5 exemplos + 480 hinos da CCB (hinário 5), mas a ideia é adicionar o hinário Harpa Cristã e outras músicas no futuro, todas as que já estão em domínio público."
- **Prioridade:** a definir
- **Inclinação do responsável:** "Eu tenho a impressão que separar seria o ideal nesse caso."

### O problema
O app faz muita coisa (partitura, karaokê, afinador, metrônomo, gravador, diagnóstico de som) e já pesa em celular modesto (I-62, alvo Redmi 12C). Quem só quer **ouvir** hinos em sequência (playlist, tocar em segundo plano, tela apagada) carrega o app inteiro. Além disso, o catálogo pode crescer: hoje são 480 hinos da CCB e 5 exemplos; a intenção é somar a Harpa Cristã e outras obras em domínio público, o que muda o app de "o hinário da CCB" para "uma biblioteca de hinários".

### O que se deseja
- Um **player só de ouvir**, com playlist (criar, ordenar, repetir, aleatório), fila, tocar com a tela apagada, controles na notificação e no fone.
- **Versão super leve:** sem partitura, sem afinador, sem gravador; só o catálogo de músicas, a busca e o áudio.
- Catálogo extensível por **pacotes** (como já é no app: hinário, partituras, sons), cada obra com a sua origem e licença visíveis. O catálogo de hoje é de **um** hinário só (`hinario: {id, nome}`); várias obras pedem um modelo novo (chave obra + número).
- Decidir se vira **um app separado** (inclinação do responsável) ou **um modo/aba dentro do atual**.

### Os dois caminhos

| | **Separado** (app próprio) | **Embutido** (aba ou modo no app atual) |
|---|---|---|
| Peso | o ganho é pequeno: o tamanho é dominado pelo nativo (AAB 11,1 MB, frontend ~1,5 MB, dos quais ~680 KB são os WASM do filtro de ruído); tirar afinador, gravador e partitura economiza bem menos de 1 MB (a confirmar com um `vite build` sem essas rotas) | o APK continua com tudo; o "leve" seria só esconder abas (parecido com o I-62 / LEVE-08) |
| Manutenção | dois apps, duas lojas, duas filas de versão e de revisão | um app só |
| Código compartilhado | exige extrair o que os dois usam (catálogo, pacotes, player de áudio) para uma biblioteca comum | já está junto |
| Direitos e loja | cada obra e cada app com a sua ficha (Play Console, política de conteúdo); a Harpa e outras obras ficam fora do app da CCB | tudo sob a mesma ficha; misturar CCB e outras obras num app só complica a descrição da loja |
| Público | quem quer só ouvir não instala o resto | o mesmo usuário vê tudo num lugar |

### Leitura inicial (a confirmar na revisão)
- Já existem no app: `Player.svelte`, `Miniplayer.svelte`, `agendamento.ts`, `biblioteca.svelte.ts`, `busca-*.ts`, o pacote de sons e o fluxo de pacotes por manifesto. O player é a parte que mais se reaproveita.
- O que o "separado" exigiria: um Tauri/Svelte novo (ou o mesmo repositório com dois alvos), a extração do catálogo e do áudio, e pacotes com manifesto próprio.
- O que mais pesa não é código, é **conteúdo e direitos**: cada hinário novo precisa de fonte, texto, áudio e licença confirmados (regra dos hinos de exemplo: só autor falecido há mais de 70 anos, com fonte datada e citável; **tradução** e **edição** têm direito próprio). **Atenção:** os 480 hinos da CCB **não** estão confirmados como domínio público (`licencas-de-terceiros.md`); este rascunho não deve ser lido como se estivessem.

### Perguntas em aberto
1. **A Harpa Cristã está mesmo em domínio público?** As letras originais em inglês sim, na maioria; a letra em português é **tradução** e a edição usada pode ter direito. Quais edições e quais traduções têm fonte datada e citável?
2. **Áudio:** o app **não usa gravação nenhuma**: sintetiza a partir das notas do `hinario.json` (`agendamento.ts`) ou toca amostras (pacote de sons). Logo o áudio vem da transcrição e o direito também. Um player de MP3 seria outro produto: é isso que se quer?
3. **Só ouvir ou também cantar junto?** Se o karaokê com letra sincronizada fizer parte, o player deixa de ser "super leve".
4. **Playlist entre obras:** misturar CCB e Harpa na mesma lista? Se sim, o separado pesa mais (um catálogo comum).
5. **Quem é o público** e em que aparelhos? (O Redmi 12C é a referência de aparelho modesto.)
6. **Separar o repositório ou só o alvo de build?** Dois apps no mesmo repositório (workspace) evita duplicar o código comum.
7. **iOS:** o plano iOS (conta Apple paga, direitos do conteúdo) vale para um ou para os dois apps?
8. A playlist toca o **"hino todo"** (introdução, vezes, final) ou uma passada só? Instrumento e andamento por hino ou globais?
9. Funciona sem o hinário baixado, só com os 5 exemplos?

### Impacto técnico (hipóteses)
- Extrair uma biblioteca comum (áudio, fila, catálogo por pacote, busca) usada pelo app atual e pelo player.
- Modelo de dados de catálogo mais geral que "hinário da CCB com 480 hinos" (obra, coleção, origem, licença, idioma).
- Ficha de licença por obra visível no player.
- Medir no Redmi 12C (`medicoes-redmi-12c.md`): tamanho do APK, memória e bateria de um player isolado contra o app inteiro.

### Critérios de aceitação (propostos)
- A fila avança com a tela apagada por 10 hinos seguidos, sem tocar no aparelho, com atraso de no máximo X segundos entre um e outro (X a definir na medição).
- A playlist sobrevive ao app ser morto (padrão: IndexedDB, como as gravações).
- Próximo e anterior funcionam na notificação e no fone.
- O pico de memória no Redmi 12C não passa do de hoje.
- Se for separado: o APK do player é menor que o do completo por uma meta definida pela medição (o parecer estima menos de 1 MB).
- Cada obra mostra de onde veio e sob que licença.
- Nenhuma obra entra sem fonte datada e licença confirmada.

### Revisão (Opus 5, 2026-12-05, lendo o código)
**Veredito: JUNTO, por enquanto.** Começar com um "modo ouvir" (fila e playlist) dentro do app atual; separar só se uma medição justificar. A inclinação do responsável era separar: a decisão é dele, o parecer pesa os custos.

Motivos:
1. **O ganho de peso é pequeno** (números acima): o que pesa é a biblioteca Rust, o exemplo embutido (~1,3 MB em `src-tauri/exemplo`) e o WebView, e um player precisa de tudo isso também.
2. **O gargalo do Redmi é memória, e o player usaria a mesma:** hinário de 4,1 MB inteiro (LEVE-09), sintetizador, `timbres.json`, amostras do `smplr` (sons de 26 MB) e o WebView. Nada disso foi medido ainda (I-62).
3. **O custo dobra:** duas fichas na Play, duas revisões da Apple, duas filas de RC, dois manifestos, para uma pessoa só manter.

**Se um dia separar:** workspace no mesmo repositório (segundo `src-tauri`), nunca repositório novo. Biblioteca comum: `biblioteca.svelte.ts`, `hinario/*`, `pacote.ts`, `bytes.ts`, `busca-*.ts`, i18n, sintetizador e timbres, `agendamento.ts`, `reproducao*.ts`, `vezes.ts`, `servico*.ts`, `saidaAudio.ts`, `sessaoDeAudio.ts`, `sons/*`, o Kotlin do serviço de áudio e a mídia (`ServicoAudio`, `SessaoDeMidia`, `NotificacaoServico` e afins) e, no Rust, `hinario.rs`, `pacote.rs`, `exemplo.rs`. Ficam de fora: Afinador, Gravador, diagnóstico, metrônomo, partitura, karaokê. Obstáculo: o Kotlin mora em `src-tauri/gen/android` (pasta gerada, ligada ao pacote `app.bibliotecamusical`).

**Já existe:** serviço de áudio em primeiro plano + `WAKE_LOCK` + `MediaSession` no Android (play/pausa, barra, botões do fone); `UIBackgroundModes=audio` no iOS (nunca testado em aparelho); "hino todo" (`vezes.ts`, `reproducaoPlano.ts`); busca e pacotes com SHA-256.
**Falta:** fila e playlist (não há "seguinte/anterior" no player nem `onSkipToNext/Previous`); playlist salva (copiar o padrão IndexedDB das gravações); catálogo de várias obras; campo de licença por obra no `FORMATO.md`; no iOS, controles na tela bloqueada (sem `MPNowPlayingInfoCenter`).

**Maior risco técnico (vale para junto e para separado):** o fim do hino é detectado por `setInterval` (`reproducaoEstado.svelte.ts`). Com a tela apagada o WebView freia temporizadores e o próximo hino da fila pode atrasar ou não começar. Provável saída: agendar o próximo antes do fim do atual (como a I-62 já prefere) ou o avanço vir do Kotlin.

**Direitos (não confirmados):** CCB: `licencas-de-terceiros.md` diz que as fontes são "todos os direitos reservados", que há só a autorização do transcritor e que letras, músicas e edição "continuam sem registro". Harpa Cristã: seria preciso confirmar, hino a hino, autor e morte do original, tradutor e morte, edição usada e quem detém os direitos dela. Loja: dois apps com conteúdo de igreja de terceiros podem esbarrar na política de spam ou de apps duplicados da Play (conferir a política atual).

**Relação com outras ideias:** a fila na notificação é a evolução natural da I-47 (a `MediaSession` já existe; o status da I-47 está desatualizado, ver `roadmap-pendencias.md`) e se liga à I-40.

**Primeiro passo barato, sem comprometer nada:**
1. Protótipo de 20 a 30 linhas numa branch: fila fixa em memória que chama `reproducao.tocar` do próximo hino quando o atual termina; no Redmi, tocar 2 a 3 hinos "hino todo" seguidos com a tela apagada por 15 min e registrar se avança e com que atraso. Se o temporizador falhar, o problema é o mesmo nos dois caminhos e vem antes de qualquer decisão.
2. Medir os cenários A e C de `medicoes-redmi-12c.md` (memória com o hinário completo e o órgão gravado): se ouvir já cabe com folga, separar não traz ganho.
3. Comparar o `vite build` de hoje com um sem as rotas de Gravador, Afinador, Diagnóstico e partitura, e o heap do mesmo hino tocando: se a diferença for menor que ~10%, fica "junto".
4. Sem código: fechar a pendência de direitos da CCB e levantar 5 hinos da Harpa com autor e tradutor confirmados, antes de modelar o catálogo de várias obras.

---

## Modelo para novas ideias

```markdown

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
