# Relatório da persona 07: motor de reprodução e sincronismo

## Identificação

- **Persona / auditor:** 07, motor de reprodução e sincronismo
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código web (Svelte/TS) que roda no WebView do Android (Tauri) e no navegador. Nenhum aparelho usado.
- **Artefatos analisados:** `src/lib/reproducao.svelte.ts`, `src/lib/sintetizador.ts`, `src/lib/tempo.ts`, `src/lib/vezes.ts`, `src/lib/Busca.svelte`, `src/lib/Miniplayer.svelte`, `src/lib/Player.svelte`, `src/lib/AndamentoDoTopo.svelte`, `src/lib/saidaAudio.ts`, `src/lib/Partitura.svelte` (efeito do destaque), `src/routes/hino/[numero]/+page.svelte` (karaokê), `src/routes/+layout.svelte`, `src/lib/metronomo.ts` (comparação), `node_modules/smplr` 1.2.0 (agendador), `tests/sintetizador.test.ts`, `tests/vezes.test.ts`, `docs/auditoria/rodada-202611/evidencias/vitest.txt`.
- **Ambiente e pré-requisitos:** worktree só de leitura; sem build, sem e2e, sem aparelho.

### Caminhos do perfil (0.3.0) conferidos

Todos os oito caminhos do perfil existem neste commit. Entraram no escopo, por serem a cadeia real do motor: `Player.svelte` (controles completos e regra de edição), `saidaAudio.ts` (contexto por rota e modo, novo desde a 0.3.0), `AndamentoDoTopo.svelte` e os consumidores de `reproducao.ponto()` (karaokê da letra e da partitura).

## Escopo e método

