# Ideias e pedidos para o futuro

Este arquivo guarda ideias, reclamações e pedidos que ainda **não** entraram no plano das etapas
([`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md)). Ele existe para nada se perder. Uma ideia só vira
trabalho depois de ser avaliada e priorizada.

Como usar: cada ideia tem um código (`I-01`, `I-02`…), a origem, o problema, o que se deseja e as perguntas
em aberto. Ao implementar, mude o status e aponte para a etapa ou o commit.

Status possíveis: **anotada** · **em análise** · **planejada** · **feita** · **descartada**.

**Conferido com o código e com as PRs em 2026-12-06** (auditoria de todas as ideias, repetida ideia por ideia: nenhuma das abertas está inteira feita): as ideias abaixo são as que seguem **abertas ou em parte**: **em parte** I-30 e I-62 (esta, "em andamento"); **só anotadas, sem código** I-23, I-59, I-60, I-61 e I-68 (contagem e clique no player; o metrônomo da I-20 existe à parte) (I-68 conferida com o código em 2026-12-07); a I-66 (laço com velocidade progressiva) foi **feita** em 2026-12-17 (ver o card); **em análise** I-63 e I-64 (levantamento de domínio público; card completo em [`ideia-dominio-publico.md`](ideia-dominio-publico.md)) e I-44 (pesquisada em 2026-12-07, sem tradução provada: nenhum dos 5 hinos do exemplo fechou a prova de domínio público, e ele segue no idioma original). As que estavam feitas (I-25, I-27, I-29, I-31, I-32, I-34, I-35, I-37, I-38, I-39, I-40, I-41, I-42, I-43, I-46, I-47, I-48, I-49, I-50, I-53, I-54, I-55, I-56, I-57 e I-58) estão em [`roadmap-implementadas.md`](roadmap-implementadas.md) (índice; as ideias em `implementadas/ideias.md`). A I-18 (pular uma parte inteira no miniplayer e no player), a I-16 (repetir um trecho em laço, motor e tela), a I-45 (partituras do exemplo comprimidas no binário, APK universal 1,3 MiB menor), a I-51 (intensidade interna dos filtros de ruído, o mecanismo) e a I-65 (Ajustes com um assunto por cartão) foram feitas em 2026-12-07 e também estão em [`implementadas/ideias.md`](implementadas/ideias.md); a I-16, a I-18, a I-51 e a I-65 foram conferidas no aparelho em 2026-12-08. A I-52 (revisar o Python de `tools/` com o Tezcat) foi concluída em 2026-12-08 (0 FAIL e 0 WARN no perfil strict, PRs #615 a #635) e também está lá. A I-67 ("Só a minha voz": atalho no player para pôr uma voz à frente ou tirá-la, lembrado por hino) foi feita em 2026-12-08 e também está lá. A I-36 nunca foi criada (aparece só como "futura" em `archive/ideia-detectar-nota-tocada.md`).

**As ideias já implementadas saíram deste arquivo** (2026-11-16): o sumário, com onde está cada uma, é
[`implementadas/ideias.md`](implementadas/ideias.md); os textos originais completos estão em
[`archive/ideias-implementadas.md`](archive/ideias-implementadas.md); e o que ficou pendente dentro delas está na seção 7 de
[`roadmap-pendencias.md`](roadmap-pendencias.md). Quando uma ideia daqui for implementada, mova-a do mesmo jeito.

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

## I-30 — Gerar o hinário completo a partir dos projetos do Enéias

- **Status:** **em parte** (2026-12-02). Feito: os 480 hinos do Dó convertidos e publicados (hinário `eca41c3f`), as partituras dos **7 tons** publicadas no `biblioteca-musical-pacotes` (cada uma com os 480 hinos), e a **autorização do Enéias** registrada em `docs/licencas-de-terceiros.md` (2026-11-26); o responsável confirmou em 2026-12-02 que ela **vale para todos os tons** e que os **direitos estão resolvidos**. **Feito em 2026-12-08:** os **coros 1 a 6** (hinos 481 a 486) no hinário `a9db801e` e nas partituras dos 7 tons. **Feito em 2026-12-08 (2):** letras dos hinos 61, 62 e 189 corrigidas (hinário `7cfb32af`); 185, 238, 475 e 162 já conferiam. **Falta:** fechar as **letras pendentes** (198; o bloco Final que falta em 61, 162, 185 e 238; o 283, que precisa da foto do impresso; os 45 hífens de pronome dos hinos 1 a 30; cerca de 300 dúvidas de grafia dos relatórios dos lotes) e pôr o `pipeline-480/run.sh` no Git ou documentá-lo. Os hinários 1 a 4 não têm fonte.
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


## I-44 — Letras em português no pacote de exemplo

- **Status:** **em análise**: pesquisada, sem tradução provada (2026-12-07). Nenhum dos 5 hinos fechou a prova de domínio público; o exemplo segue no idioma original. O levantamento está na seção "Pesquisa de 2026-12-07", abaixo.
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

*(Respondidas, até onde deu, na seção seguinte.)*

### Pesquisa de 2026-12-07 (respostas às perguntas acima)

> **Isto não é parecer jurídico.** É um levantamento de fontes feito na internet, para o responsável decidir; antes de uma publicação aberta, vale a
> conferência de um advogado. Regra usada (a mesma de [`ideia-dominio-publico.md`](ideia-dominio-publico.md), card da I-64, que este levantamento
> reaproveita): no Brasil, 70 anos contados de 1º de janeiro do ano seguinte à morte do autor (Lei 9.610/1998, art. 41), ou seja, em 2026-12-07 está
> livre a obra de autor morto **até 1955**; obra anônima conta da primeira publicação (art. 43). Cada afirmação traz a URL e o grau: **confirmado**
> (lido na página citada), **fonte única** (lido, mas só numa fonte, sem segunda conferência) ou **não achei**. As letras não foram copiadas para
> este documento (regra do `CONTRIBUTING.md`): cita-se só a primeira linha, como título.

**Critério de "prova completa" adotado:** (a) a data de morte do tradutor (ou do autor da versão) em **duas fontes independentes**, anterior a 1956;
(b) o texto tirado de uma **edição datada** (impressa) anterior a 1956, ou de edição posterior que comprovadamente o reproduza sem revisão; (c) a letra
cabendo na música do exemplo sem mudar as notas. **Nenhum dos cinco fechou (a) e (b) juntos**, por isso nada foi implementado.

| N | Hino | Melhor candidato achado | (1) Morte do tradutor | (2) Texto de edição datada | (3) Situação | (4) Cabe na música? |
|---|---|---|---|---|---|---|
| 1 | Castelo Forte | Jacob Eduard von Hafe, 1886, a partir da versão espanhola de Cabrera | 1908, **fonte única** (hinologia.org) | **achado**: *Psalmos e Hymnos*, Lisboa, s. d. (catálogo: "[188-?]"), nº 270, assinado "E. von H." | **falta a 2ª fonte da morte** | sim, com sinalefas; esforço médio |
| 2 | Noite Feliz | Frei Pedro Sinzig, c. 1912 | 1952-12-08, **confirmado** (duas fontes) | **não achei** edição datada anterior a 1956 | **falta a edição datada** | provável; esforço baixo |
| 3 | Santo, Santo, Santo | J. T. Houston (texto de 1888) ou João Gomes da Rocha (revisão posterior) | Houston 1929, **fonte única** (sem fonte citada); Rocha 1947, **confirmado** (duas fontes) | **achado** o de Houston (*Hymnos evangelicos*, 1888); o de Rocha só numa edição de 1959 | **falta a 2ª fonte da morte de Houston** (ou edição do texto de Rocha anterior a 1956) | quase: o 1º verso tem uma sílaba a mais; esforço médio |
| 4 | Maravilhosa Graça | nenhum | — | — | **não achei** tradução livre | — |
| 5 | Ode à Alegria | nenhum | — | — | **não achei** tradução livre | — |

#### 1. "Castelo Forte é nosso Deus" (von Hafe)

- **Tradutor e ano:** Jacob Eduard (Eduardo) von Hafe, 1886, a partir da versão espanhola de Juan Bautista Cabrera Ibarz. **Confirmado** em várias fontes:
  pt.wikisource ("Versão em língua portuguesa feita em 1886 por Jacob Eduardo von Hafe"), <https://pt.wikisource.org/wiki/Castelo_Forte_%C3%A9_o_Nosso_Deus>;
  hymnary.org ("Port. Jacob Eduard von Hafe, através do espanhol, 1886"), <https://hymnary.org/hymn/HPCC2011/406>; Rolando de Nassau, <http://www.hinologia.org/o-hino-de-lutero/>;
  Ultimato ("professor Eduardo Von Hafe que trabalhou no Porto, Portugal, data de 1886"), <https://www.ultimato.com.br/conteudo/o-mais-famoso-hino-da-reforma-protestante>.
- **(1) Data de morte: 1908, fonte única.** Só o Rolando de Nassau dá as datas ("Jacob Eduard von Hafe (1829-1908)"; fonte citada por ele: *Salmos e Hinos* nº 640,
  Igreja Evangélica Fluminense), <http://www.hinologia.org/o-hino-de-lutero/>. A página de pessoa do hymnary.org **não tem datas** ("does not have biographical
  information"), <https://hymnary.org/person/Hafe_Jacob>; a pt.wikisource não tem página de autor (link vermelho); a Ultimato não dá datas. Buscas por
  "von Hafe" com 1829/1908, Porto e professor não acharam segunda fonte. **Não achei** a prova independente.
- **(2) O texto da Wikisource não é o de 1886.** A própria página diz que o texto foi tirado do hinário presbiteriano *Novo Cântico* (novocantico.com.br, hino 155,
  acesso em 2014-12-26), um hinário moderno; e um hinário de 1972 creditaria "J. Eduardo von Hafe (1886, alt.)", o "alt." indicando texto alterado (visto só no resumo da busca, <https://hymnary.org/hymn/SL1972/192>, **não verificado**). **Achei uma
  edição antiga:** *Psalmos e Hymnos*, Lisboa, Rua das Janellas Verdes 32, sem data impressa, nº 270, "Castello forte é nosso Deus", 4 estrofes, assinado
  "E. von H." (digitalização da Princeton Theological Seminary Library, coleção Benson, marca de domínio público),
  <https://archive.org/details/psalmosehymnos00unse>. O catálogo (MARC da Princeton) data o volume de **"[188-?]"** (estimativa; o arquivo diz "1880", que não
  pode ser, porque o hino é de 1886). Como está na coleção de Louis F. Benson, foi impresso antes da morte dele (1930, **não conferido** aqui). Esta é a melhor
  fonte para o texto, mas **a data dela é estimada, não impressa**.
- **(4) Cabe na música:** a métrica de Cabrera segue a de Lutero (8.7.8.7.6.6.6.6.7); o 1º verso da edição de Lisboa tem 8 sílabas cantadas com a sinalefa
  "for-te é", como o alemão. Alinhar as 4 estrofes nas notas do Mutopia é trabalho **médio** (de uma a duas horas), com a ortografia de 1880-1900 a decidir
  (manter "Castello", "Satanaz" ou atualizar, o que é uma escolha editorial a registrar).
- **O que falta:** uma 2ª fonte independente para a morte de von Hafe (registro de óbito em Portugal, obituário em jornal evangélico de 1908, um
  dicionário biográfico); ou, no mínimo, para o nascimento em 1829.

#### 2. "Noite Feliz" (Sinzig)

- **Tradutor e ano:** Frei Pedro (Peter) Sinzig, OFM, "c. 1912". **Confirmado como atribuição** (pt.wikipedia, citando o site Memória Rondonense, que hoje dá
  404), <https://pt.wikipedia.org/wiki/Noite_Feliz>; lieder.net ("written c1912 [an adaptation]", sem edição citada), <https://www.lieder.net/lieder/get_text.html?TextId=120034>.
  O ano é aproximado: o luterano.org.br só cita um jornal de Joinville de dezembro de 1912 em que se cantou "Noite Feliz" em português ("Provavelmente se trata
  da versão do Padre Sinzig"), <https://www.luterano.org.br/pedro-sinzig-1876-1952>.
- **(1) Data de morte: 8 de dezembro de 1952, em Düsseldorf. Confirmado** em duas fontes: luterano.org.br ("Faleceu 08 de dezembro de 1952 em Düsseldorf"),
  <https://www.luterano.org.br/pedro-sinzig-1876-1952>; de.wikipedia, <https://de.wikipedia.org/wiki/Pedro_Sinzig>. Livre no Brasil desde 2023-01-01.
- **(2) Edição datada: não achei.** A versão se espalhou na década de 1930 por um folheto nas caixas de velas da Cia. Wetzel, de Joinville; o hinário luterano
  *Hinos do Povo de Deus* (nº 13) a traz "com pequenas adaptações", e a fonte do artigo é *Cânticos de Natal*, de Henriqueta Rosa Fernandes Braga, 1960
  (posterior a 1956), <https://www.luterano.org.br/noite-feliz-noite-feliz>. As letras divergem entre sites. Também não achei o livro de cânticos do próprio
  Sinzig em que ela teria saído.
- **(4) Cabe na música:** é a versão cantada no Brasil na melodia de Gruber, provavelmente sem ajuste; esforço **baixo**, depois de achado o texto.
- **O que falta:** uma edição impressa e datada anterior a 1956 (um cancioneiro católico de Sinzig, o folheto da Wetzel, um hinário dos anos 1930/40),
  idealmente digitalizada na Hemeroteca da Biblioteca Nacional ou no Internet Archive.

#### 3. "Santo, Santo, Santo" (Houston / Rocha)

- **O texto de 1888: James Theodore Houston.** *Hymnos evangelicos e canticos sagrados*, compilado por John Boyle (1845–1892), Rio de Janeiro, Laemmert & C.,
  **1888** (ano impresso na folha de rosto), nº 396, "Ao Sancto Deus", métrica "12.11", 4 estrofes; o índice de autores do livro credita o hino a "Houston",
  <https://archive.org/details/himnos-evangelicos-e-canticos-sagrados-1888>. **Confirmado** (lido na digitalização; o arquivo declara CC BY-NC-ND, que não vale
  para um texto de 1888 em domínio público, mas a digitalização em si é de quem a fez).
- **(1) Morte de Houston: 1929, fonte única e sem fonte citada.** O hymnary.org dá "1847-1929", diz que morreu em Oakland aos 82 anos e marca a biografia com
  "[Source?]", <https://hymnary.org/person/Houston_JT>. **Não achei** segunda fonte.
- **O texto de João Gomes da Rocha:** o hymnary.org data a tradução de Rocha de "1888", <https://hymnary.org/text/santo_santo_santo_deus_onipotente>, mas a
  primeira estrofe dela, na edição de 1959 de *Salmos e Hinos*, repete os dois primeiros versos do texto de Houston: parece uma **revisão** do texto de 1888,
  não uma tradução nova (**inferência**, não verificada). Rocha morreu em **1947**: **confirmado** em duas fontes (luterano.org.br, "Faleceu: 11 de julho de 1947
  em Londres", <https://www.luterano.org.br/joao-gomes-da-rocha-1861-1947>; hymnary.org, ano só, <https://hymnary.org/person/Rocha_JoaoGomes>). Mas o texto dele
  só apareceu em *Salmos e Hinos*, Igreja Evangélica Fluminense, Casa Editôra Presbiteriana, **1959**, nº 221, assinado "J. G. R.",
  <https://archive.org/details/343168749SalmosEHinos>: edição posterior a 1956, que diz ser "em tudo semelhante à que fêz editar em 1952" e traz
  "Reservam-se os direitos de propriedade". Sem a edição de 1952 (ou anterior) não dá para separar o texto de Rocha de uma revisão da igreja.
- **Outra versão, que não serve:** a edição de Lisboa (nº 200, <https://archive.org/details/psalmosehymnos00unse>) traz um "Santo, Santo, Santo" vindo do espanhol,
  em outra métrica, que não cabe na melodia NICAEA.
- **(4) Cabe na música:** quase. NICAEA tem 11, 12, 12 e 10 notas por verso; o texto de Houston tem 12, 12, 12 e 10 sílabas cantadas, uma a mais no 1º verso
  ("Deus omnipotente"), que teria de dividir uma nota com outra (`+` no `letras.json`) ou pedir uma escolha de leitura. Esforço **médio**, com a ortografia de
  1888 ("Sancto", "Creador") a decidir.
- **O que falta:** uma 2ª fonte para a morte de Houston (o necrológio da missão presbiteriana no Brasil, o *Minutes of the General Assembly* de 1929/1930 ou um
  obituário em Oakland); ou uma edição anterior a 1956 com o texto de Rocha.

#### 4. "Maravilhosa Graça" (Amazing Grace)

- **Não achei tradução em português de domínio público.** As que achei: *Hinário para o Culto Cristão* nº 314, estrofe 1 da comissão do HCC (1990) e 2 a 4 de
  João Wilson Faustini (1969), **com copyright** ("© … 1990 JUERP; … 1969 João W. Faustini"), <https://hymnary.org/hymn/HPCC1991/314>; "Sublime graça", de Luiz
  Soares (nascido em 1930), *Hinos e Cânticos* nº 14, 1999, <https://hymnary.org/text/sublime_graca>; "Graça Sublime", de Daniel Borges, no Cyber Hymnal, que
  a marca como "Public Domain", mas sem datas do tradutor nem edição, <https://www.hymnary.org/text/o_sublime_graca_do_senhor>. Nenhuma das três passa.
  Nos hinários antigos lidos (Lisboa, s. d.; Boyle, 1888; *Salmos e Hinos*, 1959) a busca no texto digitalizado (que tem erros de OCR) não achou versão de
  "Amazing Grace"; a busca foi por palavras, não uma leitura completa, e o hymnary.org não foi varrido por idioma (**a confirmar**).

#### 5. "Ode à Alegria" (Schiller)

- **Não achei tradução em português de domínio público.** A única versão cantável citada na pt.wikipedia é a de João Pimentel Ferreira (publicada no blog
  Vera Veritas em 2013, autor vivo), <https://pt.wikipedia.org/wiki/Hino_%C3%A0_Alegria>; outra, de Leonardo Marcondes Alves (2018), aparece num blog
  (vista só no resumo da busca, **não verificada**). A pt.wikipedia não cita tradução do século XIX ou do começo do XX.

### Decisão para quando houver prova completa

Se um hino fechar a prova, o caminho mais simples e conservador é **trocar a letra dele no exemplo para o português e manter os outros no original**
(uma `letra` por hino, como hoje): o formato não muda, só o `letras.json` e o `hinario.json` gerado, e as partituras (o MusicXML vai **sem letra** para o
Verovio) ficam iguais. "Letra por idioma" exigiria mudar o formato do hinário e o leitor, o que não se justifica por cinco hinos de exemplo.

### Critérios de aceitação (propostos)

- Cada letra nova traz autor, ano, fonte e a prova da data de morte em `licencas-de-terceiros.md`.
- ~~O hinário passa a ter letra por idioma, ou o exemplo escolhe uma só~~ **Decidido acima:** o exemplo escolhe uma só (o português, no hino provado).
- Antes de implementar um hino, fechar os itens "O que falta" dele (acima).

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
5. Fica na tela das gravações (junto do player, `archive/ideia-player-das-gravacoes.md`) ou numa tela própria?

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

- **Status:** feita (PR desta ideia; falta conferir no aparelho). Decisões do responsável: as 12 tonalidades; só a linha do instrumento fixado; a gaita só lê a nota. Ver "Como ficou".
- **Origem:** sugestão recebida em 2026-12-04, repassada pelo responsável. Resumo (feito por IA, a pedido dele): a pessoa sugere que o sistema não fique limitado a quatro tipos fixos de instrumentos, como em dó ou em si bemol; que permita o cadastro ou uso de instrumentos em várias tonalidades, possivelmente nas doze. Cita a gaita como exemplo: normalmente há uma gaita específica para cada tonalidade. Na opinião dela, implementar não seria muito complexo, então seria melhor deixar a configuração mais aberta. É uma sugestão para ampliar as possibilidades, não uma exigência.
- **Prioridade:** a definir

### O problema
Hoje `DESLOCAMENTO_ESCRITO` em `src/lib/afinador.ts` tem só `concerto`, `si_bemol`, `mi_bemol` e `fa`. Quem toca um instrumento em outra tonalidade não consegue fixar o dele.

### O que se deseja
Escolher o instrumento por tonalidade (as 12) no cartão "Fixar o meu instrumento", e ver a nota que ele lê.

### Leitura
- Parece pequeno: `notaEscrita` já só soma um número de semitons, então o tipo passa de 4 nomes para um valor de 0 a 11, mais a lista de opções e o que o cartão guarda.
- O trabalho está no rótulo ("Si♭" sozinho engana: trombone em clave de fá, sax tenor etc.) e na gaita, que é "em Sol" porque a escala dela começa em Sol, o que **não** é transposição de partitura. A tabela de transposições e o rótulo por instrumento já estão em [`archive/ideia-detectar-nota-tocada.md`](archive/ideia-detectar-nota-tocada.md) (seção "Transposição").

### Como ficou (decidido pelo responsável)
- `Transposicao` é um número de 0 a 11 (semitons que a nota escrita fica acima da que soa, o complemento da tonalidade: Si♭ = 2, Mi♭ = 9, Fá = 7, Dó = 0); `notaEscrita` só soma, como antes, então os 4 casos antigos dão o mesmo resultado. `DESLOCAMENTO_ESCRITO` ficou como os 4 atalhos.
- O que já estava guardado (`prefs.afinador.instrumento`) é lido e convertido (`concerto`, `si_bemol`, `mi_bemol`, `fa` ou o número); valor inválido volta a Dó. O novo valor é gravado como número.
- Cartão "Fixar o meu instrumento": 12 botões de rádio em grade (Dó a Si, alvo de 44 px), uma linha com o Dó4 que soa e a nota (com oitava) que o instrumento lê, e a lista de exemplos só para Dó, Si♭, Mi♭ e Fá. Rótulo por tonalidade ("em Si♭"), sem prometer nomes de instrumento nas outras 8. Dó♯ e Fá♯ seguem a grafia fixa do app (não Ré♭ nem Sol♭).
- Gaita: continua só lendo a nota; o app não diz em qual gaita tocar.

### Perguntas em aberto (respondidas)
1. O que se espera da gaita: dizer em qual gaita tocar cada hino, ou só ler a nota?
2. As 12 tonalidades ou só as que a orquestra usa de fato?
3. Mostrar a linha de todas ao mesmo tempo (modelo Band Toolbox) ou só a do instrumento fixado? **Respostas:** (1) só ler a nota; (2) as 12; (3) só a do instrumento fixado.

### Impacto técnico (hipóteses)
- `Transposicao` vira um número (semitons) em vez de quatro nomes; manter os nomes antigos como atalhos e converter o que já está guardado.
- Testes de `notaEscrita` para as 12 e para a conversão do valor antigo.

### Critérios de aceitação (propostos)
- Escolher uma das 12 tonalidades mostra a nota escrita certa, com a oitava.
- Quem já tinha Si♭, Mi♭ ou Fá fixado continua com o mesmo instrumento depois da mudança.

---

## I-62 — App leve em celulares modestos (alvo: Redmi 12C)

- **Status:** em andamento (conferido em 2026-12-08: faltam LEVE-04, 01b, 06, 09, 11 e 12, todos dependentes de medição no Redmi 12C; o LEVE-10 não é recomendado): LEVE-03, LEVE-02, LEVE-01a e LEVE-07a estão na `main` e no rc32 (PRs #475 a #478); LEVE-05a (#486, rc33) e LEVE-05b (smplr e fflate sob demanda, #493, rc34; ver abaixo) estão no app; o LEVE-08 (modo leve sugerido, #615) e o LEVE-13 (o Diagnóstico mede a memória, #616 e #624) saíram na rc41 e na rc42, sem medição; nada mais falta sem depender de medição; roteiro de medição em [`medicoes-redmi-12c.md`](medicoes-redmi-12c.md) (#479); **nada medido em aparelho ainda**.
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
| LEVE-05a | Idiomas sob demanda (só o escolhido; `pt` fica estático como reserva) | 2 | Médio | **feito** (#486, no app desde a rc33); ~85 KB minificados a menos; carrega no `load` do layout para não piscar |
| LEVE-05b | smplr e fflate sob demanda (`timbres.json` e o `Sintetizador` ficam como estão) | 3 | Médio | **feito** (#493, no app desde a rc34); no build o smplr (~75 KB minificado) e o fflate (~8 KB) viraram `import()` dinâmico, fora do pacote inicial; o `timbres.json` (~60 KB) é lido de forma síncrona pela síntese, então só sairia com o `Sintetizador` lazy, que pede `await` no caminho de tocar: não vale o risco sem medir |
| LEVE-06 | Partituras baixadas e conferidas no Rust (sem base64 no JS) | 5 | Alto | **só se** o cenário F mostrar o app morrendo ao instalar um tom; maior superfície de segurança (endereços permitidos, limites, SHA-256 em streaming) |
| LEVE-08 | "Modo leve" em aparelho com pouca RAM (24 kHz, `latencyHint: playback`, limite de instrumentos) | 3 | Médio | **feito (#615), sem medir no Redmi 12C (a pedido do responsável).** Decisão de 2026-12-05: **só SUGERIR, nunca ligar sozinho.** Em aparelho com `navigator.deviceMemory` ≤ 4 (quando o WebView informa) Ajustes mostra "Ativar modo leve?" (Ativar / Agora não); a sugestão some depois de ligada ou dispensada, e o cartão "Modo leve" em Ajustes tem o interruptor sempre. Desligado por padrão. Ligado, só o **hino** (`Sintetizador`) muda: contexto a 24 kHz com `latencyHint: "playback"` (uma escolha explícita da rota em "Saída de áudio" continua valendo, só a taxa muda) e no máximo 2 vozes com instrumento gravado (as outras tocam na síntese equivalente). Gravador (48 kHz), afinador, metrônomo e diagnóstico não mudam. Ligar ou desligar refaz o contexto no próximo hino. **A conferir no aparelho:** o timbre a 24 kHz e com 2 vozes gravadas (teste de ouvido) e o ganho de memória e de CPU, que ainda não foram medidos |
| LEVE-09 | Hinário: índice leve na abertura e o hino completo sob demanda | 5 | A medir | adiar; faz `biblioteca.hino()` virar assíncrono no player, no karaokê e na partitura |
| LEVE-10 | APK do GitHub por arquitetura (`--split-per-abi`) | 1 | Baixo | **não recomendado:** os testadores recebem um APK só, e quem tem sistema de 32 bits em aparelho de 64 instalaria o errado; a Play já separa pelo AAB |
| LEVE-11 | Karaokê da partitura: escala por quadro (`getScreenCTM`) | 2 | A medir | medir antes |
| LEVE-12 | CPU do filtro de ruído neural | 2 | A medir | medir antes |
| LEVE-13 | Diagnóstico de som mede a memória: RAM total, RAM livre, RAM usada pelo app, queda da RAM livre durante o teste e pressão de memória durante a música | 3 | **Feito (PR #616; a queda da RAM livre, que pega a WebView, na LEVE-13b)** | **registrado em 2026-12-07, depois da auditoria 2026-12.** Origem: o responsável notou que os estalos ficam mais evidentes em celulares de 4 GB, e hoje o diagnóstico não coleta nada de memória (a RAM do Redmi 12C é anotada à mão em `medicoes-redmi-12c.md`). Desenho e cuidados abaixo. Complementa o LEVE-08 (que só olha `navigator.deviceMemory`) e dá número aos LEVE-04, 09 e 12. |

### Cuidados que a avaliação achou
- **LEVE-03:** o áudio só inicia depois de um gesto no WebView/iOS, e antes o contexto nunca suspendia. O "Tocar" da notificação do metrônomo agora depende de `resume()` sem toque na tela (o do hino já faz isso); cada "tocar depois de parar" ganha ~200 ms no Android. **A conferir no aparelho.**
- **LEVE-01a:** trocar o tom com o hino pausado pede nota fora do conjunto carregado e redecodifica o instrumento (a mais próxima toca no lugar). **A conferir:** timbre igual ao de antes e trocar o tom com o hino pausado ainda tocar. Fica de fora: soltar os gravados ao remover o pacote de sons.
- **LEVE-05a:** o idioma escolhido carrega antes da primeira tela (`load` do layout); se o arquivo do idioma falhar ao abrir, volta ao português; trocar de idioma espera a carga e a última escolha vence. **A conferir no aparelho:** abrir em inglês e espanhol sem piscar o português.
- **LEVE-05b:** o smplr carrega na primeira vez que um instrumento gravado é pedido (`Gravados.carregarAgora`), e o fflate na primeira extração de pacote (`descompactar`, antes do limite de tempo do worker). **A conferir no aparelho:** o primeiro toque com instrumento gravado e a instalação de um pacote de sons funcionam como antes (só o primeiro uso pode demorar um pouco mais).
- **LEVE-13 (feito na PR #616; desenho abaixo, como implementado: `MemoriaDoAparelho.kt`, `MonitorDeMemoria.kt` e `PonteDaMemoria.kt` na ponte, `servicoMemoria.ts`, `diagnosticoMemoria.ts` e `diagnosticoSomMemoria.ts` no TypeScript; a leitura é amostrada no começo, no meio e no fim da etapa da música, guardando a RAM livre MÍNIMA e a contagem de `onTrimMemory`/`onLowMemory`, com o `ComponentCallbacks2` registrado no contexto do aplicativo e removido no fim da etapa, no cancelamento e no `onDestroy`; o relatório ganhou o objeto opcional `memoria`: RAM total em faixa 3/4/6/8 GB, livre mínima, app e heap em MB arredondados para 10, pouca memória, RAM baixa, trims e amostras; a tela só mostra os números e manda cruzar com `razaoRelogio` e `baseLatencyMs`, sem afirmar causa):** (1) uma leitura única pela ponte Kotlin: `ActivityManager.MemoryInfo` (`totalMem`, `availMem`, `threshold`, `lowMemory`), `isLowRamDevice()` e o PSS do app (`Debug.getMemoryInfo`). O PSS do processo do app **subconta**, porque a WebView roda em outro processo, então registrar também `performance.memory` quando existir e deixar escrito que os dois juntos ainda são uma estimativa. `navigator.deviceMemory` serve só de reserva (arredondado, no máximo 8 GB). (2) **Amostrar em vez de tirar uma foto:** ler a RAM livre no começo, no meio e no fim da etapa da música e guardar o **mínimo**, mais a contagem de eventos `onTrimMemory` (a pressão no momento do estalo é o que interessa). (3) No relatório (lista branca em `diagnosticoRelatorioCampos.ts`): campos novos com validador, a **RAM total em faixas** (3, 4, 6, 8 GB) para não identificar o aparelho, e atualizar o texto de privacidade. (4) **Cuidado com a conclusão:** RAM apertada não prova a causa do estalo; aparelho de 4 GB também tem CPU mais fraca, e o estalo pode vir de pausa de coleta de lixo ou de falta de dados no buffer. Cruzar com `razaoRelogio` e `baseLatencyMs`, que o diagnóstico já mede. (5) Se a memória aparecer apertada, os primeiros suspeitos são os achados da auditoria 2026-12: o hino inteiro agendado de uma vez (PERF-004, LEVE-04), uma instância de som por voz sem teto (PERF-001) e a memória dos gravados que não é solta ao remover o pacote (AUD-009). **Testar no Redmi 12C e no Moto G54 5G** (`roadmap-pendencias.md`).
- **LEVE-13b (a memória do processo da WebView):** o PSS do app (`appMb`) é só do processo nativo, e a WebView roda num processo **isolado** (o renderizador `com.google.android.webview:sandboxed_process0`, com outro uid, `u0_iNNNN`); num relatório real de um Edge 30 Pro (8 GB) o app aparecia com 70 MB, e no emulador (API 37, 4 GB) o renderizador tinha **~99 MB de PSS parado e ~138 MB tocando um hino**, contra ~85 MB do processo do app (medido pelo `adb shell dumpsys meminfo`, que o app não pode usar). **Testado no emulador (2026-12-07), de dentro do app, sem permissão especial:** (1) `ActivityManager.getRunningAppProcesses()` lista **só o processo do app** (o renderizador não aparece), e `getProcessMemoryInfo(pid do renderizador)` **não lança, mas devolve PSS 0**; o `Debug.getPss(pid)` é API oculta (não existe por reflexão). (2) `/proc/<pid>/statm`, `status` e `smaps_rollup` do renderizador dão **ENOENT**: o `/proc` do app só enxerga o próprio processo (hidepid). (3) No JavaScript, `crossOriginIsolated` é `false` e `performance.measureUserAgentSpecificMemory` **não existe**; o `performance.memory` existe, mas em **degraus grosseiros** (sem isolamento o Chromium arredonda: `usedJSHeapSize` = `totalJSHeapSize` = 10 000 000 bytes, limite 1 070 000 000), então o `heapMb` é só uma ordem de grandeza e o heap total não acrescenta nada (não entrou). (4) **Funciona:** a **queda da RAM livre do aparelho** (`ActivityManager.MemoryInfo.availMem`) da linha de base, lida no começo do teste com o app aberto e antes do contexto de áudio, até o mínimo durante a música (`quedaLivreMb` no relatório, `diagnosticoMemoria.ts`: `comQueda`; 0 se a RAM livre subiu). Ela pega a WebView e o som, **mas também o que outros apps e o sistema fizeram no período**: no emulador parado a RAM livre oscilou cerca de 50 a 160 MB sem nada tocando, e tocar o hino derrubou ~120 MB de RAM livre enquanto o renderizador cresceu ~40 MB e o processo do app ~4 MB (o resto é cache e outros processos, e a RAM livre volta a subir sozinha); numa segunda rodada, com o app recém-aberto e o renderizador já em ~186 MB de PSS tocando (o app em ~87 MB), a queda foi de só ~20 MB, porque o renderizador já tinha crescido antes da linha de base. Ou seja, é um indício fraco, que conta só o que cresceu DURANTE o teste. Por isso a tela diz "queda da RAM livre do aparelho... não é só do app", nunca "o app usa X MB", e só uma queda grande (centenas de MB) diz alguma coisa. **Continua sem dar para medir:** a memória do processo da WebView em si (PSS ou RSS do renderizador), sem root nem permissão de sistema (`PACKAGE_USAGE_STATS` não ajuda: não dá memória por processo). O relatório segue no formato `/3` (o objeto `memoria` é opcional e o campo novo, lido com `null` quando falta, passa pelo validador `mb`).
- **Medir com o inspetor** (cenários A, B e D) exige um build tipo release com a feature `devtools` do `tauri` nas duas pontas da comparação: sem ela o APK de release provavelmente não aparece no `chrome://inspect`.

### Próximo passo
Nada mais a fazer sem medir. Medir os cenários A a F de `medicoes-redmi-12c.md` com o APK rc31 (linha de base) e um APK recente (a rc42 tem todos os itens feitos); os números decidem LEVE-04, 06 e 01b e dizem quanto o LEVE-08 (já feito: só sugere, decisão de 2026-12-05) ganha. Seguem condicionados à medição: LEVE-09, 11 e 12; o LEVE-10 não é recomendado.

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

**Relação com outras ideias:** a fila na notificação é a evolução natural da I-47 (a `MediaSession` e a notificação de mídia da I-47 já existem, ver `roadmap-implementadas.md`) e se liga à I-40.

**Primeiro passo barato, sem comprometer nada:**
1. Protótipo de 20 a 30 linhas numa branch: fila fixa em memória que chama `reproducao.tocar` do próximo hino quando o atual termina; no Redmi, tocar 2 a 3 hinos "hino todo" seguidos com a tela apagada por 15 min e registrar se avança e com que atraso. Se o temporizador falhar, o problema é o mesmo nos dois caminhos e vem antes de qualquer decisão.
2. Medir os cenários A e C de `medicoes-redmi-12c.md` (memória com o hinário completo e o órgão gravado): se ouvir já cabe com folga, separar não traz ganho.
3. Comparar o `vite build` de hoje com um sem as rotas de Gravador, Afinador, Diagnóstico e partitura, e o heap do mesmo hino tocando: se a diferença for menor que ~10%, fica "junto".
4. Sem código: fechar a pendência de direitos da CCB e levantar 5 hinos da Harpa com autor e tradutor confirmados, antes de modelar o catálogo de várias obras.

---

## I-64 — Levantamento de músicas e categorias em domínio público (Harpa Cristã, Hinários 1 a 4 da CCB e outras obras)

- **Status:** em análise (pré-levantamento feito em 2026-12-06; haverá revisão).
- **Origem:** o responsável, 2026-12-06: pré-levantamento de músicas e categorias em domínio público, com foco na Harpa Cristã e nos Hinários 1 a 4 da CCB, e todas as músicas em domínio público disponíveis na internet, para criarmos nossos pacotes.
- **Prioridade:** a definir.
- **Card completo:** [`ideia-dominio-publico.md`](ideia-dominio-publico.md) (longo, por isso fica em arquivo próprio; quando a ideia for concluída vai para `archive/`).

**Conclusão em uma linha:** a Harpa Cristã **não** está em domínio público como coleção (cerca de 40% das letras são de Paulo Leivas Macalão, morto em 1982, e a CPAD reivindica os direitos); os Hinários 1 a 4 da CCB têm digitalizações, mas **sem transcrição digital em 4 vozes** e com prova de domínio público incompleta. O caminho mais seguro e barato são pacotes de **"hinos clássicos em português"** com letras de tradutores mortos até 1955 (Wright, Kalley, Rocha, Ginsburg, von Hafe) e música de edições livres (Open Hymnal, hymnary.org, corais de Bach em CC0), sem usar os nomes "Harpa Cristã" ou "CCB".

**Recomendação:** pacote-piloto de 5 a 11 hinos com letra de H. M. Wright e melodia de compositor morto antes de 1955, com o texto de edição antiga datada; em paralelo, completar a **I-44** com "Castelo Forte" e "Noite Feliz".

**Relação com outras ideias:** **I-30** (os Hinários 1 a 4 seguem sem fonte editável), **I-44** (traz a data de morte de von Hafe e a autoria de "Noite Feliz") e **I-63** (entrega o "primeiro passo" da revisão: a lista de hinos da Harpa com tradutor identificado).

**Este levantamento não é parecer jurídico.** As regras de direitos e as linhas "a confirmar" ou "não verificado" estão no card completo.

---

## I-66 — Laço com velocidade progressiva (começar devagar e subir a cada volta)

- **Status:** **feita** (2026-12-17; PR da branch `feat/i-66-laco-progressivo`; falta conferir no aparelho a tela apagada por 5 min e ouvir o gravado em 50%). Antes: anotada, conferida com o código em 2026-12-07 sem código.
- **O que foi decidido e feito:** (1) ao chegar a 100% o laço **segue** repetindo em 100%; (2) partida, degrau e voltas **não são lembrados** (valem enquanto a tela existe; o laço também não é lembrado); (3) a referência dos 100% é o andamento **escolhido** (`cfg.andamento`) e a primeira volta nunca fica abaixo de `ANDAMENTO_MIN` (40 bpm): 50% de 60 bpm parte de 40 bpm (67%). Valores: partida de 50% a 90% (padrão 70%), degrau de 5% ou 10% (padrão 10%), de 1 a 8 voltas por degrau (padrão 2). Cada volta lenta é esticada dentro do bloco (`reproducaoLacoSubida.ts`, a rampa em `reproducaoRampa.ts`), sem `playbackRate` nem reagendar por degrau; a dobra do tempo é por trechos; a volta absoluta vem do relógio do motor e é preservada em `reagendar`. Interruptor "Subir aos poucos" em `LacoDoTrecho.svelte`, com a leitura "volta N · X%" e um `role=status` só na troca de degrau.
- **Origem:** proposta de Claude em 2026-12-07, aprovada pelo responsável para rascunho. Estende a I-16 (laço de trecho, já feita).
- **Prioridade:** feita

### O problema
Para ensaiar uma passagem difícil, a pessoa toca o laço da I-16 na velocidade do hino e erra. Baixar o andamento "à mão" hoje custa caro: o andamento **só muda com a música parada ou pausada** (`editavel` em `Player.svelte`; o `continuar` reagenda com o valor novo), então cada degrau é pausar, tocar −5 e continuar, e é fácil esquecer de subir de volta.

### O que se deseja
No laço, um modo opcional em que o trecho começa mais devagar (por exemplo 70% do andamento) e sobe um degrau a cada N voltas, até chegar a 100%. Valores propostos para discussão: ponto de partida de 50% a 90%, degrau de 5% ou 10%, N de 1 a 8 voltas. Ao chegar a 100%, o laço segue nele (ou para, a decidir).

### O que já existia (conferido no código, 2026-12-07, ANTES da implementação)
- **O andamento é aplicado reagendando as notas, não por `playbackRate`:** `Sintetizador.tocar` (`sintetizador.ts`) converte batidas em segundos com `seg = 60 / andamento`, para o sintetizado e para o gravado. Mudar o andamento **não muda o tom nem o timbre** dos gravados.
- **Mudar o andamento hoje é `reagendar`** (`reproducaoAgenda.svelte.ts`): cala tudo e agenda de novo, com `ATRASO_INICIAL` de 0,1 s mais os `await` do áudio. É o vazio que o comentário de `reproducaoLaco.ts` recusa na emenda do laço.
- **O laço agenda à frente, num andamento só:** `primeiroBloco` monta `n` voltas (`voltasPorBloco`: no mínimo 2 e pelo menos 120 s, `BLOCO_S`) e `seguirLaco` (`reproducaoEstado.svelte.ts`) acrescenta **o mesmo `l.bloco`** com `sint.acrescentar` quando falta menos de 60 s (`FOLGA_S`). Tudo vai na mesma `Cena`, com um `seg` só.
- **A dobra do tempo supõe voltas iguais:** `noHino`, `dobrarNoLaco` e `voltaNoLaco` usam uma largura fixa `L = b − a`. A barra, o karaokê, a partitura, a pausa e o reagendar leem a posição por `noHino`.
- **As voltas já são contadas** (`motor.laco.volta`, a cada tique). Mas, ao pausar e continuar com algo mudado, ou ao buscar dentro do trecho, `reagendar` recalcula a volta por `voltaNoLaco(batida)` com a batida já dobrada, e ela volta a 0. Hoje isso não importa. No modo progressivo, voltaria ao degrau inicial.

### Perguntas em aberto
1. ~~Degrau por voltas ou por tempo?~~ **Por voltas:** o motor já conta voltas; por tempo, o degrau cairia no meio de uma volta.
2. ~~Ao chegar a 100%, repete nele para sempre (como o laço de hoje, que nunca para sozinho) ou para? Decisão do responsável.~~ **Segue repetindo em 100%.**
3. ~~Muda sem estalo nem salto de tom?~~ **Tom: sim, não muda** (sem `playbackRate`). **Sem estalo: sim, desde que as voltas lentas sejam montadas já esticadas dentro do bloco** (ver abaixo). Reagendar a cada degrau deixaria o vazio de ~0,1 s.
4. ~~**Referência dos 100%:** o laço agenda com `cfg.andamento`, o andamento **escolhido** no controle, e não o do hino. É a referência natural: quem baixou para 80 bpm começa em 56 (70%). Falta decidir se o degrau inicial respeita o mínimo do controle (`ANDAMENTO_MIN` = 40 bpm; 50% de 60 bpm daria 30).~~ **O andamento escolhido; o degrau inicial nunca fica abaixo de 40 bpm.**
5. ~~**Nova:** os parâmetros (partida, degrau, N) ficam lembrados como preferência? O laço em si não é lembrado.~~ **Não ficam lembrados na primeira versão.**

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

---

## I-68 — Contagem antes de tocar ("1, 2, 3, 4") e clique opcional durante o hino

- **Status:** anotada; **conferida com o código em 2026-12-07: sem código no player.** O metrônomo (I-20, feito) existe, mas à parte, com o seu próprio áudio, e **hoje não pode tocar junto do hino, de propósito** (regra "um som de cada vez"). Não há contagem de entrada em lugar nenhum: o `contagem.ts` é outra coisa.
- **Origem:** proposta de Claude em 2026-12-07, aprovada pelo responsável para rascunho.
- **Prioridade:** a definir

### O problema
Quem canta ou toca junto com o hino não tem tempo de entrar: o som começa 0,1 s depois do toque (`ATRASO_INICIAL` em `sintetizador.ts`). Quem quer o clique no andamento do hino precisa abrir a aba Metrônomo e acertar o bpm à mão, e ligar o metrônomo **para o hino**.

### O que se deseja
1. Uma **contagem** opcional antes de começar (por exemplo um compasso, no andamento escolhido do hino, ao apertar tocar).
2. Um **clique** opcional durante o hino, no andamento e na fórmula de compasso do hino.

### O que já existe (conferido no código, 2026-12-07)
- **Metrônomo (I-20):** aba própria (`PainelMetronomo.svelte`), núcleo em `metronomo.ts` (com `metronomoAgenda`, `metronomoAgendador`, `metronomoClique`, `metronomoVigia`), no padrão "A Tale of Two Clocks". Tem de 30 a 240 bpm, compassos 2, 3, 4, 6, 9 e 12, "por tempo" nos compostos e acento forte, médio ou fraco (`perfilDoClique`). Segue com a tela bloqueada pelo serviço Kotlin, com notificação e lista de recentes. **Usa o seu próprio `AudioContext`**: o comentário em `metronomo.ts` explica que o do sintetizador é privado e que a pausa do hino é `suspend()`, que calaria o clique.
- **"Um som de cada vez":** em `+layout.svelte`, um hino que começa a tocar cala o metrônomo, e o metrônomo que liga com um hino pausado para o hino. `PainelMetronomo.alternar` e `GravarComMetronomo.svelte` chamam `reproducao.parar()`. Ligar o metrônomo também desfaz o laço (I-16). A regra está registrada em `archive/ideia-tocar-e-gravar.md`.
- **`contagem.ts` não é contagem de entrada:** é o temporizador do tom do Afinador (I-13), em segundos, com `setInterval`, que para o tom sozinho.
- **`ControleAndamento.svelte`** é só o controle −5 −1 +1 +5, o mesmo no player e no metrônomo. Não existe "metrônomo no andamento deste hino".
- **O hinário não traz a fórmula de compasso:** só `compassos` (opcional; onde cada compasso começa, em batidas, por parte; FORMATO.md). As batidas são **semínimas**, então num 6/8 o compasso tem 3 batidas, e um clique por batida marcaria semínimas, não as duas colcheias pontuadas. O conversor **lê** o `TimeSig` (`sigN`/`sigD`, em `tools/mscx2json/src/leitura.rs`) para medir os compassos, mas não o escreve no JSON.
- **O app não tem nenhum som de voz falada:** uma contagem falada pediria gravar "1, 2, 3, 4" em português, inglês e espanhol.

### Perguntas em aberto
1. ~~Falada, clique ou os dois?~~ **Só clique** (o timbre do metrônomo, `soarClique`). Falada pediria sons novos em 3 idiomas.
2. Quantos tempos? Proposta: **um compasso**, tirado de `compassos` (com anacruse, só os tempos que faltam até ela entrar); sem `compassos`, 4 batidas. A decidir.
3. ~~Vale ao retomar da pausa e a cada volta do laço?~~ **No laço, nunca**: quebraria a emenda exata da I-16. **Ao continuar da pausa, não na primeira versão**: `continuar` só retoma o relógio (`sint.continuar`, sem reagendar), e contar ali obrigaria a reagendar. Só ao tocar do começo (ou uma parte).
4. O clique acompanha mudanças de andamento? **Sim, se for agendado como uma voz do hino** (ver abaixo): o andamento só muda na pausa, e o `reagendar` refaz tudo. Mudança de compasso no meio do hino só com a fórmula emitida por compasso pelo conversor (rara nos hinos; a conferir).
5. **Nova:** o clique durante o hino quebra a regra "um som de cada vez"? Não, se for do **player** (o mesmo som do hino) e não do metrônomo, que continua exclusivo como hoje.

### Impacto técnico (conferido no código)
- **No mesmo relógio do hino, não no do metrônomo:** são dois `AudioContext`, com relógios e `outputLatency` próprios. Juntar os dois desalinharia. Contagem e clique vão no contexto do sintetizador.
- **Contagem:** em `Sintetizador.tocar`, quando pedida, empurrar `inicio` em N × `seg` e agendar N cliques antes dele, registrados em `fontes` para que Parar os cale (`calarFontes`). Como `decorrido()` já trava em 0 antes de `inicio` (`sintetizadorContexto.ts`), a barra e o karaokê ficam parados em 0 durante a contagem sem mudar nada neles. Pausar no meio da contagem congela o relógio, como hoje.
- **Clique durante o hino:** o mais barato é uma **voz extra de cliques**, montada a partir de `compassos` (o 1º tempo de cada compasso forte) e agendada junto das notas, com ganho próprio (volume ao vivo, como as vozes). Ela herda andamento, pausa, busca, `reagendar` e **o laço** (`vozesEmLaco` repete todas as vozes) sem código próprio. Custo: um oscilador por clique (~360 num hino de 4 min a 90 bpm), pouco perto das notas, que já são agendadas de uma vez (LEVE-04). Nas pausas entre as partes do "hino todo" não há clique.
- **Fórmula de compasso:** para acertar 6/8, 9/8 e 12/8, o conversor passa a escrever a fórmula (`sigN`/`sigD`) no hinário. Isso muda o FORMATO e exige regerar o hinário. Sem ela, os compostos ficam errados.
- **Tela apagada:** melhor que o metrônomo. Tudo vai agendado à frente, sem vigia nem temporizador, e o serviço do hino (I-22) já cobre.
- **Modo leve:** custo pequeno (um oscilador curto por batida).
- **Gravar com o hino:** sem fone, o clique entra na gravação junto com o hino (a mesma regra de hoje). O contexto da gravação (I-38) deveria registrar "com clique".
- **Mais barato, se bastar:** um botão no metrônomo "usar o andamento deste hino" (`cfg.andamento`) atende quem ensaia **sem** o hino, sem mexer no player.
- **Sem duplicação** com ideia aberta; reaproveita o timbre da I-20 e convive com o laço da I-16.

### Critérios de aceitação (propostos)
- Com a contagem ligada, o hino entra exatamente no tempo seguinte à contagem (mesmo relógio). A barra fica em 0 durante a contagem, e Parar no meio cala tudo.
- A contagem nunca soa na emenda do laço nem ao continuar da pausa.
- O clique durante o hino fica alinhado às notas, inclusive depois de mudar o andamento, de buscar na barra e dentro do laço, com o 1º tempo de cada compasso forte e os compostos marcados certo.
- O metrônomo da aba continua exclusivo como hoje.
- Desligados, o player toca como hoje (inclusive o atraso inicial).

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
