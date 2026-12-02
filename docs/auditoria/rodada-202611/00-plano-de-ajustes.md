# Plano de ajustes — rodada 2026-11

> Commit auditado: `2260eac` (app 0.3.6). Coordenador: persona 00.
> Fonte: os 22 relatórios e o Tezcat, deduplicados em `00-coordenador-relatorio.md`. As decisões estão em `00-decisoes-do-responsavel.md`.

## Como usar

- Cada **onda** é **uma PR pequena** com **um commit** (commit convencional, sem co-autoria). A ordem das ondas é a ordem recomendada.
  Ondas sem dependência entre si podem ser feitas em paralelo; a coluna "Dep." diz quando não podem.
- Cada item traz **uma** correção, a da persona dona do achado. As personas que o confirmam estão no relatório mestre.
- **Sev.** é a severidade final do coordenador (pode diferir da persona; o motivo está no relatório mestre).
- **Cat.:** 2 defeito, 3 segurança e privacidade, 4 Android, 5 teste e CI, 6 interface, acessibilidade e textos, 7 documentação e
  licenças, 8 dívida de código. As categorias 1 (decisão) e 9 (só diagnóstico) ficam fora da fila (ver o fim deste arquivo).
- **Validação:** **AUTO** = teste automatizado novo ou existente que fica vermelho sem a correção; **MANUAL Vn** = passo `Vn` do
  plano de verificação no aparelho (seção final).
- **Esf.** (P, M, G) só aparece quando a persona deu base para estimar; "—" quando não há.
- **Antes do próximo RC:** onda 1 (depende de D-01). As ondas 2 a 5 são recomendadas antes do RC, mas não o impedem.

## Fila de ondas (visão geral)

| Onda | PR (título sugerido) | Itens | Antes de |
|---|---|---|---|
| 0 | (sem código) Decisão D-01 e ações A-04 | — | próximo RC |
| 1 | `docs: alinha distribuição, aviso não oficial e guia do testador` | DIR-001, REQ-004, LIC-003, DOC-002, PRIV-003, INI-007, PRIV-004 | **próximo RC** |
| 2 | `test: compila runes no Vitest e fecha lacunas do CI` | QA-001, QA-003, QA-004, QA-008, I18N-005, CICD-003 | ondas 3, 5, 8 |
| 3 | `fix(player): reconcilia estado, som e destaque` | REP-001, REP-002, REP-006, REP-004, REP-005, KAR-001, KAR-002, A11Y-001 | — |
| 4 | `fix(conteudo): recuperação do hinário e das partituras` | PERS-001, PERS-004, PART-006, PART-004, OFF-004, OFF-006, ARQ-001 | — |
| 5 | `fix(pacotes): download com tempo-limite e instalação conferida` | OFF-001, OFF-005, OFF-002, OFF-003, OFF-007, QA-002 | — |
| 6 | `fix(conversor): estrutura de passadas e contrato com o leitor` | MSCX-002, MUS-002, MUS-004, MSCX-001, MSCX-004, MUS-009 | próximo pacote do hinário |
| 7 | `fix(conversor): vozes, letra e validação da saída` | MUS-003, MSCX-005, MSCX-003, MSCX-007, PART-001, PERS-003 | próximo pacote do hinário |
| 8 | `fix(android): ciclo de vida do serviço e do áudio` | AND-001, AND-003, AND-004, REP-003, PERF-002, AND-006 | — |
| 9 | `fix(gravador): gravação em pedaços e viva ao abrir o hino` | AND-002, ARQ-003, GRV-001 | — |
| 10 | `fix(seguranca): CSP, permissões e backup` | SEG-001, SEG-003, SEG-004, SEG-002, PRIV-001, PRIV-002, PART-002 | publicação aberta |
| 11 | `ci(release): release imutável e conferências do portão` | CICD-005, CICD-004, CICD-006, CICD-011, CICD-009, CICD-008 | tag final |
| 12 | `ci(release): assinatura fora do build e proveniência` | CICD-001, CICD-002, CICD-007 | tag final |
| 13 | `fix(ui): 320 px, rolagem e confirmações` | UX-001, UX-002, UX-005, UX-008, REQ-009, UX-006, A11Y-005 | — |
| 14 | `fix(a11y): nomes, foco e anúncios` | A11Y-002, A11Y-003, A11Y-006, A11Y-007, A11Y-008, A11Y-010, A11Y-011, A11Y-009 | — |
| 15 | `fix(i18n): textos gerados e mensagens de erro` | I18N-001, I18N-003, I18N-004, I18N-002, I18N-007, PERS-005, DOC-005, ARQ-004 | — |
| 16 | `fix(ferramentas): metrônomo, afinador e filtro de ruído` | MET-001, GRV-002, AFN-001, AFN-002, DES-004, A11Y-004 | — |
| 17 | `fix(audio): timbres, fallback e régua de tempo` | AUD-003, AUD-006, AUD-005, REP-007, REP-008, AUD-002 | — |
| 18 | `perf: índice da busca, sons e agendamento` | PERF-003, PERF-001, PERF-004, PERF-005, PERF-006 | — |
| 19 | `fix(android): voltar, teclado, tema nativo e WebView mínima` | UX-003, UX-004, DES-001, I18N-006, AND-005, PERS-002 | — |
| 20 | `docs: FORMATO, pacotes e estado do projeto` | PERS-006, KAR-003, KAR-005, MSCX-006, PART-007, REQ-002, REQ-006, DOC-004 | — |
| 21 | `chore: créditos, limpeza e e2e` | LIC-001, LIC-002, ARQ-005, MUS-010, MSCX-009, KAR-007, QA-007 | LIC-001 antes da loja |
| 22 | `feat(player): estudo por naipe e rótulos (depois do teste de uso)` | REQ-007, REQ-005, INI-001, INI-003, INI-005, PART-003 | — |

---

## Onda 0 — Decisão D-01 (sem código)

O responsável responde D-01 e faz A-04 (ver `00-decisoes-do-responsavel.md`). Sem isso, a onda 1 não fecha e o próximo RC
não deve sair no Release público.

## Onda 1 — Distribuição, aviso não oficial e guia do testador (antes do próximo RC)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| DIR-001 | Hinário e partituras por Release público sem autorização registrada | 1→aplicação | P1 | `src/lib/hinario/manifesto.json:4`, manifesto das partituras, `docs/pacote-do-hinario.md:3,53`, `docs/archive/roadmap-fase-2.md` (Etapa 5), `README.md`, `docs/apk-de-teste.md:1,13-14` | Aplicar a opção de D-01. Sem autorização escrita: os dois manifestos em `"pacote": null` e os quatro documentos alinhados ao estado real, incluindo o título e o aviso do topo do `apk-de-teste.md` (o texto do DOC-001) | AUTO: um teste que leia os dois manifestos e falhe se `pacote` não for `null` enquanto a autorização não estiver registrada (ou o inverso, se A). MANUAL V1 | D-01 | P |
| REQ-004 | Aviso de app não oficial só em Ajustes | 6 | P2 | `src/routes/ajustes/+page.svelte:186-195`, cartão Sobre, `pt.ts:409`, `en.ts`, `es.ts` | Pôr o texto de `sobre.aviso` como primeiro parágrafo fixo do cartão Sobre; o destaque com "Concordo" continua | AUTO: e2e confere o aviso no Sobre depois do "Concordo". MANUAL V1 | — | P |
| LIC-003 | README atribui os sons ao FluidR3 (MIT) | 7 | P3 | `README.md:31`, `src/lib/realista.ts:1` | Trocar por "GeneralUser GS, de S. Christian Collins, licença própria que permite redistribuir", com link para `docs/licencas-de-terceiros.md` | Revisão do diff | — | P |
| DOC-002 | Sem guia de instalação para o testador | 7 | P2 | `docs/apk-de-teste.md` (topo; hoje só `:240-243`) | Criar no topo a seção "Para quem vai testar" com os seis passos do relatório 22 (release, qual arquivo, fontes desconhecidas, guardar gravações antes de trocar de chave, conferir versão, onde relatar) | MANUAL V1 (uma pessoa não técnica segue o guia sem ajuda) | DIR-001 | P |
| PRIV-003 | Privacidade não diz que o download contata o GitHub | 3 | P3 | `src/lib/i18n/pt.ts:420-422`, `en.ts:422`, `es.ts:422` | Acrescentar ao `sobre.privacidade` a frase sobre o único contato de rede (download dos pacotes no GitHub), nos três idiomas | AUTO: `tools/verificar-traducoes.py` | DIR-001 (se D-01 mudar o host) | P |
| INI-007 | Roteiro de teste de uso com rótulos antigos | 7 | P3 | `docs/teste-de-uso.md:33,40` (tarefas 5, 8, 11, 22) | Atualizar as tarefas para os rótulos atuais (1ª, 2ª, 3ª e bandeira; Reduzir ruído) e acrescentar a tarefa "com o hino tocando, saia, volte e deixe mais devagar" | Revisão do diff | — | P |
| PRIV-004 | Roteiro grava e envia a voz do participante | 3 | P3 | `docs/teste-de-uso.md:7,39,43,47,69` | Consentimento verbal antes da tarefa 14, envio para o próprio participante e "Apagar tudo" no fim da sessão | Revisão do diff | INI-007 (mesmo arquivo) | P |

