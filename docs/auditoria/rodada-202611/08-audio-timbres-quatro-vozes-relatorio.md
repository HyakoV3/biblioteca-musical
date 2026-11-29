# Relatório 08 — Áudio, timbres e quatro vozes (rodada 2026-11)

## Identificação

- **Persona / auditor:** 08 — Auditor de áudio, timbres e quatro vozes
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código (TypeScript/Svelte e trechos do Rust); testes unitários em Node (vitest). Nenhum aparelho Android.
- **Artefatos analisados:** `src/lib/sintetizador.ts`, `src/lib/instrumentos.ts`, `src/lib/timbres.ts`, `src/lib/timbres.json`, `src/lib/realista.ts`, `src/lib/Player.svelte`, `src/lib/reproducao.svelte.ts`, `src/lib/preferencias.ts`, `src/lib/saidaAudio.ts`, `src/lib/sons/armazenamento.ts`, `src/lib/sons/pacotes.svelte.ts`, `src-tauri/src/hinario.rs` (só o tipo `Nota` e o `ler`), `node_modules/smplr/dist/index.mjs` (v1.2.0, só leitura), `docs/pacote-de-sons.md`, `docs/licencas-de-terceiros.md`, `tools/mscx2json/tests/fixtures/hinario.json`, testes `tests/sintetizador.test.ts`, `tests/timbres.test.ts`, `tests/realista.test.ts`, `tests/preferencias.test.ts`, `tests/saidaAudio.test.ts`.
- **Ambiente e pré-requisitos:** worktree somente leitura; o pacote de sons gravados não está no repositório (nenhuma amostra foi aberta nem ouvida).

### Caminhos do perfil (escrito para a 0.3.0)

Todos os caminhos de partida existem neste commit. `tests/sintetizador.test.ts` e `tests/timbres.test.ts` existem; acrescentei `tests/realista.test.ts` e `tests/saidaAudio.test.ts`, que são do mesmo domínio. O arquivo `src/lib/sons/armazenamento.ts` agora só guarda e entrega os arquivos (Cache API); o estado de instalado está em `src/lib/sons/pacotes.svelte.ts`. A orquestração (mudo, volume ao vivo, reagendar) saiu do `Player.svelte` e está em `src/lib/reproducao.svelte.ts`.

## Escopo e método

