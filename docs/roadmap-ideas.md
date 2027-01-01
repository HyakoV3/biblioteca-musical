# Ideias e pedidos para o futuro

Este arquivo guarda ideias, reclamações e pedidos que ainda **não** entraram no plano das etapas
([`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md)). Ele existe para nada se perder. Uma ideia só vira
trabalho depois de ser avaliada e priorizada.

Como usar: cada ideia tem um código (`I-01`, `I-02`…), a origem, o problema, o que se deseja e as perguntas
em aberto. Ao implementar, mude o status e aponte para a etapa ou o commit.

Status possíveis: **anotada** · **em análise** · **planejada** · **feita** · **descartada**.

**Conferido com o código e com as PRs em 2026-12-06** (auditoria de todas as ideias, repetida ideia por ideia: nenhuma das abertas está inteira feita): as ideias abaixo são as que seguem **abertas ou em parte**: **em parte** I-30 e I-62 (esta, "em andamento"); **só anotadas, sem código** I-23, I-59, I-60 e I-68 (contagem e clique no player; o metrônomo da I-20 existe à parte) (I-68 conferida com o código em 2026-12-07); **em análise** I-63 e I-64 (levantamento de domínio público; card completo em [`ideia-dominio-publico.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/ideia-dominio-publico.md)) e I-44 (pesquisada em 2026-12-07, sem tradução provada: nenhum dos 5 hinos do exemplo fechou a prova de domínio público, e ele segue no idioma original). As que estavam feitas (I-25, I-27, I-29, I-31, I-32, I-34, I-35, I-37, I-38, I-39, I-40, I-41, I-42, I-43, I-46, I-47, I-48, I-49, I-50, I-53, I-54, I-55, I-56, I-57 e I-58) estão em [`roadmap-implementadas.md`](roadmap-implementadas.md) (índice; as ideias em `implementadas/ideias.md`). A I-18 (pular uma parte inteira no miniplayer e no player), a I-16 (repetir um trecho em laço, motor e tela), a I-45 (partituras do exemplo comprimidas no binário, APK universal 1,3 MiB menor), a I-51 (intensidade interna dos filtros de ruído, o mecanismo) e a I-65 (Ajustes com um assunto por cartão) foram feitas em 2026-12-07 e também estão em [`implementadas/ideias.md`](implementadas/ideias.md); a I-16, a I-18, a I-51 e a I-65 foram conferidas no aparelho em 2026-12-08. A I-52 (revisar o Python de `tools/` com o Tezcat) foi concluída em 2026-12-08 (0 FAIL e 0 WARN no perfil strict, PRs #615 a #635) e também está lá. A I-67 ("Só a minha voz": atalho no player para pôr uma voz à frente ou tirá-la, lembrado por hino) foi feita em 2026-12-08 e também está lá. A I-61 (afinador com o instrumento nas 12 tonalidades), a I-66 (laço com velocidade progressiva), a I-69 (qualidade do som em 4 níveis) e a I-70 (CI/CD mais rápido, em parte; o resto em `roadmap-pendencias.md`) foram feitas em 2026-12-17 e também estão lá. A I-36 nunca foi criada (aparece só como "futura" em `archive/ideia-detectar-nota-tocada.md`).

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
mestre), `tools/analisar-timbres.py` (a medição) e `docs/pacotes.md` (o registro da calibração). **Sem mudança no pacote de sons** se a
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
  - [`ccb-hinario-5-do`](https://github.com/eneiasramos/ccb-hinario-5-do) (Dó; o único que os docs já citavam, "todos os direitos reservados", sem licença; ver `docs/pacotes.md`)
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
- **Partituras dos 480 hinos conferidas no app (2026-11-19):** zip único `partituras-480.zip` (480 partituras, todas com paisagem, 18,7 MiB, SHA-256 `7e761027…`, fora do Git) montado com `tools/montar-pacote.py` das 16 pastas de lote. Pelo teste `conteudo_real` (leitor e `svg::limpar` do app, ver `docs/pacotes.md`): **o hinário de 480 hinos foi lido, 480 partituras importadas, 0 recusadas, todas lidas de volta (retrato e paisagem)**. **Não testado:** num celular (22 MB de zip viram ~29 MB de texto na ponte do Tauri) nem a divisão em faixas de 100; **não publicado** (sem acesso ao servidor e sem a autorização do Enéias).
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
> conferência de um advogado. Regra usada (a mesma de [`ideia-dominio-publico.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/ideia-dominio-publico.md), card da I-64, que este levantamento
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
- **Card completo:** [`ideia-dominio-publico.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/ideia-dominio-publico.md) (longo, por isso fica em arquivo próprio; quando a ideia for concluída vai para `archive/`).

**Conclusão em uma linha:** a Harpa Cristã **não** está em domínio público como coleção (cerca de 40% das letras são de Paulo Leivas Macalão, morto em 1982, e a CPAD reivindica os direitos); os Hinários 1 a 4 da CCB têm digitalizações, mas **sem transcrição digital em 4 vozes** e com prova de domínio público incompleta. O caminho mais seguro e barato são pacotes de **"hinos clássicos em português"** com letras de tradutores mortos até 1955 (Wright, Kalley, Rocha, Ginsburg, von Hafe) e música de edições livres (Open Hymnal, hymnary.org, corais de Bach em CC0), sem usar os nomes "Harpa Cristã" ou "CCB".

**Recomendação:** pacote-piloto de 5 a 11 hinos com letra de H. M. Wright e melodia de compositor morto antes de 1955, com o texto de edição antiga datada; em paralelo, completar a **I-44** com "Castelo Forte" e "Noite Feliz".

**Adendo de 2026-12-18 (triagem das melodias da Harpa):** 30 hinos triados (19 com confiança alta na melodia), estimativa de 200 a 250 hinos com fonte livre provável. Cruzada com o piloto, a melodia livre e a letra de Wright coincidem em **15, 19, 27 e 33**, e a triagem achou dois candidatos novos, **41 e 55** (tradução de Wright). Detalhes e limites no card completo.

**Relação com outras ideias:** **I-30** (os Hinários 1 a 4 seguem sem fonte editável), **I-44** (traz a data de morte de von Hafe e a autoria de "Noite Feliz") e **I-63** (entrega o "primeiro passo" da revisão: a lista de hinos da Harpa com tradutor identificado).

**Este levantamento não é parecer jurídico.** As regras de direitos e as linhas "a confirmar" ou "não verificado" estão no card completo.

---

## I-68 — Contagem antes de tocar ("1, 2, 3, 4") e clique opcional durante o hino

- **Status:** **primeira etapa feita em 2026-12-19 (só a contagem de entrada, desligada por padrão; interruptor em "Andamento e Tom" do Ouvir).** **Etapa 2 (2026-12-19): o clique durante o hino, só para compassos simples** (voz extra de cliques montada de `compassos`; herda andamento, busca e laço; interruptor "Clique durante o hino"). **Etapa 3 (2026-12-20): feita no código** (o conversor escreve `formula` e o app a lê; o clique e a contagem tratam 6/8, 9/8 e 12/8 como tempos de semínima pontuada). **Falta regerar e republicar o hinário nos pacotes** para os compostos valerem de fato. Antes disso: anotada; **conferida com o código em 2026-12-07: sem código no player.** O metrônomo (I-20, feito) existe, mas à parte, com o seu próprio áudio, e **hoje não pode tocar junto do hino, de propósito** (regra "um som de cada vez"). Não há contagem de entrada em lugar nenhum: o `contagem.ts` é outra coisa.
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
- **Fórmula de compasso (feito, etapa 3):** o conversor escreve `formula` (`[n, d]`) no hinário, documentada no FORMATO.md. Falta regerar o hinário. Sem ela, os compostos seguem em tempos de semínima.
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

## I-71 — Configuração inicial: instrumento, tom das partituras e idioma, com o conteúdo certo já baixado

- **Status:** **em andamento (2026-12-19).** Feito: o idioma "Automático" e o inglês como reserva (#707); a **tela de primeiro uso em 3 passos** (tom em que lê, voz, baixar hinário e partituras desse tom, com o total), no lugar do `AvisoHinario` (**2026-12-21: o 3º passo deixou de ter "Baixar tudo"**: virou a pergunta "Quer baixar conteúdo?", com o hinário e as partituras do tom em itens separados, cada um com o seu botão e nenhum marcado, e "Agora não, explorar com os hinos de exemplo"; decidido pelo responsável por causa dos direitos do hinário completo, ainda em análise); o cartão **"Meu tom e minha voz"** em Ajustes; o padrão de voz do "Só a minha voz" (`prefs.solo-padrao`). **A pergunta é pelo TOM** (com os instrumentos de exemplo que o app já lista em `partituras.instr.*`), **não pelo instrumento**: a tabela instrumento → tom segue aberta, depende de um músico. **Atualização (2026-12-20):** o tom do instrumento no Afinador já aberto passa a acompanhar a mudança feita em Ajustes ("Meu tom e minha voz") sem reabrir a aba (`aoSalvarInstrumento` em `afinadorInstrumento.ts`, assinado por `QualNota.svelte`), e `reaplicarPadraoDeVoz` tem Vitest (`tests/reproducao-padrao-de-voz.test.ts`). **Segue aberto:** a tabela instrumento → tom (precisa de um músico) e conferir no aparelho (TalkBack, teclado físico, fonte grande).
- **Origem:** sugestão de uma pessoa que usa o app, trazida pelo responsável em 2026-12-18 (texto original: uma tela inicial de configuração pedindo nome, instrumento e idioma, para o app já se adaptar).
- **Prioridade:** a definir

### O problema
Hoje quem instala o app cai na lista de hinos e precisa descobrir sozinho, em Ajustes, que existem partituras por instrumento, que elas são baixadas à parte (um pacote por tom) e que o tom do seu instrumento é diferente do Dó. Um trompetista (Si♭) ou um saxofonista alto (Mi♭) que não faz esse caminho vê a partitura em Dó ou não vê partitura nenhuma, e acha que o app não serve. Quem toca instrumento transpositor também tem uma dúvida real: tocar pela versão em Dó (como o hinário original) ou pela já transposta.

### O que se deseja
1. Uma **tela de primeiro uso**, curta e que se pode pular, que pergunta:
   - **o instrumento** que a pessoa toca (e se toca mais de um);
   - para instrumento **transpositor** (Si♭, Mi♭, Fá), **qual versão prefere**: a do instrumento, já transposta, ou a original em Dó;
   - **qual voz** a pessoa canta ou toca (Soprano, Contralto, Tenor ou Baixo), que preenche o "Só a minha voz" (ver o adendo abaixo);
   - o **idioma** (já vem do celular; só confirma).
2. Com a resposta, o app **escolhe o tom das partituras** (Dó, Ré, Mi♭, Fá, Sol, Lá ou Si♭) e **baixa só esse pacote** (com aviso do tamanho, e só com a pessoa concordando), em vez de pedir que ela procure em Ajustes.
3. **Continuar possível baixar os outros tons** quando precisar (o que já existe em Ajustes → Conteúdo).
4. Tudo **revisável depois** em Ajustes (um único lugar, "Meu instrumento").
5. **Idioma (decidido pelo responsável em 2026-12-18):** a tela inicial já vem no idioma do celular (português, espanhol ou inglês). **Se o celular não trouxer nenhum desses, assume inglês.** Hoje o app cai em português nesse caso (`inicial()` em `i18n/index.svelte.ts`); a mudança para inglês entra na PR 2 do plano. (A primeira versão do rascunho dizia que "Automático" já existia, o que não é verdade, ver a correção 2.) No futuro, quando houver hinos com letra em mais de um idioma, cada hino poderia aparecer no idioma escolhido (isso depende de conteúdo novo, ver "Perguntas em aberto").

### O que já existe (a conferir com o código na revisão)
- **Partituras por tom (I-53, I-54, feitas):** um pacote por tom (Dó, Ré, Mi♭, Fá, Sol, Lá e Si♭), escolha múltipla com interruptores em Ajustes → Conteúdo e um botão único que baixa e atualiza; botões na aba Partitura trocam o tom sem sair do hino (`src/lib/partituras/`).
- **Afinador, "Meu instrumento":** tonalidade do instrumento entre as 12, para mostrar a nota que se lê em instrumentos transpositores.
- **Idioma:** pt, es e en, com "Automático" que segue o aparelho; "Notas e oitavas" também segue o idioma.
- **Hinário e sons:** pacotes baixados de Ajustes → Conteúdo; atualização pelo índice remoto (I-25).
- **Não existe** nenhuma tela de primeiro uso nem preferência "meu instrumento" que o app inteiro use (a do Afinador é só dele).

### Perguntas em aberto
1. **Nome:** para quê? O app não tem conta e não coleta dados; um nome só serviria para uma saudação, e pedir nome pode passar a impressão errada. Proposta: **não pedir nome** (ou deixar totalmente opcional e só local).
2. **Instrumento para tom:** qual a tabela? Proposta inicial: Si♭ (trompete, clarinete, sax tenor e soprano, bombardino/barítono em Si♭ lido em clave de sol), Mi♭ (sax alto, sax barítono, requinta), Fá (trompa), Dó (flauta, violino, viola, violoncelo, teclado, violão, voz, trombone, tuba, outros). **A confirmar com músicos** (trombone e tuba em Dó ou em clave de fá?).
3. **Instrumento transpositor: pergunta ou padrão?** A pessoa escolhe "tocar pela versão em Dó" ou "pela transposta" (o texto original diz que alguns preferem Dó). Onde fica guardado e como se troca depois?
4. **Baixar sozinho ou perguntar?** Um tom são 480 hinos (tamanho a medir; ver `pacotes.md`). Proposta: mostrar o tamanho e baixar só com um toque, e sugerir Wi-Fi (o app não avisa de dados móveis hoje).
5. **Quem toca mais de um instrumento** (a escolha múltipla já existe em Ajustes): a primeira tela aceita vários?
6. **E o conteúdo do hinário e dos sons?** O primeiro uso também deveria oferecer baixá-los? Hoje o app público tem só o pacote de exemplo; o que o usuário da loja recebe e baixa precisa ser conferido antes de desenhar o fluxo.
7. **Idioma por hino:** o texto original fala em exibir cada hino no idioma escolhido. Isso exige **letras em mais de um idioma no pacote**, que hoje não existem (o idioma da interface não traduz a letra). Fica **fora do escopo** desta ideia, como gancho para uma ideia futura de conteúdo.
8. **Pode pular?** Sim, e quem pular vê o app como hoje; a tela pode ser reaberta em Ajustes. Quem já usa o app (atualização) vê a tela uma vez, ou nunca?
9. **Acessibilidade:** a tela precisa funcionar com TalkBack, teclado físico e fonte grande, como as modais do app.

### Impacto técnico (hipóteses)
- Uma **rota ou modal de primeiro uso**, mostrada uma vez (preferência `prefs.primeiro-uso`), reaproveitando os componentes do app (Segmentado, caixa-modal, interruptores).
- Uma **preferência de instrumento** guardada em um lugar só e lida pelo Afinador, pela Partitura e por Ajustes → Conteúdo (hoje o Afinador tem a sua).
- Uma **tabela instrumento para tom**, testada, com a versão em Dó como opção.
- **Reuso do que baixa partituras** (`partituras/escolha.svelte.ts`, `loja.svelte.ts`), sem lógica nova de download.
- **i18n** nos 3 idiomas, com `verificar-traducoes`.
- **Testes:** lógica da tabela e das preferências em Vitest, a tela em teste de componente, o fluxo em e2e (tela aparece uma vez, pular, baixar o tom).
- Não toca em áudio, nem no FORMATO do hinário; **não pede dado pessoal**.

### Critérios de aceitação (propostos)
- Na primeira abertura aparece a tela, que se pode pular; nas seguintes, não.
- Ao escolher um instrumento transpositor, o app pergunta Dó ou transposto, e o tom resultante bate com a tabela.
- O pacote do tom escolhido baixa com o tamanho informado e só com confirmação; sem internet, o fluxo explica e não trava.
- Tudo o que foi escolhido pode ser mudado depois em um único lugar de Ajustes.
- O app continua funcionando sem nenhuma resposta (quem pula).
- Nada de nome nem outro dado pessoal sai do aparelho.

### Adendo (2026-12-18): a voz da pessoa também vem da tela inicial e preenche o "Só a minha voz"
- **Origem:** o responsável, ao ver a I-71: "esse valor da voz que pegamos na tela inicial pode usar para preencher o esquema destaque, desligado, omitir". A versão anterior da I-71 **não perguntava a voz** (só instrumento, tom e idioma); passa a perguntar.
- **O que se deseja:** a tela inicial também pergunta **"qual voz você canta ou toca?"** (Soprano, Contralto, Tenor ou Baixo; pode pular). A resposta vira o **padrão do "Só a minha voz" (I-67)**: em todo hino novo, a linha `[ Destacar | Desligado | Omitir ]  [ S › ]` já abre com **essa voz escolhida** e o botão da direita mostrando a inicial dela, então um toque em Destacar ou Omitir basta, sem abrir a modal. Quem escolhe só a voz, sem mexer no modo, fica em **Desligado** (o som do hino não muda sozinho); quem quiser pode fixar **Destacar** ou **Omitir** como padrão.
- **O que já existe (I-67):** o solo é guardado por hino em `prefs.solo-por-hino` (até 200 hinos, com o **nome** da voz) e `memoriaInicial` (em `src/lib/soloSeletor.ts`, chamada por `SoMinhaVoz.svelte`) já parte da voz lembrada; sem voz lembrada, Destacar e Omitir abrem a modal. `tipoDaVoz` (`src/lib/instrumentos.ts`) liga o nome da voz a soprano, contralto, tenor ou baixo. Falta só um **padrão global** que valha onde o hino ainda não tem memória própria.
- **Desenho proposto:** uma preferência nova, `prefs.solo-padrao`, com o **tipo** da voz (não o nome, que muda de hino para hino) e o modo opcional (`desligado`, `destacar` ou `omitir`; padrão `desligado`). `memoriaInicial` usa a memória do hino se houver; senão o padrão, achando no hino a voz do mesmo tipo (`tipoDaVoz`); se o hino não tem essa voz (ex.: hino a uma voz só, ou a duas), cai no comportamento de hoje. O que a pessoa fizer num hino continua valendo só nele e vence o padrão. **Em Ajustes**, "Minha voz" fica junto de "Meu instrumento" (mesmo cartão da I-71), com o modo padrão, e dá para limpar.
- **Cuidados:** (1) **não ligar Destacar ou Omitir sozinho** só porque a pessoa disse a voz: dizer "sou tenor" não é pedir os outros a 25% em todo hino; o modo padrão só vale se escolhido de propósito. (2) **O hino de uma voz só** (há hinos assim) não tem o que destacar: a linha nem aparece hoje, e continua assim. (3) **Voz que a pessoa canta pode não ser a do instrumento dela**: não deduzir a voz do instrumento (um trompete pode ler o soprano ou o tenor); perguntar separado. (4) **Em inglês** a contralto aparece como "A" (Alto): a pergunta usa os nomes traduzidos que o app já tem (`voz.*`). (5) Contar na tela de resumo a escolha ("Tenor · Destacar") para a pessoa saber o que ficou.
- **Perguntas em aberto:** o padrão de modo deve ser mesmo `desligado` ou perguntar na tela ("Ouvir só a sua voz? Destacar / Omitir / Depois")? Quem canta duas vozes (ex.: baixo e tenor alternando) escolhe uma só? Vale mostrar a pergunta da voz **antes** do tom das partituras (a voz também ajuda a achar a clave do baixo)?
- **Plano (junta-se aos passos da I-71):** (a) **Passo novo, antes da tela:** `prefs.solo-padrao` com validação e `memoriaInicial` usando o padrão, com Vitest em `soloSeletor` (hino com a voz, sem a voz, de uma voz só, memória do hino vencendo o padrão). (b) A pergunta entra na **tela de primeiro uso** (passo "Qual voz você canta?") e em **Ajustes → "Minha voz"**. (c) e2e: escolher Tenor na tela, abrir um hino a quatro vozes e ver `T ›` e Desligado; tocar em Destacar sem modal; abrir hino sem tenor e ver o comportamento de hoje.
- **Critérios de aceitação (adendo):** sem escolher voz, nada muda. Com "Tenor" e modo Desligado, todo hino com tenor abre com o `T ›` à mostra, **sem alterar o som**, e Destacar ou Omitir agem em um toque. Mudar a voz num hino vale só nele. "Redefinir vozes" continua desligando o atalho do hino, sem apagar o padrão. Nenhum dado sai do aparelho.

### Revisão (Opus 5, 2026-12-18, lendo o código)
**Veredito: VALE A PENA, e é mais barata do que parece.** Quase tudo já existe: download conferido, escolha do tom guardada, tonalidade do instrumento no Afinador e até um modal de primeiro acesso. O trabalho de verdade é **costurar** essas peças num fluxo só e **decidir a tabela instrumento → pacote com um músico**. Estimativa: 5 PRs pequenas (mais uma opcional), umas 4 a 6 sessões; a tabela de instrumentos é o que pode atrasar, porque depende de gente e não de código.

**Correções ao rascunho (conferidas no código):**
1. **Já existe uma tela de primeiro uso.** `AvisoHinario.svelte` (montado em `src/routes/+page.svelte`) é um `<dialog class="caixa-modal">` aberto com `showModal()`. Ele aparece quando o app só tem o pacote de exemplo, há hinário publicado e a pessoa não o dispensou (`deveAvisar` em `src/lib/hinario/aviso.ts`, chave `prefs.hinario_aviso = "dispensado"`). Oferece "Baixar (4,1 MB)" e "Agora não", e o e2e já o testa (`tests/e2e/karaoke.mjs`, bloco "O aviso do primeiro acesso", ~linha 2716). Existem outros dois avisos do mesmo tipo, mas em Ajustes: "app independente" (`prefs.aviso-independente`) e a sugestão do modo Levíssimo (`deveSugerir` em `modoLeve.ts`, com `dispensado`). **A I-71 deve absorver o `AvisoHinario`, não aparecer junto com ele.** Dois modais seguidos seriam piores que nenhum.
2. **O idioma não tem "Automático".** `CartaoIdioma.svelte` é um `<select>` com pt, es e en. Em `i18n/index.svelte.ts` (`inicial()`), o app segue `navigator.language` só **até a pessoa escolher**; a escolha vai para `localStorage["idioma"]` e não há como voltar a seguir o aparelho. "Automático" só existe em "Notas e oitavas" (`notacao.auto`) e no tema (`tema.sistema`).
3. **"Baixar só o pacote do tom" não é possível sozinho: as partituras exigem o hinário instalado.** `baixarPacote` (`partituras/loja.svelte.ts`) sai sem fazer nada se `biblioteca.pacote.exemplo` for verdadeiro, e o Rust recusa com `partituras_sem_hinario`. O fluxo é sempre **hinário (4,1 MB) e depois o tom (~19 a 21 MB)**, um de cada vez (trava única `instalando.ocupado`).
4. **"Meu instrumento" não está em Ajustes.** Fica no cartão "Qual nota é essa?" da aba Afinador (`QualNota.svelte` → `TonalidadeDoInstrumento.svelte`).
5. **Transpositores não são só Si♭, Mi♭ e Fá:** há pacotes de Ré, Sol e Lá também (`TONS` em `partituras/tipos.ts`).
6. **O tamanho não está "a medir":** está no manifesto (abaixo).
7. **O projeto não tem teste de componente que monte o Svelte.** Os testes de "componente" leem o código-fonte (ex.: `tests/botaoInfo.test.ts`). Para a tela, valem Vitest na lógica pura, teste de leitura do fonte e o e2e.

**O que já existe (conferido):**
- **Pacotes por tom:** `src/lib/partituras/manifesto.json` (versão 2), um pacote por tom: `do` 19.594.346 bytes, `re` 20.379.090, `mib-2s` 19.456.045, `fa` 19.285.786, `sol` 19.611.678, `la` 20.965.268, `sib` 19.377.572. Todos estão no `HyakoV3/biblioteca-musical-pacotes` (Releases), com 486 hinos (480 e os coros 1 a 6) em retrato e paisagem. O texto `partituras.explica` avisa "uns 19 MB para baixar e uns 130 MB no aparelho" **por tom**. Hinário: 4.147.052 bytes (`hinario/manifesto.json`). Sons: 26.554.338 bytes (`sons/manifesto.json`). O índice remoto (I-25, `indice/indice.ts`) pode trocar qualquer um sem APK novo (`tomQueVale`).
- **Download e escolha:** `partituras.svelte.ts` tem `marcar(tom)` e `baixarPendentes()` (baixa os marcados um por vez e para no primeiro erro). `loja.svelte.ts` confere tamanho e SHA-256 (`baixar.ts`, `zipConferido`). `versoes.svelte.ts` guarda o SHA-256 instalado por tom (`partituras.versoes`), para o aviso de atualização.
- **Tom preferido já é guardado:** `escolha.svelte.ts`, chaves `partituras.tom` e `partituras.tom.anterior`, num `$state` reativo. `tomAtivo` (`src/lib/partitura.ts`) usa o escolhido **se estiver instalado**, senão o primeiro instalado. **Então dá para gravar o tom na configuração inicial, antes do download:** ele passa a valer sozinho quando o pacote entra.
- **Tonalidade escrita:** `tonalidade.ts` (`tonalidadeNoTom`) usa `armaduras.json` (486 hinos por tom). Conferi a diferença de armadura em relação ao Dó: Si♭ +2, Mi♭ +3, Fá +1, Sol −1, Ré −2, Lá −3, constante em todos os hinos e coerente com a transposição de cada um.
- **Afinador:** `afinadorInstrumento.ts` guarda o deslocamento em semitons (0 a 11) em `prefs.afinador.instrumento` (lê ainda os nomes antigos `concerto`, `si_bemol`, `mi_bemol` e `fa`). `afinadorTransposicao.ts` é puro e testável (`deslocamentoDaTonalidade`, `tonalidadeDoDeslocamento`). **Não é reativo:** `QualNota.svelte` o lê só no `onMount`. Como o painel do Afinador fica sempre montado em `+page.svelte`, uma tela de primeiro uso que grave a chave não muda o Afinador até reabrir o app.
- **De 12 tonalidades para 7 pacotes:** com o deslocamento d, o pacote é: 0 → `do`, 2 → `sib`, 9 → `mib-2s`, 7 → `fa`, 10 → `re`, 5 → `sol`, 3 → `la`. Os outros 5 (Dó♯, Mi, Fá♯, Lá♭ e Si) não têm pacote: ficam no Dó, com um aviso.
- **Ajustes → Conteúdo:** `src/routes/ajustes/+page.svelte`. O cartão `#conteudo` tem hinário, partituras (resumo, "Gerenciar instrumentos…" e "Mostrar partitura em") e sons. Os links `?abrir=hinario` e `?abrir=partituras` abrem o cartão e rolam até a seção; a aba Partitura e o "+" de `TonsDaPartitura.svelte` já os usam.

**Respostas às perguntas em aberto:**
1. **Nome: não pedir.** Não tem uso no app, que não tem conta nem saudação. Pedir passa a impressão de coleta e complica a "Segurança dos dados" da Play sem ganho nenhum. Se a pessoa que sugeriu insistir, a resposta é que o app não guarda nada pessoal.
2. **Tabela: o app já tem duas, e elas não batem.** `partituras.instr.*` (do README do Enéias) e `afinador.lista_*` (I-61) divergem:
   - o **sax tenor** está no Si♭ do Afinador e em nenhum pacote;
   - o **clarone** está no Si♭ do Afinador e no **Lá** das partituras;
   - a **tuba** está no Dó (clave de fá) e no Si♭ (clave de sol) do Afinador, mas no Dó e no **Fá** das partituras;
   - "trompete" e "clarinete" aparecem no Dó **e** no Si♭;
   - a **requinta**, que no Brasil costuma ser a clarineta em Mi♭, está no **Ré** das partituras (o rascunho a pôs no Mi♭).

   **Também conferi a clave da 2ª pauta nos `.mscx` do Enéias** (`transposingClefType`): **Dó, Ré, Lá e Si♭ têm a pauta de baixo em clave de fá; Mi♭, Fá e Sol, em clave de sol oitava abaixo** (daí o nome "Mi♭ 2ª clave de sol"). Consequências:
   - **trombone, tuba e bombardino em clave de fá → Dó** (a pauta de baixo é a deles);
   - **bombardino ou barítono em Si♭ lido em clave de sol, e o sax tenor:** o pacote Si♭ põe tenor e baixo em clave de fá, e nenhum pacote os dá em Si♭ com clave de sol.

   **Decisão de músico:** uma tabela única (instrumento → tom → clave), que substitua as duas listas de i18n, e o que dizer a quem não tem pacote certo.
3. **Dó ou transposta: perguntar, mas guardar uma coisa só.** O que importa é **"em que tom você lê"**, e não o instrumento. Um trompetista que lê em Dó deve ver o Afinador em concerto **e** a partitura em Dó. Proposta: a pergunta grava o deslocamento (`prefs.afinador.instrumento`) e o pacote correspondente (`partituras.tom`) juntos. O nome do instrumento não precisa ser guardado; se for, só como rótulo. Troca-se em Ajustes (ver plano) e na própria aba Partitura (os botões de `TonsDaPartitura` já trocam o tom mostrado).
4. **Baixar perguntando, com o total somado:** "Hinário 4,1 MB + Si♭ 19,4 MB = 23,5 MB para baixar; ocupa ~135 MB". Um botão só, que encadeia `hinario.baixar()` e `partituras.baixarPendentes()`. O app **não detecta dados móveis** (nenhum uso de `navigator.connection` em `src/`), e no iOS isso nem existe. Basta o texto "de preferência no Wi-Fi", sem detecção na primeira versão. Sem rede, o erro já é traduzido (`traduzirErroDoDownload`) e o fluxo pode terminar com "baixe depois em Ajustes".
5. **Mais de um instrumento:** na primeira tela, **um só** (a pergunta fica curta). A escolha múltipla continua em Ajustes → Conteúdo → "Gerenciar instrumentos…", que já existe.
6. **O que o usuário da Play recebe hoje** (`release-e-apk-no-github.md`, `pacotes.md`, `pacote-de-exemplo.md` do repositório de pacotes): o AAB traz **só o pacote de exemplo** (5 hinos de domínio público, com as partituras **em Dó** embutidas, `src-tauri/exemplo/`). Na primeira abertura, o `AvisoHinario` oferece o hinário de 480 hinos e 6 coros (4,1 MB, Release `hinario-7cfb32af` no repositório de pacotes). Partituras (por tom) e sons (26,6 MB) só por Ajustes → Conteúdo. Tudo vem do GitHub (`capabilities/default.json` só permite `biblioteca-musical-pacotes/releases/download/*`). **Resposta:** sim, o primeiro uso deve oferecer **o hinário e o tom juntos** (um não serve sem o outro). Os **sons não**: são opcionais, a síntese já toca, e 26 MB a mais assustam no primeiro contato. **Atenção:** os direitos do hinário da CCB seguem sem registro (`licencas-de-terceiros.md`), e uma tela que empurra o download logo de cara reforça a ligação do app com esse conteúdo na ficha da Play. A decisão é do responsável.
7. **Idioma por hino: fora do escopo, concordo.** A letra não muda com a interface: `FORMATO.md` tem um único `letra` por hino, e `sincronia` aponta posições **dentro dessas linhas**. Existe `titulos` por idioma (só o título) e `hinario.idioma` (marca o idioma do texto para o leitor de tela). Letras em outro idioma pediriam `letras` e `sincronia` por idioma no FORMATO, o conversor `mscx2json` lendo mais de uma linha de letra, a escolha no app e, sobretudo, **tradução com direito confirmado** (I-44 e I-64 mostram o quanto isso custa). Na I-71 cabe só confirmar o idioma da interface. Recomendo um PR pequeno que **adicione "Automático"** ao `CartaoIdioma` (apagar a chave `idioma` volta ao `navigator.language`), para a tela inicial não "congelar" o idioma de quem só aceitou o sugerido. A tela também não deve gravar o idioma se a pessoa não mexer nele.
8. **Pode pular: sim.** **Quem atualiza não vê:** o gatilho deve ser o mesmo do `deveAvisar` (só o exemplo instalado e `prefs.hinario_aviso` não dispensado). Quem já tem o hinário, ou já disse "Agora não", segue como hoje. Ajustes ganha um "Rever configuração inicial".
9. **Acessibilidade:** o `<dialog>` nativo com `showModal()` já prende o foco e fecha com Esc. O `AvisoHinario` trata o `oncancel` como dispensar, e o mesmo serve aqui. As opções devem ser `fieldset`/`legend` com rádios, como em `TonalidadeDoInstrumento.svelte` (o leitor de tela anuncia "1 de 12"). O progresso vai num `role="status"`, como no aviso atual. **Fonte grande:** a `.caixa-modal` tem largura `min(32rem, calc(100% - 2rem))` e altura livre. Com uma lista de instrumentos ela passa da tela: precisa de `max-height: calc(100dvh - 2rem)` e `overflow-y: auto`, ou de passos curtos (um assunto por vez).

**Impacto técnico revisado (arquivos):**
- `src/lib/afinadorInstrumento.ts` → um estado reativo (`$state`, no molde de `partituras/escolha.svelte.ts`) com a mesma chave `prefs.afinador.instrumento`, para não migrar nada. `QualNota.svelte` e `TonalidadeDoInstrumento.svelte` passam a usá-lo.
- `src/lib/afinadorTransposicao.ts` (ou um arquivo novo puro, por exemplo `instrumentoParaTom.ts`): `tomDoDeslocamento(d): Tom | null` e a tabela de instrumentos decidida, com testes.
- `src/lib/AvisoHinario.svelte` → vira `PrimeiroUso.svelte`, ou cresce em passos. `src/lib/hinario/aviso.ts`: o mesmo `deveAvisar`, com cuidado: ele fica falso **assim que o hinário instala**, e hoje isso fecha o diálogo. O modal novo precisa de um estado "em fluxo" que o mantenha aberto até as partituras terminarem.
- `src/lib/partituras/partituras.svelte.ts` (`marcar` e `baixarPendentes`), `escolha.svelte.ts` (`escolhaDoTom.atual = tom` antes do download) e `hinario/hinario.svelte.ts` (`baixar`), reaproveitados sem lógica nova de download.
- `src/routes/ajustes/+page.svelte`: um cartão "Meu instrumento" (ou um bloco no Conteúdo) que edita o mesmo estado do Afinador, e "Rever configuração inicial".
- `src/lib/CartaoIdioma.svelte` e `i18n/index.svelte.ts`: a opção "Automático" (apagar `idioma`).
- `src/lib/i18n/{pt,en,es}.ts`: textos novos e, depois da decisão, a lista única de instrumentos (substitui `afinador.lista_*` e `partituras.instr.*`). `tools/verificar-traducoes.py` confere no CI.
- Testes: `tests/` (Vitest) e `tests/e2e/karaoke.mjs` (o bloco do aviso do primeiro acesso).
- Nada no Rust, no FORMATO, nos manifestos nem no áudio.

**Riscos:**
- **Dois modais ao mesmo tempo** (`AvisoHinario` e o novo), ou o diálogo fechando no meio do fluxo porque `deveAvisar` virou falso.
- **Afinador desatualizado** depois da configuração, se o estado não ficar reativo (o painel não remonta).
- **Espaço:** ~130 MB por tom num Redmi 12C (I-62) é o maior custo da tela. Mostrar o total e deixar claro que dá para remover depois.
- **Dados móveis:** 23 MB ou mais sem aviso de rede. O texto basta na primeira versão; se houver reclamação, ler `navigator.connection` no Android.
- **Tabela errada** gera a pior impressão possível ("o app me deu a partitura errada"). Sem a decisão do músico, é melhor oferecer só os tons (Dó, Si♭, Mi♭…), com os instrumentos como exemplo, do que afirmar "trompete = Si♭".
- **Privacidade:** sem nome, nada sai do aparelho. O instrumento fica só no `localStorage`, como as outras preferências. Não incluí-lo nos relatórios de diagnóstico nem no contexto das gravações.
- **e2e:** o aviso só aparece com `sessionStorage['e2e-exemplo']`, e o resto do e2e roda com o hinário real. Mantendo o mesmo gatilho, os outros blocos não são afetados.
- **iOS:** o mesmo fluxo; nada nativo.

**Plano (cada passo uma PR):**
1. **Estado único do instrumento:** `afinadorInstrumento` reativo (mesma chave), `tomDoDeslocamento` com Vitest (as 12 tonalidades → 7 pacotes ou nenhum) e `QualNota` lendo o estado. Sem mudança visível.
2. **Idioma "Automático"** no `CartaoIdioma` e **inglês como reserva** quando o idioma do aparelho não é pt, es nem en (hoje cai em português; ajustar `inicial()` e o teste) (apaga `idioma`; o resumo mostra "Automático (Português)"), com Vitest em `i18n` e o e2e do idioma. Independente dos outros.
3. **Tabela de instrumentos decidida** (depois da conversa com o músico): uma lista única instrumento → tom → clave em i18n, usada pelo Afinador e por Ajustes no lugar de `afinador.lista_*` e `partituras.instr.*`, com o teste de traduções.
4. **Tela de primeiro uso** no lugar do `AvisoHinario`: passo 1, "Em que tom você lê?" (instrumento ou tom, e Dó/transposta quando couber); passo 2, "Baixar hinário + partituras de X (total, espaço, Wi-Fi)" ou "Agora não"; um passo final com o resultado ou o erro. Grava o deslocamento e o `partituras.tom` e encadeia os downloads. O bloco do e2e passa a cobrir: abre só com o exemplo, pular é lembrado, a escolha grava as duas chaves, não abre com o hinário instalado.
5. **"Meu instrumento" em Ajustes** (o mesmo componente do Afinador, ligado ao mesmo estado) e "Rever configuração inicial". Opcional, no mesmo passo: quando o tom escolhido não está instalado, a aba Partitura troca "Abrir Ajustes" por "Baixar Si♭ (19 MB)".

**Critérios de aceitação (ajustados):**
- Com só o exemplo e sem `prefs.hinario_aviso`, abre **uma** janela (a nova, nunca junto do aviso antigo). Pular grava `dispensado`, e ela não volta. Com o hinário instalado, ela nunca aparece.
- Escolher "Si♭, transposto" grava `prefs.afinador.instrumento = "2"` e `partituras.tom = "sib"`. "Si♭, em Dó" grava `"0"` e `"do"`. O Afinador mostra a nota escrita certa **sem reabrir o app**.
- Uma tonalidade sem pacote (ex.: Mi) avisa que a partitura fica em Dó.
- O botão mostra o total (hinário + tom) e o espaço, baixa o hinário e depois o tom com uma barra só, e a janela não fecha no meio. Sem rede, explica e oferece "baixar depois em Ajustes", sem travar.
- O idioma só é gravado se a pessoa o trocar. Em Ajustes, "Automático" volta a seguir o aparelho.
- O que foi escolhido se muda em Ajustes ("Meu instrumento"), e o Afinador e a Partitura refletem na hora.
- Funciona com TalkBack (título anunciado, rádios em grupo, progresso anunciado), teclado (Tab e Esc) e fonte grande (rola dentro da janela, sem cortar botões).
- Nenhum nome é pedido, e nada sai do aparelho além dos downloads de pacote que já existem.

---

## I-72 — Acervo de domínio público: onde achar, como categorizar e o que já serve ao app

- **Status:** anotada, **pesquisa feita em 2026-12-18** (12 agentes de pesquisa na web, só leitura, nada baixado nem copiado). Sem decisão e sem código.
- **Origem:** o responsável, 2026-12-18: depois da triagem das melodias da Harpa (adendo da [I-64](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/ideia-dominio-publico.md)), "procurar e categorizar músicas antigas que já estão em domínio público" e ver o que há na internet. Complementa a **I-64** (Harpa e CCB) e a **I-63** (biblioteca de várias obras).
- **Prioridade:** a definir.
- **Decisões do responsável (2026-12-20):** (1) aceitar só **PD e CC0**; CC BY pode entrar depois e SA fica fora. (2) Valer **o prazo mais restritivo entre Brasil e EUA**: só entra o que está livre nos dois. (3) **Pacote de uma voz** (cantochão) é aceito, **sujeito a conferir** o player e o leitor. (4) **Harmonização própria em 4 vozes** de melodia livre é aceita, como obra derivada do projeto, registrada na ficha de prova (validar com advogado). (5) **Hino Nacional só em uníssono**. (6) Fazer a **rodada de conferência** antes de qualquer pacote. Pergunta 7 (advogado) segue aberta.
- **Relatórios de apoio:** [`dominio-publico/`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/dominio-publico/README.md) (`01` a `12-*.md`, um por tema, mais a triagem da Harpa), com o índice e **todas as perguntas em aberto** dos agentes reunidas. **Cada fato abaixo é do relatório do tema; o que o agente não conseguiu abrir ou veio de memória está marcado "a conferir".** Não é parecer jurídico.

### O problema
O app só pode distribuir obra com **letra, tradução, melodia, arranjo e edição digital** livres. Hoje só o pacote de exemplo tem essa prova completa. Para crescer (e para a I-63) é preciso saber **onde há música realmente livre, em que formato e em que língua**, e separar o que serve do que é armadilha.

### O que a pesquisa mostrou (síntese dos 12 temas)
1. **A melodia livre é fácil; a letra em português livre é o gargalo.** Em quase todo tema sobra melodia e letra original livres, e falta tradução em português com tradutor morto até 1955. Traduções livres **confirmadas** (uma fonte, em geral o Hymnary.org; óbito a conferir): *Noite Feliz* (Sinzig m. 1952; Entzminger m. 1930), *Adeste Fideles* (Houston m. 1929; em espanhol Cabrera m. 1916), *Hark! The Herald* (Moreton m. 1917), *Joy to the World* (Nelson m. 1937), *Castelo Forte* (von Hafe, 1886) e as de **H. M. Wright** do piloto da I-64. Para outras 26 obras de Natal e Páscoa não se achou tradução livre.
2. **Fontes com licença declarada e conferida (as únicas que servem sem cautela):** **Mutopia** (PD, CC BY e CC BY-SA; 2.124 peças; LilyPond editável), **OpenScore** (CC0; Lieder e quartetos, **não** corais SATB), **DCML `bach_chorales`** (CC0, MuseScore, ~361 a 370 corais; o README avisa de acidentes errados, conferir com a edição do IMSLP), **GregoBase** (CC0, mas só a **transcrição**, não a edição de origem; o Liber Usualis e o Graduale de Solesmes são de 1952/1961), **The Public Domain Song Anthology** (CC0, 348 canções, PDF e XML por canção; links de download não testados) e o **Open Hymnal** (ABC, licença **por hino**: "a maioria é PD, alguns não").
3. **Fontes com licença por edição (conferir peça a peça):** **IMSLP** (a marca "domínio público" costuma valer **só nos EUA**; aceita CC0, CC BY e CC BY-SA em envios novos, NC "deprecated") e **CPDL** (licença padrão tipo GPL, mais PD, CC e "personal"; **"personal" não serve**). **Hymnary.org** libera PDFs marcados PD "para qualquer fim", mas o `robots.txt` limita a raspagem; MusicXML e dumps não foram achados.
4. **Excluir ou evitar:** Kern/Humdrum (370 corais de Bach, **CC BY-NC-SA**), edições Biebricher dos Salmos de Genebra (CC BY-NC-SA), partituras **Funarte 2008**, Musica Brasilis e Presto (têm dono), o *English Hymnal* (Vaughan Williams m. 1958: livre no Brasil só em 2029) e qualquer fonte que só **afirma** "domínio público" sem prova. CC BY-SA e CPDL exigem decisão do responsável (ver "Perguntas").
5. **Quase nada vem em formato editável.** Os acervos antigos (Gospel Hymns 1 a 6, *Hymns A&M*, hinários de Kalley, música brasileira no IMSLP) são **scans em PDF**: exigem **transcrição própria** (a mão ou OMR). O caminho mais barato, que o app já tem, é **LilyPond/Mutopia** (`tools/gerar-exemplo.py`).
6. **Hino Nacional** (corrigido no adendo de 2026-12-22: a lei trata só dele): a **Lei 5.700/1971** (arts. 24, 34, 35, 36) pede canto em uníssono e proíbe arranjo vocal que não seja o de Nepomuceno; **uma harmonização em 4 vozes entra em conflito**. Só a melodia em uníssono parece viável (confirmar com advogado). Isso responde, em parte, à pergunta dos hinos 637 a 640 da Harpa: não harmonizar os cívicos.
7. **Música brasileira de domínio público existe, mas em scan:** Gomes, Nepomuceno, Chiquinha, Nazareth, Sinhô, Gallet (m. 1931), Catulo (m. 1946). O mais aproveitável: as canções populares **harmonizadas por Luciano Gallet para coro misto** (ex.: *Tutú Marambá*), os hinos cívicos (com a ressalva acima) e *Luar do Sertão* (autoria da melodia disputada). **Armadilha:** Noel Rosa com Vadico (m. 1962) fica protegido até 2032.
8. **Hinos de avivamento (1850 a 1930):** foram conferidos no Wikipédia os óbitos de Sankey, Crosby, Bliss, Bradbury, Lowry, Doane, Kirkpatrick, Excell, Gabriel, Hoffman, Sweney, Tindley e Seward, **todos livres no Brasil**. **Armadilhas:** Bennard (m. 1958, livre só em 2029), Lillenas (1959), Brumley (1977), Hine (1989), Gaither (vivo); Rodeheaver morreu em 1955-12-18, no limite.
9. **Folclore brasileiro quase não tem música editável livre.** Há letras (Sílvio Romero, 1883) e melodias isoladas (Mário de Andrade); **cantigas de roda** precisam de **melodia e harmonização próprias** do projeto, ou de arranjador morto até 1955. Armadilhas: *Parabéns a Você* (letra de 1942), *Meu limão meu limoeiro* (Burle), *Cielito Lindo* (Mendoza, m. 1957).
10. **Hinários em português:** o **Internet Archive tem Kalley** (1855 Londres, 1861 e Lisboa 1880), que a I-64 dava como "não localizado"; o **HathiTrust** lista *Psalmos e Hymnos com músicas sacras* (J. G. da Rocha, m. 1947), o melhor indício de **hinário antigo com música**. **Nenhum foi aberto**; ano, edição e vozes estão **a conferir**. O *Cantor Cristão* só tinha música a partir de **1924** (Pitrowsky, m. 1965, protegido); antes, **só letra** (Ginsburg, Entzminger, Bagby e Taylor, livres). Hinários de **Portugal** e católicos antigos: nada achado.
11. **Cantochão** é monofônico e de ritmo livre: serviria a um pacote de **uma voz só**; não se achou tradução livre em português de hino latino, e não se conferiu harmonização SATB livre.
12. **Cálculo realista de custo (estimativa do agente, sem fonte publicada):** ~10 a 20 min por hino a partir de LilyPond com o gerador próprio; 15 a 30 min de MusicXML SATB; 40 a 90 min de OMR ou transcrição manual. **Um pacote de 10 hinos:** 3 a 5 h com fonte digital SATB, 8 a 12 h vindo de OMR. O gargalo real é **a letra (sílabas por nota) e a prova de direitos**, não a música.

### Tema acrescentado: músicas militares (pedido do responsável, 2026-12-20)
- **Ideia:** um pacote de músicas militares (hinos e canções das Forças, marchas, toques), por serem em geral de uso corrente e gratuito.
- **Cuidado:** "gratuito" ou "de uso institucional" **não prova domínio público**. Cada obra tem autor de letra e de música, e a regra é a mesma do resto da I-72: óbito de cada autor (com duas fontes), arranjo, edição e prazo mais restritivo entre Brasil e EUA. Hinos mais novos (século XX avançado) podem estar protegidos; os antigos podem estar livres. **Tudo a conferir**, nada foi pesquisado ainda.
- **Hinos oficiais (Nacional, da Bandeira, da Independência, da República):** **corrigido no adendo de 2026-12-22**: a **Lei 5.700/1971** trata só do Hino Nacional (uníssono, sem harmonização própria, decisão 5 acima); para os outros três não há essa regra pelo texto lido. A conferir se o mesmo vale para os hinos e canções das Forças Armadas e das polícias (provavelmente não, mas é regulamento próprio de cada uma).
- **Formato:** marchas e canções militares costumam ter melodia simples e coro em uníssono, o que combina com o pacote de uma voz (decisão 3), ou com harmonização própria (decisão 4).
- **Próximo passo:** na rodada de conferência, listar as 10 a 15 músicas militares mais conhecidas e ver, uma a uma, autor, óbito, ano e onde há partitura livre. Entra como classe A a E, como as demais.

### Tema acrescentado: hinos nacionais (pedido do responsável, 2026-12-20)
- **Ideia:** um pacote de hinos nacionais (o do Brasil e de outros países).
- **Brasil:** só a melodia em **uníssono**, como na decisão 5 (Lei 5.700/1971, que pede canto em uníssono e proíbe arranjo vocal diferente do de Nepomuceno). Os outros símbolos (Bandeira, Independência, República) **não** seguem a mesma lei (corrigido no adendo de 2026-12-22; confirmar no texto integral).
- **Outros países:** cada um tem lei e prazo próprios. Muitos hinos antigos têm música e letra livres pelo óbito dos autores, mas **letra ou música de autor morto depois de 1955 pode estar protegida** (vários hinos do século XX), e há países que **regulam o uso do hino por lei**. A tradução da letra para português é obra derivada: só serve se o tradutor estiver livre ou se for **tradução própria** (obra nossa, a validar com advogado). Pode ser mais simples manter a letra no idioma original.
- **Regra de entrada:** a mesma da I-72: óbito de cada autor com duas fontes, prazo mais restritivo entre Brasil e EUA, edição datada e licença da edição (PD ou CC0). Nada foi pesquisado ainda; a lista de países fica para a rodada de conferência, começando pelos mais conhecidos.
- **Formato:** hino nacional costuma ser melodia única com coro, o que combina com o pacote de uma voz (decisão 3) e, quando livre e permitido por lei, com harmonização própria (decisão 4). Para o Brasil, uníssono.

### Categorias propostas (para organizar o acervo)
Cada obra recebe uma classe, conforme o que está provado:
- **A. Tudo livre e já pronto:** melodia, harmonização, letra (na língua do pacote) e edição digital livres. Ex.: o pacote de exemplo.
- **B. Melodia e letra original livres, tradução em português livre a localizar** (Natal e Páscoa: 26 obras; corais de Bach com letra alemã).
- **C. Só a melodia livre:** letra nova ou tradução própria do projeto (obra derivada **nossa**, a validar com advogado).
- **D. Letra livre em português, melodia a achar** (as letras antigas do *Cantor Cristão* e de Kalley).
- **E. Não serve:** qualquer componente protegido ou sem prova.
Fontes por **tema:** hino de igreja (clássicos em inglês, avivamento, Bach e luteranos, salmos), calendário cristão (Natal, Páscoa), canto coletivo (folclore, tradicionais, spirituals), cívicos, música brasileira, cantochão.

### Regras de prova (da pesquisa legal, tema 11)
- **Lei 9.610/98:** arts. 41 (70 anos), 43 (anônimas), 45, 46; **tradução, arranjo e coletânea geram direito próprio**; direitos conexos duram 70 anos, então **uma gravação de terceiros pode estar protegida mesmo com a obra livre**.
- **EUA:** o que foi publicado em **1931 entra em 2027-01-01**, 1932 em 2028 (composição e gravação têm prazos separados). **Berne, art. 7(8):** vale a lei do país da proteção, limitada ao prazo do país de origem; para distribuição global usar **o critério mais restritivo** ou **geobloquear por obra**.
- **"Uso livre" declarado por um site é pista, nunca prova.** Creative Commons não se aplica a obra já em domínio público (usar Public Domain Mark ou CC0). **Evitar NC, ND e SA.**
- **Google Play e Apple** exigem conteúdo original ou licenciado e podem pedir prova; **nenhuma lista um documento aceito como prova de domínio público.**
- **Ficha de prova por obra (modelo enxuto, no relatório 11):** campos por componente (letra, tradução, música, harmonização, edição digital), **data de morte com duas fontes**, edição datada usada, licença da edição, data em que cada país libera e data de reavaliação. Vale registrar **antes** de publicar.

### Perguntas em aberto
1. **Licenças aceitas:** só PD e CC0, ou também CC BY (exige crédito na ficha do hino) e CC BY-SA (exige o mesmo para derivados)? Recomendação: **PD e CC0** no começo; CC BY com crédito automático na tela de créditos; **SA fora**.
2. **Regra dos EUA:** vale só a do Brasil (vida + 70) ou também a dos EUA, com **geobloqueio** de obras que ainda estão protegidas lá?
3. **Pacote monofônico e ritmo livre** (cantochão) é aceito pelo app?
4. **Harmonização própria em 4 vozes de melodia livre** (obra derivada nossa) é aceitável, e como registrar a autoria?
5. **Hino Nacional:** só a melodia em uníssono?
6. Vale uma **rodada aberta** de conferência dos itens mais firmes (abrir Kalley/Rocha no Archive e no HathiTrust; IMSLP e BNDigital para as 8 primeiras músicas brasileiras; o ABC do Open Hymnal contra a lista de Natal)?
7. Quando consultar um **advogado de direito autoral** (limiar de originalidade de transcrição e edição crítica; prazo de letra e música de autores diferentes; hinário coletivo; SA e NC num app com anúncios)?

### Ordem sugerida de ataque (a validar)
1. **Os que já têm quase tudo:** *Noite Feliz*, *Adeste Fideles*, *Hark!*, *Joy to the World*, *Castelo Forte* e os 6 do piloto de Wright (15, 19, 27, 33, 41, 55; ver I-64). Conferir a edição datada e o óbito de cada tradutor.
2. **Corais de Bach do DCML (CC0)**, com letra alemã livre; depois procurar tradução livre.
3. **Public Domain Song Anthology (CC0)** e **Mutopia com selo PD**, para canto coletivo.
4. **Gallet e os hinos cívicos** (só uníssono no Nacional), com transcrição própria.
5. Só depois, a **produção em escala** (fluxo do tema 12) e a ajuda de voluntários (a página "Apoie o projeto" da landing já prevê isso).

### Impacto técnico (hipóteses)
- **Nenhum no app agora.** É trabalho de conteúdo e de prova. Se houver pacotes monofônicos, o leitor precisa aceitar **uma voz só** (o player já trata hinos de uma voz; conferir).
- **Ferramentas:** `tools/gerar-exemplo.py` (LilyPond para mscx, JSON e SVG) já existe; falta um **hifenizador em português** para pré-preencher as sílabas e **checagens em music21** (âmbito por voz, duração dos compassos, armadura contra a nota final). Todas as medidas e tempos do fluxo estão no relatório 12 e **não foram testadas**.
- **Ficha de prova** guardada junto de cada pacote (por exemplo em `pacotes/<nome>/prova.json`), sem entrar no app, para a conferência de lojas e de advogado.

### Critérios de aceitação (propostos)
- Cada obra do acervo tem classe (A a E) e ficha de prova preenchida **antes** de entrar num pacote.
- Nada de fonte sem licença declarada conferida (ou "PD" provado por óbito de cada autor, tradutor e arranjador).
- Os itens "a conferir" desta ideia (Kalley/Rocha, ABC do Open Hymnal, DCML, Public Domain Song Anthology, IMSLP) são abertos e confirmados antes de qualquer pacote.
- O responsável decide as perguntas 1 a 5.

### Adendo de 2026-12-22: achados da rodada de conferência (cívicos, tradicionais, fontes abertas e suporte técnico)

Três pesquisas só de leitura (nada baixado nem alterado no repositório; páginas lidas por resumo automático, **nenhum PDF de partitura aberto**): hinos cívicos brasileiros, hinos e canções tradicionais, e o que o app precisa para ter mais de um pacote de hinos. Não é parecer jurídico. Convenção: Brasil = vida + 70 anos contados de 1º de janeiro do ano seguinte ao óbito (Lei 9.610/98, art. 41); EUA = obra publicada até 1930 está livre (1931 entra em 2027-01-01). O que veio de memória do agente, e não de fonte aberta, **não conta como fonte**.

#### 1. Correção: a Lei 5.700/1971 trata só do Hino Nacional
- O texto da lei (planalto.gov.br, lido por resumo) trata **apenas do Hino Nacional** (arts. 6, 24, 25, 30, 34, 39 a 42 e anexos 3 a 7). Não menciona Independência, Bandeira nem República.
- **O uníssono (art. 24, III) e a vedação de arranjo vocal diferente do de Nepomuceno (arts. 6 e 34) valem só para o Hino Nacional.** Isso **corrige** a síntese 6 (que citava os arts. 35 e 36), a frase "seguem a Lei 5.700" do tema militar e a frase "os outros símbolos seguem a mesma lei" do tema hinos nacionais: **não se sustentam** pelo texto lido.
- Para Independência, Bandeira e República não há, até agora, regra legal de uníssono; a harmonização própria segue a decisão 4. **Confirmar no texto integral da lei** (a leitura foi por resumo) e, se possível, no ato que adotou cada hino.

#### 2. Vereditos A/B/C
Legenda: A = pode entrar (prova completa); **A\*** = A com ressalva (a pendência nomeada na própria linha tem de ser fechada, e a ficha de prova preenchida, antes de entrar); B = falta fechar item pequeno e nomeado; C = sem prova (não é prova de proteção, só falta evidência). Todos os "livres" abaixo dependem do rótulo "Public Domain" do IMSLP para a **edição**, que é afirmação do enviador.

**Cívicos brasileiros**

| Obra | Letra (óbito) | Música (óbito) | Edição livre achada (só PDF/scan) | Falta | Veredito |
|---|---|---|---|---|---|
| Hino Nacional | Osório Duque-Estrada, 1927 (2 fontes) | Francisco Manuel da Silva, 1865 (2 fontes); adaptação vocal de Nepomuceno, 1920 (1 fonte + anos no IMSLP) | IMSLP: Almanack do Correio da Manhã 1913; edição de 1922 com a letra oficial; Porto 1893 | Abrir os PDFs de 1913 e 1922 e conferir a melodia e a letra; transcrição própria **em uníssono** | **A\*** |
| Hino da Independência | Evaristo da Veiga, 1837 (1 fonte + anos no IMSLP) | D. Pedro I, 1834 (1 fonte; autoria discutida, há quem dê Marcos Portugal) | IMSLP: Westley 1830; A. Napoleão s.d.; Flores c. 1919; La Rosa 1922 | 2ª fonte do óbito de D. Pedro I; qual letra e quantas estrofes; abrir a edição de 1830 ou a de Napoleão; crédito "música atribuída a" | **B** |
| Hino à Bandeira | Olavo Bilac, 1918 (2 fontes) | Francisco Braga, 1945 (2 fontes no ano; o dia diverge: 04 ou 14/03). Livre no Brasil só desde 2016-01-01 | IMSLP: *O Malho* nº 183, 1906 | Abrir o scan (melodia completa? letra de 1906 é a atual?) | **B** (quase A) |
| Hino da Proclamação da República | Medeiros e Albuquerque, 1934 (2 fontes) | Leopoldo Miguez, 1902 (1 fonte; a 2ª é fraca) | IMSLP: arranjo de Rousseau, Paris, 1899 | 2ª fonte de Miguez; ver se a letra do scan francês é a original; uma página da Funarte credita a letra a Osório Duque-Estrada (provável erro, não resolvido) | **B** |
| Canção do Exército, Cisne Branco (Canção da Marinha), Hino dos Aviadores, Hino do Soldado | autores citados por sites, sem óbito | idem | não procurada | Óbito de cada autor com 2 fontes (Biblioteca Nacional, Cravo Albin, arquivos militares); há disputa de autoria da Canção do Exército noticiada em 1949 | **C** (provisório) |

**Tradicionais (hinos e canções de Natal e de culto)**

| Obra | Original (letra/música) | Português | Espanhol | Veredito por idioma |
|---|---|---|---|---|
| Noite Feliz / Silent Night / Noche de paz | Mohr 1848 (3 fontes), Gruber 1863 (2 fontes) | Sinzig, m. 1952 (livre desde 2023; 1 fonte, falta a edição datada; a versão do hinário luterano é "com adaptações", **não serve**); Entzminger m. 1930 (1 fonte) | Fliedner, 1845-1901 (só Hymnary; um registro diz 1910) | de/en **A\*** (após conferir a harmonização, ver item 4); pt **B**; es **B** |
| Amazing Grace | Newton 1807 (W), Excell 1921; melodia New Britain, 1831 | Borges e Soares: sem datas, presumir protegidos | Morales, m. 1981: livre só em 2052 | en **A**; pt **C**; es **C** |
| Santo, Santo, Santo | Heber 1826 (2ª fonte a fechar), Dykes 1876 | nada achado | Cabrera, 1837-1916 (H + LSB via H) | en **A\*** (2ª fonte de Heber); es **B**; pt **C** |
| Castelo Forte | Lutero 1546, Hedge 1890 | von Hafe, 1886: **sem datas de vida** | Cabrera | en **A**; es **B**; pt **C** |
| Hark! The Herald | Wesley 1788, Mendelssohn 1847, Cummings 1915 | Moreton (óbito só do relatório interno do app) | Fliedner (1901 ou 1910: conflito) | en **A\*** (após conferir a harmonização); pt **B**; es **B** |
| Joy to the World | Watts 1748, Handel 1759, Mason 1872 | J. H. Nelson (óbito só do relatório interno) | Athans, m. 1969: livre só em 2040 | en **A\*** (após conferir a harmonização); pt **B**; es **C** |
| Adeste Fideles | latim anônimo; Wade 1786 (atribuição debatida); Oakeley (óbito não verificado) | nenhum tradutor achado | Cabrera | latim/en **A\*** (falta 2ª fonte de Oakeley); es **B**; pt **C** |
| Abide With Me | Lyte (óbito não verificado), Monk 1889 | J. G. da Rocha, 1888 (óbito só do relatório interno) | Westrup, 1837-1909 (1 fonte) | en **A\*** (fechar o óbito de Lyte); pt **B**; es **B** |
| Rock of Ages | Toplady, Hastings (óbitos não verificados) | não pesquisado | não pesquisado | en **B** |
| Outros no Open Hymnal / Mutopia (First Noel, It Came Upon, O Little Town, Away in a Manger, Once in Royal, Blessed Assurance, It Is Well etc.) | óbitos de letristas não verificados | não avaliado | não avaliado | en **B**; pt/es não avaliados |

O gargalo continua sendo a **tradução em português e em espanhol**: as traduções antigas existem, mas falta a **edição datada** do texto, e as modernas (Morales, Athans, Planas-Belfort, Borges, Soares) estão protegidas. Óbitos ainda sem 2ª fonte: Heber, Lyte, Toplady, Hastings, Oakeley, J. F. Young, Moreton, Nelson, J. G. da Rocha, Westrup, Fliedner, Entzminger, Sinzig, von Hafe, Athans, Cabrera, Brooke.

#### 3. "Parabéns pra você" / Happy Birthday / Cumpleaños feliz
- **Melodia livre** em todos os territórios: "Good Morning to All", de **Mildred J. Hill** (música, m. 1916-06-05) e **Patty Smith Hill** (letra original, m. 1946-05-25), publicada em 1893. No Brasil, 1946 + 70 = livre desde 2017-01-01.
- **Letra em inglês livre nos EUA:** a decisão de 2015 (*Good Morning to You Productions v. Warner/Chappell*) concluiu que a editora não tinha direito sobre a letra, e o acordo de 2016 com a ordem final a declarou em domínio público (a sentença não foi lida).
- **Letra brasileira "Parabéns a você":** de **Bertha Celeste Homem de Mello** (1902-1999), vencedora do concurso de 1942 sob o pseudônimo "Léa Guimarães". **Protegida no Brasil até 2069-12-31 (livre em 2070-01-01).** **NÃO usar** a letra dela **nem os quatro versos acrescentados por Jorge Gambier em 1978** (a herdeira recebe direitos segundo o ECAD; o acréscimo de Gambier tem 1 fonte só). Sites que falam em "domínio público" se referem aos EUA.
- **Letra em espanhol:** **sem autor identificado** nem país de origem; óbito não confirmado; a afirmação de que seria livre desde 1985 vem de uma coluna, sem prova. "Ay, qué noche tan preciosa" (Luis Cruz, m. 2012) é protegida.
- **Edição para o app:** não há SATB no Open Hymnal nem no Mutopia. Caminho: melodia de 1893 (IMSLP, scan) + harmonização própria (decisão 4). O livro CC0 *Public Domain Song Anthology* pode trazer a canção em MusicXML (**não confirmado**; links de download não testados).
- **Vereditos:** inglês **B** (falta só a edição SATB); português **C**, e só entra com letra nova do projeto, sem nada da letra de Bertha ou de Gambier; espanhol **C** (só com letra própria).

#### 4. Fontes abertas confirmadas
- **Open Hymnal** (espelho https://github.com/mzealey/openhymnal, 305 arquivos `.abc`, commit de 2017): **4 vozes (`V:1..4`) com a letra no ritmo (`w:`)**, em ABC editável; cada arquivo diz `copyright: public domain` e cita a edição-fonte datada. Ressalvas: o repositório **não tem arquivo de licença** (o PD é declaração por arquivo; 18 dos 305 não trazem a linha); e em **Silent Night, Hark! e Joy to the World** o campo `S:` cita o hinário *Lutheran Worship* **1982 (protegido)**, embora o campo `C:` cite o arranjo antigo: **comparar a harmonização com a edição antiga antes de entrar**. O site openhymnal.org não foi consultado.
- **Mutopia:** **70 *hymntunes* SATB em LilyPond**, rodapé "placed in the public domain by the typesetter" (Steve Dunlop, 2008/2014, fonte cyberhymnal.org). **Sem letra** (só `Soprano/Alto/Tenor/Bass`) e com harmonizador original desconhecido. Servem para a música; a letra vem do Open Hymnal (`w:`) ou é alinhada à mão. Cinco já estão no app (Ein' Feste Burg, Stille Nacht, Nicaea, New Britain, Ode); úteis e livres do exemplo: Antioch, Adeste Fideles, Eventide, Mendelssohn, The First Noel, Carol, St. Louis, Mueller, Irby, Veni Emmanuel, Greensleeves, Ellacombe, St. Anne, Melita, Blessed Assurance, Ville de Havre, entre outros.
- Nenhuma fonte com MusicXML, LilyPond, MIDI ou MuseScore livre foi achada para os hinos cívicos: só PDF/scan, o que exige transcrição própria (40 a 90 min por hino).
- O Hymnary.org passou a devolver desafio anti-robô ao `curl` (403); só o WebFetch o lê.

#### 5. Edições a evitar
- **Musica Brasilis:** CC BY-SA 4.0 (Hino Nacional 2026, Independência, Bandeira): **SA fica fora** (decisão 1).
- **Funarte 2008** ("Série Hinos do Brasil"): os PDFs trazem "© FUNARTE, 2008", mas o IMSLP marca CC BY 4.0 para o Hino Nacional; o conflito não foi resolvido, então **não usar**.
- Cópia de 1920 na UNESP: licença do item não conferida.

#### 6. Análise técnica: mais de um pacote de hinos
**O app hoje NÃO suporta mais de um pacote de hinos:**
- Há um só `hinario.json` (`hinario.rs`: `carregar`, `importar`, `remover`); importar **substitui** o anterior e o exemplo some.
- `pacote::alinhar` **apaga** as partituras de outro `id` ao importar um hinário diferente.
- O índice remoto (`indice.json`) lê **um só** `hinario.pacote`; as partituras são uma lista **por tom** de um só hinário.
- O hino é identificado só por `numero`; um segundo pacote com "1, 2, 3" colidiria com o hinário (a memória do solo já usa `idDoHinario#numero`, mas gravações, posição e recentes precisam ser conferidas).
- Se alguém apontasse o manifesto atual para um 2º JSON, ele substituiria o hinário e apagaria as partituras de quem já o tem.

**Opções de desenho:**
- **A. Embutir no exemplo** (5 para 15-20 hinos): sem UI nova nem mudança de arquitetura, mas cada hino novo custa ~30 KB comprimidos no zip de partituras (medida do exemplo: 874 KB de SVG viram 151 KB); embutidos no binário de cada arquitetura, 10 SVG chegam a ~0,65 MiB (estimativa do agente, a conferir) e qualquer correção exige APK novo. Atalho: só os PRs 1, 2 e 8 abaixo.
- **B. Pacotes extras baixáveis (recomendada):** arquivo `hinario-extra-<id>.json` ao lado do principal, com os `numero` numa faixa reservada (ex.: 1001 a 1999) para não colidir; o índice ganha o campo **opcional** `pacotes[]` (`versao` continua 1; app antigo ignora o campo, mas também não mostra o pacote; `appMinimo` serve para forçar); a marca das partituras passa a ser por pacote, para o `alinhar` não apagar o de outro.
- **C. Multi-hinário de verdade:** `hinarios/<id>/hinario.json` + `partituras/<id>/<tom>/`, chave composta `(id, numero)` em tudo e seletor de hinário. É a correta a longo prazo (I-63), mas grande: fica para depois.

**Lacunas de ferramenta:**
- `tools/gerar-exemplo.py` é fixo no exemplo (4 vozes SATB, pasta `src-tauri/exemplo/`, id "exemplo"): falta `--fontes`, `--id`, `--nome`, `--saida`, `--idioma`. O parser de LilyPond só entende o subconjunto dos 5 hinos (polifonia, `\repeat`, `\alternative` e quiálteras podem falhar).
- **Não há importador MusicXML** -> `hinario.json` (o caminho possível é MusicXML -> MuseScore 4 CLI -> `mscx2json`, com a letra na 1ª pauta); `.mscz` não é descompactado por nenhum script; ABC depende do `abc2xml` externo; MIDI e OMR só como rascunho.
- **Não há transposição** para os 7 tons (só Dó, como o exemplo, ocultando "Partituras de outros instrumentos"; ou music21/MuseScore CLI; ver I-73).
- **Não há campo de crédito/licença** no formato: o Rust descarta campo desconhecido. Proposta: `creditos` opcional por hino e `licenca`/`fonte` no cabeçalho do hinário, mostrados no hino e na tela de créditos (hoje `licencas-creditos*.ts` só tem o item "Pacote de exemplo").
- Faltam também o hifenizador de sílabas, o relatório por hino (âmbito, saltos, armadura x nota final) e um script único "pacote PD".

**Ordem sugerida (7 a 9 PRs, 3 a 5 dias de código sem contar a pesquisa de direitos):**
1. Parametrizar `gerar-exemplo.py` (`--fontes --id --nome --saida --idioma`) e testes.
2. Fixar o conjunto de obras (8 a 15), fontes, `letras.json` e fichas em `licencas-de-terceiros.md`.
3. Campo opcional de crédito/licença no formato (FORMATO.md, `tipos.rs`, `leitura.rs`, tipos TS).
4. Índice com `pacotes[]` (`indice.ts`, `indice-pacotes.ts`, `montar-indice.py`, testes), sem UI.
5. Rust com vários hinários instalados, faixa de números e marca por pacote; `alinhar` não apaga o de outro.
6. `biblioteca.svelte.ts` e `hinario.svelte.ts` por id; lista em Ajustes > Conteúdo (Baixar/Atualizar/Remover).
7. Primeiro uso (I-71) e `AvisoHinario` com o item dos pacotes de domínio público, desligado por padrão; e2e.
8. Tela de créditos por pacote e textos pt/en/es.
9. Publicação (fora do Git): release `<id>-<sha8>` e atualização do release `indice`.

Riscos: colisão de numeração e chaves por número (gravação errada ligada a hino de outro pacote); Remover um pacote não pode afetar outro (testes); `id` do pacote não pode ser "exemplo" nem o do hinário real; não usar "hinos" sozinho no nome (já é a palavra do hinário principal); o aviso não pode sugerir que o app inteiro é domínio público.

#### 7. Próximos passos e decisões em aberto
1. **Decidir o desenho** (A, B ou C; a recomendação é B, com A como degrau opcional) e se as fontes `.ly` e `letras.json` ficam no Git (`content-pd/<id>/fontes/`) ou fora.
2. **Fechar o que falta dos itens B**, na ordem de menor esforço: Hino Nacional (abrir os PDFs de 1913 e 1922), Bandeira (abrir *O Malho*), Independência (2ª fonte de D. Pedro I), República (2ª fonte de Miguez); e os inglês "A com ressalva" (comparar a harmonização do Open Hymnal com a edição antiga; fechar óbitos de Lyte, Oakeley, Heber).
3. **Ler o texto integral da Lei 5.700** e os atos que adotaram Independência, Bandeira e República (correção do item 1).
4. **Achar as edições datadas das traduções** (Sinzig, Fliedner, Cabrera, Moreton, Westrup, Rocha) e os óbitos de von Hafe e Entzminger; sem isso, pt e es ficam em B ou C.
5. Para "Parabéns pra você": decidir se o projeto escreve **letra própria** em português e em espanhol (obra derivada do projeto, ligada à pergunta 7) e confirmar se o *Public Domain Song Anthology* traz a canção.
6. Resolver o conflito de licença da Funarte 2008 (ou descartá-la de vez).
7. **Não** entrar nenhum item do acervo antes de a ficha de prova estar preenchida (critério de aceitação); a rodada de conferência continua sendo o gargalo (2 a 5 h por pacote de 10 hinos).
8. Perguntas 4, 5 e 7 acima ganham novo peso: a 5 (Hino Nacional só em uníssono) fica **restrita ao Hino Nacional**; a 4 (harmonização própria) passa a valer, sem a vedação legal, para os outros três cívicos.

---

## I-73 — Partitura no tom transposto (a partitura acompanha a transposição do Ouvir)

- **Status:** **anotada**, com prova de conceito **fora do app** (2026-12-21: Verovio em Python, nos 5 hinos do exemplo; nada medido em aparelho).
- **Origem:** pergunta do responsável em 2026-12-20 ("por que não fazemos também a transposição da partitura?"); análise de Claude lendo o código e testando o Verovio.
- **Prioridade:** a definir

### O problema
A transposição do Ouvir (±6 semitons, `TRANSPOSICAO_MAX` em `reproducaoPlano.ts`) só muda o som: `agendamento.ts` soma os semitons à nota MIDI (`midi + cena.opcoes.transposicao`). A partitura é um SVG pronto, desenhado no computador (`tools/gerar-partituras.py`: `.mscx` → MusicXML no MuseScore → SVG no Verovio), e o app só o lê (`ler_partitura`). Quem transpõe o hino +2 continua vendo a partitura no tom original, e **a aba Partitura não avisa** que som e desenho estão em tons diferentes. Quem lê enquanto ouve toca a nota errada.

### O que se deseja
1. Com transposição diferente de 0, a aba Partitura mostrar o hino **no tom que está soando** (somado ao tom do instrumento escolhido), com o mesmo destaque do karaokê.
2. O cabeçalho da partitura dizer a tonalidade **desenhada** (hoje `tonalidadeNoTom` em `partituras/tonalidade.ts` só conhece os 7 tons dos pacotes).
3. Enquanto isso não existir, **pelo menos avisar** na aba Partitura que o som está transposto.

### O que já existe (conferido no código, 2026-12-21)
- **Os 7 pacotes por instrumento (I-53):** Dó, Ré, Mi♭ (2ª clave de sol), Fá, Sol, Lá e Si♭, cada um com ~19 MiB para baixar e ~130 MB no aparelho. Os timemaps de todos conferem com os do Dó, por isso o karaokê funciona em qualquer tom.
- **A conta já existe em parte:** `CLASSE_DO_TOM` (`meuTom.ts`) dá a classe de cada tom (`do` 0, `re` 2, `mib-2s` 3, `fa` 5, `sol` 7, `la` 9, `sib` 10). Quem lê no tom de classe `k` e transpõe `t` semitons precisa da partitura escrita para a classe `(k − t) mod 12`.
- **O gerador já usa o Verovio**, que transpõe (opção `transpose`) e devolve o timemap (`renderToTimemap`). O tempo de cada nota (`data-t`/`data-f`) é posto depois, em Python (`marcar_notas` e `tempos_do_desenho`, em `tools/partituras/`).
- **O SVG é limpo no Rust na instalação** (`src-tauri/src/svg.rs`, `limpar`: lista de permitidos). Um SVG desenhado no aparelho não passaria por ali sem um caminho novo.
- **Retrato e paisagem:** larguras 700 e 1200 do Verovio, e a escolha pela tela (`varianteDaTela`).
- **O app não tem nenhum desenhista de partitura** (nada de Verovio, VexFlow ou OSMD no `package.json`).

### Prova de conceito (2026-12-21, fora do app)
Verovio 6.5.0 (Python), com as opções do gerador (`opcoes_verovio`) mais `transpose`, sobre o MusicXML limpo (`_musicxml_limpo`) dos 5 hinos do exemplo:
- **130 desenhos** (5 hinos × 13 valores de −6 a +6 × retrato e paisagem): todos em **1 página**, com o **mesmo número de compassos** e o **timemap idêntico** ao do tom original.
- **`marcar_notas` marcou o mesmo número de elementos com `data-t`** em 0, ±1 e ±6 (270, 179, 207, 134 e 245 nos hinos 1 a 5).
- **Tempo:** 34 ms em média e 69 ms no pior caso por desenho, **no servidor e em código nativo**. No celular, em WASM, vai ser bem mais lento: **a medir no Redmi 12C**.
- **Enarmonia:** com o **número de semitons** (`"transpose": "2"`), o Verovio nunca passou de 6 acidentes nos 65 casos (Dó −1 virou Si maior, e não Dó♭; Ré +6 virou Lá♭ maior). Com **nome de intervalo** (`"+A4"`), Ré virou Sol♯ maior, com **8 sustenidos**. Usar o número (ou a tônica, `"Ab"`, que também funcionou). Nos empates (6♯ ou 6♭) o Verovio escolhe sozinho: Ré +4 saiu Sol♭ maior.
- **Peso do Verovio no app:** o pacote npm `verovio` 6.5.0 traz o `verovio-module.mjs` com **8,2 MB** (~3,5 MB compactado), com o WASM embutido. Para comparar: o frontend inteiro tem ~1,5 MB.

### Caminhos possíveis (do mais barato ao mais caro)
**A. Só avisar (sem desenhar nada).** Na aba Partitura, com transposição diferente de 0: "A partitura está em Ré maior; o som está +2 semitons (Mi maior)". Custo baixo e útil já, sozinho ou antes de B/C.

**B. Reaproveitar os pacotes já instalados.** Para quem lê em Dó: +2 usa o Si♭, −2 o Ré, +3 o Lá, −3 o Mi♭, +5 o Sol e −5 o Fá. **±1, ±4 e ±6 ficam sem partitura**, e justamente ±1 deve ser o mais usado. O Mi♭, o Fá e o Sol têm a pauta de baixo em clave de sol oitava abaixo, e a oitava escrita pode não bater (a conferir). A pessoa ainda precisaria baixar vários pacotes de ~130 MB. **Não recomendado como solução**: no máximo um atalho para quem já tem os pacotes.

**C. Desenhar no aparelho com o Verovio (WASM).** Recomendado:
1. **Pacote de fontes:** o gerador grava, além dos SVG, o MusicXML limpo de cada hino (ou o MEI que o Verovio exporta, que ele lê sem converter: medir os dois). É um pacote novo e pequeno, com o mesmo fluxo de manifesto, SHA-256 e Release dos outros. O tamanho real dos hinos do Enéias ainda não foi medido (os do exemplo têm 24 a 45 KB por hino).
2. **Verovio sob demanda, num Worker:** carregado com `import()` só quando a transposição for diferente de 0 e a aba Partitura estiver aberta (como o smplr na LEVE-05b). No Worker, o desenho não trava a tela, e **encerrar o Worker solta a memória do WASM**, o gargalo do Redmi 12C (I-62).
3. **Desenho:** `transpose` = semitons da transposição (e, para instrumento transpositor, `t − classe`; ver as perguntas). As mesmas opções de `opcoes_verovio` e a mesma largura da variante.
4. **Tempos do karaokê:** portar `marcar_notas` e `tempos_do_desenho` de Python para TypeScript, com teste de paridade: o desenho em 0 semitom no app tem de sair igual ao SVG publicado. Para isso, fixar **a mesma versão do Verovio** no Python do gerador e no npm.
5. **Limpeza:** passar o SVG desenhado pelo mesmo `svg::limpar` (um comando novo, por exemplo `limpar_svg`), para manter uma lista de permitidos só.
6. **Cabeçalho:** ler a armadura do próprio desenho (o `keySig` do Verovio) em vez de calcular, para o nome nunca divergir do que está na pauta; depois, o nome sai pelas tabelas `MAIOR`/`MENOR` de `tonalidade.ts`.
7. **Cache:** guardar o último desenho por (hino, tom, transposição, variante) em memória; em disco só se a medição pedir.

**D. Gerar os 12 tons prontos.** Sem código novo no app, mas são 12 pacotes de ~19 MiB (~130 MB cada no aparelho), e eles não combinam com o tom do instrumento sem a conta de B. **Não recomendado.**

**E. Verovio nativo no Rust (C++ compilado para as 4 ABIs).** Mais rápido e fora da memória da WebView, mas com build pesado e APK maior por ABI. Só se o WASM do caminho C não couber no Redmi 12C.

**Bônus de C, para depois:** com a fonte de cada hino no aparelho, os 7 pacotes de SVG (~130 MB cada) poderiam ser trocados pelo pacote de fontes mais o desenho na hora. Fica para outra ideia, depois de medir.

### Perguntas em aberto
1. **A partitura acompanha a transposição sempre, ou há um interruptor** ("partitura no tom do som" × "no tom original")? Um organista que acompanha um coro em outro tom pode querer a transposta; quem estuda a leitura do hinário pode querer a original.
2. **Instrumento transpositor:** desenhar da **fonte do próprio tom** (os 7 livros do Enéias, que mantêm claves e oitavas, como a clave de sol oitava abaixo do Mi♭, Fá e Sol), ou só da fonte em **Dó** com `transpose = t − classe` (um pacote de fontes só, mas perde as claves e as escolhas de oitava do transcritor)?
3. **Direitos:** o Enéias autorizou distribuir as partituras. A autorização cobre o **MusicXML/MEI**, que é o arquivo editável, e não só o desenho? Registrar a resposta em `licencas-de-terceiros.md`.
4. **Enarmonia nos empates** (6♯ × 6♭; Fá♯ × Sol♭): aceitar a escolha do Verovio ou fixar uma regra (por exemplo, a grafia mais comum no hinário)? Precisa de um músico.
5. **Formato da fonte:** MusicXML limpo ou MEI? Medir tamanho, tempo de leitura no Verovio e se o MEI preserva tudo o que `marcar_notas` usa (ligaduras de prolongamento e de expressão, anacruse numerada).
6. **Mantém ±6?** Com a partitura acompanhando, ±6 cobre as 12 tonalidades; não há motivo para mudar.

### Impacto técnico (conferido no código, com a prova de conceito)
- **Karaokê:** não muda. Os `compassos` vêm do hinário e o timemap transposto é idêntico; só o SVG muda.
- **Memória (I-62):** o maior risco. O módulo de 8,2 MB é compilado na WebView do aparelho. Medir no Redmi 12C o tempo da primeira carga, o tempo por desenho e a queda da RAM livre (o LEVE-13 já mede), e acrescentar um cenário em `medicoes-redmi-12c.md`. Com o modo leve (LEVE-08) ligado, pode ser preciso desligar o desenho na hora e cair no aviso do caminho A.
- **Segurança:** o MusicXML vem de um pacote baixado (conferido por SHA-256). Mesmo assim, o SVG desenhado passa pelo `svg::limpar`. Quando a CSP for ligada (SEG-001), o `'wasm-unsafe-eval'` já previsto para os filtros de ruído cobre o Verovio.
- **APK:** o Verovio vai num chunk à parte, carregado sob demanda: não pesa na abertura, mas aumenta o APK em ~3,5 MB compactado.
- **Gerador:** uma opção nova em `gerar-partituras.py` (por exemplo `--fontes`) e um `montar-pacote`/manifesto para o pacote de fontes, no molde dos de partituras.
- **Testes:** Vitest da conta tom × transposição (incluindo a tabela do caminho B), da paridade dos tempos (TypeScript × Python no exemplo) e do nome da tonalidade lida do desenho; o e2e abre a aba Partitura com +1 e confere a armadura.
- **Sem duplicação:** complementa a I-71 (o tom em que a pessoa lê) e a I-53 (os pacotes por instrumento); não mexe no sintetizador.

### Critérios de aceitação (propostos)
- Com transposição 0, a partitura é a de hoje (o SVG do pacote), sem carregar o Verovio.
- Com transposição diferente de 0, a aba Partitura mostra o hino no tom que soa (somado ao tom do instrumento), com no máximo 6 acidentes na armadura, e o cabeçalho diz a tonalidade desenhada.
- O destaque do compasso e da nota acompanha o som, como no tom original, inclusive no laço e depois de buscar na barra.
- Trocar a transposição com a aba aberta redesenha sem travar a tela, e o tempo no Redmi 12C fica dentro de um limite a definir depois da medição.
- Sem pacote de fontes (ou se o desenho falhar), a aba mostra a partitura original **com o aviso** do caminho A, nunca a partitura errada sem dizer nada.

---

## I-74 — Divulgação e distribuição do app (onde e como, com as regras conferidas em 2026-12-21)

- **Status:** **anotada** (pesquisa de 2026-12-21 em 2 rodadas, só leitura; nada foi postado, nenhuma conta foi criada).
- **Origem:** pedido do responsável em 2026-12-21 ("achar fóruns, Reddit, Twitter e outros locais para uma publicidade de leve", "divulgar como está ou trazer mais hinos de domínio público?", "algum lugar da CCB"). Análise de Claude com subagentes de pesquisa.
- **Prioridade:** a definir (o responsável quer fazer em breve).

### O problema
O app está na Play (1.3.0, ficha e vídeos atualizados em 2026-12-21) com poucos downloads. Quem instala vê só 5 hinos de domínio público de exemplo e uma oferta de baixar o hinário completo. Falta saber **onde divulgar de leve, sem spam e sem risco de direitos**, e se vale divulgar já ou produzir antes mais conteúdo de domínio público (I-72).

### Resposta curta (recomendação)
**Divulgar de leve agora, só o que é seguro, e produzir em paralelo um pequeno pacote de domínio público.** Esperar o conteúdo ficar pronto custa meses sem dados de retenção e nota, e hoje não há nenhuma obra de domínio público pronta (relatório 14 da I-72). Ângulo seguro: as **ferramentas** (afinador, metrônomo, gravador, contagem e clique), o **karaokê/Só a minha voz com os 5 hinos de domínio público**, o **código aberto** e o **sem anúncios nem rastreadores**. Ser honesto: poucos downloads, 5 hinos de exemplo, hinário completo opcional, projeto independente de uma pessoa, desenvolvido com ajuda de IA (Claude).

### Pré-requisitos e riscos (ler antes de divulgar)
1. **Direitos do hinário completo.** `licencas-de-terceiros.md` registra a autorização do transcritor (2026-11-26) para o hinário e as partituras gerados das transcrições dele; a declaração de 2026-12-02 (direitos "resolvidos", 7 tons) **não está registrada** no documento, e a autorização do transcritor não cobre letras, músicas e edição, que têm titulares próprios (I-72, pergunta 7, advogado, ainda aberta). Risco prático: reclamação de titular ao Google (a conta toda pode sofrer), mais que ação judicial. O aviso "não oficial" não corrige infração. Sugestão: registrar a declaração e a confirmação dos 7 tons em `licencas-de-terceiros.md` antes de divulgação ampla do hinário.
2. **Não citar a CCB nem "Hinário 5"** em post, título, vídeo ou palavra-chave; o nome só aparece no aviso de que o app não é oficial. Não postar em canais oficiais da instituição.
3. **(Atualizado em 2026-12-31: o "Baixar tudo" já saiu, ver a revisão ao fim.) Tela de primeiro uso oferece "Baixar tudo".** Mesmo divulgando só as ferramentas, o usuário chega ao hinário completo em um toque. Decisão de produto do responsável: se a divulgação for ampla, considerar tirar a oferta da tela de primeiro uso e deixar o download em Ajustes até a prova de direitos fechar.
4. **Transparência sobre IA.** Há commits com `Co-Authored-By: Claude` e o workflow de revisão com IA é público. Se alguém perguntar, responder com franqueza. Escrever os posts com voz própria, sem texto gerado em comunidades que proíbem.
5. **Capturas e vídeos** usam só o pacote de exemplo (5 hinos de domínio público): manter assim.

### Reddit (regras via guias de terceiros recentes; reddit.com bloqueado para leitura automática, confiança MÉDIA; o dono deve ler `/about/rules` antes de postar)
- **r/opensource: NÃO.** Desde 2026-10-24 os moderadores proíbem projetos feitos ou usados com IA e exigem 1 ano de projeto, 3 ou mais contribuidores, licença OSI, conta com mais de 1 ano e posts em inglês (3 fontes independentes: ppc.land, Neoteo, Yahoo Tech; mais Tom's Hardware, Help Net Security, Winbuzzer).
- **PODE (a confirmar nas regras):** r/alphaandbetausers (~54 mil, recruta testadores), r/SideProject (~920 mil, mostrar projeto próprio é o uso previsto), r/foss (~67 mil, promoção só de FOSS; o app é MIT).
- **CUIDADO:** r/choir (~10,8 mil, autopromoção restrita, relevante e de boa fé: post de valor, em tom de colega), r/brasil (só fins de semana, assunto fraco), r/musictheory, r/musiceducation, r/organists, r/WorshipLeaders, r/worshipmusic, r/Hymns, r/ChristianMusic, r/fossdroid (regras não lidas).
- **NÃO:** r/WeAreTheMusicMakers, r/musicians, r/androiddev (e texto com cara de LLM é removido), r/brdev (nem open source gratuito), r/androidapps como post próprio (fontes conflitam: conteúdo de desenvolvedor banido ou só na thread semanal).
- Regras gerais: autopromoção de 10% ou menos da atividade; conta nova costuma ser removida (comentar antes); declarar que é o desenvolvedor; responder aos comentários nas primeiras horas; um texto diferente por comunidade, nunca o mesmo texto no mesmo dia; não pedir votos nem usar contas secundárias.
- Calendário sugerido: qua 23/12 r/alphaandbetausers; seg 28/12 r/SideProject; qua 30/12 r/foss; sáb 02/01 r/brasil; seg 04/01 r/choir. O que o dono precisa colar para fechar vereditos: o texto de `/about/rules` de cada alvo, flair e thread semanal fixada.

### Mastodon, Bluesky, YouTube e outras redes (confiança ALTA nos fatos do Mastodon, lidos pela API pública das instâncias)
- **Mastodon:** sem proibição de propaganda em mastodon.social, mastodon.online, floss.social (pede texto alternativo nas imagens) e mastodon.com.br (única em pt confirmada; proíbe repostar de outra rede). **Evitar:** fosstodon.org (proíbe promoção comercial; cadastro só por convite), androiddev.social (sem marcas), mstdn.social, social.tchncs.de. Tags ativas (mastodon.social, 15 a 21/12/2026): #opensource 445-575 usos/dia, #android 157-210, #foss 75-99, #music 130-190; **#hymns, #choir, #hinario quase vazias**: o alcance vem do público FOSS/Android, não de hinos.
- **Bluesky:** diretrizes sem regra de autopromoção (só spam, manipulação e conteúdo comercial sem aviso). Starter packs reais: "Choral Music" (87 membros), "Grupos Corais" (11 contas, pt), Android Dev, Open Source. Entrar em pack alheio exige o criador adicionar.
- **YouTube:** o vídeo de ~59 s serve como Short, nos 3 idiomas. Não se achou canal que resenhe apps para regentes em pt/es (tamanho e contato NÃO verificados).
- **Instagram/TikTok/Threads/LinkedIn/X:** reaproveitar o vídeo vertical em Reels e TikTok; Threads e LinkedIn só se sobrar tempo; X baixa prioridade (efeito de links disputado). Maior parte das fontes são blogs de marketing (confiança MÉDIA).
- **Links com UTM (NÃO usar em comunidades FOSS e de privacidade: ver a lição de 2026-12-31 no registro das postagens; o link limpo é o padrão)** (o app não lê referrer, para manter "sem rastreadores"): `https://play.google.com/store/apps/details?id=app.bibliotecamusical&utm_source=<rede>&utm_medium=social&utm_campaign=lancamento-dez26` e o site com `?utm_source=...`. O Play Console mostra por `utm_source`/`utm_campaign` com o filtro "Ads and referrals". Conferir a métrica atual de aquisição (a "Store listing acquisitions" tem aviso de descontinuação).
- **Calendário de 3 semanas (máx. 3 posts por semana):** semana 1: vídeo de 59 s (Mastodon pt e Short), post de bastidor/código aberto (Mastodon en, #opensource #FOSS); semana 2: "Só a minha voz" (Instagram/Shorts), "Repetir e Acelerar" (Mastodon pt), bastidores técnicos (#androiddev); semana 3: afinador, dica para regentes, pergunta de feedback. Reservas: metrônomo, gravador, convite final com link limpo (sem UTM).
- **12 ideias de post** (reutilizam o vídeo e as capturas; sempre dizer "5 hinos de exemplo, domínio público"): apresentação (vídeo), Só a minha voz, afinador, metrônomo com contagem e clique, gravador (confirmar no app que as gravações ficam locais), Repetir e Acelerar, código aberto (MIT, sem anúncios nem rastreadores), bastidores da letra no ritmo, dica para regentes, Natal com os 5 hinos de exemplo, pedido de feedback, convite final com link limpo (sem UTM). Textos em pt/en/es estão nos relatórios da sessão (resumo no PR/chat de 2026-12-21).
- **Rascunho de post (pt):** "Sou o desenvolvedor do Biblioteca Musical, um app Android gratuito e de código aberto (MIT), sem anúncios nem rastreadores, que ajuda músicos a estudar hinos: letra no ritmo, partitura, tocar cada voz (soprano, contralto, tenor, baixo) com "Só a minha voz", repetir trecho e acelerar, contagem de entrada, afinador, metrônomo e gravador. Hoje traz 5 hinos de domínio público de exemplo; o hinário completo é um download opcional. É um projeto independente. Gostaria de saber o que falta e o que atrapalha." (en equivalente, com o link do site e da Play.)

### Comunidades da CCB (público e não oficial)
- **Nada público e ativo** foi achado em Facebook, Telegram, Discord, Reddit ou fóruns: os grupos existentes são fechados (não indexados). O blog de músicos da CCB está abandonado desde 2009. Os canais oficiais organizam a parte musical (GEM, exames): **não contatar nem postar**.
- **Alvos verificáveis:** criadores de YouTube de hinos (existe uma lista pública de ~50 canais): contato por mensagem/e-mail da aba "Sobre", oferecendo o app como ferramenta e **pedindo feedback**, sem pedir divulgação e sem comentário promocional em vídeo alheio; páginas públicas de Facebook de instrumentistas: só mensagem ao administrador.
- **Melhor caminho:** pedir indicação a músicos conhecidos e perguntar ao administrador de grupos fechados que o responsável já frequente.
- **Mensagem para pedir permissão a um administrador:** "Olá! Sou o desenvolvedor do Biblioteca Musical, um app gratuito e de código aberto para estudo de música (afinador, metrônomo, gravador, letra no ritmo e partitura por tom), sem anúncios. É independente e não oficial. Posso apresentá-lo no grupo com um post curto, pedindo feedback dos músicos? Se preferir que eu não poste, tudo bem. Obrigado!"
- **Concorrentes que mostram a demanda** (números de agregadores, ordem de grandeza): vários apps de Hinário CCB 5 (~100 mil a ~985 mil instalações), Harpa Cristã (1M a 5M+), apps de coral com faixas mixadas (Starify, PartPerfect). Não se achou app Android que junte karaokê por sílaba, partitura por voz, transposição por instrumento, gravador e ferramentas, em código aberto e sem anúncios (busca limitada).

### Diretórios e lojas alternativas
- **IzzyOnDroid: NÃO pedir.** A política oficial diz "We are strongly opposed to apps which are fully or in part created by generative AI tools" e "Vibe-coded apps will be rejected"; o código deve ser livre de saída de LLM (README e changelog gerados por LLM são permitidos); falta de transparência pode virar rejeição. O repositório tem commits com co-autoria de Claude. Só rever se a política mudar.
- **F-Droid: a partir de ~2027-05-14.** A política não menciona IA (há propostas abertas #641 e #699 no GitLab do F-Droid que podem criar uma anti-feature), mas exige "actively developed for at least 6 months in public" (o primeiro commit é de 2026-11-14; há exceções, como "proven users"; consultar team@f-droid.org). Tecnicamente viável: sem dependências do Google/Firebase, androidx e Material apenas; Tauri 2 já tem receitas no fdroiddata; download de dados verificados por SHA-256 não é executável; possível anti-feature NonFreeAssets se as licenças de hinos/partituras baixados não forem livres. Assinatura: quem instalou pela Play (Play App Signing, chave do Google) não atualiza pelo F-Droid; quem instalou o APK do GitHub atualiza (builds reproduzíveis permitem publicar com a assinatura própria; Tauri/Vite podem não ser determinísticos). Esforço estimado (chute): 16 a 35 h.
- **Pasta `fastlane/metadata/android/<pt-BR|en-US|es-419>/`** (título, `short_description.txt` até 80, `full_description.txt`, ícone, capturas, `changelogs/<versionCode>.txt` até 500): não existe; os textos estão em `docs/ficha-da-loja.md`. 2 a 3 h; serve ao F-Droid e a futuras vitrines. Tags `vX.Y.Z`, versionCode legível, remap de caminhos no build.
- **Play Console (1 a 2 h, de graça):** fichas personalizadas (`&listing=<parâmetro>`, até 50) e links com UTM só para a ficha da Play, nunca em post de comunidade FOSS ou de privacidade; experimentos de ficha só com volume (resultado inconclusivo com poucos usuários).
- **awesome-tauri** (**ERRO corrigido em 2026-12-31: não serve; o `contributing.md` diz "Application submissions are not accepted anymore!" e o README não tem seção de apps**; texto antigo: "tem seção de apps; melhor lista para o app"). Listas de apps FOSS Android (ex.: offa/android-foss) pedem 6 meses e link do F-Droid/Izzy: depois.
- **AlternativeTo:** conta verificada e "Suggest new application"; fila longa; recusa apps de nicho em zona cinzenta; listar como alternativa a apps de hinário, afinador e metrônomo; não pagar a revisão prioritária antes de saber se aceita.
- **Hymnary.org:** mensagem curta e neutra ao contato, sem pedir promoção. **ChoralNet:** exige conta; só se houver categoria de ferramentas.
- **Baixa prioridade / evitar:** Show HN (precisa ser testável sem baixar pacotes), Product Hunt (público de startups), APKPure/Uptodown (perda de controle da distribuição), SourceForge, fóruns de piano, servidores genéricos de Discord.

### ASO (ficha da Play), a partir do autocompletar do Google (sem volumes)
- O título "Biblioteca Musical" não tem palavra-chave. O limite do título da Play é 30 caracteres; hipóteses a validar: "Biblioteca Musical: Hinos" (25) ou "Biblioteca Musical - Hinário" (28); textos e termos no adendo da 2ª rodada, ao fim desta ideia.
- Faltam na descrição completa: "soprano, contralto, tenor e baixo", "transpor para Sib, Mib, Fá" / partitura "para órgão, violino, sax e trompete", "afinador de violão", "estudar coral".
- Buscas vistas (pt): "hinario ccb organista", "hinario ccb sib", "hinario ccb mi bemol", "partitura hinos", "hinos para coral 4 vozes", "afinador de violão", "metronomo online"; a demanda mais forte é de hinário CCB (é onde está o risco de direitos: não usar a sigla como palavra-chave).

### Conteúdo de domínio público para ampliar o público (I-72), do mais barato ao mais caro
1. **Hinos cívicos do Brasil** (Nacional, Bandeira, República, Independência; classe A; só 4 hinos; falta a prova: edição datada no IMSLP, segunda fonte para Silva e Miguez, anexos da Lei 5.700; Nacional só em uníssono; Independência só com edição anterior a 1956). **Ver adendo de 2026-12-22:** só o Nacional é A (com ressalva) e só ele exige uníssono; Independência, Bandeira e República estão em B.
2. **Noite Feliz e Natal** (classe B; sazonal, o próximo pico é nov/2027; letra em português precisa de edição datada de Sinzig).
3. **Corais de Bach** (DCML, CC0; 361 arquivos; começar com 10 a 20).
4. **Hinos clássicos em inglês** (Open Hymnal, Gospel Hymns; 4 de 25 caíram em E na amostra).
5. **Hinos clássicos em português** (Wright, Kalley, Rocha; piloto de 5 a 11 hinos; maior valor, mais caro e lento; sem usar "Harpa Cristã" nem "CCB" no nome).
- Sugestão: um primeiro pacote "Hinos e canções de ocasião" (cívicos + Noite Feliz).

### Roteiro de 30 dias sugerido (2026-12-22 a 2027-01-20)
- **Semana 1:** conferir a ficha pública (as imagens e o vídeo ainda apareciam antigos em 2026-12-21), registrar a declaração de direitos, decidir sobre o primeiro uso, usar links limpos, sem UTM, decidir título/descrição com palavras-chave.
- **Semana 2:** divulgação leve em 3 a 5 lugares (Reddit do calendário acima, Mastodon, Shorts), pedindo feedback e avaliações; começar a ficha de prova dos hinos cívicos.
- **Semana 3:** olhar retenção D1/D7 e as primeiras avaliações; responder todas; montar o pacote cívico; começar a edição datada de Noite Feliz.
- **Semana 4:** publicar o pacote cívico e divulgar como novidade; reavaliar com números; decidir o próximo pacote; consultar advogado (I-72, pergunta 7) antes de divulgar o hinário completo.

### Métricas
Play Console: instalações por origem (sem UTM nos links), visitas à ficha, retenção D1/D7/D30, desinstalações, nota e texto das avaliações, falhas e ANRs. Site: visitas e cliques no botão da Play, sem parâmetros nos links. Redes: respostas, salvamentos, retenção do vídeo. Critério: parar nas plataformas sem instalação em 2 semanas. Meta mínima realista (chute): 20 a 50 visitas por semana por canal e 5 a 15 instalações atribuídas em 3 semanas. Não adicionar biblioteca de referrer ao app.

### Perguntas em aberto
1. Tirar o "Baixar tudo" da tela de primeiro uso antes de divulgar amplamente?
2. Registrar em `licencas-de-terceiros.md` a declaração de 2026-12-02 e a confirmação por escrito dos 7 tons? Consultar advogado antes de divulgar o hinário completo?
3. Mudar o título da Play (e para quê, dentro de 30 caracteres)?
4. Criar `fastlane/metadata` agora (barato) e deixar o F-Droid para 2027-05?
5. Declarar o uso de IA no README (transparência)?
6. Qual conta usar para postar (pessoal ou do projeto), considerando o histórico exigido em Reddit e Mastodon?

### Não verificado
Regras primárias de todos os subreddits (Reddit bloqueado), cadastro aberto de várias instâncias do Mastodon, tamanho e contato de canais do YouTube, hashtags em português no Instagram/TikTok, atividade atual dos starter packs do Bluesky, regras de contribuição do awesome-tauri, estado atual das propostas de IA do F-Droid, tamanho do APK frente ao limite do Izzy, e a chave que a Play usa. Os números de downloads de concorrentes vêm de agregadores e divergem. Nada é parecer jurídico.

### Adendo (2ª rodada, nicho de hinos, concorrentes, ASO e funil; coleta em 2026-12-21, só leitura)

**Concorrentes na Google Play (páginas públicas lidas em 2026-12-21; downloads são faixas):**
- Nosso app: `app.bibliotecamusical`, 5+ downloads, sem nota, atualizado em 20/12/2026.
- Hinários da CCB (o nicho mais disputado, todos com anúncios e/ou compras no app): WorldTech "Hinário CCB 5 - Áudio e Estudo" 1 mi+, nota 4,8 (17,8 mil), 480 hinos e 6 coros, vozes SATB combináveis, cifras, 10 partituras (7 tons), metrônomo só no premium, declara "não possui vínculo direto com a CCB"; Aleluiah Apps "Hinário 5 - CCB" 1 mi+, 4,9; Idea Tech/Master Apps "Hinário CCB 5: Hinos com áudio" 100 mil+, 4,7; Sonatta.dev 1 mil+.
- Harpa Cristã: Master Apps 1 mi+, 4,8 (100 mil), 640 hinos com letra, áudio, playback e partitura; iPraise 100 mil+; outros menores. Não há app oficial da editora na busca.
- Cantor Cristão (100 mil+), Novo Cântico presbiteriano (10 mil+), Hinos & Cânticos (10 mil+), apps católicos pequenos e pouco profissionais (Canto Católico 50 mil+, nota 3,5).
- Inglês e espanhol: Himnario Adventista 1 mi+ (1.140 hinos), Himnario Cristiano 100 mil+, Hymns Mobile 50 mil+, United Methodist Hymnal 50 mil+. **Nenhum hinário com 4 vozes selecionáveis nem partitura sincronizada no topo da busca.**
- Ferramentas: Afinador Cifra Club 10 mi+, GuitarTuna 100 mi+, Soundcorset 50 mi+, Metrônomo Cifra Club 1 mi+; todos voltados a violão e guitarra, nenhum a canto coral. Coral/solfejo: cori (pago, para regentes), SolFaMe 500 mil+, MuseScore 10 mi+, IMSLP 100 mil+.
- **Lacuna (inferência, confiança média):** os hinários grandes vendem catálogo (480 a 1.140 hinos), áudio cantado, cifras e anúncios; os apps de ferramenta não tratam de hino nem de coral. Nenhum visto junta, num só app e sem anúncios: estudo voz a voz com "Só a minha voz", letra no ritmo (karaokê), partitura por tom, laço com aceleração, afinador e metrônomo. O mais próximo é o da WorldTech (só CCB, com anúncios, metrônomo premium). Não verificado: apps novos fora da busca, tamanho real da demanda e concorrência fora do Android.

**ASO (Google autocompletar, sem volumes; o autocompletar da Play não está acessível):**
- O título "Biblioteca Musical" é genérico e fraco para busca (não traz hinos, hinário, partitura nem coral). Realisticamente o app não vai ganhar de apps de 480 hinos nas buscas "hinário ccb 5"; o espaço é o de **ferramenta e estudo de voz**.
- Limite do título: 30 caracteres. Hipóteses a validar: "Biblioteca Musical: Hinos" (25) ou "Biblioteca Musical - Hinário" (28). Descrição curta (até 80): pt "Hinos voz a voz, partitura por tom, afinador e metrônomo. Grátis, sem anúncios."; en "Learn hymns by voice: SATB, sheet music by key, tuner, metronome. Free, no ads."; es "Aprende himnos por voz: partitura por tono, afinador y metrónomo. Gratis, sin anuncios.".
- Termos para a descrição completa: pt hinário, hinos, partitura, 4 vozes, soprano, contralto, tenor, baixo, coral, ensaio, letra, karaokê, afinador, metrônomo, gravador, sem internet, grátis, sem anúncios, código aberto; en hymnal, SATB, sheet music, choir practice, sight-singing, tuner, metronome, offline, no ads, open source; es himnario, himnos, partitura, cuatro voces, coro, ensayo, afinador, metrónomo, sin conexión.
- Evitar "CCB", "Harpa Cristã" e "Cantor Cristão" no título e nas palavras-chave (os concorrentes usam, mas o app não pode afirmar vínculo e o hinário completo tem direitos em análise). Falta "hinário" e "afinador" nos primeiros 160 caracteres da descrição.
- Termos digitados (pt): "hinário ccb 5", "hinário adventista", "aplicativo de hinos grátis", "aplicativo de hinos sem internet", "partitura de hinos", "hinos para coral 4 vozes", "afinador cromático", "metrônomo online", "hinos de natal para coral"; (es) "himnario adventista", "partituras de himnos cristianos gratis"; (en) "hymns sheet music free", "SATB hymns", "hymnal app for android". "Hinos de domínio público" quase não aparece.

**Conteúdo de domínio público: demanda × fonte limpa.**
- Demanda (só autocompletar, confiança média): alta para Natal ("hinos de natal para coral", "christmas carols sheet music free") e hinos antigos/evangélicos; também Hino Nacional (com variações por instrumento: violino, piano, trompete, sax); média para hinos católicos antigos; baixa para spirituals, folclore, Bach, Handel e Mendelssohn nas buscas vistas. A demanda forte de hinário vem de coleções com direitos; o domínio público não cobre esse volume.
- Fontes: Mutopia (PD/CC por edição; LilyPond, PDF, MIDI; 2.124 peças; o app já usa 5), Open Hymnal (ABC; "PD" por hino no cabeçalho, sem licença geral; 4 de 25 caíram em E na I-72), CPDL (49.223 obras; licença por peça; bloqueia robô), IMSLP (licença por edição; "PD" costuma valer só nos EUA), Hymnary.org (PDFs marcados PD, sem MusicXML; robots.txt limita raspagem), DCML bach_chorales (CC0, ~361), OpenScore (CC0, MusicXML, Lieder e quartetos, não SATB), Public Domain Song Anthology (CC0, 348 canções; a página e o download não foram achados), OpenSong (licença não achada). Não verificado: licença formal do Open Hymnal, download do PDSA, MusicXML do Hymnary e do CPDL.
- Priorização sugerida (inferência): Natal (Noite Feliz, Joy to the World, Adeste) e hinos clássicos em inglês e espanhol do Open Hymnal e do Mutopia com letra no idioma original; para pt o gargalo é a tradução datada; Hino Nacional só em uníssono.

**Funil do primeiro uso (lido em `PrimeiroUso.svelte` e `funcionalidades.md`):** `<dialog>` em 3 passos (tom, voz, baixar o hinário com as partituras do tom), com "Agora não". Fricções para quem não é do hinário completo: (1) o primeiro contato é um pedido de download, antes de o usuário ver valor; (2) "qual tom" exige saber o instrumento transpositor; (3) o passo 3 só diz "hinário", sem explicar; (4) só 5 hinos de exemplo, em alemão e inglês, sem tradução; (5) o diferencial (vozes separadas, "Só a minha voz", laço que acelera) fica atrás de abas e botões, e o assistente pergunta a voz mas não mostra o resultado; (6) contagem e clique só valem em compasso simples nos hinos sem fórmula (o hinário novo `0b228d0e` já traz); (7) afinador, metrônomo e gravador não aparecem como porta de entrada. Melhorias sem mexer em direitos: um roteiro de 60 segundos no hino de exemplo (ouvir, omitir a sua voz, ver a letra acender) antes de qualquer pergunta de tom; perguntar o tom só depois do primeiro uso real ou com linguagem simples ("você toca teclado, sopro, violão?"); atalho visível para Afinador, Metrônomo e Gravador na primeira tela; destacar o hino de exemplo conhecido conforme o idioma (Noite Feliz, Amazing Grace); mais conteúdo de domínio público em pt (I-72).

**Direitos (leitura de `licencas-de-terceiros.md` e da I-72, sem parecer jurídico):** autorizado e registrado: a distribuição do hinário e das partituras gerados das transcrições do transcritor (2026-11-26; a prova fica fora do repositório); os 5 hinos de exemplo (MIT no código, Mutopia PD nas músicas, letras PD originais, sem traduções); ícones Apache 2.0 e fonte Leipzig OFL 1.1. Pendente: a autorização não cobre letras, músicas e a edição do hinário (titulares próprios, "sem registro"); a confirmação dos outros 6 tons (pendente desde 2026-12-01); os repositórios do transcritor dizem "todos os direitos reservados"; antes de publicação aberta é preciso decidir se a autorização basta; a I-72 diz que nenhuma obra além do exemplo está pronta para entrar em pacote. Leitura: divulgar o app (código MIT e 5 hinos PD) tem base documentada; divulgar o hinário completo como atrativo traz o risco registrado, que pesa mais quanto maior o alcance.

**Recomendação da 2ª rodada (terceira via):** divulgar já, em pequeno e para o público certo, enquanto o conteúdo de domínio público cresce, **sem divulgar o hinário completo** nem anunciar "hinário CCB". Com 5+ downloads, qualquer divulgação gera o sinal de retenção que falta. Cuidado com a nota: uma divulgação ampla com 5 hinos pode gerar avaliações ruins ("só 5 hinos"); começar por grupos pequenos (30 a 50 pessoas conhecidas: regentes, corais, professores) e pedir avaliação só de quem ficou. Roteiro: semana 1, mudar título e descrição e trocar o primeiro contato pelo roteiro de 60 segundos; semana 2, divulgação pequena com formulário de feedback (sem rastreadores); semanas 2 a 4 em paralelo, o primeiro pacote de domínio público (Natal e, depois, Hino Nacional em uníssono); semana 3, se a retenção do dia 7 for razoável, comunidades de coral e música e uma versão em en e es do texto da loja; semana 4, decidir com os números (se o uso gira em torno de afinador e metrônomo, investir nessa descrição; se em torno dos hinos, priorizar pacotes). Metas de partida (hipótese): 100 instalações no mês, retenção D7 acima de 20%, nota média de 4,0 ou mais com pelo menos 10 avaliações. Confirmar com o transcritor os 6 tons para liberar, depois, a divulgação do hinário.

**Não verificado nesta rodada:** volumes de busca reais; o campo "descrição curta" separado dos concorrentes; o efeito real do título com "Hinos" no ranking (hipótese); abertura direta de openhymnal.org, CPDL, IMSLP, Mutopia e PDSA; OpenSong. Nada é parecer jurídico.

---

## Revisão da I-74 (2026-12-31, pesquisa na web por subagente Opus; só leitura, nada postado)

**Limite:** o Reddit bloqueia a leitura automática (403 no site e na API `.json`; a extensão do Chrome também recusa o reddit.com). Nenhuma regra de subreddit foi lida na fonte; o que vem do Reddit sai de notícias, guias de terceiros e trechos de busca (confiança média ou baixa). **O dono deve ler `/about/rules` de cada alvo antes de postar.**

### Correções
- **awesome-tauri: não serve.** O `.github/contributing.md` diz "Application submissions are not accepted anymore!" e o README não tem seção de apps (https://github.com/tauri-apps/awesome-tauri). Confiança alta.
- **"Baixar tudo" no primeiro uso: já saiu** (I-71, commits de 21/12; `PrimeiroUso.svelte` diz "nenhum marcado: não há 'Baixar tudo' (I-74)"). O passo 3 ainda sugere baixar o hinário, com um botão por item: a pergunta aberta 1 está em parte resolvida; resta decidir se o hinário deve aparecer nesse passo enquanto os direitos estiverem pendentes.
- **Versão:** a I-74 fala em Play 1.3.0; hoje é a 1.5.1 (APK de ~17 MB). Downloads atuais não verificados.
- **r/opensource: o NÃO continua.** A regra também exige "existing community" e 1 ano de conta "with significant Reddit contributions"; "3+ contribuidores" é subjetivo; houve discordância entre moderadores e alternativas (r/TrueOpenSource, r/OpenSourceAIAllowed); estado em dezembro não verificado (https://ppc.land/r-opensource-bans-ai-built-projects-for-its-98-000-weekly-visitors/, https://helpnetsecurity.com/2026/10/26/reddit-r-opensource-ai-ban).
- **r/fossdroid: de "cuidado" para "pode, com o flair Application Release e a licença MIT no texto"** (só trechos de busca; confiança baixa).
- **IzzyOnDroid: o NÃO se confirma** ("Vibe-coded apps will be rejected"; LLM em leitura, pesquisa e depuração é aceito, o código deve ser livre dele). O limite de APK é ~30 MB: o APK de 17 MB cabe (https://izzyondroid.org/docs/general/AppInclusionPolicy/).
- **F-Droid: confirmado** (6 meses em público, exceções para "proven to have some users"; a política não fala de IA; a proposta #699 não proíbe nem rotula; status não verificado). Data ~2027-05-14 confere (https://f-droid.org/docs/Inclusion_Policy/).
- **Mastodon:** mastodon.social e mastodon.online agora exigem **declarar o uso de IA**; **mastodon.online e floss.social estão com cadastro fechado** (conta nova: mastodon.social, aberto, ou mastodon.com.br, com aprovação); fosstodon segue proibindo promoção comercial (API pública das instâncias; confiança alta).
- **Bluesky: confirmado** ("Do not post undisclosed commercial content, sponsored material, or advertising"; https://bsky.social/about/support/community-guidelines).
- **r/SideProject, r/androidapps:** tamanho e regras divergem entre guias; sem fonte primária (confiança baixa). Em r/Android o dev pode postar o próprio app com conta de 3 meses ou mais; r/androiddev manda promoção para a thread semanal.
- **AlternativeTo:** diretrizes de envio não achadas; desde set/2026 o usuário pode ocultar apps por tag (não afeta este app).

### Subreddits de instrumento (nenhuma regra lida na fonte; nenhum com veredito "pode")
- **Mais promissores, ainda "cuidado":** r/brass, r/concertband, r/banddirectors, r/trumpet (o tema transposição Sib/Mib/Fá combina).
- **Mais restritos:** r/violinist (sem autopromoção de contas inativas sem aprovação prévia dos moderadores), r/Clarinet (thread semanal de autopromoção), r/MusicEd (remove quem só posta material próprio).
- **Sem regra conhecida lida:** r/cello, r/flute, r/oboe, r/euphonium, r/tuba, r/Horn, r/Bassoon, r/Viola, r/saxophone, r/Trombone, r/band, r/marchingband, r/orchestra. Em pt e es não se achou subreddit ativo de instrumento.
- **Prática:** comentar antes, perguntar aos moderadores se pode postar uma ferramenta gratuita, usar a thread semanal quando houver, focar em "partitura transposta para Sib/Mib/Fá e afinador". **Escolher 2 ou 3 subs, não todos:** o mesmo link em muitos subs pequenos em sequência pode derrubar a conta inteira (confiança baixa a média).

### Riscos novos
1. **Transparência sobre IA.** O README não declara o uso de IA. Há regras anti-IA em r/opensource, r/golang ("vibe-coded"), r/selfhosted e no Flathub (jun/2026, só envios novos); em comunidades FOSS, descobrirem depois pesa mais do que declarar antes. Fechar a pergunta 5 antes de postar em r/foss e r/fossdroid.
2. **Verificação de desenvolvedor do Android.** Segundo o relatório (confiança média), vale no Brasil desde 2026-09-30; em aparelhos certificados, instalar o APK de um desenvolvedor não registrado (APK do GitHub ou build do F-Droid assinado com outra chave) exige o fluxo avançado ou adb. Conferir no Android Developer Console se `app.bibliotecamusical` está registrado com todas as chaves de assinatura antes de divulgar o APK fora da Play ao público brasileiro (https://developer.android.com/developer-verification/guides). Como funciona o registro de várias chaves: não verificado.
3. **Direitos no passo 3 do primeiro uso:** sem "Baixar tudo", o hinário completo continua a um toque; o risco registrado nesta ideia continua igual.

### Não verificado
O texto de `/about/rules` de todos os subreddits; se o r/opensource mudou algo em dezembro; os tamanhos atuais dos subs; subs de instrumento em pt/es; status das issues #699 e #641 do F-Droid; diretrizes de envio do AlternativeTo; registro do app na verificação de desenvolvedor; contagem atual de downloads na Play.

---

## Registro das postagens (I-74)

Postado à mão pelo responsável (a extensão do Chrome bloqueia o reddit.com, então nada foi postado por Claude). Os links dos primeiros posts levaram `utm_source` por destino; **foi um erro** (ver a lição abaixo): daqui em diante, links limpos.

**Já postado (2026-12-31):** r/foss, r/fossdroid e r/SideProject, o mesmo texto-base em inglês (app gratuito, MIT, sem anúncios nem rastreadores, offline; 5 hinos de domínio público de exemplo; pede feedback). O r/fossdroid pediu, por mensagem automática, uma explicação do porquê o post cabia (10 minutos para responder) e depois **removeu o post** e sugeriu r/droidappshowcase e r/flossdroid (motivo exato não visto). Outras respostas e resultados: ainda não anotados.

**Também postado (2026-12-31):** r/flossdroid, com texto novo, **sem link da Play Store (regra 6 da comunidade)**: só GitHub (código e releases) e o site com `utm_source=reddit_flossdroid`; flair obrigatória, escolhida **sharing**. **O responsável foi banido permanentemente do r/flossdroid** (aviso padrão, sem dizer a regra); em 2026-12-31 ele escreveu uma vez ao moderador perguntando qual regra o post quebrou, com educação, sem resposta até agora. **Não usar outra conta para postar lá** (burlar o ban pode custar a conta inteira). r/fossdroid e r/flossdroid, e o r/droidappshowcase, que veio da mesma lista, saem do plano. A conta do responsável é antiga e tem comentários, então a hipótese de "conta nova" não vale; o motivo é desconhecido.

**r/alphaandbetausers:** a página não abriu para o responsável (não existe, foi banida ou é privada); saiu do plano.

**Resposta do moderador do r/flossdroid (2026-12-31):** o ban permanente veio de três pontos: regra 6 (só fontes aprovadas: o link da Play Store), regra 8 (exigência de capturas de tela no post) e, o que decidiu o ban, **os parâmetros UTM ("google analytics utm tracking") nos links**, tratados como rastreamento e link malicioso. **Lição:** para um app que se vende como "sem rastreadores", link com UTM em comunidade FOSS contradiz a promessa. Daqui em diante: **links limpos, sem UTM, em todo post**; medir pelo que não rastreia (estrelas e tráfego do GitHub, instalações no Play Console por origem sem UTM); ler as regras da comunidade inteira, incluindo exigência de capturas de tela e fontes aprovadas, antes de postar. Os posts de r/foss e r/SideProject usaram UTM: o responsável deve **editar o texto e trocar os links por links limpos**.

**Pausa:** depois de 4 postagens no mesmo dia (2 removidas e 1 ban), parar por alguns dias; o que vier depois, 1 por vez e com ritmo mais lento. Alternativas que não dependem de moderador de Reddit: Mastodon (mastodon.social, declarando uso de IA se for o caso), Bluesky, YouTube Shorts com o vídeo de 59 s e pedir a músicos conhecidos.

**Postado (2027-01-01), retomando depois da pausa, com links limpos (sem UTM):** r/betatests (pedido de feedback) e r/ActuallyOpenSource (projeto MIT aberto a código e a músicas; flair sugerida: Seeking Contributors, a flair é obrigatória no sub). Textos próprios em inglês, sem citar a CCB nem "Hinário 5".
- **Comentário útil no r/betatests** (conferido em `src/lib/i18n/en.ts`): o player dizia "Just my voice" e o resto do app "Only my voice", e o nome sugere ouvir só a própria parte, quando os modos são "Destacar" (voz na frente) e "Omitir" (voz tirada para cantá-la). Virou a issue #818 (renomeação completa em aberto, nos três idiomas, Play, capturas e vídeos) e o PR #819 (correção mínima: o inglês passa a ser "Only my voice" nos quatro lugares; pt e es já eram consistentes). Teste sugerido pelo comentarista para o primeiro uso: perguntar a uma contralto o que espera ouvir ao tocar no botão, antes de tocar qualquer coisa, e ver se ela acha "Destacar" e "Omitir" sem ajuda.
- **Mensagem privada de conta de outra rede** (Anoncracy, com link de indicação): propaganda, ignorada; não criar conta nem abrir o link.
- **Sugestões de repostagem do Reddit descartadas:** r/AndroidAppTesters e r/20AndroidTesters (trocas de testadores para o teste fechado da Play; o app já está em produção, e o segundo oferece testadores pagos); r/foss e r/sideprojects (mesmo público dos posts de 2026-12-31, risco de filtro de spam). O r/alphaandbetausers aparece agora como ativo: tentar de novo só se a página abrir, com texto próprio e dias depois.
- **Imagens:** capturas prontas em `~/Downloads/BibliotecaMusical-midia/capturas/en/` (1080x1920, só os 5 hinos de domínio público): escuro como principal (`02-letra-karaoke`, `22-ouvir-voz`, `04-afinador`, `01-lista`), no máximo 1 claro (`claro/02-letra-karaoke`) e, se couber, o alto contraste (`19-alto-contraste`). São da 1.3.0: conferir com o app atual (1.5.1). A `01-lista` em inglês tem sobras em português ("melodia atribuída"). O vídeo vertical de ~59 s (`video-vertical/demo-completo-en.mp4`) só onde o sub aceitar vídeo. Reddit não aceita imagem adicionada depois: anexar na hora de postar.

**Por postar (quando retomar), um por dia e com texto próprio (não usar o botão "Repostar"; o mesmo link em vários subs seguidos pode acionar o filtro de spam da conta):**
1. r/betatests e r/ActuallyOpenSource: já postados em 2027-01-01.
2. r/opensourcez (2027-01-02, texto curto e técnico) e r/ShowYourApp (2027-01-03, com galeria de capturas; dizer que dá para destacar a própria voz ou tirá-la e cantá-la, não só “tocar as outras”), textos diferentes entre si.
3. r/Choir por último: autopromoção restrita; só com post de valor, em tom de colega, depois de ler as regras (ou escrever antes aos moderadores).
- Antes de cada um: ler `/about/rules` na sessão logada; responder aos comentários nas primeiras horas; se perguntarem sobre IA, responder com franqueza.
- Subs de instrumento (r/brass, r/concertband, r/banddirectors, r/trumpet): só 2 ou 3, com o ângulo "partitura transposta para Sib/Mib/Fá e afinador", comentando antes e perguntando aos moderadores.

---

## I-75 — Contribuir com músicas (transcrições enviadas por issue, viram pacote)

- **Status:** **anotada** (modelo de issue e regra no CONTRIBUTING criados junto).
- **Origem:** pedido do responsável em 2026-12-31 ("na contribuição de código também possa ser criando as músicas [no LilyPond, MuseScore etc.] e enviado uma issue com o link para que seja importado e criado pacote").
- **Prioridade:** a definir.

### O problema
Preparar música de domínio público, com fonte e prova, é trabalho manual do responsável e é o gargalo do acervo (hoje 5 hinos do Mutopia no exemplo). Quem sabe transcrever poderia ajudar, mas não há caminho combinado.

### O que se deseja
Qualquer pessoa transcreve (LilyPond, MuseScore, etc.) e abre uma issue pelo modelo **Sugerir uma música**, com o arquivo, a fonte e a licença. O responsável importa pelo gerador do repositório de pacotes e o crédito vai para Ajustes → Créditos e licenças, como o Mutopia hoje.

### Perguntas em aberto
- O gerador já lê `.ly`; falta confirmar `.mxl`/`.musicxml` e o `.mscz` (exportar do MuseScore para MusicXML basta?).
- Onde guardar o arquivo enviado (fica só na issue; o repositório do app não recebe hinário) e como registrar a procedência no repositório de pacotes.
- Quem revisa as notas (o `.mid` de comparação, como nas 5 peças) e com que prazo.

### Impacto técnico (hipóteses)
Nenhum no app. Modelo de issue, texto no CONTRIBUTING e, no repositório de pacotes, um passo de importação a partir de MusicXML.

### Critérios de aceitação (propostos)
- Issue de música só com arquivo, fonte e licença declarada; sem arranjo de terceiros com copyright.
- Cada música importada tem procedência e licença registradas e crédito no app.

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