## Onda 2 — Base de teste e CI

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| QA-001 | Store de reprodução sem teste; Vitest não compila runes | 5 | P2 | `vitest.config.ts:6-9`, novo `tests/reproducao.test.ts`, `src/lib/reproducao.svelte.ts` | Pôr `svelte()` de `@sveltejs/vite-plugin-svelte` nos `plugins` do `vitest.config.ts` e escrever `tests/reproducao.test.ts` com `vi.mock("../src/lib/sintetizador")` e `vi.useFakeTimers()`, cobrindo tocar, pausar, continuar, irPara e parar com `await` intercalado | AUTO (o próprio teste, mais os 550 atuais passando) | — | M |
| QA-003 | Contrato IPC TS × Rust sem teste; stub do e2e devolve `null` | 5 | P2 | `src/lib/biblioteca.svelte.ts:71-121`, `src-tauri/src/lib.rs:41`, stub do e2e | No stub do e2e, `throw` com o nome do comando desconhecido; e um teste que compare os `invoke("...")` de `src/lib` com o `generate_handler![...]` de `lib.rs` (nomes de comando e de argumento) | AUTO | — | P |
| QA-004 | `test_montar_manifesto_hinario.py` fora do CI | 5 | P3 | `.github/workflows/ci.yml:38-50` | Trocar as chamadas avulsas por `python3 -m pytest tools`, com o `pytest` no venv que já existe para o Pillow | AUTO (o job lista 132 testes, como em `evidencias/pytest-tools.txt`) | — | P |
| QA-008 | Arnês do e2e trava quando o banco não abre | 5 | P3 | `tests/e2e/karaoke.mjs:256-279` | Depois do laço, `if (!idbOk) throw new Error(...)`, e um limite de tempo em `enviar` | AUTO (o job falha com mensagem, não por tempo esgotado) | — | P |
| I18N-005 | Verificador ignora chaves com hífen | 5 | P3 | `tools/verificar-traducoes.py:24` | Trocar o regex por `[\w.\-]+` e imprimir a contagem por idioma (hoje confere 485 de 488) | AUTO (a saída passa a dizer 488) | — | P |
| CICD-003 | Android (Kotlin, Gradle, manifesto) não compila nas PRs | 5 | P2 | `.github/workflows/ci.yml`, `release.yml:152` | Job "Android (sem assinatura)" disparado quando a PR muda `src-tauri/**` ou o Dependabot de Gradle, que compila o APK arm64 e roda a mesma conferência de permissões do release | AUTO (o job roda numa PR de teste) | — | M |

## Onda 3 — Player: estado, som e destaque

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| REP-001 | Ajustes, mudo e volume mexidos durante o carregamento não chegam ao som | 2 | P2 | `src/lib/reproducao.svelte.ts:149-154` | Agendar com uma cópia local dos ajustes e montar `atual`/`agendado` com ela; quando `sint.tocar` resolver, reconciliar com a configuração atual: reaplicar `sint.volume(i, efetivo(c, i))` em cada voz e reagendar se andamento, tom ou instrumento mudaram | AUTO (`tests/reproducao.test.ts` com sintetizador falso de promessa controlada). MANUAL V7 | QA-001 | P |
| REP-002 | Seek pausado após trocar de rota toca com a tela em "pausado" | 2 | P2 | `src/lib/saidaAudio.ts:77-80`, `src/lib/sintetizador.ts` (`tocar`) | Em `Sintetizador.tocar`, com `partida.pausado` e contexto recém-criado, `await ctx.suspend()` antes de agendar | AUTO (teste do sintetizador). MANUAL V7 | QA-001 | P |
| REP-006 | `pausar()`/`continuar()` sem conferir a geração (com QA-009) | 2 | P3 | `src/lib/reproducao.svelte.ts:189-195, 251-253` | Guardar `const g = geracao` antes do `await` e sair sem mexer no estado se ela mudou, como `tocar` já faz | AUTO | QA-001 | P |
| REP-004 | Parar durante o carregamento mostra erro falso | 2 | P3 | `src/lib/sintetizador.ts:191-208`, `reproducao.tocar` | Usar as referências locais (`ganhos`, `mestre`) depois do `await` e, no `catch` de `reproducao.tocar`, ignorar o erro se a `geracao` mudou | AUTO | QA-001 | P |
| REP-005 | Seek durante o "continuar" é descartado | 2 | P3 | `src/lib/reproducao.svelte.ts:244-280` | Ao fim de `continuar()`, aplicar a `buscaPendente` pelo mesmo caminho do `irPara` | AUTO | QA-001 | P |
| KAR-001 | Seek pausado não move o destaque da letra | 2 | P2 | `src/routes/hino/[numero]/+page.svelte:138-150` | No efeito do karaokê, depender de `reproducao.decorrido` e `reproducao.revisaoDoPonto` quando não está tocando, como `Partitura.svelte:363-367` | AUTO (conferência a mais no passo 5b do e2e) | — | P |
| KAR-002 | Rolagem automática puxa a letra de volta | 2 | P2 | `src/routes/hino/[numero]/+page.svelte:160-179` | Suspender a rolagem automática por alguns segundos depois de qualquer rolagem iniciada pela pessoa (`wheel`, `touchmove`, teclas), sem desligar o destaque | AUTO (e2e com rolagem simulada). MANUAL V7 | KAR-001 (mesmo efeito) | P |
| A11Y-001 | Botão principal não diz se toca, pausa ou continua (com INI-002) | 6 | P2 | `src/lib/Player.svelte:82, 171-179`, `pt.ts:430,504` | Rótulo dinâmico (Tocar / Pausar / Continuar) no texto visível e no nome acessível do botão principal, como as partes já fazem, e sem `aria-pressed` | AUTO (e2e confere o nome nos três estados). MANUAL V13 | — | P |

