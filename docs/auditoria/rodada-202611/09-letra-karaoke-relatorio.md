# Relatório da persona 09: letra, estrofes e karaokê

## Identificação

- **Persona / auditor:** 09, letra, estrofes e karaokê
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6), worktree `/home/eduardo/Development/BibliotecaMusical-auditoria`
- **Data:** 2026-11-26
- **Plataformas:** revisão estática; testes unitários (Node/Vitest) nesta máquina Linux. Nenhum Android, nenhum Chrome.
- **Artefatos analisados:** `src/routes/hino/[numero]/+page.svelte`, `src/lib/karaoke.ts`, `src/lib/letra.ts`, `src/lib/leitura.ts`,
  `src/lib/preferencias.ts`, `src/lib/reproducao.svelte.ts`, `src/lib/sintetizador.ts`, `src/lib/Partitura.svelte` (comparação),
  `src/lib/Miniplayer.svelte`, `src/lib/AndamentoDoTopo.svelte`, `src/lib/vezes.ts`, `src/lib/tema.css`, `src/lib/movimento.css`,
  `src-tauri/src/hinario.rs`, `tools/mscx2json/src/main.rs` (geração das marcas), `src-tauri/exemplo/hinario.json`, `docs/FORMATO.md`,
  `docs/correcoes-da-letra.md`, `tests/karaoke.test.ts`, `tests/letra.test.ts`, `tests/leitura.test.ts`, `tests/e2e/karaoke.mjs`,
  `docs/auditoria/rodada-202611/evidencias/`.
- **Ambiente e pré-requisitos:** `node_modules` só leitura. Sem aparelho, sem e2e (proibido pelo briefing).

**Caminhos do perfil (escrito para a 0.3.0):** todos os nove existem neste commit. Nenhum sumiu.

## Escopo e método

- **Dentro do escopo:** separação da letra em estrofes (incluindo Coro e Final), validação da sincronia (Rust e TS), escolha da
  sílaba (`marcasDaVez`, `marcaEm`), o laço de atualização do destaque na tela, a rolagem automática, tamanho e alinhamento
  persistidos, contraste e distinção do realce, idioma do conteúdo, cobertura dos testes.
- **Fora do escopo:** motor de reprodução em si (07), leitor de tela em profundidade (05), conversor MuseScore (11), importação (12).
- **Método:** revisão estática com cadeia de chamadas; uma execução curta de Vitest; leitura das evidências já geradas.
- **Dados usados:** só os fictícios do repositório (`tests/`, `tests/e2e/karaoke.mjs`, `src-tauri/exemplo/hinario.json`).

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 2 | **P3:** 5
- **Riscos não verificados:** 2 (KAR-006 e KAR-007, dependem de aparelho ou do pacote real)
- **Bloqueadores de publicação:** nenhum

**O destaque mostra a sílaba certa no instante certo?** Sim, nos caminhos cobertos: tocar, pausar (congela), seek tocando, seek
pausado **depois de continuar**, troca de vez, coro e final. A escolha da sílaba é pura e bem testada (`tests/karaoke.test.ts`,
`tests/letra.test.ts`), e o laço lê o relógio do áudio a cada quadro (`+page.svelte:138-158`). Duas exceções: o seek com a música
**pausada** não atualiza o destaque até continuar (KAR-001), e a compensação de latência considera só parte do atraso (KAR-006,
a verificar no aparelho).

**A letra continua utilizável sem dados de sincronia?** Sim. Sem sincronia, ou com sincronia que não combina com a letra,
`sincroniaOk` é falso, o botão do karaokê some e a letra é mostrada inteira (`+page.svelte:100-102`, `190`, `307-319`). Sincronia
semanticamente ruim é descartada no Rust sem recusar o hino (`hinario.rs:184-188`). A exceção é o erro de **tipo** na sincronia,
que recusa o hinário inteiro (KAR-003).

## Achados

### [P2] Seek com a música pausada não move o destaque da letra até continuar