- **Dentro do escopo:** síntese por nota (onda, envoltória, filtro de abertura, vibrato), timbre por altura medido, mistura das quatro vozes (ganho por voz, mestre, compressor), mudo e volume ao vivo, troca sintetizado/gravado, fallback do gravado, persistência das preferências de voz, comparação síntese x gravado, saída (rota e modo do `AudioContext`).
- **Fora do escopo:** temporização, seek e karaokê (07, 09), validação do pacote do hinário (12), download e integridade dos pacotes de sons (13), afinador, metrônomo e gravador (outras frentes).
- **Método:** revisão estática com cadeia de chamadas; cálculo numérico sobre `timbres.json` (script Python local, só leitura); execução curta de `npx vitest run` em 5 arquivos do domínio.
- **Dados usados:** só o `timbres.json` do repositório (números medidos) e a fixture fictícia `tools/mscx2json/tests/fixtures/hinario.json`.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 2 | **P3:** 5
- **Riscos não verificados:** 4 (ver "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum.

Respostas às perguntas do perfil:

- **As quatro linhas permanecem independentes?** Sim na estrutura: cada voz tem o seu `GainNode` (`src/lib/sintetizador.ts:191-196`), o gravado tem uma instância do smplr por (instrumento, voz) (`sintetizador.ts:139`), e trocar instrumento não mexe em `mudas` nem em `volumes` (`Player.svelte:93-102`, `127-130`). Há duas exceções: mudo e volume mexidos enquanto o hino começa a tocar se perdem (AUD-001), e o compressor comum faz o nível de uma voz depender das outras (AUD-004).
- **A qualidade basta para reconhecer ritmo e altura no estudo?** Pelo código, sim na síntese: ataque de 20 a 80 ms, solta dentro da duração da nota (notas repetidas ficam separadas), timbre que muda com a altura e órgão principal como padrão, que tem harmônicos até o 7º. Nos gravados, as notas longas acabam antes da hora (AUD-002). A confirmação de ouvido precisa de aparelho.

## Achados

### [P2] Mudo e volume mexidos enquanto o hino começa a tocar não chegam ao som

- **ID:** AUD-001
- **Status:** Confirmado (análise estática da cadeia de chamadas)
- **Confiança:** Alta. O caminho é curto e não tem reconciliação depois do início. Não reproduzi com áudio.
- **Ambiente:** `2260eac`, qualquer plataforma. A janela é maior com instrumento gravado carregando pela primeira vez no contexto.
- **Evidência:**
  - `src/lib/reproducao.svelte.ts:149-154`: os volumes vão por cópia (`volumes: hino.vozes.map((_, i) => efetivo(c, i))`) antes do `await sint.tocar(...)`.
  - `src/lib/reproducao.svelte.ts:159`: `atual = {...}` só é preenchido depois que `sint.tocar` termina.
  - `src/lib/reproducao.svelte.ts:313-316`: `volumeAoVivo` só repassa se `atual?.numero === numero`. Durante o primeiro `tocar`, `atual` é `null` (ou é outro hino), e a mudança é descartada.
  - `src/lib/sintetizador.ts:191-208`: os ganhos nascem com a cópia e depois vem `await Promise.all(... this.real(...))`, que decodifica as amostras dos gravados (segundos na primeira vez, e de novo quando a rota de saída muda e o contexto é refeito, `sintetizador.ts:175`).
  - `src/lib/Player.svelte:284-308`: o interruptor e o deslizante da voz não ficam desabilitados nesse intervalo.
- **Pré-condições:** nada tocando (ou outro hino tocando); de preferência um gravado selecionado que ainda não foi carregado.
- **Passos:** 1. Abrir um hino com gravados nas vozes. 2. Tocar em "Tocar". 3. Enquanto carrega, silenciar soprano, contralto e tenor (o cenário "solo do baixo"). 4. Ouvir quando o som começa.
- **Esperado:** só o baixo soa, como mostra a tela.
- **Observado:** pelo código, as quatro vozes soam com o volume de antes, e a tela mostra três vozes silenciadas. O som só fica igual à tela na próxima vez que a pessoa mexer em cada voz.
- **Impacto:** quebra o estudo por naipe no começo do hino, e a tela engana sobre o que está soando.
- **Recomendação:** em `reproducao.tocar`, logo depois de `sint.tocar` resolver e antes de `estado = "tocando"`, reaplicar `sint.volume(i, efetivo(c, i))` para cada voz.
- **Regressão sugerida:** teste vitest de `reproducao.svelte.ts` com `AudioContext` falso e um `real()` que demora: mudar `mudas[i]` durante a espera e conferir o valor final do ganho da voz.
- **Responsável sugerido:** 08 (apoio: 07, pelo ciclo tocar e reagendar; 03, pelo fluxo de treino por naipe).

### [P2] Nos instrumentos gravados, notas com mais de 2,6 s acabam antes da hora

- **ID:** AUD-002
- **Status:** Provável. O código e a documentação batem; a amostra não está no repositório e não foi ouvida.
- **Confiança:** Média-alta. A duração da amostra vem da documentação do gerador.
- **Ambiente:** `2260eac`, modo gravado, qualquer plataforma.
- **Evidência:**
  - `docs/pacote-de-sons.md:42`: cada nota foi renderizada com "2,6 s ligada e 0,5 s de cauda".
  - `src/lib/sintetizador.ts:144`: `Soundfont(ctx, { instrumentUrl, storage, destination, volume: 100 })`, sem `loadLoopData` nem dados de loop.
  - `node_modules/smplr/dist/index.mjs:4369` (`loadLoopData` vale `false` por padrão) e `:4336-4345` (a região só faz loop quando há dados de loop). Sem loop, a fonte toca o buffer até o fim, mesmo que a `duration` pedida (`sintetizador.ts:219-220`) seja maior.
  - A síntese sustenta a nota inteira (`sintetizador.ts:67-72`).
  - Na fixture fictícia, o hino 1 tem uma nota do Baixo de 4 batidas a 80 bpm, ou seja 3,0 s (`tools/mscx2json/tests/fixtures/hinario.json`). Com o andamento mínimo (`ANDAMENTO_MIN = 40`, `reproducao.svelte.ts:41`), 4 batidas dão 6 s. No andamento padrão de 90 bpm, uma semibreve já passa de 2,6 s.
- **Pré-condições:** pacote de sons instalado e uma voz em gravado.
- **Passos:** 1. Escolher, por exemplo, a tuba gravada no baixo. 2. Tocar um hino com nota final longa a 60 bpm. 3. Comparar com a tuba sintetizada.
- **Esperado:** a nota soa até o fim da duração escrita, como na síntese.
- **Observado:** a verificar. Pelo código, a nota entra no decaimento por volta de 2,6 s e se cala por volta de 3,1 s, enquanto as vozes sintetizadas seguem soando.
- **Impacto:** acordes finais e notas com fermata somem numa voz, e o "mesmo instrumento" muda de duração ao trocar de modo (item 5 do checklist).
- **Recomendação:** gerar o pacote com pontos de loop no trecho sustentado de cada nota e passá-los ao smplr (o Soundfont aceita `loopDataUrl`).
- **Regressão sugerida:** teste com o smplr em contexto offline e uma amostra sintética curta: nota de 6 s deve ter energia perto do fim. Depois, ouvir no aparelho.
- **Responsável sugerido:** 08 (apoio: 13, pelo pacote; 03).

### [P3] O fallback do gravado cai no órgão principal, não no sintetizado equivalente, e não avisa

- **ID:** AUD-003
- **Status:** Confirmado (código). O caso real depende de o arquivo sumir sem o estado `sons` saber.
- **Confiança:** Média.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/sintetizador.ts:206`: se `real()` falha, o `.catch(() => null)` devolve nulo.
  - `src/lib/sintetizador.ts:226-227`: com `pedido` gravado (que não está em `INSTRUMENTOS`), a voz toca `PADRAO` (órgão principal).
  - O `Player` faz outra coisa no mesmo caso: `sinteticoEquivalente(id) ?? PADRAO` (`Player.svelte:104-109`, `100`).
  - A tela não recebe aviso: `erro` só é preenchido em exceção (`reproducao.svelte.ts:178-183`).
  - `src/lib/sintetizador.ts:138-146`: o cache `reais` não é limpo quando um pacote é removido (`sons/pacotes.svelte.ts:114-119`). Na mesma sessão e no mesmo contexto, um gravado removido continua tocando da memória.
- **Pré-condições:** arquivo do gravado ausente com o instrumento ainda selecionado. Exemplos: o sistema apagou o Cache (a persistência pode ser negada, `sons/armazenamento.ts:12-19`), ou o play foi pedido antes de `sons.carregado`.
- **Passos:** 1. Flauta gravada no soprano. 2. Remover o arquivo do Cache por fora do app. 3. Tocar.
- **Esperado:** soprano na flauta sintetizada, com indicação de que o gravado não está disponível.
- **Observado:** pelo código, o soprano toca órgão principal, e o seletor continua mostrando "Flauta gravada".
- **Impacto:** a voz muda de timbre sem explicação. A independência das vozes se mantém.
- **Recomendação:** no `Sintetizador.tocar`, usar `sinteticoEquivalente(pedido) ?? PADRAO` quando o gravado falha.
- **Regressão sugerida:** teste em `tests/sintetizador.test.ts` com `armazenamentoDoSmplr` falhando: a voz deve agendar osciladores com a tabela do sintetizado equivalente.
- **Responsável sugerido:** 08 (apoio: 13).

### [P3] O compressor comum, nos valores padrão, faz o volume de uma voz depender das outras

- **ID:** AUD-004
- **Status:** Provável (configuração confirmada; o tamanho do efeito de ouvido não foi medido)
- **Confiança:** Média.
- **Ambiente:** `2260eac`, qualquer plataforma.
- **Evidência:**
  - `src/lib/sintetizador.ts:185-189`: `createDynamicsCompressor()` sem ajuste de `threshold`, `knee`, `ratio` nem `release`. Os padrões do Web Audio são −24 dB, 30 dB, 12:1, 3 ms e 250 ms, com ganho de compensação automático.
  - Os níveis de pico por voz ficam entre 0,1 e 0,56. Calculei o `nivel × fator` de `perfilDaNota` (`timbres.ts:122-123`) sobre `timbres.json`: tuba até 0,56, trompa 0,42, contrabaixo 0,40, clarinete 0,39. Vezes o mestre de 0,9, uma voz sozinha fica entre cerca de −20 e −6 dBFS, e as quatro somadas passam de 0 dBFS. As duas situações caem na região ativa do compressor.
- **Pré-condições:** quatro vozes tocando.
- **Passos:** 1. Tocar com as quatro vozes. 2. Silenciar três e deixar o baixo. 3. Comparar o nível do baixo nos dois casos. 4. Observar se o baixo "respira" quando as outras vozes atacam.
- **Esperado:** o baixo a 100% soa igual com ou sem as outras vozes.
- **Observado:** a verificar. Pela configuração, o baixo sozinho sobe alguns dB e varia com as entradas das outras vozes (release de 250 ms).
- **Impacto:** o volume por voz não é independente em nível absoluto. Isso pesa pouco no estudo, porque o equilíbrio relativo instantâneo se mantém.
- **Recomendação:** configurar o compressor como limitador de segurança (por exemplo, `threshold` perto de −6 dB, `knee` pequeno, `ratio` alto) e dar folga no `mestre`, para que ele só atue nos picos.
- **Regressão sugerida:** teste com `OfflineAudioContext` (no navegador do e2e) que mede o RMS do baixo sozinho e com as quatro vozes. A diferença deve ficar abaixo de 1 dB.
- **Responsável sugerido:** 08.

### [P3] O timbre sintético imita o banco antigo (FluidR3) e os gravados são do GeneralUser GS; os comentários se contradizem

- **ID:** AUD-005
- **Status:** Confirmado (código e documentação)
- **Confiança:** Alta para a divergência. A diferença de ouvido não foi avaliada.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/timbres.json` (campo `fonte`): "FluidR3_GM (licença MIT), medido por tools/analisar-timbres.py". Também `src/lib/timbres.ts:5`.
  - `docs/pacote-de-sons.md:36-39` e `docs/licencas-de-terceiros.md:44`: os gravados são do GeneralUser GS desde 2026-11-15, trocados porque os do FluidR3 "não parecem o instrumento".
  - `src/lib/realista.ts:1`: o comentário do cabeçalho ainda diz "amostras do banco FluidR3_GM", e as linhas 29-31 do mesmo arquivo dizem GeneralUser GS. `README.md:31` também diz FluidR3.
  - Volume: `src/lib/timbres.ts:111-113` diz que os ganhos dos gravados foram "calibrados contra o volume da síntese". `src/lib/realista.ts:13-15` e `docs/pacote-de-sons.md:48-50` dizem que foram calibrados para um alvo absoluto (−24,6 dB, curva A), com a síntese medida por RMS sem ponderação. O mesmo documento, na linha 122, volta a dizer "medido contra o sintetizado equivalente". Nenhum teste compara o volume do sintetizado com o do seu gravado equivalente (`tests/realista.test.ts:23` só confere se o ganho é plausível).
- **Pré-condições:** nenhuma.
- **Passos:** ler os arquivos citados.
- **Esperado:** o sintetizado do alternador aproxima o mesmo gravado que a pessoa ouve, e o volume se mantém na troca de modo.
- **Observado:** o timbre e a premissa de volume se referem ao banco anterior.
- **Impacto:** o salto de timbre e de volume ao alternar Sintetizado/Gravado pode ser maior do que o necessário. A documentação induz a erro quem for ajustar os ganhos.
- **Recomendação:** remedir `timbres.json` nas amostras do GeneralUser GS com `tools/analisar-timbres.py`. A nota de licença do FluidR3 em `docs/licencas-de-terceiros.md:66` deixa de ser necessária depois disso.
- **Regressão sugerida:** teste que confere que `timbres.json.fonte` cita o mesmo banco do manifesto de sons. Depois, medir com a curva A um par sintetizado/gravado por instrumento, com tolerância de 2 dB.
- **Responsável sugerido:** 08 (apoio: 22, pelos comentários e pelo README; 15, pela origem dos dados).

### [P3] A preferência salva aceita qualquer gravado para qualquer voz

- **ID:** AUD-006
- **Status:** Confirmado (código)
- **Confiança:** Alta.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/preferencias.ts:35`: `permitidos = [...ORGAOS, ...instrumentosDaVoz(nome), ...IDS_REALISTAS]`. Entram os 16 gravados, sem filtrar por `REALISTAS[id].vozes` (`realista.ts:63-64`).
  - No `Player`, com esse valor, a lista do seletor (`Player.svelte:356-357`, só `gravadosDaVoz(tipo)`) não tem a opção correspondente, e o seletor fica sem opção marcada.
  - A lista vem do protótipo da I-07 (`git show 53772f0`), quando os gravados eram oferecidos a qualquer voz. Preferências antigas desse tipo continuam válidas.
  - Nenhum teste cobre a validação de `lerVoz` além das flautas (`tests/preferencias.test.ts:225-235`).
- **Pré-condições:** `prefs.vozes` com `{"baixo":{"instrumento":"real_flauta"}}`, vindo de uma versão antiga ou editado à mão.
- **Passos:** 1. Gravar esse valor. 2. Abrir um hino SATB com o pacote instalado. 3. Abrir Instrumentos e tocar.
- **Esperado:** volta ao padrão, como já acontece com os sintetizados fora da faixa.
- **Observado:** o baixo toca flauta gravada transposta para baixo, e o seletor fica sem opção marcada.
- **Impacto:** pequeno. Só acontece com dado antigo ou editado (item 7 do checklist).
- **Recomendação:** em `lerVoz`, aceitar o gravado só se `realistasDaVoz(tipoDaVoz(nome))` o incluir.
- **Regressão sugerida:** casos em `tests/preferencias.test.ts` para gravado fora da faixa, volume fora de 0..1, `NaN` e `muda` não booleano.
- **Responsável sugerido:** 08 (apoio: 12).

### [P3] Baixo em tuba ou contrabaixo sintetizados quase some no alto-falante do celular

- **ID:** AUD-007
- **Status:** Risco a verificar (só o aparelho prova)
- **Confiança:** Média. O cálculo é sobre as tabelas medidas; a resposta do alto-falante varia por aparelho.
- **Ambiente:** `2260eac`, alto-falante de celular.
- **Evidência:** cálculo sobre `src/lib/timbres.json`, na região do baixo (MIDI 38 a 50, de 73 a 147 Hz). A tuba tem só 4% a 21% da energia em harmônicos de 300 Hz para cima, e o contrabaixo 3% a 8% (83% só em MIDI 49). O fagote tem de 88% a 98%. O padrão `orgao_principal` (`instrumentos.ts:19`, harmônicos até o 7º) fica no meio.
- **Pré-condições:** baixo em tuba ou contrabaixo, saída pelo alto-falante.
- **Passos:** 1. Solo do baixo com tuba no alto-falante. 2. Repetir com fone. 3. Repetir com fagote.
- **Esperado:** dá para seguir a altura no alto-falante.
- **Observado:** a verificar.
- **Impacto:** no estudo do naipe baixo pelo celular sem fone, a linha pode ficar difícil de seguir. É questão de saída, não de defeito do timbre.
- **Recomendação:** registrar no texto de ajuda do instrumento que tuba e contrabaixo pedem fone ou caixa, sem mudar o timbre.
- **Regressão sugerida:** teste auditivo registrado (aparelho, saída, volume) com os 4 instrumentos do baixo.
- **Responsável sugerido:** 08 (apoio: 18, 03).

## Itens do checklist sem achado

| Item | Conclusão | Evidência |
|---|---|---|
| 1. Mudo e volume por voz, inclusive todas mudas | Um `GainNode` por voz. Com todas mudas o agendamento segue (ganho 0), sem erro. Rampa de 15 ms, sem estalo. Exceções: AUD-001 e AUD-004. | `sintetizador.ts:190-196`, `263-267`; `reproducao.svelte.ts:99` |
| 2. Alturas e durações válidas, transposição | Transposição limitada a ±6 (`reproducao.svelte.ts:43`, `Player.svelte:137-138`). Duração mínima de 50 ms. As amostras cobrem MIDI 30 a 86 (`docs/pacote-de-sons.md:33`). Sobre a entrada do hinário, ver "Riscos". | `sintetizador.ts:67`, `219`, `230` |
| 3. Troca de instrumento não mexe em voz | Nenhum achado confirmado. `mudarModo` e `redefinirInstrumentos` só alteram `instrumentos`. | `Player.svelte:93-102`, `127-130` |
| 4. Envelopes, clipping, cortes | Ataque limitado à metade da nota, solta dentro da nota, `stop` 20 ms depois da rampa a zero: sem corte audível previsto. O filtro dos metais é Butterworth, sem pico. Clipping: ver AUD-004 e "Riscos". | `sintetizador.ts:67-81`, `timbres.ts:40-44` |
| 5. Gravado x sintetizado | Ver AUD-002 e AUD-005. | — |
| 6. Fallback | Funciona no `Player` (volta ao equivalente quando parado ou pausado). Diverge no `Sintetizador` (AUD-003). | `Player.svelte:104-109` |
| 7. Persistência | Valida tipo, faixa de volume e `muda`. IDs antigos que não existem mais (`real_orgao`) voltam ao padrão. Ver AUD-006. | `preferencias.ts:30-46` |
| 8. Mono, fone, alto-falante | Tudo é mono, sem pan, então nada se perde em saída mono. Rota e modo de buffer por saída, com contexto refeito ao trocar. Ver AUD-007. | `saidaAudio.ts:77-106`, `sintetizador.ts:173-179` |

Cenário 2 do perfil (trocar o modo pausado e retomar): o `continuar` detecta a mudança e reagenda com o relógio suspenso, com os ganhos novos já criados com o mudo atual (`reproducao.svelte.ts:244-254`, `203-218`). Nenhum achado confirmado. Cenário 3 (remover o pacote com o gravado selecionado): o `Player` volta ao sintetizado equivalente quando o hino não está tocando. Ver AUD-003 para a divergência do sintetizador.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npx vitest run` em `sintetizador`, `timbres`, `realista`, `preferencias` e `saidaAudio` | Node, `2260eac` | Passou (5 arquivos, 65 testes) | execução local nesta auditoria |
| T-02 | Suíte vitest completa | Node, `2260eac` | Passou (40 arquivos, 550 testes) | `docs/auditoria/rodada-202611/evidencias/vitest.txt` |
| T-03 | Cálculo do `nivel` efetivo por instrumento (réplica de `eficazRelativo` e `perfilDaNota`) | Python 3, só leitura | Feito. Fator limitado a 2 em trombone e tuba; maior nível efetivo é a tuba, 0,56 | script local, sem arquivo gravado |
| T-04 | Fração de energia acima de 300 Hz na região do baixo | Python 3, só leitura | Feito (números em AUD-007) | idem |
| T-05 | Duração máxima das notas na fixture | Python 3, só leitura | Baixo: 4 batidas a 80 bpm = 3,0 s | `tools/mscx2json/tests/fixtures/hinario.json` |

Lacunas de cobertura: não há teste de `reproducao.svelte.ts` (mudo e volume ao vivo, corrida no início), do fallback do gravado no `Sintetizador`, nem da validação de `lerVoz` (apoio 19).

## Testes não executados

- Nenhum teste auditivo: sem aparelho Android, sem fone, sem alto-falante de celular. AUD-002, AUD-004 e AUD-007 dependem disso.
- O pacote de sons gravados não foi baixado (regra de não usar rede), então nenhuma amostra foi medida nem ouvida, e a duração de 2,6 s vem da documentação.
- E2e e build não foram rodados (proibidos pelo briefing).
- Não escrevi testes novos para provar AUD-001 por execução, porque só o relatório pode ser criado. A prova é estática.

## Riscos a verificar

- **Entrada do hinário sem limite musical.** `src-tauri/src/hinario.rs:143` define `Nota(f32, f32, u8)`: aceita duração negativa ou zero, início negativo e MIDI de 128 a 255. O sintetizador não quebra (`Math.max(dur*seg, 0.05)`), mas uma altura acima de cerca de 136 sai como frequência inaudível ou rebatida. O dono é 12, com apoio de 06.
- **Picos na saída.** Os ataques são de 20 ms ou mais e o compressor tem ataque de 3 ms, então não se espera clipping. Ainda assim, convém medir o pico na saída com as quatro vozes nos instrumentos mais altos (tuba, trompa, clarinete, órgão suave). Fica com 08 e precisa de aparelho ou de contexto offline.
- **Nós que sobram.** Um compressor novo por `tocar` ou seek é ligado ao `destination` e nunca é desligado (`sintetizador.ts:185-186`). Em princípio o coletor recolhe, mas é bom observar a memória numa sessão longa com muitos seeks. Fica com 17.
- **Comentário no lugar errado.** O comentário do `tocar` ficou em cima de `descartarContexto` (`sintetizador.ts:158-162`). É só forma; fica com 20.

## Plano de regressão

1. Silenciar três vozes durante o carregamento do primeiro gravado: só o baixo soa (AUD-001).
2. Nota de 6 s em modo gravado: soa até o fim (AUD-002).
3. Gravado indisponível: a voz cai no sintetizado equivalente (AUD-003).
4. Baixo sozinho e com as quatro vozes: diferença de nível abaixo de 1 dB (AUD-004).
5. No Android: alternar Sintetizado/Gravado em cada instrumento, com volume e saída registrados.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 03 (treino por naipe, AUD-001 e AUD-002), 07 (ciclo tocar e reagendar), 12 (validação de `Nota`), 13 (loop no pacote, AUD-002 e AUD-003), 18 (aparelho), 19 (lacunas de teste), 22 (README e comentários, AUD-005).
- **Pendências do responsável:** decidir se o pacote de sons ganha pontos de loop (exige gerar o pacote de novo e atualizar o manifesto) e se `timbres.json` será medido de novo no GeneralUser GS.
- **Recomendação de aceite:** aceite com condições. Nada bloqueia; AUD-001 e AUD-002 deveriam entrar antes de divulgar o modo gravado para estudo por naipe.

## Veredito da persona

As quatro vozes são independentes na estrutura de áudio. A síntese tem envoltórias seguras e timbre por altura bem fundamentado. Os defeitos estão nas bordas: o estado do mudo no começo da reprodução (AUD-001) e a duração das notas longas no modo gravado (AUD-002). Os demais achados são de consistência entre síntese e gravado e de validação de dado antigo.

## Para o coordenador (00)

**As 5 mais importantes:**
1. AUD-001 (P2): mudo e volume mexidos durante o início da reprodução não chegam ao som, e a tela mostra outra coisa.
2. AUD-002 (P2): gravados sem loop, notas com mais de 2,6 s se calam antes da hora.
3. AUD-003 (P3): o fallback do `Sintetizador` vai para o órgão principal, não para o equivalente, e não avisa.
4. AUD-005 (P3): a síntese está medida no FluidR3 e os gravados são do GeneralUser GS; a premissa de calibração de volume nos comentários está errada.
5. AUD-004 (P3): o compressor padrão acopla o nível das vozes.

**Possível duplicação:** AUD-001 encosta no ciclo tocar e reagendar da 07 (corrida com `trocando` e `geracao`). AUD-002 pode aparecer na 13 como "pacote sem loop". A parte de documentação de AUD-005 (README e cabeçalho de `realista.ts`) pode aparecer na 22. A validação de `Nota` (em "Riscos") é da 12.

**Tratar primeiro:** AUD-001 (correção de poucas linhas em `reproducao.svelte.ts`, efeito direto no estudo por naipe), depois AUD-003 (uma linha) e por fim AUD-002, que exige gerar o pacote de novo.