## Onda 4 — Recuperação do hinário e das partituras

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| PERS-001 | Erro de carga não some; offline não há saída (com REQ-008) | 2 | P2 | `src/lib/biblioteca.svelte.ts:66-77`, `src/routes/+page.svelte:149-151`, `src/routes/ajustes/+page.svelte` | Zerar `erro` sempre que `pacote` receber valor novo (`importar`, `importarPartituras`, `removerPartituras`, `remover`) e, com `erro` presente, oferecer em Ajustes o "Remover conteúdo" (o comando `remover_conteudo` já volta ao exemplo) | AUTO (teste do store `biblioteca` com `invoke` falso). MANUAL V2 | QA-001 | P |
| PERS-004 | Idioma salvo com nome de propriedade de `Object` derruba a interface | 2 | P3 | `src/lib/i18n/index.svelte.ts:29` | Trocar `x in IDIOMAS` por `Object.hasOwn(IDIOMAS, x)` | AUTO (teste com `"toString"`) | — | P |
| PART-006 | Pasta `partituras/` ilegível derruba o hinário | 2 | P3 | `src-tauri/src/hinario.rs:234`, `src-tauri/src/pacote.rs:409-428` | Em `carregar`, tratar o erro de `numeros` como "sem partituras" e levar o motivo num campo à parte do `Pacote` | AUTO (`cargo test` com pasta ilegível) | — | P |
| PART-004 | Paisagem inválida não volta ao retrato | 2 | P3 | `src-tauri/src/pacote.rs:469-488` | Em `ler_partitura`, tratar a paisagem recusada como ausente e cair no retrato, registrando o motivo | AUTO (`cargo test`) | — | P |
| OFF-004 | Remover o hinário durante o download das partituras | 2 | P3 | `src/routes/ajustes/+page.svelte:284-286`, `src/lib/LinhaPacote.svelte:51-52` | Prop nova `desabilitarRemover={instalando.ocupado}` nas linhas do hinário e das partituras | AUTO (e2e). MANUAL V2 | — | P |
| OFF-006 | Resumo do cartão Conteúdo ignora o erro do hinário | 6 | P3 | `src/routes/ajustes/+page.svelte:144-164` | Incluir `hinario.andamento` no `resumoConteudo`, antes das partituras e com a mesma regra | AUTO (e2e) | — | P |
| ARQ-001 | Comandos de disco síncronos na thread principal esperando a tranca | 2 | P2 | `src-tauri/src/lib.rs:16-25, 49-65` | Declarar `async` os comandos que pegam a tranca ou mexem no disco (`importar_hinario`, `remover_partituras`, `remover_conteudo`, e de preferência `carregar_hinario` e `ler_partitura`), como `importar_partituras` já é | AUTO (`cargo test` + e2e). MANUAL V2 (sem ANR) | OFF-004 | P |

## Onda 5 — Download e instalação dos pacotes

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| OFF-001 | Download sem tempo-limite nem cancelamento | 2 | P2 | `src/lib/sons/baixar.ts:15, 34-44` | Em `baixarZip`, passar `connectTimeout` e um `AbortController` disparado quando nenhum pedaço chega por N segundos, e transformar o aborto em `ErroPacote("rede")` | AUTO (teste com resposta sintética parada, ver QA-002). MANUAL V2 | QA-002 | P |
| OFF-005 | Remover os sons não trata erro do Cache | 2 | P3 | `src/lib/sons/pacotes.svelte.ts:68-73` | Envolver `remover` em `try/catch` com `andamentos[id] = { fase: "erro", erro: "armazenamento" }` e `atualizar()` no `finally` | AUTO | QA-001 | P |
| OFF-002 | Teto de descompactação contornável por entradas sem compressão | 3 | P3 | `src/lib/sons/extrair.ts:42-46` | No filtro, somar `Math.max(f.size, f.originalSize)` e recusar nome-base esperado repetido | AUTO (`tests/sons-extrair.test.ts` com zip sintético) | — | P |
| OFF-003 | Sons conferidos só pelo nome | 2 | P3 | `src/lib/sons/pacotes.svelte.ts:81,88`, `src/lib/sons/armazenamento.ts:27-31` | Guardar o SHA-256 de cada arquivo junto da entrada do Cache e contar como instalado só o que bate com o manifesto embutido | AUTO | QA-001 | M |
| OFF-007 | Tamanho mostrado dos sons é o descompactado | 6 | P3 | `src/routes/ajustes/+page.svelte:349,361`, `tools/montar-manifesto-sons.py`, `docs/pacote-de-sons.md:93` | Pôr `bytesZip` no manifesto, gerado pela ferramenta, usá-lo no botão e na estimativa, e atualizar os trechos de documentação de rede | AUTO (teste da ferramenta) | QA-004 | P |
| QA-002 | Download e instalação do front sem teste (com QA-005 e OFF-008) | 5 | P3 | novos `tests/sons-baixar.test.ts`, `tests/sons-pacotes.test.ts`; `src/lib/sons/baixar.ts:8-56`, `pacotes.svelte.ts:52-60` | Criar os testes com `vi.mock("@tauri-apps/plugin-http")` devolvendo `Response`s sintéticas, cobrindo o corte por `LIMITE_ZIP`, duplo toque, falha no meio de `guardar` (rollback) e as rejeições de `baixarZip` | AUTO | QA-001 | M |

## Onda 6 — Conversor: estrutura de passadas e contrato (antes do próximo pacote do hinário)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| MSCX-002 | Final descartado: perde a 2ª casa e o trecho final (com MUS-001) | 2 | P2 | `tools/mscx2json/src/main.rs:1338-1352, 1384-1398, 1423, 1301-1307` | Quando o final é descartado, gerar `vozes` com a leitura única e em ordem (o caminho sem plano), e não só com a passada normal | AUTO (`cargo test`: inverter o teste que hoje fixa o corte) | — | P |
| MUS-002 | Padrão de final aceito com outras repetições ou saltos | 2 | P2 | `main.rs:1067-1089` (`registrar_marcas`), `plano_passadas` | Em `plano_passadas`, exigir exatamente uma barra de início (ou nenhuma), uma de fim e nenhum `Jump`/`Marker`; fora disso, `None` (cai no aviso existente) | AUTO (fixture fictícia com duas repetições) | MSCX-002 (mesma função) | P |
| MUS-004 | Ligadura cortada entre passadas engole outra | 2 | P2 | `main.rs:1125-1143` (`selecionar`) | Esvaziar `pendentes` no fim de cada segmento de `selecionar` | AUTO (fixture fictícia com ligadura entrando na 1ª casa) | MSCX-002 | P |
| MSCX-001 | Quiálteras no formato MuseScore 2 (com MUS-005) | 2 | P2 (P1 se A-01 confirmar) | `main.rs:282-293, 322-334` | No formato MS2, aplicar o fator só ao acorde que tem `<Tuplet>N</Tuplet>`, procurando a declaração pelo `id`, em vez de empilhar até o fim do compasso | AUTO (fixture fictícia no formato confirmado por A-01) | A-01 | M |
| MSCX-004 | Contrato conversor → leitor testado com JSON antigo | 5 | P2 | `src-tauri/src/hinario.rs:840-850`, `tools/mscx2json/tests/fixtures/hinario.json` | Regenerar a fixture a partir das `.mscx` fictícias (incluindo letra, final e `*`) e manter no conversor um teste que compara a saída com ela | AUTO (`cargo test` nos dois crates) | MSCX-002, MUS-002 | P |
| MUS-009 | Avisos de estrutura só no `stderr` | 5 | P3 | `main.rs:1806-1809` | Gravar um relatório de avisos por hino (arquivo ao lado da saída, fora do Git) junto com a conversão | AUTO (`cargo test` confere o arquivo) | — | P |

## Onda 7 — Conversor: vozes, letra e validação

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| MUS-003 | Voz em pausa escrita recebe a nota da outra | 2 | P2 | `main.rs:325-329, 446` | Guardar as pausas de cada camada como intervalos de silêncio e, na divisão por altura, só repetir a nota nas vozes que não estão em pausa escrita | AUTO (fixture fictícia) | — | M |
| MSCX-005 | Uníssono que se divide reataca a nota longa | 2 | P2 | `main.rs:426-458` | Antes de deduplicar por altura, preferir o id que a voz já tocava no trecho anterior | AUTO (`[(0,1,64)]` em vez de `[(0,1,64),(1,1,64)]`) | MUS-003 (mesmo trecho) | P |
| MSCX-003 | `trocar` duplica a sílaba de outra camada | 2 | P2 | `tools/mscx2json/src/correcoes.rs:169-191, 234-237` | Em `aplicar`, levar `Trocar` (e `Juntar`/`Separar`) também às cópias descartadas por `sequencia`: mesmo `t`, mesma estrofe, mesmo texto original | AUTO | A-05 | P |
| MSCX-007 | Saída do conversor não validada | 2 | P3 | `main.rs:283-285, 296, 341, 1711` | Antes de gravar, conferir que todo tempo e duração são finitos e não negativos e todo MIDI está entre 0 e 127, e falhar citando o arquivo | AUTO | — | P |
| PART-001 | Nada confere compassos × `g.measure` | 5 | P2 | `src/lib/Partitura.svelte:301-302`, `tools/` (verificador novo) ou teste `conteudo_real` | Comparar, hino a hino e nas duas versões, `max(índice)+1` de `compassos` com o número de `g.measure` do SVG, e rodar antes de publicar qualquer dos dois pacotes | AUTO (verificador com par fictício desalinhado) | — | P |
| PERS-003 | Hinário sem faixa validada (com MUS-007) | 2 | P3 | `src-tauri/src/hinario.rs:26,39,143,147,175-222` | Em `ler()`, recusar com `["nota_invalida", hino, voz]` nota com tempo negativo ou não finito, duração `<= 0` ou `midi > 127`, e `andamento` fora de 20 a 300 | AUTO (`cargo test`) | MSCX-007 | P |