- **ID:** KAR-001
- **Status:** Confirmado (análise estática da reatividade; o e2e não cobre o instante)
- **Confiança:** Alta. A lista de dependências do efeito é explícita e a da Partitura, no mesmo cenário, foi corrigida de propósito.
- **Ambiente:** `2260eac`, qualquer plataforma; hino fictício com sincronia (o 999 do e2e serve).
- **Evidência:**
  - `src/routes/hino/[numero]/+page.svelte:138-150`: o efeito do karaokê depende só de `karaokeAtivo`, `aba`, `hino`,
    `reproducao.estado` e `reproducao.atual`; a leitura da posição está dentro de `untrack(atualizarKaraoke)`. Pausado, não há laço de quadros
    (`if (estado !== "tocando") return;`).
  - `src/lib/reproducao.svelte.ts:260-281` e `:232`: `irPara` muda `decorrido` e `revisaoDoPonto`, mas não muda `estado` (continua
    `"pausado"`) nem troca o objeto `atual`. Nada que o efeito da letra lê muda.
  - `src/lib/Partitura.svelte:363-367`: a Partitura resolve exatamente isto (`void reproducao.decorrido; void reproducao.revisaoDoPonto;`
    quando não está tocando). A letra não tem o equivalente.
  - `src/lib/Miniplayer.svelte:41`: o slider do miniplayer, visível na aba Letra, chama `reproducao.irPara`.
  - `tests/e2e/karaoke.mjs:438-448`: o e2e volta para 0:03 com a música pausada, mas só confere a sílaba **depois** de continuar e esperar 0,7 s.
- **Pré-condições:** hino com sincronia, karaokê ligado, aba Letra.
- **Passos:** 1. Tocar o hino todo e pausar no meio da 2ª estrofe. 2. Na aba Letra, arrastar o slider do miniplayer para a 1ª estrofe e soltar. 3. Olhar a letra sem continuar.
- **Esperado:** a estrofe, a linha e a sílaba acesas passam para o ponto escolhido (como acontece na Partitura).
- **Observado:** pela leitura do código, o destaque fica na sílaba da 2ª estrofe; só se corrige ao tocar em continuar (ou ao trocar de aba e voltar). A rolagem também não vai para o ponto novo.
- **Impacto:** quem pausa para achar um trecho e arrasta a barra vê a letra apontando o lugar antigo. Contorno: continuar e pausar de novo.
- **Recomendação:** no efeito do karaokê da letra, depender de `reproducao.decorrido` e `reproducao.revisaoDoPonto` quando não está tocando, como em `Partitura.svelte:363-367`.
- **Regressão sugerida:** no e2e, depois de `buscar(".mini .busca-entrada", 3)` com a música pausada, conferir `.trecho` = "fa" e a estrofe 1 **antes** de continuar.
- **Responsável sugerido:** 09 (apoio 07).

### [P2] A rolagem automática puxa a letra de volta mesmo quando a pessoa rolou para ler outro trecho

- **ID:** KAR-002
- **Status:** Confirmado (o caminho do código não tem nenhuma guarda de interação); o incômodo real precisa ser visto no celular
- **Confiança:** Média. O comportamento é certo; o tamanho do incômodo depende do uso.
- **Ambiente:** `2260eac`, qualquer plataforma.
- **Evidência:** `src/routes/hino/[numero]/+page.svelte:160-179`. A cada troca de linha acesa, se a linha não está à vista, chama
  `el.scrollIntoView({ block: "center" })` (linha 178). Não há registro de toque, roda do mouse, `scroll` do usuário nem período de
  carência; o único filtro é "a linha está fora da tela". Não há teste (unitário ou e2e) sobre rolagem com interação.
