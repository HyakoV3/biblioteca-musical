# Relatório da persona 19: QA, testes e regressão

## Identificação

- **Persona / auditor:** 19, QA, testes e regressão
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac`, app 0.3.6
- **Data:** 2026-11-26
- **Plataformas:** Linux (desktop) para leitura e para o Vitest. Nenhum aparelho Android.
- **Artefatos analisados:** `package.json`, `vitest.config.ts`, `tests/` (40 arquivos `.test.ts`, `tests/amostras.ts`, `tests/fixtures/opus.ts`), `tests/e2e/karaoke.mjs`, `src/lib/`, `src/routes/`, `src-tauri/src/*.rs`, `src-tauri/gen/android/app/src/main/java/...`, `tools/mscx2json/tests/fixtures/`, `tools/test_*.py`, `.github/workflows/ci.yml` e `release.yml`, `docs/roadmap-pendencias.md`, `docs/auditoria/rodada-202611/evidencias/`.
- **Ambiente e pré-requisitos:** Node do sistema e o `node_modules` (link só de leitura). Sem Chrome para o e2e, sem cargo e sem rede, por regra do briefing.

### Caminhos do perfil (escrito para a 0.3.0)

Todos existem neste commit: `package.json`, `tests/`, `tests/e2e/karaoke.mjs`, `tests/amostras.ts`, `src-tauri/src/`, `tools/mscx2json/`, `.github/workflows/ci.yml`, `docs/roadmap-pendencias.md`. Surgiram depois da 0.3.0 e entram no escopo: `tests/fixtures/opus.ts`, `tools/test_montar_manifesto_hinario.py`, `.github/workflows/release.yml` e o código Kotlin em `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/`.

## Escopo e método

- **Dentro do escopo:** o que cada camada de teste (Vitest, cargo, Python e e2e) protege de fato; os riscos sem proteção; determinismo e isolamento; fixtures; como o CI usa cada suíte.
- **Fora do escopo:** corrigir código ou testes; provar comportamento no Android.
- **Método:** revisão estática das suítes e do código que elas cobrem (ou não), cruzando os imports dos testes com os módulos de `src/lib`. Rodei uma verificação curta: `npx vitest run`.
- **Dados usados:** só os fictícios do repositório. Nenhuma letra, partitura ou amostra real.

## Resumo executivo

- **Veredito:** Aceite com condições. A lógica pura (TypeScript e Rust) tem boa cobertura e testes determinísticos. O lado Rust do conteúdo é a parte mais bem protegida: limites, zip-bomba, importação interrompida, concorrência com trava. As lacunas estão nas costuras: o store de reprodução e os stores de instalação (com runes do Svelte, que o Vitest não executa), o único caminho de rede dos pacotes, o contrato IPC entre TypeScript e Rust e o código Android nativo. Nenhum defeito funcional foi confirmado, a não ser uma corrida provável no store de reprodução (QA-009).
- **Achados P0:** 0 | **P1:** 0 | **P2:** 6 | **P3:** 3
- **Riscos não verificados:** 4 (ver "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum.

## Matriz risco → cenário → nível de proteção atual

Legenda: **U** = unitário (Vitest, cargo ou pytest); **E** = e2e no Chrome com `invoke` simulado; **D** = só no aparelho; **—** = sem proteção automática.

| Risco | Cenário | Proteção hoje | Lacuna |
|---|---|---|---|
| Tempo e partes do hino erradas | introdução, vezes, final, pausas | U (`vezes`, `contagem`, `compassos`) | — |
| Karaokê fora do tempo | sílaba e estrofe acompanham o som; pausa congela | U (`karaoke`, `letra`) + E (deriva ≤ 200 ms, desvio ≤ 120 ms) | só Chrome; no aparelho, D |
| Store de reprodução | tocar → pausar → seek → mudar BPM na pausa → continuar | E parcial (pausa, seek no miniplayer e na aba Ouvir, duas soltas seguidas, Parar logo após soltar) | BPM, tom ou instrumento mudados na pausa: **—** (QA-001) |
| Corrida Parar × pausar/continuar | Parar (notificação, Gravador, Afinador) durante `ctx.suspend()` | **—** | QA-009 |
| Agendador de áudio | `parar()` esvazia a fila; reagendar na pausa | U (`sintetizador.test.ts`, regressão do `smplr`) | — |
| Download dos pacotes | HTTP ≠ 200, `content-length` acima do limite, corpo que passa do limite, queda no meio | **—** (`baixarZip` nunca roda em teste) | QA-002 |
| Integridade do pacote | SHA-256 errado, truncado, zip-bomba, nome inesperado | U (TS: `sons-extrair`, `partituras-baixar`, `hinario-baixar`; Rust: `pacote.rs`) | — |
| Instalação interrompida ou concorrente | sobra de importação; importações em paralelo | U no Rust (`sobra_de_importacao_interrompida_e_limpa`, `importacoes_em_paralelo_deixam_o_disco_consistente`) | rollback do Cache API e trava `instalando` no front: **—** (QA-005) |
| Contrato IPC TS ↔ Rust | nome do comando, nome dos argumentos, `Channel` de progresso | **—** (e2e responde `null` a comando desconhecido) | QA-003 |
| Manifesto aponta para servidor errado | lista de endereços permitidos do manifesto do hinário | U em pytest, **fora do CI** | QA-004 |
| Conversor MSCX | MSCX fictício → JSON esperado | U (cargo, 126) | — |
| SVG de partitura malicioso | limpeza do SVG | U (`svg.rs`, 25) | — |
| Gravador | gravar, parar, apagar, filtros, serviço do Android simulado | U (`gravador`, `gravacoes`, `ogg`, `organizar`) + E (amplo) | serviço real, tela bloqueada: D |
| Serviço e ponte Android (Kotlin) | serviço em primeiro plano, notificação, compartilhar | **—** (nem compila no CI de PR) | QA-006 |
| Metrônomo com tela bloqueada | segue tocando | E (página escondida no Chrome) | D |
| Afinador e "Qual nota é essa?" | 440 Hz, troca de nota, temporizador, detecção | U (`afinador`, `detector`, `suavizador`, `tom`) + E (frequência medida no som gerado) | microfone real: D |
| Traduções, movimento, contraste | chaves iguais nos 3 idiomas; reduzir movimento | verificadores em Python, no CI | — |

**Riscos críticos só com teste unitário:** a integridade e a instalação dos pacotes (TS e Rust, sem passar pelo `invoke` real) e o conversor MSCX. **Riscos sem nenhuma proteção automática:** a mudança de ajustes na pausa no store de reprodução, o download real (`baixarZip`), o contrato IPC, o rollback e a trava da instalação no front, e o código Kotlin.

## Achados

### [P2] Store de reprodução sem teste unitário, e o Vitest não executa runes

- **ID:** QA-001
- **Status:** Confirmado (lacuna de teste)
- **Confiança:** Alta. Conferi os imports de todos os testes: os módulos `.svelte.ts` só aparecem como `import type`.
- **Evidência:**
  - `vitest.config.ts:6-9`: `environment: "node"`, sem o plugin do Svelte. Os módulos com `$state` não compilam sob o Vitest.
  - `tests/notas.test.ts:4` e `tests/compassos.test.ts:2` importam `biblioteca.svelte` **só como tipo**. Nenhum teste importa `reproducao.svelte.ts` (393 linhas), `metronomo.svelte.ts`, `sons/pacotes.svelte.ts`, `hinario/hinario.svelte.ts`, `partituras/partituras.svelte.ts`, `instalando.svelte.ts` ou `i18n/index.svelte.ts`.
  - `docs/roadmap-pendencias.md:84-85` registra a lacuna. `:128-129` diz que "mudar o andamento na pausa mantendo o lugar do destaque não tem teste automatizado".
  - O caminho sem teste é `src/lib/reproducao.svelte.ts:244-250` (`continuar` → `mudou()` → `reagendar(decorrido * agendado.andamento / 60, true)`), além de `irPara` com `buscaPendente` (`:260-281`). O e2e cobre o seek e as duas soltas seguidas, mas não muda BPM, tom ou instrumento na pausa.
- **Pré-condições:** nenhuma.
- **Passos:** 1. Ver `vitest.config.ts`. 2. Procurar `reproducao` em `tests/`: nenhum resultado. 3. Procurar no e2e uma mudança de andamento com a música pausada: não há. O `+5` em `karaoke.mjs:308` é com a música parada.
- **Esperado:** o fluxo central (tocar → pausar → seek → mudar BPM → continuar) tem teste determinístico, com o `Sintetizador` falso.
- **Observado:** só a lógica pura em volta (vezes, sintetizador) tem teste. O estado do store, as gerações e o reagendamento por mudança de ajuste não têm.
- **Impacto:** uma regressão em `mudou()`, na conversão de batidas para segundos depois de mudar o andamento, ou na guarda de `geracao` passa pelo CI sem ser notada.
- **Recomendação:** pôr o plugin do Svelte (`svelte()` de `@sveltejs/vite-plugin-svelte`) no `vitest.config.ts` e escrever `tests/reproducao.test.ts`, com `vi.mock("../src/lib/sintetizador")` e `vi.useFakeTimers()`.
- **Regressão sugerida:** tocar um hino fictício a 120 bpm; avançar 3 s; pausar; mudar o andamento para 60; continuar. O falso tem de receber `aPartirDe` = 6 batidas e `pausado: true`, e `parteTocando` não muda. Mais dois casos: duas chamadas de `irPara` durante um reagendamento aplicam só a última; `parar()` durante `tocar()` deixa o estado em `parado`.
- **Responsável sugerido:** 19 (teste). Apoio: 07 (temporização).

### [P2] O download dos três pacotes (`baixarZip`) nunca roda em teste

- **ID:** QA-002
- **Status:** Confirmado (lacuna de teste)
- **Confiança:** Alta
- **Evidência:**
  - `src/lib/sons/baixar.ts:8-56` é o único caminho de rede e serve aos sons (`sons/pacotes.svelte.ts:48`), ao hinário (`hinario/hinario.svelte.ts:34`) e às partituras (`partituras/partituras.svelte.ts:37`).
  - Nenhum arquivo em `tests/` o importa. `tests/partituras-baixar.test.ts` e `tests/hinario-baixar.test.ts` injetam um `baixar` falso (`hinario-baixar.test.ts:21`: `baixar: async (_u, _e, progresso) => (progresso(1), baixado)`).
  - Ramos sem teste: `!resposta.ok` (`:20`), `content-length` acima de `LIMITE_ZIP` (`:22-23`), corpo que passa do limite durante a leitura, com `leitor.cancel()` (`:37-40`), resposta sem `body` (`:26-30`), erro no meio da leitura vira `rede` (`:43-46`).
- **Pré-condições:** nenhuma.
- **Passos:** 1. Procurar `sons/baixar` em `tests/`: nenhum resultado. 2. Ver que os testes de pacote trocam essa função por um falso.
- **Esperado:** o limite de tamanho, que é uma defesa contra resposta gigante, tem teste no ponto onde é aplicado.
- **Observado:** o limite só tem teste no extrator e no Rust, depois de o zip inteiro estar na memória. O corte durante o download não tem teste.
- **Impacto:** uma regressão no corte (por exemplo, a comparação com `total` em vez de `LIMITE_ZIP`) deixaria o app alocar sem limite no aparelho, sem nenhum teste vermelho.
- **Recomendação:** criar `tests/sons-baixar.test.ts` com `vi.mock("@tauri-apps/plugin-http")`, que devolve `Response`s sintéticas.
- **Regressão sugerida:** quatro casos. HTTP 404 dá `ErroPacote("rede")`. `content-length` = `LIMITE_ZIP + 1` dá `tamanho` sem ler o corpo. Um `ReadableStream` que passa do limite no 3º pedaço dá `tamanho`, com `cancel` chamado. Um stream que falha no meio dá `rede`. O progresso fica entre 0 e 1 e só cresce.
- **Responsável sugerido:** 19. Apoio: 13, 14.

### [P2] Contrato IPC entre TypeScript e Rust sem nenhum teste; o e2e mascara comando desconhecido

- **ID:** QA-003
- **Status:** Confirmado (lacuna de teste)
- **Confiança:** Alta
- **Evidência:**
  - `src/lib/biblioteca.svelte.ts:71,81,100,110,117,121` chama 6 comandos. Em `:100` vai `{ zip, aoProgresso: canal }`, que o Tauri mapeia para `ao_progresso` em `src-tauri/src/lib.rs:41`.
  - `src-tauri/src/lib.rs` tem os 6 `#[tauri::command]` e nenhum teste. A lógica por trás (`hinario.rs`, `pacote.rs`) tem teste, mas a casca e os nomes não.
  - O stub do e2e trata só `carregar_hinario`, `remover_partituras` e `ler_partitura` (`tests/e2e/karaoke.mjs:73-96`) e responde `return null;` a qualquer outro comando (`:97`). `importar_hinario`, `importar_partituras` e `remover_conteudo` nunca são chamados por teste nenhum.
  - `docs/roadmap-pendencias.md:167`: o canal de andamento das partituras "nunca testado no aparelho".
- **Pré-condições:** nenhuma.
- **Passos:** 1. Renomear um argumento num dos lados (exercício mental, sem alterar nada). 2. Nenhuma suíte quebra: o Vitest não chama o `invoke`, o cargo não vê o front e o e2e responde `null`.
- **Esperado:** um teste que prenda os nomes de comando e de argumento dos dois lados, e um stub que falhe alto quando recebe um comando que não conhece.
- **Observado:** os nomes só se conferem no aparelho.
- **Impacto:** quebra silenciosa de importar, instalar partituras ou remover conteúdo, que só aparece no APK.
- **Recomendação:** no stub do e2e, trocar o `return null` por `throw` com o nome do comando, e acrescentar um teste que compare a lista de `invoke("...")` de `src/lib` com o `generate_handler![...]` de `src-tauri/src/lib.rs`, nos nomes de comando e de argumento.
- **Regressão sugerida:** o teste de contrato falha se `aoProgresso` virar `progresso` só no TS. O e2e passa a simular `importar_partituras` e confere que o `Channel` recebe `{feito, total}` até `feito == total`.
- **Responsável sugerido:** 19. Apoio: 12, 13, 21.

### [P2] Um dos quatro arquivos de teste em Python não roda no CI

- **ID:** QA-004
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:**
  - `.github/workflows/ci.yml:44-50` roda `python3 tools/test_gerar_partituras.py`, `tools/test_montar_pacote.py` e `tools/test_gerar_icone_do_app.py`, um por um.
  - `tools/test_montar_manifesto_hinario.py` fica de fora. Ele usa `pytest` (`:5`), não tem bloco `__main__` e por isso não rodaria nem pelo mesmo `python3 arquivo.py`. Tem 5 testes, um deles parametrizado com 12 endereços que **têm de ser recusados** (`:28-31`: outro host, `http`, porta, usuário no endereço, `..` codificado), e o teste do limite de 20 MiB (`:46-49`).
  - Neste commit ele passa só na execução local de `pytest tools` (`evidencias/pytest-tools.txt`: 132 passed).
- **Pré-condições:** nenhuma.
- **Passos:** 1. Listar `tools/test_*.py`: são 4. 2. Comparar com `ci.yml:44-50`: são 3.
- **Esperado:** toda a suíte Python roda no CI.
- **Observado:** a lista de endereços permitidos do manifesto do hinário pode regredir sem o CI avisar.
- **Impacto:** um manifesto publicado com endereço fora do servidor previsto passaria pela ferramenta. O app tem a sua própria restrição de rede (persona 14), mas a defesa na origem fica sem guarda.
- **Recomendação:** trocar as chamadas avulsas por um único `python3 -m pytest tools` (com o `pytest` instalado no venv que já existe para o Pillow), para que qualquer `test_*.py` novo entre sozinho.
- **Regressão sugerida:** o passo do CI tem de mostrar a contagem do pytest (132 neste commit) e falhar se ela cair.
- **Responsável sugerido:** 21 (CI). Apoio: 19, 14.

### [P2] Rollback e trava da instalação no front sem teste

- **ID:** QA-005
- **Status:** Confirmado (lacuna de teste)
- **Confiança:** Alta
- **Evidência:**
  - `src/lib/sons/pacotes.svelte.ts:52-60`: quando `guardar` falha no meio, apaga o que já gravou ("não deixa um pacote pela metade"). Nenhum teste.
  - `:43`: um segundo toque em Baixar durante o download é ignorado. Nenhum teste.
  - `src/lib/instalando.svelte.ts` e `partituras/partituras.svelte.ts:30-31`, `hinario/hinario.svelte.ts:26-27`: "um escritor do conteúdo por vez". Nenhum teste.
  - O lado Rust tem o equivalente bem coberto (`pacote.rs`: `sobra_de_importacao_interrompida_e_limpa`, `importacoes_em_paralelo_deixam_o_disco_consistente`, `importar_zip_espera_a_tranca`).
- **Pré-condições:** nenhuma.
- **Passos:** 1. Procurar `pacotes.svelte`, `instalando` e `hinario.svelte` em `tests/`: nenhum resultado.
- **Esperado:** um teste que prove que a falha no 3º de 5 arquivos deixa o Cache sem nenhum arquivo do pacote, e que partituras e hinário não instalam ao mesmo tempo.
- **Observado:** a garantia só existe no código.
- **Impacto:** pacote de sons pela metade ocupando espaço, ou partituras instaladas contra o pacote de exemplo, se a guarda regredir.
- **Recomendação:** depende de QA-001 (Vitest com o plugin do Svelte). Com ele, criar `tests/pacotes-sons.test.ts` com `armazenamento`, `baixarZip` e `extrairEConferir` falsos.
- **Regressão sugerida:** três casos. `guardar` rejeita no 3º arquivo: `apagar` recebe os 2 já gravados e a fase vira `erro/armazenamento`. Duas chamadas seguidas de `baixar(id)` baixam uma vez só. Com `instalando.ocupado`, `partituras.baixar()` não chama `baixarZip`.
- **Responsável sugerido:** 19. Apoio: 13.

### [P2] Código Android nativo sem teste e fora do CI de pull request

- **ID:** QA-006
- **Status:** Confirmado (lacuna)
- **Confiança:** Alta
- **Evidência:**
  - `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/`: `ServicoAudio.kt` (220 linhas), `PonteServico.kt` (226), `PonteCompartilhar.kt` (131), `MainActivity.kt` (72). Não há pasta `test/` nem `androidTest/`.
  - `.github/workflows/ci.yml` não tem tarefa Android. Só `release.yml:13-16` (tag `v*` ou disparo manual) compila o APK, e o portão dele roda só `npm run check` e `npm test` (`release.yml:82-85`), sem cargo e sem e2e.
  - O lado JS da ponte tem teste (`tests/servico.test.ts`, e o e2e simula `window.BmServico` em `karaoke.mjs:326,1221`), mas o simulado não prova o Kotlin.
- **Pré-condições:** nenhuma.
- **Passos:** 1. Ver os jobs de `ci.yml`: web, conversor, leitor e e2e. Nenhum é Android.
- **Esperado:** pelo menos a compilação do Kotlin (e um lint) a cada PR que mexe em `src-tauri/gen/android/`.
- **Observado:** um erro de compilação ou de API no Kotlin só aparece ao gerar o release ou o APK de teste.
- **Impacto:** o serviço em primeiro plano (gravação e reprodução com a tela bloqueada) e o compartilhamento podem regredir sem aviso. Esses fluxos só se provam no aparelho.
- **Recomendação:** um job de CI com filtro de caminho (`src-tauri/gen/android/**`) que rode `./gradlew :app:compileDebugKotlin lint`.
- **Regressão sugerida:** o job falha num PR que quebra a assinatura de um método `@Command` da ponte. Teste manual no aparelho: gravar com a tela bloqueada e parar pela notificação.
- **Responsável sugerido:** 21 (CI). Apoio: 18, 19.

### [P3] O e2e é um script único, dependente de tempo real e com instabilidade registrada

- **ID:** QA-007
- **Status:** Risco a verificar
- **Confiança:** Média. A instabilidade está documentada, mas não consegui medir porque o e2e não foi rodado neste commit.
- **Evidência:**
  - `tests/e2e/karaoke.mjs`: 2015 linhas numa só `principal()`, 259 `confere(...)` e 274 `dormir(...)`. Os critérios de tempo são de 120 ms e 200 ms (`:1998`, `:2001`) e de ±1 ms no metrônomo (`:985`, `:1006`).
  - Uma exceção de `av()` (`:233-236`) interrompe tudo o que vem depois (`:2008-2011`). As falhas de `confere` acumulam.
  - `docs/roadmap-pendencias.md:141`: "o e2e do **Gravador** falha com frequência no CI". `:31`: a decisão de restringir o e2e está pendente.
  - Não há saída do e2e em `docs/auditoria/rodada-202611/evidencias/`.
- **Pré-condições:** runner do CI sob carga.
- **Passos:** a verificar: rodar o e2e 20 vezes no CI e contar as falhas por bloco.
- **Esperado:** e2e estável, dividido em cenários independentes, que esperam por condição em vez de por tempo fixo.
- **Observado:** a verificar.
- **Impacto:** com um e2e instável, as pessoas passam a ignorar o vermelho, e ele é a única camada que exercita os stores e as telas.
- **Recomendação:** separar o script por área (karaokê, partitura, gravador, metrônomo, afinador, ajustes), cada um com o seu documento novo, e trocar os `dormir` de espera de tela por um `esperar(cond, ms)` que consulta a condição até ela valer.
- **Regressão sugerida:** cada área roda sozinha (`node tests/e2e/karaoke.mjs --so=gravador`) e uma falha numa área não impede as outras.
- **Responsável sugerido:** 19. Apoio: 21.

### [P3] O arnês do e2e trava, em vez de falhar, quando o banco não abre nas 3 tentativas

- **ID:** QA-008
- **Status:** Provável
- **Confiança:** Média. Deduzido do código e do comportamento padrão do `WebSocket` (enviar com a conexão fechada descarta a mensagem sem erro). Não executado.
- **Evidência:**
  - `tests/e2e/karaoke.mjs:256-279`: na 3ª sonda sem resposta, o laço fecha o `ws`, mata o Chrome e termina sem `throw`.
  - `:280` segue com `const { ws, enviar, av } = sessao;` dessa sessão já fechada.
  - `enviar` (`:232-237`) não tem limite de tempo e espera uma resposta que nunca chega.
- **Pré-condições:** Chrome com IndexedDB quebrado três vezes seguidas, o caso que a sonda existe para tratar.
- **Passos:** 1. `BM_E2E_FORCAR_REINICIO` só simula a 1ª tentativa (`:259`), então hoje não há como provocar as três. 2. A verificar com uma simulação das três.
- **Esperado:** sair com código 1 e a mensagem "o banco do app não abriu em 3 Chromes".
- **Observado:** a verificar. O esperado pela leitura do código é um job parado até o `timeout-minutes: 15` (`ci.yml:107`) e a mensagem de AVISO como último log.
- **Impacto:** só o diagnóstico: 15 minutos perdidos e um vermelho por tempo esgotado, sem dizer por quê. Não gera falso verde.
- **Recomendação:** depois do laço, `if (!idbOk) throw new Error("o banco do app não abriu em 3 tentativas")`, e um limite de tempo em `enviar`.
- **Regressão sugerida:** aceitar `BM_E2E_FORCAR_REINICIO=3`. O teste tem de sair com código 1 em menos de 1 minuto.
- **Responsável sugerido:** 19.

### [P3] Corrida provável: Parar durante pausar ou continuar deixa o store num estado incoerente

- **ID:** QA-009
- **Status:** Provável
- **Confiança:** Média. A leitura do código mostra a janela. Ela é curta e não foi reproduzida.
- **Evidência:**
  - `src/lib/reproducao.svelte.ts:189-195`: `pausar()` faz `await sint.pausar()` (`ctx.suspend()`, em `sintetizador.ts:255-257`) e depois grava `estado = "pausado"` sem conferir `geracao`.
  - `continuar()` (`:251-253`) faz o mesmo com `estado = "tocando"` e `iniciarRelogio()`.
  - `tocar` e `reagendar` conferem `geracao` depois do `await` (`:155`, `:219`), justamente para esse caso.
  - Quem chama `parar()` sem relação com o botão de pausa: a notificação do Android (`src/routes/+layout.svelte:23`), o Gravador (`Gravador.svelte:154,427`), o Afinador (`Afinador.svelte:67,123`), o Metrônomo (`Metronomo.svelte:63`).
- **Pré-condições:** hino tocando; `ctx.suspend()` lento, o que é plausível no Android.
- **Passos:** 1. Tocar em Pausar. 2. Antes de o `suspend` terminar, Parar pela notificação. 3. Ver o estado.
- **Esperado:** `estado === "parado"`.
- **Observado:** a verificar. O esperado pela leitura do código é `estado === "pausado"` com `atual === null` (com `continuar`: `tocando`, até o relógio chamar `parar()` 200 ms depois).
- **Impacto:** localizado e passageiro: controles com estado errado até o próximo toque.
- **Recomendação:** guardar `const g = geracao` antes do `await` em `pausar` e `continuar`, e sair se mudou, como já faz `tocar`.
- **Regressão sugerida:** no `tests/reproducao.test.ts` de QA-001, um `Sintetizador` falso cujo `pausar()` resolve só quando o teste mandar. Chamar `pausar()`, depois `parar()`, depois resolver: `estado === "parado"`. O mesmo para `continuar()`.
- **Responsável sugerido:** 07 (dono da temporização). 19 escreve a regressão.

## Observações sem achado

- **Determinismo:** bom. Só `gravacoes.test.ts` (`:283`, `:299`) usa `setTimeout`, e com timers falsos. Nenhum teste usa `Date.now`, `Math.random` ou `performance.now` sem controle. O relógio, o áudio e o armazenamento são simulados (`vi.stubGlobal` e `vi.spyOn` em 12 arquivos; `fake-indexeddb`).
- **Fixtures:** todas fictícias. `tests/amostras.ts` gera escalas; `tools/mscx2json/tests/fixtures/hino-1.mscx` traz "Hino fictício um" com 3 notas; `tests/fixtures/opus.ts` são 0,5 s gerados pelo ffmpeg. Não achei conteúdo de terceiros.
- **Testes do Rust ignorados:** os 4 `#[ignore]` (`hinario.rs:854`, `svg.rs:699`, `pacote.rs:562`, `pacote.rs:1806`) dependem de conteúdo real por variável de ambiente. Isso está correto para um repositório público, mas a única prova com o pacote real é manual.
- **Testes que leem o código-fonte** (`partitura-classes.test.ts`, `estilos.test.ts`) são estruturais e podem quebrar numa refatoração sem mudança de comportamento. É aceitável como guarda de convenção.
- **Cobertura quantitativa:** não há ferramenta de cobertura (`@vitest/coverage-*` não está em `package.json`). Não declaro percentual. A contagem de arquivos acima não equivale a cobertura de comportamento.
- **Contagens desatualizadas no roadmap:** `docs/roadmap-pendencias.md:69` diz 395 testes em 32 arquivos (hoje são 550 em 40) e `:82` diz 105 testes no cargo (hoje 106). É só a documentação; o dono é a persona 22.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npx vitest run` (suíte inteira) | Linux, Vitest 5.1.1, `2260eac` | Passou: 40 arquivos, 550 testes, 1,37 s | execução minha, igual a `evidencias/vitest.txt` |
| T-02 | `npm run check` | idem | Passou (0 erros, 359 arquivos) | `evidencias/check.txt` (não reexecutado) |
| T-03 | `cargo test --lib` (src-tauri) | idem | Passou: 106 ok, 4 ignorados | `evidencias/cargo-app.txt` (não reexecutado; o arquivo guarda só as 6 últimas linhas) |
| T-04 | `cargo test` (mscx2json) | idem | Passou: 126 | `evidencias/cargo-mscx2json.txt` (não reexecutado) |
| T-05 | `pytest tools` | idem | Passou: 132 | `evidencias/pytest-tools.txt` (não reexecutado) |
| T-06 | Verificadores de traduções, movimento e contraste | idem | Passaram | `evidencias/py-*.txt` (não reexecutados) |
| T-07 | `npm run test:e2e` | — | Não executado | proibido pelo briefing; não há saída em `evidencias/` |
| T-08 | Cruzar os imports de `tests/` com os módulos de `src/lib` | leitura | 24 módulos sem nenhum import em teste (entre eles `reproducao.svelte.ts`, `sons/baixar.ts`, `sons/pacotes.svelte.ts`, `escuta.ts`, `ruido.ts`) | grep nos imports |

Não separei falha de ambiente de falha funcional porque não houve falha nenhuma nas suítes executadas.

## Testes não executados

- **E2E (`npm run test:e2e`):** proibido pelo briefing (abre portas, sobe o Vite e o Chrome) e sem saída em `evidencias/`. O que o e2e protege está descrito pela leitura do código, não por execução.
- **`cargo test`, `pytest` e os verificadores:** não reexecutados; uso a saída de `evidencias/`. O `cargo-app.txt` guarda só o final, então a lista completa dos 106 testes veio do código-fonte.
- **Android:** sem aparelho. Ficam como risco: serviço em primeiro plano, tela bloqueada (metrônomo e reprodução), filtro de ruído do aparelho, RNNoise e GTCRN no WebView, canal de progresso das partituras, compartilhar.
- **Instabilidade do e2e no CI (QA-007) e travamento do arnês (QA-008):** pedem execução repetida no runner, o que não foi autorizado.
- **Testes de componentes Svelte:** não existem. Não há o que executar.

## Riscos a verificar

- Taxa de falha do e2e no CI, motivo: só a nota do roadmap, verificação: 20 execuções no runner, persona 19 e 21.
- Corrida Parar × pausar no aparelho (QA-009), motivo: a duração do `ctx.suspend()` no Android é desconhecida, verificação: a regressão sugerida e um teste manual, persona 07 e 18.
- O canal de progresso do `importar_partituras` no Android, motivo: nunca testado (`roadmap-pendencias.md:167`), verificação: instalar partituras no aparelho e ver a barra, persona 13 e 18.
- O corte de tamanho do `baixarZip` com uma resposta real sem `content-length`, motivo: sem teste (QA-002), verificação: o teste com stream sintético, persona 13.

## Plano de regressão

1. Ligar o plugin do Svelte no Vitest e criar `tests/reproducao.test.ts` (QA-001, QA-009): o fluxo tocar → pausar → seek → BPM → continuar e as duas corridas com Parar.
2. `tests/sons-baixar.test.ts` com o `plugin-http` falso (QA-002) e `tests/pacotes-sons.test.ts` com rollback e trava (QA-005).
3. Teste de contrato IPC e stub do e2e que falha alto em comando desconhecido (QA-003).
4. CI: `python3 -m pytest tools` (QA-004) e a compilação do Kotlin com filtro de caminho (QA-006).
5. E2E por área, com espera por condição, e saída explícita quando a sonda falha nas 3 tentativas (QA-007, QA-008).
6. No aparelho: gravar e tocar com a tela bloqueada, parar pela notificação durante a pausa, instalar partituras e ver a barra.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 07 (QA-009, o fluxo do store), 13 (QA-002, QA-005), 14 (QA-004, a lista de endereços), 18 (QA-006 no aparelho), 21 (QA-004, QA-006, QA-007), 22 (contagens do roadmap).
- **Pendências do responsável:** decidir se o e2e fica em todo PR ou só na `main` (`roadmap-pendencias.md:31`).
- **Recomendação de aceite:** aceite com condições. Nenhum bloqueio de publicação, mas QA-001 e QA-003 devem entrar antes de mexer no store de reprodução ou nos comandos do Rust.

## Veredito da persona

A suíte protege bem o que é puro (partes do hino, karaokê, sintetizador, integridade dos pacotes, conversor, limpeza do SVG) e protege muito bem o Rust do conteúdo. Ela não protege as costuras: o estado do store de reprodução quando os ajustes mudam na pausa, o download real, o contrato do `invoke`, o rollback e a trava da instalação no front, e o Kotlin. O e2e é amplo, mas monolítico, dependente de tempo real e com instabilidade registrada. Nenhum P0 ou P1.

## Para o coordenador (00)

**As 5 mais importantes:**
1. QA-001: o store de reprodução (393 linhas, fluxo central) não tem teste unitário, porque o Vitest não compila runes. Mudar BPM, tom ou instrumento na pausa não tem proteção em nenhuma camada.
2. QA-003: o contrato IPC TS ↔ Rust não tem teste, e o stub do e2e responde `null` a comando desconhecido, o que esconde uma quebra.
3. QA-002: `baixarZip`, o único caminho de rede dos três pacotes, nunca roda em teste, nem o corte de tamanho durante o download.
4. QA-004: `tools/test_montar_manifesto_hinario.py` (a lista de endereços permitidos do manifesto) não roda no CI.
5. QA-006: o Kotlin (~650 linhas) não tem teste e não compila no CI de PR.

**O que pode duplicar:** QA-009 com a persona 07 (a corrida é dela; aqui fica a regressão). QA-004 e QA-006 com a 21 (CI). QA-006 com a 18 (Android). QA-002 e QA-005 com a 13 (pacotes). As contagens do roadmap com a 22.

**O que tratar primeiro:** QA-001, porque ligar o plugin do Svelte no Vitest destrava também QA-005 e QA-009. Depois QA-004, que se resolve com uma linha no CI, e QA-003.