## Onda 8 — Android: ciclo de vida do serviço e do áudio (exige aparelho)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| AND-001 | Recriação da Activity deixa serviço órfão com wake lock | 4 | P2 | `AndroidManifest.xml:24`, `MainActivity.kt` (`onDestroy`), `PonteServico.kt` | No `onDestroy`, parar o serviço sempre que a WebView for destruída (não só com `isFinishing`) e zerar as flags estáticas | MANUAL V10 | CICD-003 | P |
| AND-003 | Fim do hino com tela bloqueada refaz `startForeground` de microfone | 4 | P2 | `PonteServico.kt:71-77, 174-182, 203-207` | Ao só tirar o tipo de mídia, não refazer o `startForeground`; manter o tipo combinado até a gravação acabar e só atualizar o texto pelo `NotificationManager.notify` | MANUAL V9 (Android 14+) | CICD-003 | P |
| AND-004 | Desligar o fone não pausa; sem foco de áudio | 4 | P2 | `MainActivity.kt`, ponte `BmServico`, `src/lib/reproducao.svelte.ts`, metrônomo | Receptor de `AudioManager.ACTION_AUDIO_BECOMING_NOISY` no `MainActivity` que avise o JS pela ponte; o JS pausa hino e metrônomo | MANUAL V8 | CICD-003 | M |
| REP-003 | Motor não percebe a suspensão do áudio pelo sistema | 4 | P2 | `src/lib/sintetizador.ts:172-237, 255-261` | Como o metrônomo: conferir `ctx.state` depois do `resume()` e, num `onstatechange` para fora de `running` sem pausa pedida, avisar o store para ir a `pausado` | AUTO (contexto falso). MANUAL V8 | QA-001 | P |
| PERF-002 | Contextos de áudio ficam `running` depois de parar | 4 | P2 | `src/lib/sintetizador.ts:269-296`, `src/lib/metronomo.ts` (`parar`, `fechar`) | Em `Sintetizador.parar()`, `ctx.suspend()` sem fechar; no metrônomo, o mesmo em `parar()` (ou `fechar()` ao desmontar) | AUTO (contexto falso). MANUAL V9 (`audio_flinger`) | QA-001 | P |
| AND-006 | Manifesto anuncia Android TV sem banner | 4 | P3 | `AndroidManifest.xml:15-16, 31-32` | Retirar a categoria `LEANBACK_LAUNCHER` e o `uses-feature` de leanback | AUTO (job de CICD-003 e conferência de permissões) | CICD-003 | P |

## Onda 9 — Gravador: gravação em pedaços e viva ao abrir o hino

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| AND-002 | Queda do renderizador perde a gravação inteira | 4 | P2 | `src/lib/gravador.ts`, `src/lib/gravacoes.ts` (IndexedDB `bm-gravacoes`) | Guardar os pedaços no IndexedDB à medida que chegam (o `start(1000)` já entrega um por segundo), montar o arquivo no `parar()` e recuperar na abertura o que ficou sem fechar | AUTO (teste da montagem e da recuperação). MANUAL V10 | ARQ-003 | G |
| ARQ-003 | Ciclo de vida da gravação dentro do `Gravador.svelte` | 8 | P3 | `src/lib/Gravador.svelte:36-88`, `src/lib/gravacaoEmCurso.svelte.ts` | Extrair a máquina de estados para `gravacaoEmCurso.svelte.ts`, com uma única função de guardar com prazo (erro próprio, sem comparar texto) e testes | AUTO | QA-001 | M |
| GRV-001 | Abrir o hino para e guarda a gravação | 2 | P2 | `src/lib/Gravador.svelte:603-614, 519-523` | Manter a gravação viva ao abrir a tela do hino, com o aviso "● Gravando · Parar" que já existe nas outras abas | AUTO (e2e). MANUAL V11 | ARQ-003 | M |

## Onda 10 — Segurança, permissões e backup (antes de publicação aberta)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| SEG-001 | CSP desligada | 3 | P2 | `src-tauri/tauri.conf.json:24`, comentário em `svg.rs:4` | Definir `app.security.csp` com a política do relatório 14 e validar no APK o worklet, o `.wasm` (`'wasm-unsafe-eval'`), o `blob:` das gravações, o Cache Storage e o script de inicialização | AUTO (e2e com a CSP). MANUAL V14 | CICD-003 | M |
| SEG-003 | Plugin `opener` sem uso | 3 | P3 | `src-tauri/capabilities/default.json:8`, `src-tauri/src/lib.rs:70`, `Cargo.toml`, `package.json` | Remover `opener:default`, o `.plugin(tauri_plugin_opener::init())` e as duas dependências | AUTO (`cargo test`, `npm run check`) | — | P |
| SEG-004 | `FileProvider` com raízes largas | 3 | P3 | `src-tauri/gen/android/app/src/main/res/xml/file_paths.xml:3-4`, `SECURITY.md:19-21` | Restringir a `<cache-path name="compartilhar" path="compartilhar/" />` e atualizar o `SECURITY.md` | MANUAL V14 (compartilhar continua funcionando) | CICD-003 | P |
| SEG-002 | Pontes JS sem conferir origem; navegação livre | 3 | P3 | `MainActivity.kt:34,38`, construção da janela no Rust | Registrar um `on_navigation` que só aceite a origem do app e mande o resto para o navegador do sistema | MANUAL V14 | CICD-003 | M |
| PRIV-001 | Backup do Android não configurado (com SEG-005) | 3 | P2 | `AndroidManifest.xml:18-22`, novos `res/xml/` de regras | Aplicar D-03; na recomendação, `dataExtractionRules` e `fullBackupContent` excluindo a pasta de dados da WebView | MANUAL V14 (`bmgr`) | D-03, CICD-003 | P |
| PRIV-002 | Cópia enviada fica no cache sem prazo | 3 | P3 | `PonteCompartilhar.kt:26,37,108` | Limpar `cache/compartilhar/` antigo também ao abrir o app e ao "Apagar tudo" | MANUAL V14 | CICD-003 | P |
| PART-002 | `<use>` encadeado sem limite | 3 | P3 | `src-tauri/src/svg.rs:26-34, 262-268` | Recusar o `<use>` cujo alvo contém outro `<use>`, com o motivo na recusa | AUTO (`cargo test` com SVG sintético) | — | P |

## Onda 11 — Release imutável e portão

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| CICD-005 | Disparo manual numa tag reassina e sobrescreve | 3 | P3 | `.github/workflows/release.yml:16, 93-98, 172, 191-192` | Filtro `github.event_name == 'push' && github.ref_type == 'tag'` nos passos com segredo e no `publicar`, e recusa explícita no lugar do `--clobber` | Revisão do workflow; tag de RC de teste | — | P |
| CICD-004 | Release não confere tag na `main` com CI verde | 5 | P3 | `release.yml:82-85` | No início do job `android`, falhar se o commit da tag não for ancestral da `main` (`git merge-base --is-ancestor`) e conferir pela API que o `ci` daquele SHA passou | Tag de RC de teste | — | P |
| CICD-006 | Assinatura sem certificado fixado; AAB sem conferência | 3 | P3 | `release.yml:138-143` | Guardar a impressão digital SHA-256 do certificado numa variável do repositório e compará-la com `apksigner verify --print-certs` (APK) e `keytool -printcert -jarfile` (AAB) | Tag de RC de teste | — | P |
| CICD-011 | Auditoria ignora dependências de build e o release | 3 | P3 | `ci.yml:36,97`, `release.yml` | Acrescentar ao portão do `release.yml` `npm audit --audit-level=high` (sem `--omit=dev`) e `cargo audit` no `src-tauri/Cargo.lock` | Tag de RC de teste | — | P |
| CICD-009 | Workflows do Claude por tag móvel; token sem escopo | 3 | P3 | `claude-code-review.yml:22,28,47`, `claude-resolve-threads.yml:22,47,64`, `ci.yml` | Fixar por SHA todas as actions e passar `permission-pull-requests: write` ao `create-github-app-token` da revisão | Revisão do workflow | A-03 | P |
| CICD-008 | Toolchain e Gradle sem fixação | 5 | P3 | `release.yml:70-71`, `ci.yml`, novo `rust-toolchain.toml`, `gradle-wrapper.properties:3` | Criar `rust-toolchain.toml` com versão exata (usado no CI e no release) e `distributionSha256Sum` no wrapper, com validação do wrapper no CI | AUTO (CI) | — | P |