- **Pré-condições:** hino com sincronia mais alto que a tela, karaokê ligado, tocando.
- **Passos:** 1. Tocar o hino todo e ficar na aba Letra. 2. Durante a 1ª estrofe, rolar para baixo para ler a 3ª. 3. Esperar a próxima troca de linha (poucos segundos).
- **Esperado:** enquanto a pessoa está rolando ou acabou de rolar, a letra não se mexe sozinha; a rolagem automática volta depois de alguns segundos sem interação (ou por um botão "voltar à linha").
- **Observado:** pelo código, na próxima troca de linha a tela volta para a linha que soa, a cada linha, enquanto a pessoa não desligar o karaokê.
- **Impacto:** quem quer ler adiante (preparar a próxima estrofe, conferir o coro) é interrompido a cada verso. Contorno: desligar o karaokê, o que também apaga o destaque.
- **Recomendação:** suspender a rolagem automática por alguns segundos depois de qualquer rolagem iniciada pela pessoa (`wheel`, `touchmove`, teclas de rolagem), sem desligar o destaque.
- **Regressão sugerida:** e2e: tocando, rolar a página para o fim, esperar uma troca de linha e conferir que `scrollY` não mudou; esperar a carência e conferir que voltou a seguir.
- **Responsável sugerido:** 09 (apoio 04, 05).

### [P3] Erro de tipo na sincronia recusa o hinário inteiro, ao contrário do que o código e o FORMATO prometem

- **ID:** KAR-003
- **Status:** Confirmado (estático)
- **Confiança:** Alta. É o comportamento padrão do `serde` com tipos estritos; o próprio teste dos compassos (`hinario.rs:678`) documenta o mesmo efeito para eles.
- **Ambiente:** `2260eac`, leitura do hinário no Rust.
- **Evidência:**
  - `src-tauri/src/hinario.rs:51-53`: "Se estiver malformada, é descartada na leitura: o hino continua importando".
  - `src-tauri/src/hinario.rs:96` (`Trecho(pub f32, pub u32, pub u32)`) e `:103` (`estrofe: u32`): `de`, `ate` e `estrofe` negativos, fracionários,
    nulos ou de outro tipo falham a desserialização.
  - `src-tauri/src/hinario.rs:175-177`: falha de desserialização vira `json_invalido` para o hinário todo, antes do descarte da linha 184.
  - `docs/FORMATO.md:164-165`: "uma estrutura malformada (...) é descartada sem recusar o hino".
- **Pré-condições:** um hino com, por exemplo, `"linhas": [[[0, -1, 2]]]` ou `"estrofe": "1"`.
- **Passos:** 1. Montar um hinário fictício com um desses trechos. 2. Ler com `hinario::ler`.
- **Esperado:** pela documentação, só a sincronia daquele hino some.
- **Observado:** pelo código, o hinário inteiro é recusado com `json_invalido`. O descarte tolerante só vale para erros de valor (tempo negativo, `de >= ate`).
- **Impacto:** baixo hoje (o conversor só emite inteiros não negativos), mas um defeito num extra derruba todos os hinos, e a promessa escrita engana quem gera pacotes por outra ferramenta.
- **Recomendação:** decidir e alinhar: ou ler a sincronia de forma tolerante (desserializar como valor genérico e descartar o que não servir), ou corrigir `hinario.rs:51-53` e `FORMATO.md:164-165` para dizer que erro de tipo recusa o hinário, como já se assume para os compassos.
- **Regressão sugerida:** teste Rust com `de` negativo e com `estrofe` em texto, conferindo o comportamento escolhido.
- **Responsável sugerido:** 12 (apoio 09, 22).

### [P3] O FORMATO diz que "estrofe 0" é malformada e descartada, mas ela é o coro e o final

- **ID:** KAR-004
- **Status:** Confirmado
- **Confiança:** Alta.
- **Ambiente:** `2260eac`, documentação.
- **Evidência:** `docs/FORMATO.md:165` lista "estrofe 0" entre as estruturas descartadas. O mesmo arquivo, nas linhas 151 e 156, diz que o coro e o
  final **são** a estrofe 0. O código aceita: `src-tauri/src/hinario.rs:115-129` (`estrofes_validas` não olha o número) e o teste
  `sincronia_com_o_coro_na_estrofe_0_e_aceita` (`hinario.rs:562`); no TS, `src/lib/letra.ts:4` e `:25` dão `numero: 0` ao coro e ao final.