- **Dentro do escopo:** máquina de estados `parado`/`tocando`/`pausado`, `tocar`, `pausar`, `continuar`, `irPara`, `reagendar`, `parar`, a geração (`geracao`), a trava `trocando`, a busca pendente, o relógio de 200 ms, as duas réguas de tempo (`decorrido` e `audivel`), o reagendamento com outro andamento, tom ou instrumento, o contexto refeito por troca de rota, a fila do smplr.
- **Fora do escopo:** qualidade do som e dos timbres (08), letra e karaokê em si (09), ciclo de vida do Android (18), automação (19).
- **Método:** revisão estática com leitura linha a linha e simulação mental das intercalações de `await`. Testes: só a evidência já gravada em `evidencias/vitest.txt` (40 arquivos, 550 testes, todos passaram). Nenhum teste novo foi rodado.
- **Dados usados:** nenhum conteúdo de hino. Só o código e as fixtures sintéticas dos testes.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 3 | **P3:** 6
- **Riscos não verificados:** 4 (ver "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum

O motor é bem desenhado no caminho comum: trocar de hino cala o anterior na hora (`sintetizador.ts:173`), o Parar durante a espera do áudio é tratado pela `geracao` (`reproducao.svelte.ts:155-158`, `219-223`), a fila do smplr é esvaziada em `parar()` (`sintetizador.ts:278-291`, conferido contra `node_modules/smplr/dist/index.mjs:797-803`), soltar a barra várias vezes seguidas aplica só a última posição (`reproducao.svelte.ts:262-280`), e o seek converte segundos em batidas pelo andamento com que o som foi agendado, então vale mesmo com o andamento mudado na pausa. Andamento, tom e instrumento não se editam com o hino tocando (`Player.svelte:35`, `AndamentoDoTopo.svelte:15`), o que elimina o reagendamento no meio de uma nota em execução.

Os defeitos estão nas **janelas assíncronas longas**, que só existem quando um instrumento **gravado** carrega pela primeira vez (as amostras demoram a decodificar), e numa **troca de rota com o hino pausado**. Com só vozes sintetizadas, quase todas as janelas se fecham em microtarefas e os achados P3 de concorrência não se manifestam.

## Diagrama de estados (como o código está)

```
             tocar(h,p) [trocando]                     pausar() [sem trava]
 parado ─────────────────────────────► tocando ─────────────────────────────► pausado
   ▲   ◄──── erro no áudio (catch) ──┘    │  ▲ ◄──── continuar() [sem trava] ──────┘ │
   │                                       │  │      (reagenda antes, se o ajuste mudou)│
   │◄──── parar() / fim (decorrido ≥ duracao+0,15) ─┘  │                              │
   │◄──────────────────────────── parar() ─────────────┼──────────────────────────────┘
   │                                                    │
   │                  irPara(s) [trocando; tocando segue tocando, pausado fica pausado]
   │                  alternar(h,p): outro hino ou outra parte -> tocar; a mesma -> pausar/continuar
```

Durante `tocar()` de um hino B com A tocando, o estado visível continua "A tocando" (com o relógio parado e sem som) até o áudio de B ficar pronto: não há estado "carregando".

## Linha do tempo das duas réguas

```
render (ctx.currentTime)  ──|nota|────────|nota|──────►   decorrido(): barra, tempo, miniplayer, parteTocando, fim
                               ↓ outputLatency (fio ~10-40 ms; Bluetooth 150-300 ms, típico)
audível                   ─────|nota|────────|nota|───►   audivel(): karaokê, partitura, enchimento do botão da parte
pausa: audivel() passa a valer decorrido() (salta para a frente pela latência); ao continuar volta para trás.
```

## Achados

### [P2] Mudar andamento, tom ou instrumento enquanto o hino ainda carrega deixa o app acreditando num ajuste que não está tocando

- **ID:** REP-001
- **Status:** Provável
- **Confiança:** Média. A sequência está no código, sem ambiguidade; a janela só é larga o bastante para um toque humano quando um instrumento gravado carrega pela primeira vez, o que não medi num aparelho.
- **Ambiente:** `2260eac`, qualquer plataforma; hino com uma voz em instrumento gravado ainda não carregado nesta sessão.
- **Evidência:**
  - `src/lib/reproducao.svelte.ts:149-154`: o som é agendado com `c.andamento`, `c.transposicao` e `[...c.instrumentos]` lidos **antes** do `await`.
  - `src/lib/reproducao.svelte.ts:159-174`: depois do `await`, `atual.andamento` (linha 166) e `agendado` (linhas 169-174) leem `c` **de novo**: `agendado = { vozes, andamento: c.andamento, transposicao: c.transposicao, instrumentos: [...c.instrumentos] }`.
  - `src/lib/sintetizador.ts:202-208`: o `await Promise.all(... this.real(...))` espera as amostras.
  - `src/lib/Player.svelte:35` e `src/lib/AndamentoDoTopo.svelte:15`: com o estado ainda `parado`, os controles estão habilitados durante essa espera.
  - `src/lib/reproducao.svelte.ts:85-89` e `247`: `continuar()` só reagenda se `mudou(c, agendado)`, que agora dá falso.
- **Pré-condições:** voz em instrumento gravado que ainda não foi carregado nesta sessão.
- **Passos:** 1. Tocar o hino. 2. Durante o carregamento, mudar o andamento de 90 para 60 (ou o tom em +2, ou outro instrumento). 3. Esperar o som começar. 4. Pausar e continuar.
- **Esperado:** o som sai com o ajuste que a tela mostra, ou o ajuste vale ao continuar.
- **Observado (pela leitura):** o som sai a 90 bpm (ou no tom antigo, ou no instrumento antigo); `atual.andamento` vale 60, então `ponto()` (`reproducao.svelte.ts:337`), o karaokê, a partitura e a conversão do seek (`273`) usam a régua errada; pausar e continuar não corrige, porque `agendado` já diz 60.
- **Impacto:** karaokê e destaque da partitura fora de compasso; o seek cai noutro ponto; a tela mostra um tom que não é o que soa (erro musical para quem acompanha). Só se desfaz com Parar e Tocar.
- **Recomendação:** guardar numa constante local os ajustes usados no agendamento e montar `atual` e `agendado` com ela, e não com `c` relido depois do `await`.
- **Regressão sugerida:** teste do store com o `Sintetizador` falso cujo `tocar` resolve só sob comando: mudar `cfg.andamento` entre a chamada e a resolução e exigir que `continuar()` reagende com o andamento novo.
- **Responsável sugerido:** 07 (motor); apoio 09 (karaokê).

### [P2] Seek com o hino pausado depois de trocar de fone ou de modo de áudio faz o som tocar com a tela mostrando "pausado"

- **ID:** REP-002
- **Status:** Provável
- **Confiança:** Média. O caminho de código é determinístico; que o `AudioContext` novo nasça `running` no WebView depende da política de autoplay (o toque na barra é gesto do usuário, então é o esperado), e isso não foi visto num aparelho.
- **Ambiente:** `2260eac`, Android (a rota vem da ponte `rotaDeSaida`), ou qualquer plataforma ao mudar o modo de saída em Ajustes.
- **Evidência:**
  - `src/lib/saidaAudio.ts:77-80`: a chave do contexto é `rota:modo`, relida a cada `tocar`.
  - `src/lib/sintetizador.ts:174-181`: se a chave mudou, `descartarContexto()` fecha o contexto suspenso e `criarContexto()` faz um novo; `if (!partida.pausado) await this.ctx.resume();` não retoma, mas **também não suspende** o contexto novo.
  - `src/lib/reproducao.svelte.ts:272-276`: `irPara` com o hino pausado chama `reagendar(batida, true)` e não muda o estado.
  - O teste `tests/sintetizador.test.ts:103-122` cobre a troca de contexto só com `pausado` falso.
- **Pré-condições:** hino pausado; a rota (fone com fio, USB, Bluetooth, alto-falante) ou o modo de saída daquela rota muda.
- **Passos:** 1. Tocar e pausar. 2. Tirar o fone (ou mudar o modo em Ajustes, Saída de áudio). 3. Arrastar a barra de progresso e soltar.
- **Esperado:** o hino continua pausado no ponto novo.
- **Observado (pela leitura):** as notas são agendadas num contexto que roda: a música toca a partir do ponto escolhido; o estado continua `pausado`, o botão mostra "continuar", o relógio da tela fica parado (`pararRelogio`, linha 274). O fim não é detectado (o relógio só volta com `continuar`).
- **Impacto:** som inesperado, possivelmente pelo alto-falante (o fone acabou de sair), com a interface dizendo o contrário. Contorno: Parar.
- **Recomendação:** em `Sintetizador.tocar`, quando `partida.pausado` for verdadeiro e o contexto acabou de ser criado, suspendê-lo (`await ctx.suspend()`) antes de agendar.
- **Regressão sugerida:** em `tests/sintetizador.test.ts`, trocar a rota e chamar `tocar(..., { pausado: true })`: exigir `reg.suspend === 1` no contexto novo (ou `state === "suspended"`).
- **Responsável sugerido:** 07; apoio 18 (rota e ciclo de vida no Android).

### [P2] O motor não percebe quando o sistema suspende o áudio: fica "tocando" com o relógio parado e sem som

- **ID:** REP-003
- **Status:** Risco a verificar
- **Confiança:** Média. A ausência do tratamento está no código; o comportamento do WebView numa interrupção (ligação, outro app tomando o áudio) só se prova num aparelho.
- **Ambiente:** `2260eac`, Android/WebView e WebKit.
- **Evidência:**
  - `src/lib/sintetizador.ts:172-237` e `255-261`: nenhum `onstatechange` e nenhuma conferência de `ctx.state` depois de `resume()`.
  - `src/lib/reproducao.svelte.ts:106-112`: o fim só é detectado quando `decorrido` chega à duração; com o relógio do áudio congelado, nunca chega.
  - Comparação: o metrônomo trata os dois casos (`src/lib/metronomo.ts:216-229`: "Alguns navegadores ... resolvem `resume()` com o contexto ainda suspenso"; `ctx.onstatechange` para e avisa).
  - `grep` por `AudioFocus` e `BECOMING_NOISY` em `src-tauri` não encontra nada: não há foco de áudio nativo que avise a camada web.
- **Pré-condições:** hino tocando; o sistema suspende ou interrompe o contexto.
- **Passos:** 1. Tocar um hino no Android. 2. Receber uma ligação ou abrir outro app que toque áudio. 3. Voltar.
- **Esperado:** o app passa a "pausado" (ou para) e avisa, como o metrônomo.
- **Observado:** a verificar. Pela leitura: estado `tocando`, tempo congelado, serviço em primeiro plano e tela ligada mantidos (`+layout.svelte:27-34`), até a pessoa tocar em pausar e continuar.
- **Impacto:** estado divergente do que se ouve; notificação e tela ligada sem som.
- **Recomendação:** replicar no `Sintetizador` o padrão do metrônomo: conferir `ctx.state` depois do `resume()` e, num `onstatechange` para fora de `running` sem pausa pedida, avisar o store para ir a `pausado`.
- **Regressão sugerida:** teste com o `FakeCtx` mudando `state` para `"interrupted"` e disparando `onstatechange`: o store deve sair de `tocando`.
- **Responsável sugerido:** 07; apoio 18.

### [P3] Parar (ou abrir metrônomo, afinador ou gravador) enquanto um gravado carrega mostra um erro de áudio falso

- **ID:** REP-004
- **Status:** Provável
- **Confiança:** Média. Depende de uma voz gravada e outra sintetizada no mesmo hino e de a parada cair dentro do carregamento.
- **Evidência:**
  - `src/lib/sintetizador.ts:191-196`: `this.ganhos` é montado antes do `await Promise.all` (`202-208`).
  - `src/lib/sintetizador.ts:293`: `parar()` faz `this.ganhos = []`.
  - `src/lib/sintetizador.ts:231`: depois do `await`, a voz sintetizada usa `this.ganhos[i]`, agora `undefined`; `agendarNota` faz `connect(undefined)` (`sintetizador.ts:82-84`), o que lança.
  - `src/lib/reproducao.svelte.ts:178-183`: o `catch` de `tocar` grava `erro = String(e)` sem olhar a `geracao`; o `Player` mostra o aviso `player.erro_audio` (`Player.svelte:162-164`).
  - Quem chama `reproducao.parar()` nessa janela: `Metronomo.svelte:63`, `Afinador.svelte:67,123`, `QualNota.svelte:70`, `Gravador.svelte:154,427`, e o Parar do miniplayer quando outro hino tocava.
  - Na mesma família: `duracao = await sint.tocar(...)` (`reproducao.svelte.ts:149` e `209`) é gravado antes da conferência da `geracao`, então a duração do som cancelado fica no store depois do `parar()` (inofensivo hoje, porque `atual` é nulo).
- **Esperado:** parar durante o carregamento não mostra erro.
- **Observado (pela leitura):** o aviso de erro de áudio aparece no painel Ouvir na próxima visita, até o próximo `tocar`.
- **Impacto:** mensagem enganosa; nada toca.
- **Recomendação:** em `Sintetizador.tocar`, usar as referências locais (`ganhos`, `mestre`) em vez de `this.ganhos[i]` depois do `await`, e no `catch` de `reproducao.tocar` ignorar o erro quando a `geracao` mudou.
- **Regressão sugerida:** teste com `real()` pendente: chamar `parar()` antes de resolver e exigir que `tocar` não rejeite.
- **Responsável sugerido:** 07.

### [P3] Arrastar a barra enquanto "continuar" reagenda descarta a posição pedida

- **ID:** REP-005
- **Status:** Provável
- **Confiança:** Média. A janela só é perceptível quando o reagendamento carrega um gravado novo.
- **Evidência:** `src/lib/reproducao.svelte.ts:262-266` guarda `buscaPendente` quando `trocando`; só o laço do próprio `irPara` (`270-280`) a consome. `continuar()` (`244-254`) e `tocar()` (`130-187`) põem `trocando` e não a consomem; o próximo `irPara` a zera (`268`).
- **Passos:** 1. Pausar. 2. Trocar uma voz para um instrumento gravado ainda não carregado. 3. Continuar e, durante o carregamento, soltar a barra noutro ponto.
- **Esperado:** o hino continua do ponto escolhido por último.
- **Observado (pela leitura):** continua do ponto da pausa; a barra volta. O mesmo vale para pausar e para tocar noutra parte durante qualquer `trocando`: o toque é ignorado sem retorno (`189-190`, `131`, `245`).
- **Impacto:** toque perdido; a pessoa repete.
- **Recomendação:** ao fim de `continuar()`, aplicar a `buscaPendente` pelo mesmo caminho do `irPara`.
- **Regressão sugerida:** teste do store: `continuar()` com `tocar` falso pendente, `irPara(30)` no meio, exigir `decorrido ≈ 30` depois.
- **Responsável sugerido:** 07.

### [P3] `pausar()` e `continuar()` não usam a trava `trocando`: Parar ou seek no meio deixam o estado inconsistente por um instante

- **ID:** REP-006
- **Status:** Risco a verificar
- **Confiança:** Baixa. A janela é a duração de `ctx.suspend()` ou `ctx.resume()`, normalmente milissegundos.
- **Evidência:** `src/lib/reproducao.svelte.ts:189-195` e `251-253`: depois do `await`, gravam `estado = "pausado"` ou `"tocando"` sem conferir a `geracao`. Se `parar()` rodou no meio, fica `estado` diferente de `parado` com `atual === null`. Se `irPara` rodou durante o `suspend`, o `resume` do reagendamento pode vencer e o som toca com o estado `pausado`.
- **Esperado:** `pausar` e `continuar` desistem quando a `geracao` mudou.
- **Observado:** a verificar. No primeiro caso, o relógio chama `parar()` em 200 ms, porque `duracao` é 0 (`110`), e o estado se corrige sozinho; no segundo, não se corrige.
- **Impacto:** baixo; estado divergente raro.
- **Recomendação:** guardar a `geracao` antes do `await` em `pausar` e `continuar` e sair sem mexer no estado se ela mudou, e marcar `trocando` durante o `suspend`/`resume`.
- **Regressão sugerida:** teste do store com `suspend` pendente e `parar()` no meio: estado final `parado`.
- **Responsável sugerido:** 07.

### [P3] Duas réguas de tempo: a barra, o rótulo da parte e o fim usam o tempo entregue ao hardware; o karaokê e o enchimento usam o tempo audível

- **ID:** REP-007
- **Status:** Confirmado (a divergência no código); o tamanho do efeito depende da latência do aparelho.
- **Confiança:** Alta para a divergência; Média para o efeito visível.
- **Evidência:**
  - `src/lib/reproducao.svelte.ts:108-110`: `decorrido = sint.decorrido()` (sem descontar a latência), usado na barra e no tempo (`Miniplayer.svelte:271,288`; `Player.svelte:36,238-241`) e no fim.
  - `src/lib/reproducao.svelte.ts:366-370`: `parteTocando` usa `decorrido`; `ponto()` (`337`) usa `sint.audivel()`.
  - `src/lib/Player.svelte:69` (destaque da parte, por `parteTocando`) e `72-77` (enchimento, por `ponto()`): na virada de uma parte para a outra, durante `outputLatency` segundos o botão destacado é o novo e o enchimento é o do antigo, que já não está destacado.
  - `src/lib/sintetizador.ts:251`: com o contexto fora de `running`, `audivel()` passa a valer `decorrido()`: ao pausar, o karaokê e a partitura pulam para a frente pela latência; ao continuar, voltam.
- **Esperado:** uma régua só para tudo que a pessoa vê junto com o som.
- **Observado (pela leitura):** com Bluetooth (latência de 150 a 300 ms, típica), o rótulo "Segunda vez" do miniplayer e o destaque do botão mudam antes de a parte soar; a barra fica adiantada; a sílaba acesa salta na pausa.
- **Impacto:** inconsistência visual pequena; não afeta o som.
- **Recomendação:** derivar `parteTocando` e o tempo mostrado de `audivel()` (o fim pode continuar no `decorrido`) e congelar o desconto de latência no momento da pausa em vez de zerá-lo.
- **Regressão sugerida:** em `tests/sintetizador.test.ts`, com `outputLatency = 0,2`: ao passar `state` para `"suspended"`, `audivel()` não pode avançar.
- **Responsável sugerido:** 07; apoio 09 e 10.

### [P3] Depois de mudar o andamento na pausa, a pausa de 2 s entre as partes deixa de ter 2 s

- **ID:** REP-008
- **Status:** Confirmado (por leitura)
- **Confiança:** Alta. É aritmética direta do código.
- **Evidência:** `src/lib/reproducao.svelte.ts:139-143`: a pausa entre partes é convertida em batidas pelo andamento do **início** e embutida nas vozes de `montarTudo`; `reagendar` (`209-218`) reaproveita `agendado.vozes` com o andamento novo. A duração prevista do botão recalcula com 2 s (`Player.svelte:150-154`).
- **Passos:** 1. "Hino todo" a 90 bpm. 2. Pausar, mudar para 45 bpm. 3. Continuar.
- **Esperado:** 2 s entre as vezes (`PAUSA_ENTRE_PARTES_S`, `vezes.ts:165`).
- **Observado (pela leitura):** 4 s a 45 bpm; 1,125 s a 160 bpm. A duração na barra deixa de bater com a duração prevista do botão "hino todo".
- **Impacto:** pequeno; a respiração entre as estrofes muda com o andamento.
- **Recomendação:** ao reagendar com outro andamento em "tudo", remontar as vozes e os marcos com a pausa recalculada, convertendo a posição pela parte e pelo deslocamento dentro dela.
- **Regressão sugerida:** teste puro: posição na 2ª vez a 90 bpm convertida para 45 bpm cai no mesmo ponto musical, e a pausa remontada continua com 2 s.
- **Responsável sugerido:** 07; apoio 06.

### [P3] O store de reprodução não tem nenhum teste

- **ID:** REP-009
- **Status:** Confirmado
- **Confiança:** Alta. `grep -rl reproducao tests` não devolve nada; a lacuna já está registrada em `docs/roadmap-pendencias.md:84-85`.
- **Evidência:** os 550 testes que passaram (`evidencias/vitest.txt`) cobrem `Sintetizador` e `vezes`, mas nenhum caminho de `tocar`/`pausar`/`irPara`/`parar` com `await` intercalado, que é onde estão REP-001 a REP-006.
- **Impacto:** as regressões de concorrência não têm rede.
- **Recomendação:** testar `reproducao.svelte.ts` no Vitest com o compilador do Svelte (runes em `.svelte.ts`) e um `Sintetizador` falso cujas promessas resolvem sob comando.
- **Regressão sugerida:** as listadas em cada achado acima.
- **Responsável sugerido:** 19 (dona da automação); 07 fornece os cenários.

## Respostas às perguntas do perfil

- **Há som residual?** Não no caminho comum: `parar()` cala as fontes sintetizadas, esvazia a fila do smplr e desliga o mestre (`sintetizador.ts:269-296`); trocar de hino cala o anterior antes de qualquer `await` (`sintetizador.ts:173`). A exceção é o REP-002 (som com o estado pausado).
- **Há salto temporal?** Sim, pequeno, entre as réguas (REP-007), e na pausa entre as partes depois de mudar o andamento (REP-008).
- **Há estado divergente?** Sim, em janelas assíncronas: REP-001, REP-002, REP-003, REP-006.
- **A posição no miniplayer coincide com o fluxo audível?** Não exatamente: ela mostra o tempo entregue ao hardware, adiantado pela `outputLatency` (REP-007). Com fio, é imperceptível; com Bluetooth, provavelmente perceptível no rótulo da parte.

## Cenários prioritários (pela leitura)

| # | Cenário | Resultado da leitura |
|---|---|---|
| 1 | Tocar, pausar, seek, continuar, alterar BPM, parar em sequência | Correto com vozes sintetizadas (a conversão usa `agendado.andamento`; o BPM só muda parado ou pausado). Com gravados carregando: REP-001, REP-005. |
| 2 | Arrastar para outra vez durante os 2 s de pausa | Correto: `notasAPartirDe` não depende das pausas; `decorrido` vai ao ponto na hora e `revisaoDoPonto` avisa a partitura. |
| 3 | Trocar de hino com o anterior tocando | O anterior cessa na hora. Até o novo ficar pronto, o miniplayer mostra o anterior como "tocando", com o tempo parado e sem som (sem estado "carregando"); outro toque nesse meio é ignorado (REP-005). |

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Suíte Vitest completa (rodada uma vez pela coordenação) | Node, `2260eac` | Passou (550/550) | `evidencias/vitest.txt` |
| T-02 | Conferência do agendador do smplr 1.2.0 (`stop()` limpa a fila e o intervalo; `schedule` religa) | leitura de `node_modules/smplr/dist/index.mjs:765-823` | Conferido | trecho citado |
| T-03 | Busca por testes do store | `grep -rl reproducao tests` | Nenhum | REP-009 |
| T-04 | Regressões propostas de REP-001 a REP-008 | não escritas (o briefing proíbe criar arquivos) | Não executado | — |

## Testes não executados

- Qualquer teste em aparelho Android: troca de rota com o hino pausado (REP-002), interrupção do áudio pelo sistema (REP-003), medição da `outputLatency` com fio e Bluetooth (REP-007), tempo de carregamento dos gravados na primeira vez (a janela de REP-001, REP-004, REP-005).
- E2e e builds: proibidos pelo briefing.
- As regressões unitárias propostas: escrevê-las exigiria criar arquivos fora do relatório.
- Hinos reais curtos, longos, com introdução e com final: não usados (sem conteúdo de terceiros); a leitura de `vezes.ts` e de `ponto()` cobriu os quatro tipos sem achado próprio.

## Riscos a verificar

- **Sem foco de áudio nativo:** tirar o fone com o hino tocando não pausa (não há `BECOMING_NOISY` nem foco de áudio em `src-tauri`); o som passa ao alto-falante. Dono: 18.
- **Agendador do smplr em segundo plano:** as notas gravadas saem por um `setInterval` de 50 ms com 200 ms de antecedência (`smplr/dist/index.mjs:765-823`); se o WebView frear os temporizadores com a tela apagada, as vozes gravadas atrasam ou falham, e as sintetizadas (todas agendadas de uma vez) não. O metrônomo já compensa isso (`metronomo.ts:230-231`); o sintetizador não. Donos: 18 e 08.
- **Corte no fim e no Parar:** o fim chama `parar()` em `duracao + 0,15 s` (`reproducao.svelte.ts:110`), e `parar()` desliga o mestre na hora (`sintetizador.ts:294`): pode cortar a cauda de soltura das amostras gravadas e dar estalo no Parar. Dono: 08.
- **Relógio de 200 ms em segundo plano:** com temporizadores freados, o fim do hino demora a ser detectado e o serviço em primeiro plano e a tela ligada seguem por mais tempo. Dono: 18.

## Plano de regressão

1. Mudar BPM, tom e instrumento durante o carregamento de um gravado: o que soa, o karaokê e o "continuar" usam o mesmo ajuste (REP-001).
2. Pausar, trocar a rota, fazer seek: continua pausado (REP-002).
3. Interrupção do sistema com o hino tocando: o estado sai de `tocando` (REP-003).
4. Testes do store com um sintetizador falso de promessas controladas (REP-004 a REP-006, REP-009).
5. No Android real com fone Bluetooth: rótulo da parte, barra e karaokê viram juntos com o som (REP-007).

## Encaminhamentos e decisão

- **Outras personas a envolver:** 18 (REP-002, REP-003, foco de áudio, temporizadores em segundo plano), 08 (corte de cauda e estalo), 09 e 10 (réguas do karaokê e da partitura), 19 (REP-009), 06 (REP-008, pausa entre as partes).
- **Pendências do responsável:** decidir se a pausa entre as partes deve ser fixa em segundos também depois de mudar o andamento (REP-008).
- **Recomendação de aceite:** aceite com condições. Nada bloqueia; REP-001 e REP-002 devem entrar antes de os gravados serem o padrão.

## Veredito da persona

Aceite com condições. Nenhum P0 ou P1. O caminho comum (sintetizado, tocar, pausar, seek, parar, trocar de hino) está correto pela leitura e tem as proteções certas (geração, busca pendente, fila do smplr esvaziada). Os defeitos estão nas janelas longas criadas pelo carregamento dos gravados e na troca de contexto com o hino pausado.

## Para o coordenador (00)

**As 5 mais importantes:**
1. REP-001 (P2): ajustes mudados durante o carregamento ficam registrados sem ter sido aplicados; karaokê e seek fora de régua, e "continuar" não corrige.
2. REP-002 (P2): seek pausado depois de trocar de rota toca som com a tela em "pausado".
3. REP-003 (P2, a verificar): sem `onstatechange` no sintetizador; o estado fica "tocando" sem som após uma interrupção do sistema (o metrônomo já trata isso).
4. REP-007 (P3): duas réguas de tempo (barra e rótulo da parte por `decorrido`, karaokê por `audivel`).
5. REP-009 (P3): o store não tem nenhum teste; os achados de concorrência não têm rede.

**Possível duplicação:** REP-003 e o risco do foco de áudio com a 18 (ciclo de vida); REP-007 com a 09 e a 10 (efeito no karaokê e na partitura); REP-009 com a 19; o corte de cauda e o estalo no Parar com a 08 (deixei só como risco).

**Tratar primeiro:** REP-002 (correção de uma linha em `Sintetizador.tocar`, mais o teste) e REP-001 (capturar os ajustes numa constante antes do `await`); depois REP-003, seguindo o padrão do metrônomo.