## Onda 12 — Assinatura fora do build (antes da tag final)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| CICD-002 | Segredos sem Environment protegido | 3 | P2 | `release.yml:30-38` (jobs `android` e `play`) | Declarar `environment: release` nos jobs `android` e `play`, depois de A-02 | Tag de RC de teste pedindo aprovação | A-02 | P |
| CICD-001 | Chave e senhas no ambiente do build inteiro | 3 | P2 | `release.yml:97-126` | Compilar sem assinatura e assinar num job separado que só baixa o artefato, decodifica a chave e roda `apksigner`/`jarsigner`, sem `npm ci`, cargo ou Gradle | Tag de RC de teste; MANUAL V15 (atualiza por cima) | CICD-002, CICD-006 | G |
| CICD-007 | Sem atestado de proveniência nem SBOM | 5 | P3 | `release.yml:161,191` | `actions/attest-build-provenance` (fixado por SHA, com `attestations: write` e `id-token: write` só nesse job) sobre `saida/`, e o SHA do commit nas notas do release | Tag de RC de teste | CICD-001 | P |

## Onda 13 — Interface: 320 px, rolagem e confirmações

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| UX-001 | Abas não cabem em 320 px | 6 | P2 | `src/lib/Abas.svelte:82-83` | Deixar o rótulo da aba quebrar ou encolher (`min-width: 0`, recuo menor, `overflow-wrap`) | AUTO (e2e a 320 px). MANUAL V4 | — | P |
| UX-002 | Cabeçalho do hino espremido a 320 px | 6 | P2 | `src/routes/hino/[numero]/+page.svelte:238-243, 266` | Usar no hino o mesmo `quebra` da `Barra` (ações descem para a 2ª linha) e subtítulo em uma linha com reticências | AUTO (e2e a 320 px). MANUAL V4 | — | P |
| UX-005 | Trocar de aba no hino não guarda a rolagem | 6 | P3 | `src/routes/hino/[numero]/+page.svelte:345` | Aplicar o esquema de `trocarAba` da tela inicial (guardar `scrollY` por aba e restaurar depois do `tick`) | AUTO (e2e) | — | P |
| UX-008 | Remover partituras e sons sem confirmação | 6 | P3 | `src/routes/ajustes/+page.svelte:286`, `src/lib/LinhaPacote.svelte` | Usar a confirmação em linha do hinário nas três linhas, dentro do `LinhaPacote` | AUTO (e2e) | OFF-004 | P |
| REQ-009 | Sem hinário, a aba Partitura manda a um botão desabilitado | 6 | P3 | `src/lib/partitura.ts:12-18`, `Partitura.svelte:401-403`, `pt.ts:47-48` | Com o pacote de exemplo, mostrar "Baixe primeiro o hinário em Ajustes" e levar a `/ajustes` com o Conteúdo aberto no hinário | AUTO (e2e) | — | P |
| UX-006 | Controles de passo e de escolha com desenhos diferentes (com DES-002) | 6 | P3 | `ControleDeTamanho.svelte:32-40`, `Passo.svelte`, grupos de Ajustes, `tests/e2e/karaoke.mjs:634`, `docs/design-tokens.md:194` | Passar o `ControleDeTamanho` para a ordem do `Passo` (− à esquerda) e trocar os grupos de rádio de Ajustes, do alternador e do "Com metrônomo" pelo `Segmentado` | AUTO (e2e ajustado) | — | M |
| A11Y-005 | Restaurar só por duplo toque num `output` (com UX-007) | 6 | P3 | `src/lib/Passo.svelte:37,74`, `AndamentoDoTopo.svelte:273-277` | Trocar o duplo clique por um botão "Restaurar" pequeno ao lado do valor, focável e com nome | AUTO (e2e por teclado) | UX-006 | P |

## Onda 14 — Acessibilidade: nomes, foco e anúncios

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| A11Y-002 | `aria-pressed` junto com rótulo que muda | 6 | P3 | `Gravador.svelte:621-631` e os outros três botões principais das ferramentas | Tirar o `aria-pressed` onde o rótulo já muda | AUTO (e2e). MANUAL V13 | A11Y-001 | P |
| A11Y-003 | `Segmentado`: `aria` substitui o texto visível | 6 | P3 | `src/lib/Segmentado.svelte:22` | O `aria` acrescenta ao rótulo visível em vez de trocá-lo ("Desligado, até parar"), ou vira `aria-describedby` | AUTO (teste do nome acessível) | — | P |
| A11Y-006 | Botão desabilitado no limite perde o foco | 6 | P3 | `ControleAndamento.svelte:239-244`, `Passo.svelte` | `aria-disabled="true"` (mantém o foco e ignora o clique) no lugar de `disabled` | AUTO (e2e) | — | P |
| A11Y-007 | Oitava do Afinador não anunciada | 6 | P3 | `Afinador.svelte:205-213` | Usar o `Passo` na oitava | AUTO (e2e) | — | P |
| A11Y-008 | Play de "Outra nota" por último no foco | 6 | P3 | `Afinador.svelte:186-230, 290` | Pôr o botão no DOM logo depois do `<summary>`, mantendo o desenho | AUTO (ordem de foco no e2e) | — | P |
| A11Y-010 | Confirmação de Apagar silenciosa | 6 | P3 | `ItemGravacao.svelte:172-182, 286`, `Gravador.svelte:753` | Anunciar "Toque de novo para apagar" na região viva existente e não expirar enquanto o foco estiver no botão | MANUAL V13 | — | P |
| A11Y-011 | "Reduzir movimento" lido uma vez só | 6 | P3 | `Metronomo.svelte:34`, `Abas.svelte:20-25` | Ouvir o evento `change` da media query | AUTO | — | P |
| A11Y-009 | Partitura sem alternativa textual | 6 | P3 | `Partitura.svelte:433`, `pt.ts:38` | Acrescentar ao `aria-label` a tonalidade, a fórmula de compasso e o andamento | AUTO (`verificar-traducoes`) | — | P |

## Onda 15 — Textos gerados, traduções e erros

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| I18N-001 | Contexto da gravação com voz e tom em português (en/es) | 6 | P2 | `src/lib/contexto.ts:170`, `tests/contexto.test.ts:126` | Em `linhasDoContexto`, traduzir a voz por `tipoDaVoz` + `t("voz.<tipo>")` e a tonalidade por `nomeDaTonalidade(h.tonalidade, idioma, notacao)` | AUTO (corrigir o esperado do teste) | — | P |
| I18N-003 | Em inglês, "vez" vira "verse" | 6 | P3 | `en.ts:260` | `ctx.parte_vez` em en para "Part: time {n}" | AUTO | I18N-001 | P |
| I18N-004 | Plurais quebrados | 6 | P3 | `src/lib/i18n/index.svelte.ts:73`, `pt.ts:474` | `.zero` em `plural.hinos`, `plural.partituras` e `plural.gravacoes` (pt); confirmação em `plural.apagar_todas.{um,outros}`; `ctx.semitom_*` por `i18n.tn("plural.semitons", …)` | AUTO (teste de `tn`) | — | P |
| I18N-002 | Espanhol mistura tú e usted | 6 | P3 | `es.ts:198,312` e outros, `docs/TRADUCOES.md` | Aplicar D-11 (recomendado: "tú" e latino-americano) e registrar | Revisão | D-11 | P |
| I18N-007 | Incoerências de terminologia | 6 | P3 | `en.ts:337`, `src/lib/notacao.ts:16` e os itens do relatório 16 | Ajustar os cinco textos (mês com `toLocaleUpperCase(idioma)`) | AUTO | — | P |
| PERS-005 | Mensagens de erro do Rust erradas e caminho interno | 6 | P3 | `pt.ts:24`, `en.ts:24`, `es.ts:24`, erros de partitura no Rust, Ajustes | Corrigir `zip_inesperado`, separar códigos de partitura, mandar só o nome do arquivo no detalhe e passar o erro de Ajustes por `traduzirErro` | AUTO (`tests/erros.test.ts`) | ARQ-004 | P |
| DOC-005 | "Conteúdo importado" para o hinário baixado | 6 | P3 | `pt.ts:28,425`, `ajustes/+page.svelte:171,296` | "Remover o hinário baixado?" e "Hinário removido. Mostrando o pacote de exemplo.", nos três idiomas | AUTO (`verificar-traducoes`) | — | P |
| ARQ-004 | Motivos de recusa do Rust em português (com PART-005) | 6 | P3 | `src-tauri/src/pacote.rs:345-397`, `src-tauri/src/svg.rs:126-207`, `en.ts:27`, `es.ts:27` | Levar `Recusada.motivo` ao formato `["codigo", ...]` de `hinario::erro` e passá-lo por `traduzirErro` | AUTO (`cargo test` + `tests/erros.test.ts`) | — | M |