- **Passos:** ler `docs/FORMATO.md:150-165`.
- **Esperado:** a lista de malformações coincide com o que o código descarta.
- **Observado:** a linha 165 contradiz as linhas 151 e 156 e o código (provavelmente sobra de antes do coro).
- **Impacto:** quem gera pacotes pode deixar de emitir a sincronia do coro achando que ela seria descartada.
- **Recomendação:** tirar "estrofe 0" da lista em `FORMATO.md:165`.
- **Regressão sugerida:** nenhuma automática; revisão do documento junto com KAR-003.
- **Responsável sugerido:** 09 (apoio 22).

### [P3] A conferência "a sincronia combina com a letra" só pega letra encurtada

- **ID:** KAR-005
- **Status:** Confirmado (estático)
- **Confiança:** Alta.
- **Ambiente:** `2260eac`.
- **Evidência:** `src/lib/karaoke.ts:18-31`. A conferência verifica que a estrofe existe, que não há linhas demais e que `de < ate <= tamanho da linha`. O comentário em
  `karaoke.ts:33-36` e `docs/FORMATO.md:163-164` dizem que, "se a letra foi editada", o karaokê desliga. Uma troca de palavra que mantém ou aumenta
  o tamanho da linha passa na conferência e desloca o realce. O teste só cobre linha mais curta (`tests/karaoke.test.ts:18`).
- **Pré-condições:** letra e sincronia de origens diferentes (por exemplo, a letra corrigida à mão no JSON depois da conversão).
- **Passos:** 1. Letra fictícia `["1. bala", "um"]` com a sincronia do teste. 2. Trocar "bala" por "abala" na letra. 3. `sincroniaCombina` devolve verdadeiro, e o trecho `[0, 2]` passa a realçar "ab".
- **Esperado:** o que a documentação promete, ou documentação que diga o limite.
- **Observado:** só a letra que encurta é recusada.
- **Impacto:** baixo no fluxo atual: o conversor gera a letra e as marcas juntas, e as correções (`docs/correcoes-da-letra.md`) entram antes das marcas (`tools/mscx2json/src/main.rs:872-879`). O risco aparece em edição manual do pacote.
- **Recomendação:** o conversor gravar, por linha, o texto (ou um resumo curto dele) junto da sincronia, e o app comparar; ou, mais barato, reescrever o comentário e o FORMATO para "letra encurtada ou com estrofes a menos".
- **Regressão sugerida:** caso em `tests/karaoke.test.ts` com a linha alongada, conferindo o comportamento escolhido.
- **Responsável sugerido:** 09 (apoio 11).

### [P3] A compensação de latência do destaque desconta só o `outputLatency`

- **ID:** KAR-006
- **Status:** Risco a verificar (só se prova no aparelho, com fone com fio e Bluetooth)
- **Confiança:** Baixa. Os navegadores divergem no que cabe em cada campo.
- **Ambiente:** `2260eac`; Android WebView em especial.
- **Evidência:** `src/lib/sintetizador.ts:248-253`: `audivel()` subtrai `ctx.outputLatency` e ignora `ctx.baseLatency`. A saída "estável" pede
  `latencyHint: "playback"` (`src/lib/saidaAudio.ts:54`), que costuma aumentar justamente o `baseLatency`. Onde o aparelho não informa `outputLatency`
  (`saidaAudio.ts:63` admite esse caso), nada é descontado. Na pausa o desconto vira 0 (`sintetizador.ts:251`), então o destaque pode avançar ao
  pausar e recuar ao continuar pelo tamanho do atraso.