## Onda 16 — Metrônomo, afinador e filtro de ruído

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| MET-001 | Compasso composto soa como simples | 2 | P2 | `src/lib/metronomo.ts:316`, `Metronomo.svelte:120` | Nos compostos, acento intermediário no início de cada grupo de 3 (`indice % 3 === 0`), marcas agrupadas e andamento mostrado também por tempo pontuado | AUTO (teste de `metronomo.ts`) | D-09 | P |
| GRV-002 | Filtro de fala sem aviso para instrumento | 6 | P2 | rótulos do filtro em `pt.ts`/`en.ts`/`es.ts`, `Gravador.svelte` | Dizer no rótulo ou na linha técnica que Médio e Alto são para voz falada e podem abafar notas longas de instrumento | AUTO (`verificar-traducoes`). MANUAL V11 | — | P |
| AFN-001 | "Outra nota" em som real sem dizer | 6 | P3 | `src/lib/Afinador.svelte:78-80,126` | Marcar "Outra nota" como "som real (concerto)" quando o instrumento escolhido transpõe | AUTO (e2e) | — | P |
| AFN-002 | Salto de 7ª tratado como erro de oitava | 2 | P3 | `src/lib/detector.ts:105,271` | Subir `SALTO_DE_OITAVA_CENTS` para perto da oitava (por exemplo, 1150) | AUTO (teste do detector) | — | P |
| DES-004 | "Toque uma nota" abaixo de 4,5:1 | 6 | P3 | `src/lib/QualNota.svelte:177,198,230` | Esmaecer só `.nome` e `.trilha`, deixando `.detalhe` com opacidade 1 | AUTO (`tools/contraste.py` se cobrir; senão captura) | — | P |
| A11Y-004 | Alvos de 44 px contra 48 px prometidos (com DES-003) | 6 | P3 | `README.md:44`, `docs/roadmap-pendencias.md:64`, `Segmentado.svelte:33`, `Player.svelte:400,435`, `ItemGravacao.svelte` | Aplicar D-04 (recomendado: README e roadmap passam a dizer "pelo menos 44 px") | Revisão | D-04 | P |

## Onda 17 — Áudio: timbres, fallback e régua de tempo

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| AUD-003 | Fallback do gravado cai no órgão principal | 2 | P3 | `src/lib/sintetizador.ts:206` | Usar `sinteticoEquivalente(pedido) ?? PADRAO` quando o gravado falha | AUTO | — | P |
| AUD-006 | Preferência aceita qualquer gravado em qualquer voz | 2 | P3 | `src/lib/preferencias.ts:35`, `realista.ts:63-64` | Em `lerVoz`, aceitar o gravado só se `realistasDaVoz(tipoDaVoz(nome))` o incluir | AUTO | — | P |
| AUD-005 | Timbres calibrados no banco antigo | 2 | P3 | `src/lib/timbres.json` (campo `fonte`), `src/lib/timbres.ts:5`, `docs/licencas-de-terceiros.md:66` | Remedir `timbres.json` nas amostras do GeneralUser GS com `tools/analisar-timbres.py` | AUTO (testes de timbre existentes) | — | M |
| REP-007 | Duas réguas de tempo | 2 | P3 | `src/lib/reproducao.svelte.ts:108-110`, `Miniplayer.svelte:271,288`, `Player.svelte:36,238-241` | Derivar `parteTocando` e o tempo mostrado de `audivel()` e congelar o desconto de latência na pausa em vez de zerá-lo | AUTO. MANUAL V7 | QA-001 | P |
| REP-008 | Pausa entre partes muda com o andamento (com MUS-006) | 2 | P3 | `src/lib/reproducao.svelte.ts:139-143, 209-218` | Ao reagendar com outro andamento em "tudo", remontar vozes e marcos com a pausa recalculada, convertendo a posição pela parte e pelo deslocamento dentro dela | AUTO | QA-001 | P |
| AUD-002 | Gravados sem loop: notas > 2,6 s acabam cedo | 2 | P2 | geração do pacote de sons (`docs/pacote-de-sons.md:42`), `src/lib/sintetizador.ts` (smplr) | Gerar o pacote com pontos de loop no trecho sustentado e passá-los ao smplr (`loopDataUrl`) | MANUAL V7 (nota de 4 s) | — | G |

## Onda 18 — Desempenho

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| PERF-003 | Índice da busca refeito a cada volta | 2 | P2 | `src/routes/+page.svelte:43`, `src/lib/biblioteca.svelte.ts` | Guardar o índice no módulo `biblioteca` (ou num `WeakMap` com o `pacote` como chave) | AUTO (teste que conta chamadas a `indexar`). MANUAL V12 | — | P |
| PERF-001 | Gravados decodificados por voz, nunca soltos | 4 | P2 | `src/lib/sintetizador.ts:127, 138-146` | Uma instância por instrumento (chave `id`), saída de cada voz por um `GainNode` próprio, e soltar os instrumentos sem uso há N trocas | AUTO. MANUAL V12 (`meminfo`) | QA-001 | M |
| PERF-004 | Hino inteiro agendado de uma vez | 4 | P2 | `src/lib/sintetizador.ts:46-105, 213-234` | Agendar em janelas (2 a 4 s adiante, com temporizador de olhar adiante, como `metronomo.ts:291-312`) | AUTO (teste do sintetizador). MANUAL V12 | PERF-001, REP-001 | G |
| PERF-005 | Descompactação na thread principal | 4 | P3 | `src/lib/sons/baixar.ts:31-55`, `src/lib/sons/extrair.ts` | Descompactar e conferir num Web Worker (`unzip` assíncrono do fflate) e soltar `partes` e o zip logo que não servirem | AUTO (testes do extrator). MANUAL V2 | QA-002 | M |
| PERF-006 | Pêndulo anima `left` e escreve atributo por quadro | 8 | P3 | `src/lib/Metronomo.svelte:37-44, 112, 116` | Mover a bola com `transform` e tirar o `data-posicao` (ou só nos testes) | AUTO (`verificar-movimento`, e2e) | — | P |

## Onda 19 — Android: voltar, teclado, tema nativo e WebView mínima (exige aparelho)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| UX-003 | Voltar do Android ignora abas e camadas | 4 | P2 | `MainActivity.kt`, `src/routes/+page.svelte`, `AndamentoDoTopo.svelte`, diálogos | Tratar o voltar no app: empurrar um estado no histórico ao abrir camada ou aba e fechar no `popstate`, voltando para a aba Hinos antes de deixar o sistema agir | MANUAL V6 | — | M |
| UX-004 | Teclado virtual com edge-to-edge | 4 | P2 | `MainActivity.kt:17`, `AndroidManifest.xml`, `Abas.svelte`, `Miniplayer.svelte` | Conferir no aparelho; se der um dos dois desfechos ruins, esconder as abas e o mini-player com um campo de texto em foco | MANUAL V4 | V4 | P |
| DES-001 | Barra de status segue o sistema, não o tema | 4 | P2 | `MainActivity.kt:18`, `res/values*/` | Ponte nativa que `aplicarTema` chama para ajustar `isAppearanceLightStatusBars`/`NavigationBars`, e `android:windowBackground` com o `--fundo` em `values` e `values-night` | MANUAL V5 | CICD-003 | M |
| I18N-006 | Notificação no idioma do aparelho | 4 | P3 | `ServicoAudio.kt:189,211,217`, ponte `BmServico` | Enviar os rótulos já traduzidos pela ponte ao iniciar o serviço, como o título do hino | MANUAL V9 | AND-003 | P |
| AND-005 | `minSdk 24` sem WebView mínima | 4 | P2 | `app/build.gradle.kts:46`, `vite.config.js` (`build.target`), `MainActivity.kt` | Aplicar D-05 (recomendado: WebView mínima, `build.target` nela e aviso nativo abaixo dela) | MANUAL V16 | D-05 | M |
| PERS-002 | Gravação em disco sem `fsync`; troca de partituras não atômica | 4 | P3 | `src-tauri/src/hinario.rs:319-322`, `src-tauri/src/pacote.rs:289-293` | `sync_all` no temporário antes do `rename`; na troca, renomear a pasta antiga para `partituras.velho`, renomear a nova e só então apagar a velha, restaurando-a na inicialização se faltar a nova | AUTO (`cargo test` da sequência) | — | P |

## Onda 20 — Documentação de formato, pacotes e estado

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| PERS-006 | FORMATO.md diverge do leitor (com KAR-004 e MSCX-008) | 7 | P3 | `docs/FORMATO.md:151,156,164-165` | Alinhar o `FORMATO.md` ao leitor: tirar "estrofe 0" da lista de descarte, marcar `armadura`/`modo` como gerados e não lidos, exemplo sem campos não lidos e com `.svg` | Revisão | — | P |
| KAR-003 | Erro de tipo na sincronia recusa o hinário | 7 | P3 | `src-tauri/src/hinario.rs:51-53`, `docs/FORMATO.md:164-165` | Corrigir o comentário e o FORMATO para dizer que erro de tipo recusa o hinário (como já se assume para os compassos) | Revisão | PERS-006 | P |
| KAR-005 | Conferência sincronia × letra só pega letra encurtada | 7 | P3 | `src/lib/karaoke.ts:18-31`, `docs/FORMATO.md` | Reescrever o comentário e o FORMATO para "letra encurtada ou com estrofes a menos" | Revisão | PERS-006 | P |
| MSCX-006 | Volta do MuseScore 3+ não reconhecida | 7 | P3 | `tools/mscx2json/README`, `docs/FORMATO.md` | Documentar que o final só é reconhecido no formato do MuseScore 2 | Revisão | A-01 | P |
| PART-007 | Doc do pacote de partituras contradiz o código | 7 | P3 | `src-tauri/src/pacote.rs:1,5`, `docs/pacote-de-partituras.md` | Corrigir o cabeçalho de `pacote.rs` e reescrever "Gerar e publicar" e "Direitos" para o estado atual | Revisão | D-01 | P |
| REQ-002 | Documentos de estado contradizem o entregue (com CICD-012) | 7 | P3 | `README.md:53`, `docs/archive/roadmap-fase-2.md:121-128`, `docs/roadmap-pendencias.md:32-33`, `docs/release-e-apk-no-github.md:67` | Fechar a fase 2 numa revisão única: marcar o feito, mover o pendente para "Ideias", dar etapa ao gravador, afinador e metrônomo, e atualizar a seção de release e Dependabot | Revisão | onda 1 | P |
| REQ-006 | Busca descrita só por número ou título | 7 | P3 | `README.md:33`, `pt.ts:413` e en/es | "número, título, autoria, verso ou tom" no README e no `sobre.fazer_1` | AUTO (`verificar-traducoes`) | — | P |
| DOC-004 | Prévias de design e contagens desatualizadas | 7 | P3 | `docs/design-tokens.md:51-52`, `README.md:41` | Legenda "tirada em <data>, antes da #198" em cada prévia e `README.md:41` corrigido | Revisão | — | P |

## Onda 21 — Créditos, limpeza e e2e

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| LIC-001 | pffft, fft.js e dependências sem crédito | 7 | P3 | `src/lib/licencas.ts`, `docs/licencas-de-terceiros.md:62-64` | Gerar a lista de avisos por ferramenta (npm, `cargo about`, plugin de licenças do Gradle) e mostrá-la em Créditos; até lá, acrescentar pffft e fft.js à mão | AUTO (teste de `licencas.ts`, se houver) | — | M |
| LIC-002 | Copyright do rnnoise-wasm e gtcrn-wasm sem fonte | 7 | P3 | `docs/licencas-de-terceiros.md:57` | Conferir as linhas nos `LICENSE` dos repositórios nas versões usadas e registrar a fonte | Revisão | — | P |
| ARQ-005 | Regras de conteúdo duplicadas e restos da importação | 8 | P3 | `src/lib/hinario/hinario.svelte.ts:53-61`, `src/routes/ajustes/+page.svelte:166-175`, `LIMITE_JSON_BYTES` | Apagar a cópia da página e chamar `hinario.remover()`, juntando o mapa código → texto ao lado de `traduzirErro`; tirar `LIMITE_JSON_BYTES` e os comentários da importação por arquivo | AUTO (`npm run check`, e2e) | PERS-005 | P |
| MUS-010 | Comentário de `vezesDoHino` contradiz o código | 8 | P3 | `src/lib/reproducao.svelte.ts:36` | Trocar o comentário pela regra de `totalDeVezes` | Revisão | — | P |
| MSCX-009 | Ligadura do MS2 varre o documento a cada fim | 8 | P3 | `tools/mscx2json/src/main.rs:165-184` | Juntar uma vez os `id` de `<Tie>` dentro de `<Note>` num `HashSet` antes de percorrer as pautas | AUTO (`cargo test`) | — | P |
| KAR-007 | Ids repetidos; letra sem idioma herda o da interface | 6 | P3 | `src/routes/hino/[numero]/+page.svelte:312` | Id pelo índice do parágrafo (`linha-${indiceDaEstrofe}-${i}`, com mapa número → índice na rolagem) e `lang=""` na letra e no título sem `idioma` | AUTO (e2e) | KAR-001 | P |
| QA-007 | e2e monolítico e dependente de tempo real | 5 | P3 | `tests/e2e/karaoke.mjs` (2015 linhas) | Separar o script por área e trocar os `dormir` de espera de tela por `esperar(cond, ms)` | AUTO (20 execuções no runner sem vermelho) | QA-008 | G |

## Onda 22 — Estudo por naipe e rótulos (depois do teste de uso, D-10)

| ID | Título | Cat. | Sev. | Arquivos prováveis | Correção | Validação | Dep. | Esf. |
|---|---|---|---|---|---|---|---|---|
| REQ-007 | Ouvir só a própria voz exige vários toques | 6 | P3 | `src/lib/Player.svelte:283-312, 41-49` | Ação "Só esta" (solo) em cada voz, que silencia as outras; "Redefinir" desfaz | AUTO (e2e) | D-07 | P |
| REQ-005 | "Continuar de onde parou" só reabre o hino | 6 | P3 | `src/routes/+page.svelte:170-175`, `pt.ts:152-153` | Trocar o rótulo por "Último hino aberto" (já existe em `pt.ts:153`) nos três idiomas, até a posição ser guardada | AUTO (`verificar-traducoes`) | — | P |
| INI-001 | Tom que soa não aparece depois de transpor (com NAI-002) | 6 | P3 | `src/routes/hino/[numero]/+page.svelte:48-55` | Mostrar o tom resultante no valor do controle de transposição ("Lá maior · +2 semitons") e no cabeçalho, com o original entre parênteses | AUTO (teste de `nomeDaTonalidade` com transposição) | — | P |
| INI-003 | Fileira de partes sem título; final só com ícone | 6 | P3 | `src/lib/Player.svelte:189-196`, `pt.ts:494-503` | Título visível curto sobre a fileira ("Tocar só uma estrofe") e "final" em texto no último botão | AUTO (e2e) | D-10 | P |
| INI-005 | Aba Letra sem como tocar | 6 | P3 | `src/routes/hino/[numero]/+page.svelte:189, 238-244`, `Miniplayer.svelte:14` | Mostrar o miniplayer também com o hino parado na aba Letra | AUTO (e2e) | D-10 | P |
| PART-003 | Girar troca a partitura e perde o ponto | 2 | P3 | `src/lib/Partitura.svelte:33-68, 423-424` | Antes de trocar a versão, guardar o índice do primeiro `g.measure` visível e rolar até ele quando a nova versão estiver no DOM | MANUAL V7 | — | P |