- **Pré-condições:** aparelho Android, saída "estável", fone Bluetooth.
- **Passos:** 1. Tocar um hino com sincronia. 2. Comparar o instante em que a sílaba acende com o ataque da nota (filmar a tela e o som). 3. Pausar e continuar perto da troca de sílaba.
- **Esperado:** a sílaba acende junto com o som (diferença abaixo de ~50 ms); pausar e continuar não fazem o destaque pular.
- **Observado:** a verificar.
- **Impacto:** a sílaba pode acender antes de soar; em troca de sílaba rápida, pausar ou continuar pode mostrar a sílaba vizinha por um instante.
- **Recomendação:** medir no aparelho; se o adiantamento aparecer, descontar `baseLatency + outputLatency` (quando finitos) em `audivel()`.
- **Regressão sugerida:** teste unitário de `audivel()` com um contexto falso que informa os dois atrasos.
- **Responsável sugerido:** 07 (apoio 09, 18).

### [P3] Ids repetidos nas linhas de estrofes sem número, e letra sem idioma declarado herda o da interface

- **ID:** KAR-007
- **Status:** Confirmado para os ids; Risco a verificar para o idioma (depende de o pacote publicado declarar `idioma`)
- **Confiança:** Alta (ids); Média (idioma).
- **Ambiente:** `2260eac`.
- **Evidência:**
  - Ids: `src/routes/hino/[numero]/+page.svelte:312` gera `id="linha-${e.numero}-${i}"`. Parágrafo sem "N." tem `numero: null`
    (`src/lib/letra.ts:25`), então dois parágrafos sem número geram dois `linha-null-0`. Duas estrofes com o mesmo número também repetem o id.
    O pacote de exemplo tem letras sem número (`src-tauri/exemplo/hinario.json`, hinos 1 a 3, um parágrafo cada; com mais parágrafos, repetiria).
    A rolagem não é afetada (só procura linhas com sincronia, que sempre têm número).
  - Idioma: `+page.svelte:306` põe `lang={idiomaConteudo}`, que é `undefined` sem `hinario.idioma` (`+page.svelte:46`; opcional em `hinario.rs:19-21`).
    Sem o atributo, a letra herda `document.documentElement.lang = i18n.idioma` (`src/routes/+layout.svelte:43`): com a interface em inglês,
    um hinário em português sem `idioma` é lido pelo leitor de tela com a voz do inglês e, no justificado, hifenizado (`hyphens: auto`,
    `+page.svelte:373`) com as regras do inglês. `docs/FORMATO.md:88` diz só que "o app não marca o idioma", sem esse efeito.
- **Passos:** 1. Hinário fictício sem `idioma`, com duas estrofes sem número. 2. Interface em inglês, alinhamento justificado. 3. Inspecionar o DOM e ouvir com o TalkBack.
- **Esperado:** ids únicos; conteúdo sem idioma declarado marcado como indeterminado (`lang=""`) ou o efeito documentado.
- **Observado:** ids repetidos (confirmado no código); o idioma herdado, a verificar no pacote real e no TalkBack.
- **Impacto:** HTML inválido sem efeito visível hoje; pronúncia e hifenização erradas quando a interface e o conteúdo divergem e o pacote não declara o idioma.
- **Recomendação:** gerar o id pelo índice do parágrafo (`linha-${indiceDaEstrofe}-${i}`, mantendo o mapa número para índice na rolagem) e, sem `idioma`, pôr `lang=""` na letra e no título.
- **Regressão sugerida:** teste de componente ou e2e com duas estrofes sem número, conferindo ids únicos e o `lang` da letra.
- **Responsável sugerido:** 09 (apoio 05, 16).

## Checklist do perfil

| # | Item | Resultado |
|---|---|---|
| 1 | Estrofes variáveis, linhas vazias, Unicode | `estrofes()` trata linha só de espaços como separador, Coro e Final como estrofe 0 e "N." só na 1ª linha (`letra.ts:13-32`). Posições em UTF-16 dos dois lados (`main.rs:872-879`, `tests/karaoke.test.ts:29-31`). Ids repetidos sem número: KAR-007. |
| 2 | Sincronia ausente, incompatível ou malformada | Não trava: sem sincronia ou incompatível, karaokê desligado e letra inteira. Erro de valor descartado no Rust. Erro de tipo derruba o hinário: KAR-003. Conferência fraca para letra alongada: KAR-005. |
| 3 | Tocar, pausar, continuar, seek, andamento, final | Tocar, pausar (congela), seek tocando e final: corretos no código e no e2e. Andamento só muda pausado (`AndamentoDoTopo.svelte:15`) e o reagendamento converte a posição em batidas (`reproducao.svelte.ts:246-253`, `sintetizador.ts:199-200`): o realce não se perde. Seek pausado: KAR-001. |
| 4 | Rolagem automática sem atrapalhar | Rola só ao trocar de linha e só se a linha saiu da vista, e respeita "menos movimento" (`movimento.css:80-83`). Não respeita a interação: KAR-002. |
| 5 | Tamanho e alinhamento persistidos | Globais, em `prefs.letra`, normalizados (`leitura.ts`, `tests/leitura.test.ts`). Não dependem da orientação; a marca de verso quebrado é remedida por `ResizeObserver` (`+page.svelte:71-88`). Nenhum achado confirmado. |
| 6 | Contraste e distinção sem só cor | Sílaba: fundo `--ouro`, texto `--ouro-sobre` e **sublinhado**; estrofe: barra à esquerda; botão: ícone cheio e borda (`+page.svelte:355-367`). Pares conferidos em todos os temas (`evidencias/py-contraste.txt`, "Tudo dentro da meta"). No alto contraste `--suave` = `--texto` (`tema.css:218-219`), então a linha acesa não se distingue das outras da estrofe; a sílaba continua distinta. Nenhum achado confirmado. |
| 7 | Regressão e2e e lacunas | Não executado (proibido). Lacunas: seek pausado antes de continuar (KAR-001), rolagem com interação (KAR-002), mudar andamento na pausa mantendo o destaque (já anotado em `docs/roadmap-pendencias.md:128`), três estrofes com coro, hino com final na letra. |
| 8 | Idioma do conteúdo separado da interface | Rótulos "Estrofe", "Coro", "Final" com `lang` da interface e letra com `lang` do conteúdo (`+page.svelte:306-309`); nada da letra é traduzido. Sem `idioma` declarado: KAR-007. |

## Mapa tempo, estrofe, linha e sílaba (hino fictício 999 do e2e)

120 bpm (2 batidas por segundo), pausa de 2 s (4 batidas) entre as vezes (`tests/e2e/karaoke.mjs:17-41`, `reproducao.svelte.ts:139`).