---

## Fora da fila

- **Categoria 1 (decisão):** DIR-001 e DIR-002 (D-01, D-02), AFN-003 (D-08), MUS-008 (D-09), INI-004 (D-06), NAI-001 (D-07). Quando a
  decisão pedir código, ele entra na onda indicada no arquivo de decisões.
- **Categoria 9 (só diagnóstico; medir antes de mexer):** INI-006, UX-009, KAR-006, PERF-007, PERF-008, AUD-004, AUD-007. Todos têm
  passo no plano de verificação abaixo. Só viram item de onda se o aparelho mostrar o efeito.

---

## Plano de verificação no aparelho (para o próximo RC)

Junta, sem repetição, os "riscos a verificar" e os "testes não executados" das 22 personas. **Chrome e testes unitários não
provam nada disto.** Rodar com o **APK de release** do RC (não o de depuração), em **dois aparelhos**: um Android 14 ou 15 arm64
atual e um Android 8 a 10 de entrada (2 a 3 GB). Anotar em cada um: modelo, Android, versão da WebView, versão e commit mostrados
em Ajustes. Deixar o `logcat` gravando o tempo todo (filtrando `bm` e `AndroidRuntime`). Cada passo diz o que conferir e os IDs
que ele confirma ou derruba. Registrar o resultado em `docs/apk-de-teste.md`.

| Passo | O que fazer | O que conferir | IDs |
|---|---|---|---|
| V1 | Instalação limpa seguindo só o guia do testador (por alguém não técnico) | Consegue sem ajuda; diálogos de notificação e microfone (Android 13+); versão e commit em Ajustes batem com a tag; aviso de app não oficial visível | DOC-002, REQ-004, CICD-007 (rótulo do commit), 18-R6 |
| V2 | Baixar hinário, partituras e sons em Wi-Fi. Repetir cortando o Wi-Fi no meio. Tocar em "Remover hinário" com as partituras baixando. Corromper/limpar e reabrir | Barra de progresso das partituras anda; sem travada nem ANR; download cortado dá erro e libera os botões; saída do erro de carga sem "Limpar dados" | OFF-001, OFF-004, ARQ-001, PERF-005, PERS-001, 19-R (canal de progresso) |
| V3 | Encerrar o app em segundo plano, ligar o modo avião, abrir, tocar com instrumento gravado e abrir uma partitura. Depois "Limpar cache" do Android e repetir | Tudo funciona sem rede; sons não somem em silêncio; Cache API existe na origem do app | 13-R (despejo do Cache, `*.localhost`), 12-R5 (`persist()`) |
| V4 | "Tamanho da exibição" no máximo (para chegar perto de 320 dp) e fonte do sistema no máximo; ver tela inicial, aba Letra, Ajustes (Modo), Afinador; abrir o teclado na busca e no renomear gravação; deitar o aparelho | Fonte do sistema chega ao app; abas não cortam; título do hino legível; nada sob a barra de status ou de gestos; resultados da busca alcançáveis com teclado aberto; "Em nome do Senhor Jesus" em en/es não estoura | UX-001, UX-002, UX-004, 04-R01..R04, 16-R, 22-R |
| V5 | Para cada tema do app (claro, escuro, alto contraste) com o sistema em claro e em escuro: abrir a frio | Barra de status legível; sem clarão na abertura; "Toque uma nota" legível no sol | DES-001, DES-004 |
| V6 | Gesto de voltar: na tela inicial em cada aba, com o painel do andamento aberto, com o diálogo do hinário e com a confirmação aberta | Fecha a camada ou volta à aba Hinos antes de sair; som não para sem aviso | UX-003, 02-R (popover do andamento) |
| V7 | Tocar um hino com instrumento gravado pela primeira vez e, durante o carregamento, mexer em mudo, volume e andamento; tocar em Parar durante o carregamento; pausar, trocar de fone e arrastar a barra; segurar uma nota gravada por 4 s; girar com a partitura aberta; seguir o destaque num hino com ligadura que cruza o sistema | Som igual à tela; sem erro falso; nada toca com a tela em pausado; nota não corta em 2,6 s; partitura volta ao mesmo trecho; compasso certo aceso | REP-001, REP-004, REP-002, AUD-002, PART-003, PART-001, 10-R |
| V8 | Com hino e com metrônomo tocando: tirar o fone com fio; desligar o Bluetooth; receber uma ligação; abrir outro app de música | Pausa ao tirar o fone; estado na tela bate com o som depois da interrupção | AND-004, REP-003 |
| V9 | Tela bloqueada por 15 minutos com: hino; metrônomo; gravação sem filtro; com RNNoise; com GTCRN; hino terminando durante a gravação (Android 14+). Depois de parar tudo, olhar `dumpsys media.audio_flinger` e a bateria | Clique sem falhas; gravação não para ao bloquear; serviço não cai no fim do hino; notificação no idioma do app; nenhuma saída de áudio aberta parado | AND-003, PERF-002, I18N-006, 18-R2, 18-R3, 07-R (temporizadores em segundo plano) |
| V10 | Com metrônomo tocando e, noutra vez, com gravação em curso: mudar o tamanho da fonte do sistema. Se possível, derrubar o processo do renderizador da WebView pelo `adb` durante uma gravação | Notificação e wake lock não ficam presos; gravação não se perde (ou é recuperada na abertura) | AND-001, AND-002 |
| V11 | Gravar tocando junto com um hino e abrir a tela do hino; gravar um instrumento com filtro Alto; testar "Qual nota é essa?" com metal grave e voz com vibrato | Gravação continua (depois da onda 9); timbre do instrumento com filtro; detector não fica em "—" | GRV-001, GRV-002, 03-R (clareza 0,9) |
| V12 | Quatro vozes em instrumentos gravados diferentes e cinco trocas de instrumento; hino longo com seek e mudança de andamento; voltar à lista 20 vezes. Medir com `dumpsys meminfo` e o Performance do `chrome://inspect` | Memória (PSS) estável; sem estalo; tempo de volta à lista (p50, p95) | PERF-001, PERF-004, PERF-003, PERF-007, PERF-008, AUD-004, AUD-007 |
| V13 | TalkBack: botão principal nos três estados; arrastar a barra pelo gesto; "Qual nota é essa?" (medidor); títulos dos cartões; avisos que entram; karaokê tocando; apagar gravação; `Passo` no limite | Estado anunciado; seek move o som; medidor lido; foco não salta; confirmação anunciada | A11Y-001, A11Y-002, A11Y-006, A11Y-010, 05-R01..R06, KAR-006 |
| V14 | `adb shell bmgr backupnow` e restauração; compartilhar uma gravação e apagá-la, depois olhar `cache/compartilhar/`; com a CSP da onda 10, gravar com RNNoise e GTCRN, tocar gravados, compartilhar e abrir partitura; confirmar que um link externo, se houver, abre fora do app | O que vai para o backup bate com D-03; cópia antiga some; nada quebra com a CSP; navegação fica na origem do app | PRIV-001, PRIV-002, SEG-001, SEG-002, SEG-004 |
| V15 | Instalar o RC por cima do anterior (mesma chave) com preferências, gravações e pacotes instalados | Tudo continua; nada pede reinstalar | 18 cenário 3, CICD-001 (depois da onda 12) |
| V16 | No aparelho Android 8 a 10, com a WebView de fábrica e depois atualizada | App abre e mostra estados; anotar a versão mínima que funciona | AND-005 (D-05) |