| Tempo no hino | Vez | Batida na vez | Estrofe | Linha | Trecho |
|---|---|---|---|---|---|
| 0,0 a 1,0 s | 1 | 0 | 1 | 0 | `[0,2]` "do" |
| 1,0 a 2,0 s | 1 | 2 | 1 | 0 | `[3,5]` "re" |
| 3,0 a 4,0 s | 1 | 6 | 1 | 1 | `[0,2]` "fa" |
| 4,0 a 7,0 s | 1 | 8 em diante | 1 | 1 | `[3,6]` "sol" (fica aceso na pausa entre as vezes) |
| 7,0 a 8,0 s | 2 | 0 | 2 | 0 | `[0,2]` "la" |
| 8,0 a 9,0 s | 2 | 2 | 2 | 0 | `[3,5]` "si" |

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npx vitest run tests/karaoke.test.ts tests/letra.test.ts tests/leitura.test.ts tests/preferencias.test.ts` | Linux, Node, `2260eac` | Passou (4 arquivos, 50 testes) | execução desta auditoria |
| T-02 | Vitest completo | Linux, `2260eac` | Passou (40 arquivos, 550 testes) | `evidencias/vitest.txt` |
| T-03 | `npm run check` | Linux, `2260eac` | 0 erros, 0 avisos | `evidencias/check.txt` |
| T-04 | Contraste dos tokens | Linux, `2260eac` | Tudo dentro da meta | `evidencias/py-contraste.txt` |
| T-05 | e2e do karaokê | — | Não executado (proibido pelo briefing) | — |
| T-06 | Leitura do e2e para cobertura | estático | Lacunas listadas no item 7 do checklist | `tests/e2e/karaoke.mjs:339-455`, `529-548` |

## Testes não executados

- **e2e** (`npm run test:e2e`): proibido nesta rodada. O cenário de KAR-001 se provaria com uma conferência a mais no passo 5b.
- **Android:** a sincronia com o som (KAR-006), a rolagem com toque (KAR-002), o TalkBack na letra com o realce mudando o DOM a cada sílaba (ver 05) e a orientação deitada com letra grande e justificada.
- **`cargo test`** do caso de KAR-003: não rodei (compilaria); o comportamento vem do código e do teste análogo dos compassos (`hinario.rs:678`).
- Os três cenários prioritários do perfil (três estrofes com seek para a primeira; pausar entre sílabas e mudar o BPM; ligar e desligar durante a execução) foram analisados só no código: o primeiro e o terceiro estão corretos tocando; o primeiro falha pausado (KAR-001); o segundo está correto no código e sem teste.

## Riscos a verificar

- KAR-006: adiantamento do destaque por latência não descontada. Precisa de aparelho. Persona 07.
- KAR-007 (idioma): depende de o pacote publicado declarar `idioma`. Conferir no manifesto do hinário real. Persona 16.
- Alinhamento à direita para idiomas da direita para a esquerda não é tratado (já é pendência conhecida, `docs/roadmap-pendencias.md:112-113`): planejado, não defeito.

## Plano de regressão

1. e2e: seek com a música pausada, conferindo a sílaba antes de continuar (KAR-001).
2. e2e: rolar a página tocando e conferir que a tela não volta sozinha durante a carência (KAR-002).
3. Unitário: `sincroniaCombina` com linha alongada (KAR-005) e `audivel()` com os dois atrasos (KAR-006).
4. Rust: sincronia com erro de tipo, no comportamento que for decidido (KAR-003).
5. Android: filmar tela e som com fone com fio e Bluetooth.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 07 (KAR-001 apoio, KAR-006 dona), 12 (KAR-003), 05 e 16 (KAR-007), 22 (KAR-003 e KAR-004, documentos).
- **Pendências do responsável:** decidir se a sincronia deve ser lida de forma tolerante (KAR-003) e se a rolagem deve ceder à pessoa (KAR-002).
- **Recomendação de aceite:** aceite com condições. Nada impede a liberação; KAR-001 é correção pequena e deve entrar antes da próxima versão.

## Veredito da persona

O karaokê da letra está bem construído: funções puras e testadas, conferência que desliga o destaque em vez de acender o lugar
errado, realce que não depende só de cor e letra sempre utilizável sem sincronia. Os defeitos reais são dois de experiência
(seek pausado e rolagem que não cede) e alguns textos que prometem mais do que o código faz.

## Para o coordenador (00)

**As 5 coisas mais importantes:**

1. KAR-001 (P2): seek pausado não move o destaque da letra; a Partitura já tem a correção, falta copiar para a letra.
2. KAR-002 (P2): a rolagem automática não respeita quem está rolando.
3. KAR-003 (P3): erro de tipo na sincronia recusa o hinário todo, o contrário do comentário e do FORMATO.
4. KAR-006 (P3, a verificar): latência descontada pela metade; só o aparelho decide.
5. A letra sem sincronia funciona e o destaque acende a sílaba certa nos caminhos testados (nenhum achado confirmado nisso).

**O que pode duplicar:** KAR-001 com a 07 (seek e reatividade da posição); KAR-006 com a 07 e a 18 (latência no Android);
KAR-003 com a 12 (importação) e a 22 (documentos); KAR-007 com a 05 e a 16 (idioma e leitor de tela).

**Tratar primeiro:** KAR-001 (pequeno, certo e visível), depois KAR-002.
