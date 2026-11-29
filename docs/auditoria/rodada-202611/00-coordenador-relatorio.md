# Relatório mestre do coordenador (00) — rodada 2026-11

## Identificação

- **Persona:** 00, coordenador geral de auditoria.
- **Commit auditado:** `2260eac` (`main`, app 0.3.6; o bump 0.3.7 está na PR #200). Cópia de trabalho somente leitura em
  `/home/eduardo/Development/BibliotecaMusical-auditoria`.
- **Entradas:** os 22 relatórios de persona e o do Tezcat (perfil strict), todos em `docs/auditoria/rodada-202611/`, e as evidências de
  execução em `docs/auditoria/rodada-202611/evidencias/`.
- **Saídas desta persona:** este relatório, `00-plano-de-ajustes.md` (ondas de PR e plano de verificação no aparelho) e
  `00-decisoes-do-responsavel.md`.

## Escopo e método

1. Li o briefing, o perfil do coordenador, a matriz de cobertura, os 22 relatórios (cada achado: título, ID, status, confiança,
   evidência, recomendação, apoio; e as seções "Testes não executados", "Riscos" e "Para o coordenador") e o do Tezcat.
2. Deduplicação **pelo mecanismo causal**: um grupo só junta achados com a mesma causa no código ou no documento. Impactos
   diferentes de uma causa só ficam no texto do grupo. Quando duas causas diferentes têm o mesmo sintoma, ficaram separadas
   (por exemplo MUS-003 × MSCX-005 e OFF-004 × ARQ-001).
3. Cada achado consolidado recebeu **uma** categoria (1 a 9) e uma severidade final pelo critério da seção "Critério de severidade".
4. Conferi eu mesmo, por leitura, alguns pontos que sustentam bloqueadores ou contagens: `src/lib/hinario/manifesto.json:4` (URL do
   Release público), `src-tauri/tauri.conf.json:24` (`"csp": null`), o `AndroidManifest.xml` sem `allowBackup` nem
   `dataExtractionRules`, `.github/workflows/ci.yml:40-50` (os `test_*.py` avulsos, sem o do manifesto do hinário) e
   `tools/verificar-traducoes.py:22` (regex sem hífen; a evidência diz "chaves em pt: 485", e o `pt.ts` tem 3 chaves com hífen).
   Todos batem com as personas.
5. Não alterei código, não rodei build, e2e nem rede.

## Ambiente e evidências de execução

Rodadas uma vez no commit `2260eac`, todas verdes:

| Verificação | Resultado | Evidência |
|---|---|---|
| `npm run check` (svelte-check) | 359 arquivos, 0 erros, 0 avisos | `evidencias/check.txt` |
| Vitest | 40 arquivos, 550 testes passaram | `evidencias/vitest.txt` |
| `cargo test` (app) | 106 passaram, 4 ignorados (precisam do conteúdo real) | `evidencias/cargo-app.txt` |
| `cargo test` (conversor `mscx2json`) | 126 passaram | `evidencias/cargo-mscx2json.txt` |
| pytest de `tools/` | 132 passaram | `evidencias/pytest-tools.txt` |
| e2e (Chrome, 412 e 915 px) | OK | `evidencias/e2e.txt` |
| Verificadores Python (contraste, movimento, traduções) | OK | `evidencias/py-*.txt` |

**Nenhuma verificação em Android real ou emulador foi feita nesta rodada.** Tudo o que depende de aparelho está como `Risco a
verificar` e entra no plano de verificação (`00-plano-de-ajustes.md`, passos V1 a V16).

## Índice dos relatórios

| # | Relatório | Achados (P1/P2/P3) | Veredito da persona |
|---|---|---|---|
| 00-tzt | [Tezcat, perfil strict](00-tzt-tezcat-relatorio.md) | 237 unidades, 54 reprovadas, 561 violações (165 FAIL) | Só mede forma; não dá veredito |
| 01 | [Produto, requisitos e escopo](01-produto-requisitos-relatorio.md) | 1 / 3 / 5 | Aceite com condições (REQ-001 antes de tag pública) |
| 02 | [Músico iniciante](02-usuario-musico-iniciante-relatorio.md) | 0 / 1 / 6 | Aceite com condições |
| 03 | [Músico experiente](03-usuario-musico-experiente-relatorio.md) | 0 / 3 / 5 | Aceite com condições |
| 04 | [UX e navegação mobile](04-ux-navegacao-mobile-relatorio.md) | 0 / 4 / 5 | Aceite com condições |
| 05 | [Acessibilidade e inclusão](05-acessibilidade-inclusao-relatorio.md) | 0 / 1 / 10 | Aceite com condições |
| 06 | [Teoria musical e repetições](06-teoria-musical-repeticoes-relatorio.md) | 0 / 5 / 5 | Aceite com condições |
| 07 | [Motor de reprodução](07-motor-reproducao-relatorio.md) | 0 / 3 / 6 | Aceite com condições |
| 08 | [Áudio, timbres e quatro vozes](08-audio-timbres-quatro-vozes-relatorio.md) | 0 / 2 / 5 | Aceite com condições |
| 09 | [Letra e karaokê](09-letra-karaoke-relatorio.md) | 0 / 2 / 5 | Aceite com condições |
| 10 | [Partituras SVG](10-partituras-svg-relatorio.md) | 0 / 1 / 6 | Aceite com condições |
| 11 | [Conversor MuseScore](11-conversor-musescore-relatorio.md) | 1 / 4 / 4 | Aceite com condições |
| 12 | [Importação e persistência](12-importacao-dados-persistencia-relatorio.md) | 0 / 1 / 5 | Aceite com condições |
| 13 | [Pacotes, download e offline](13-pacotes-download-offline-relatorio.md) | 0 / 1 / 7 | Aceite com condições |
| 14 | [Segurança do app Tauri](14-seguranca-app-tauri-relatorio.md) | 0 / 1 / 4 | Aceite com condições |
| 15 | [Privacidade, direitos e licenças](15-privacidade-direitos-licencas-relatorio.md) | 1 / 2 / 7 | Aceite com condições (teste fechado); **reprovação** para publicação aberta |
| 16 | [Internacionalização](16-internacionalizacao-traducoes-relatorio.md) | 0 / 1 / 6 | Aceite com condições |
| 17 | [Desempenho, memória e energia](17-desempenho-memoria-energia-relatorio.md) | 0 / 5 / 3 | Aceite com condições |
| 18 | [Android, compatibilidade e ciclo de vida](18-android-compatibilidade-ciclo-vida-relatorio.md) | 0 / 5 / 1 | **Inconclusivo** (nada provado em aparelho) |
| 19 | [Qualidade de testes e regressão](19-qualidade-testes-regressao-relatorio.md) | 0 / 6 / 3 | Aceite com condições |
| 20 | [Arquitetura e qualidade de código](20-arquitetura-qualidade-codigo-relatorio.md) | 0 / 2 / 3 | Aceite com condições |
| 21 | [CI/CD, release e fornecimento](21-cicd-release-fornecimento-relatorio.md) | 0 / 3 / 9 | Aceite com condições (teste fechado); final pública só após CICD-001, 002, 005 |
| 22 | [Design, temas e documentação](22-design-temas-documentacao-relatorio.md) | 0 / 3 / 6 | Aceite com condições (DOC-001 e DOC-002 antes dos testadores) |

Nenhuma persona encontrou P0. Todas entregaram as seções "Testes não executados" e "Para o coordenador".

## Matriz de cobertura preenchida

Plataformas: **E** = leitura estática; **U** = testes unitários e Rust já rodados (`evidencias/`); **W** = e2e no Chrome;
**A** = Android real (nenhuma frente teve).

| Área | Dona | Apoio que contribuiu | Achados da dona (consolidados) | Evidência mínima | Plataformas | Lacuna principal |
|---|---|---|---|---|---|---|
| Requisitos e estágio | 01 | 15, 21, 22 | 9 → 6 | Atingida (requisito + código + doc) | E, U | Instalação limpa no aparelho |
| Descoberta e aprendizado | 02 | 01, 04, 05 | 7 → 6 | Parcial: heurística, sem usuário | E | Teste de uso com músicos (D-10) |
| Treino por naipe | 03 | 06, 08 | 8 → 7 | Parcial: sem resultado audível | E | Escuta no aparelho; detector com instrumentos reais |
| Navegação e estados da UI | 04 | 02, 05, 13 | 9 → 8 | Parcial: larguras calculadas, sem captura | E, W (412 e 915 px) | 320 px real, voltar, teclado, fonte do sistema |
| Leitor de tela | 05 | 04, 22 | 11 → 11 | Parcial: sem tecnologia assistiva | E, W | TalkBack (V13) |
| Estrutura musical | 06 | 03, 07, 11 | 10 → 6 (4 foram para a 07, 11 e 12) | Atingida por leitura e teste existente | E, U | `.mscx` real; frequência nos hinos reais |
| Temporização e seek | 07 | 08, 09, 19 | 9 → 8 | Atingida por leitura; sem teste do store | E, U | Store sem teste (QA-001); latência no aparelho |
| Som e samples | 08 | 03, 13, 17 | 7 → 6 | Parcial: nada ouvido | E | Escuta no aparelho; pacote de sons não baixado |
| Letra e karaokê | 09 | 05, 07 | 7 → 6 | Atingida por leitura | E, U, W | Latência e rolagem no aparelho |
| Partituras | 10 | 05, 14 | 7 → 6 | Atingida por leitura e testes Rust | E, U | Rotação e renderização na WebView; conteúdo real |
| Conversor MuseScore | 11 | 06, 12 | 9 → 8 (absorveu 2 da 06; MSCX-008 foi para a 12) | Parcial: traçado, sem `.mscx` real | E, U | Formato real das quiálteras (A-01) |
| Importação e persistência | 12 | 01, 14, 18 | 6 → 6 | Atingida | E, U | Queda de energia e cota no aparelho |
| Pacotes offline | 13 | 08, 17, 18 | 8 → 7 | Parcial: sem rede nem Cache real | E, U | Modo avião e despejo de Cache (V3) |
| Segurança | 14 | 12, 13, 21 | 5 → 4 | Atingida (cadeia entrada → controle) | E, U | CSP e navegação no APK (V14); `audit` sem rede |
| Privacidade e direitos | 15 | 01, 14, 18, 22 | 10 → 9 (absorveu 4; UI-001 foi para a 01) | Atingida para o documento; direitos dependem do responsável | E | Autorização escrita (D-01, D-02); `bmgr` |
| i18n | 16 | 05, 12, 22 | 7 → 7 | Atingida | E, U | Notificação no aparelho |
| Desempenho | 17 | 07, 13, 18 | 8 → 8 | **Não atingida**: sem aparelho nem medição (só 1 medida no desktop) | E | Tudo em V12 |
| Android e lifecycle | 18 | 04, 13, 17, 22 | 6 → 6 | **Não atingida**: sem build nem aparelho | E | Tudo; veredito inconclusivo |
| Automação e regressão | 19 | todas | 9 → 6 (QA-005 entrou no QA-002; QA-006 e QA-009 foram para 21 e 07; absorveu REP-009, ARQ-002, OFF-008, CICD-010) | Atingida | E, U | Instabilidade do e2e no runner |
| Qualidade de código | 20 | 07, 12, 14 | 5 → 4 | Atingida | E, U | ANR de ARQ-001 no aparelho |
| CI/CD e APK | 21 | 14, 15, 19 | 12 → 10 (CICD-010 e CICD-012 foram para 19 e 01) | Parcial: sem acesso às configurações do GitHub | E | Rulesets, Environments, artefatos do rc7 |
| Design e documentação | 22 | 04, 05, 16 | 9 → 5 (DOC-001, DOC-003, DES-002 e DES-003 foram para 15, 02, 04 e 05) | Atingida para docs; tema nativo a verificar | E | Barra de status (V5) |

## Contagens

### Antes da deduplicação (severidade de cada persona)

| P0 | P1 | P2 | P3 | Total |
|---:|---:|---:|---:|---:|
| 0 | 3 | 59 | 116 | **178** |

Por status: 117 Confirmado, 33 Provável, 28 Risco a verificar.

### Depois da deduplicação

24 grupos juntaram 52 achados em 24; saíram 28 duplicatas.

| Momento | P0 | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|---:|
| Deduplicado, com a severidade da persona dona | 0 | 2 | 51 | 97 | **150** |
| Deduplicado e reavaliado pelo coordenador (final) | 0 | **1** | **47** | **102** | **150** |

### Por categoria (final)

| Categoria | P1 | P2 | P3 | Total |
|---|---:|---:|---:|---:|
| (1) Decisão do responsável | 1 | 1 | 4 | 6 |
| (2) Defeito de comportamento do app | 0 | 18 | 18 | 36 |
| (3) Segurança e privacidade | 0 | 4 | 12 | 16 |
| (4) Robustez e ciclo de vida do Android | 0 | 12 | 4 | 16 |
| (5) Qualidade de teste e CI | 0 | 5 | 9 | 14 |
| (6) Interface, acessibilidade e textos | 0 | 6 | 31 | 37 |
| (7) Documentação e licenças | 0 | 1 | 12 | 13 |
| (8) Dívida de código | 0 | 0 | 5 | 5 |
| (9) Só diagnóstico | 0 | 0 | 7 | 7 |
| **Total** | **1** | **47** | **102** | **150** |

Dos 12 P2 da categoria 4, **todos** dependem do aparelho para confirmar o efeito.

## Deduplicação

Um achado por mecanismo causal, com a persona dona (a da matriz, ou a que tem o mecanismo quando a área é compartilhada). A
correção prescrita é a da dona. "Confirmado por" lista as personas que acharam o mesmo mecanismo.

| Achado mantido (dona) | Confirmado por | Severidade original da dona | Final |
|---|---|---|---|
| DIR-001 (15) | REQ-001 (01, P1), DOC-001 (22, P2) | P1 | P1 |
| REP-001 (07) | AUD-001 (08, P2) | P2 | P2 |
| REP-006 (07) | QA-009 (19, P3) | P3 | P3 |
| REP-008 (07) | MUS-006 (06, P3) | P3 | P3 |
| MSCX-001 (11) | MUS-005 (06, P2) | P1 | P2 |
| MSCX-002 (11) | MUS-001 (06, P2) | P2 | P2 |
| PERS-001 (12) | REQ-008 (01, P3) | P2 | P2 |
| PERS-003 (12) | MUS-007 (06, P3) | P3 | P3 |
| PRIV-001 (15) | SEG-005 (14, P3) | P2 | P2 |
| QA-001 (19) | REP-009 (07, P3), ARQ-002 (20, P2) | P2 | P2 |
| QA-002 (19) | QA-005 (19, P2), OFF-008 (13, P3) | P2 | P3 |
| QA-004 (19) | CICD-010 (21, P3) | P2 | P3 |
| CICD-003 (21) | QA-006 (19, P2) | P2 | P2 |
| A11Y-001 (05) | INI-002 (02, P3) | P2 | P2 |
| A11Y-004 (05) | DES-003 (22, P3) | P3 | P3 |
| A11Y-005 (05) | UX-007 (04, P3) | P3 | P3 |
| UX-006 (04) | DES-002 (22, P3) | P3 | P3 |
| INI-001 (02) | NAI-002 (03, P3) | P2 | P3 |
| REQ-004 (01) | UI-001 (15, P3) | P2 | P2 |
| ARQ-004 (20) | PART-005 (10, P3) | P3 | P3 |
| LIC-003 (15) | REQ-003 (01, P2) | P3 | P3 |
| REQ-002 (01) | CICD-012 (21, P3) | P2 | P3 |
| INI-007 (02) | DOC-003 (22, P3) | P3 | P3 |
| PERS-006 (12) | KAR-004 (09, P3), MSCX-008 (11, P3) | P3 | P3 |


**Mecanismo de cada grupo (uma linha):**

- **DIR-001:** os manifestos embutidos apontam para um Release público, contra a regra dos documentos. O REQ-001 é o mesmo fato
  visto pelo requisito, e o DOC-001 é a contradição dentro do `apk-de-teste.md`.
- **REP-001 + AUD-001:** a configuração é lida antes do `await sint.tocar(...)` e o que muda durante o `await` não é reconciliado.
  Nas vozes, o efeito é o mudo e o volume (08); no resto, andamento, tom e instrumento (07).
- **REP-006 + QA-009:** `pausar()` e `continuar()` gravam o estado depois do `await` sem conferir a `geracao`.
- **REP-008 + MUS-006:** a pausa entre partes vira batidas no andamento do início e é reaproveitada ao reagendar.
- **MSCX-001 + MUS-005:** `<Tuplet>` empilha o fator até o fim do compasso no formato do MuseScore 2 (`main.rs:282-293`).
- **MSCX-002 + MUS-001:** com o final descartado, `vozes` recebe só a passada normal (`main.rs:1338-1352`).
- **PERS-001 + REQ-008:** `erro` só é limpo dentro de `carregar()`, que sai antes quando há `pacote`; "Tentar de novo" repete.
- **PERS-003 + MUS-007:** o leitor Rust não limita andamento nem valida as notas e o final.
- **PRIV-001 + SEG-005:** o manifesto Android não tem regra de backup. A 18 (risco R1) acrescenta o teto de 25 MB, sem achado próprio.
- **QA-001 + REP-009 + ARQ-002:** o Vitest roda sem o plugin do Svelte, então nenhum `*.svelte.ts` tem teste.
- **QA-002 + QA-005 + OFF-008:** `baixarZip` e as lojas de instalação do front não têm teste.
- **QA-004 + CICD-010:** o CI roda os `test_*.py` como scripts avulsos, e o do manifesto do hinário (pytest) fica de fora.
- **CICD-003 + QA-006:** nenhum job de PR roda o Gradle.
- **A11Y-001 + INI-002:** `rotuloTudo` é fixo (`Player.svelte:82`), no texto visível e no nome acessível.
- **A11Y-004 + DES-003:** `min-height: 2.75rem` contra os "48 px" do README.
- **A11Y-005 + UX-007:** restaurar o valor do `Passo` só por `ondblclick` num `<output>`.
- **UX-006 + DES-002:** a padronização da PR #198 não chegou ao `ControleDeTamanho` nem aos grupos de Ajustes.
- **INI-001 + NAI-002:** o cabeçalho lê `hino.tonalidade` sem somar `cfg.transposicao`.
- **REQ-004 + UI-001:** `sobre.aviso` só existe dentro de `{#if !ciente}` em Ajustes.
- **ARQ-004 + PART-005:** `Recusada.motivo` e os motivos de `svg::limpar` são frases em português, fora do contrato `["codigo", ...]`.
- **LIC-003 + REQ-003:** `README.md:31` cita FluidR3/MIT.
- **REQ-002 + CICD-012:** os documentos de estado (roadmaps e o de release) não foram atualizados com o que foi entregue.
- **INI-007 + DOC-003:** `docs/teste-de-uso.md` cita rótulos anteriores às PRs #193 e #198.
- **PERS-006 + KAR-004 + MSCX-008:** `docs/FORMATO.md:165` diz que a estrofe 0 é descartada; o leitor e o conversor a usam para coro e final.

**Parecidos que ficaram separados (causas diferentes):**

- **MUS-003 × MSCX-005:** a 11 junta os dois no título, mas são dois mecanismos no mesmo trecho: pausas não viram evento
  (`main.rs:325-329`) e `dedup_by_key(midi)` troca o id da nota sustentada (`main.rs:426-427`). Cada um tem a sua correção.
- **OFF-004 × ARQ-001:** o mesmo gesto (Remover durante a instalação), mas uma causa é a interface que deixa e a outra é a thread
  principal presa na tranca. Corrigir só o primeiro esconde o segundo nos outros comandos síncronos.
- **AND-004 × REP-003:** fone desconectado (nada nativo trata) e suspensão do contexto pelo sistema (o JS não percebe).
- **PERS-005 × ARQ-005:** textos de erro errados e caminho interno (12) e regras duplicadas com o JSON cru na cópia de Ajustes (20).
  Ficam em ondas seguidas, com dependência.
- **OFF-002 × PERF-005:** teto de descompactação contornável (segurança) e descompactação síncrona (desempenho).
- **GRV-001 × ARQ-003 × AND-002:** o efeito no músico (03), a causa estrutural (20) e a perda por queda do renderizador (18). Ficam
  na mesma onda (9), em ordem.
- **AUD-005 × LIC-003:** o README errado é documentação; a calibração dos timbres no banco antigo é comportamento.

## Categorias

Cada achado consolidado está em uma só categoria. Entre parênteses, os IDs absorvidos.

### (1) Decisão do responsável — 6 achados (P1: 1, P2: 1, P3: 4)

- **P1:** DIR-001 (+REQ-001, DOC-001)
- **P2:** DIR-002
- **P3:** AFN-003; MUS-008; INI-004; NAI-001

### (2) Defeito de comportamento do app — 36 achados (P2: 18, P3: 18)

- **P2:** REP-001 (+AUD-001); REP-002; KAR-001; KAR-002; AUD-002; MSCX-001 (+MUS-005); MSCX-002 (+MUS-001); MSCX-003; MSCX-005; MUS-002; MUS-003; MUS-004; MET-001; GRV-001; PERS-001 (+REQ-008); OFF-001; ARQ-001; PERF-003
- **P3:** REP-004; REP-005; REP-006 (+QA-009); REP-007; REP-008 (+MUS-006); AUD-003; AUD-005; AUD-006; MSCX-007; AFN-002; PERS-003 (+MUS-007); PERS-004; PART-003; PART-004; PART-006; OFF-003; OFF-004; OFF-005

### (3) Segurança e privacidade — 16 achados (P2: 4, P3: 12)

- **P2:** SEG-001; PRIV-001 (+SEG-005); CICD-001; CICD-002
- **P3:** SEG-002; SEG-003; SEG-004; PRIV-002; PRIV-003; PRIV-004; OFF-002; PART-002; CICD-005; CICD-006; CICD-009; CICD-011

### (4) Robustez e ciclo de vida do Android — 16 achados (P2: 12, P3: 4)

- **P2:** AND-001; AND-002; AND-003; AND-004; AND-005; REP-003; UX-003; UX-004; DES-001; PERF-001; PERF-002; PERF-004
- **P3:** AND-006; I18N-006; PERS-002; PERF-005

### (5) Qualidade de teste e CI — 14 achados (P2: 5, P3: 9)

- **P2:** QA-001 (+REP-009, ARQ-002); QA-003; CICD-003 (+QA-006); MSCX-004; PART-001
- **P3:** QA-002 (+QA-005, OFF-008); QA-004 (+CICD-010); QA-007; QA-008; CICD-004; CICD-007; CICD-008; MUS-009; I18N-005

### (6) Interface, acessibilidade e textos — 37 achados (P2: 6, P3: 31)

- **P2:** A11Y-001 (+INI-002); UX-001; UX-002; REQ-004 (+UI-001); GRV-002; I18N-001
- **P3:** A11Y-002; A11Y-003; A11Y-004 (+DES-003); A11Y-005 (+UX-007); A11Y-006; A11Y-007; A11Y-008; A11Y-009; A11Y-010; A11Y-011; UX-005; UX-006 (+DES-002); UX-008; INI-001 (+NAI-002); INI-003; INI-005; REQ-005; REQ-007; REQ-009; AFN-001; I18N-002; I18N-003; I18N-004; I18N-007; KAR-007; PERS-005; ARQ-004 (+PART-005); DES-004; DOC-005; OFF-006; OFF-007

### (7) Documentação e licenças — 13 achados (P2: 1, P3: 12)

- **P2:** DOC-002
- **P3:** LIC-001; LIC-002; LIC-003 (+REQ-003); REQ-002 (+CICD-012); REQ-006; DOC-004; INI-007 (+DOC-003); PERS-006 (+KAR-004, MSCX-008); PART-007; MSCX-006; KAR-003; KAR-005

### (8) Dívida de código — 5 achados (P3: 5)

- **P3:** ARQ-003; ARQ-005; MUS-010; PERF-006; MSCX-009

### (9) Só diagnóstico — 7 achados (P3: 7)

- **P3:** INI-006; UX-009; KAR-006; PERF-007; PERF-008; AUD-004; AUD-007


**Notas sobre a classificação:**

- A categoria 1 tem achados de severidade alta (DIR-001, DIR-002) porque o impacto é real, mas a resposta não é código.
- GRV-002, AFN-001, REQ-005 e A11Y-004 estão em 6 porque a correção prescrita é texto ou rótulo, mesmo que o problema toque o
  comportamento.
- PERF-001, PERF-002, PERF-004 e PERF-005 estão em 4 porque o efeito (morte do renderizador, bateria, estalo) só se prova no aparelho.
  PERF-003 está em 2 porque foi medido (cerca de 120 ms no desktop a cada volta à lista).
- KAR-003 está em 7 porque, das duas saídas que a 09 deu, o plano escolhe a documentação (coerente com o que já vale para os compassos).

## Critério de severidade e discordâncias

**Critério único usado:** P0 = perda grave de dados, exposição crítica comprovada ou fluxo principal impossível. P1 = fluxo central
comprometido, erro musical relevante **confirmado**, ou risco jurídico ou de segurança relevante **demonstrado**. P2 = problema
reproduzível (ou provável com cadeia clara) com contorno, ou impacto localizado no fluxo central. P3 = refinamento, inconsistência,
lacuna sem defeito associado ou entrada que só nasce de dado malformado. Para lacunas de teste e CI: P2 só quando deixam sem rede um
caminho com defeito P2 ou o único artefato distribuído; senão, P3. Um `Risco a verificar` mantém a severidade do efeito
descrito, mas **nunca** é bloqueador antes de ser visto no aparelho.

**Onde discordo das personas:**

| Achado | Persona | Coordenador | Motivo |
|---|---|---|---|
| MSCX-001 (+MUS-005) | 11: P1; 06: P2 | **P2** | O mecanismo é certo, mas o formato dos `.mscx` de origem não foi conferido (status Provável, confiança média; a 06 dá Risco a verificar). Volta a **P1** se A-01 confirmar `<Tuplet>N</Tuplet>` dentro do `<Chord>` |
| INI-001 (+NAI-002) | 02: P2; 03: P3 | **P3** | O cabeçalho mostra a tonalidade escrita do hino, que é verdadeira, e o "+2 semitons" está ao lado. Falta informação, não há informação falsa. O som está certo |
| REQ-002 (+CICD-012) | 01: P2; 21: P3 | **P3** | Divergência de documentos internos, sem efeito no app. O risco que a 01 aponta (esconder o REQ-001) é tratado diretamente em D-01 |
| LIC-003 (+REQ-003) | 01: P2; 15: P3 | **P3** | O crédito em tela (`licencas.ts:35-40`) e `docs/licencas-de-terceiros.md` estão certos. Só o README erra |
| QA-002 (+QA-005, OFF-008) | 19: P2; 13: P3 | **P3** | Lacuna de teste sem defeito associado; o Rust já limita o tamanho e confere o SHA-256 |
| QA-004 (+CICD-010) | 19: P2; 21: P3 | **P3** | Teste de uma ferramenta de manutenção que não entra no APK; o app confere o SHA-256 de qualquer forma |
| PERF-005 | 17: P2 | **P3** | Acontece uma vez por instalação, não foi medido e tem contorno (esperar) |
| DOC-001 | 22: P2 | absorvido em DIR-001 (P1) | É parte do mesmo fato; corrigir o documento sem decidir D-01 não resolve nada |
| REQ-004 (+UI-001) | 01: P2; 15: P3 | **P2** (mantido) | Mantive o P2 da dona: o aviso de não vínculo é a mitigação do risco institucional enquanto D-01 e D-02 não se resolvem |
| AND-001 a AND-005 | 18: P2 | P2 (mantidos) | Concordo com a severidade do efeito, mas todos são Risco a verificar: nenhum é bloqueador antes de V8 a V10 e V16 |

Discordância de forma, sem efeito na contagem:

- O relatório do Tezcat supõe que os `.kt` de `src-tauri/gen/android/.../bibliotecamusical/` são do modelo do Tauri. A 20 está
  certa: `MainActivity.kt`, `PonteServico.kt`, `PonteCompartilhar.kt` e `ServicoAudio.kt` são código do app e têm achados próprios
  (AND-001, AND-003, PRIV-002, I18N-006).
- A 16 escreve "485 de 488" chaves fora do verificador na seção "Para o coordenador"; o achado e a evidência dizem o certo: **3** de 488
  ficam de fora (o verificador conta 485).
- O título do MSCX-005 junta dois mecanismos; separei como explicado acima.

Nenhuma severidade foi elevada. Nenhum achado foi rebaixado a "Não reproduzido".

## Tezcat (perfil strict): o que vale tratar e o que é ruído da régua

54 unidades reprovadas, 165 FAIL. Cruzando com os achados de comportamento:

**Vale tratar, junto com a correção de comportamento (não como refatoração à parte):**

| Unidade (score) | Por quê | Onde entra |
|---|---|---|
| `src/lib/Gravador.svelte` (0) | Concentra o ciclo de vida da gravação; tem GRV-001 e a causa de AND-002 | ARQ-003, onda 9 |
| `src/lib/reproducao.svelte.ts` (28) | O problema não é a forma: é a falta de teste. Sete achados de estado vivem aqui | QA-001 (onda 2) e onda 3; sem refatorar |
| `tools/mscx2json/src/main.rs` (0, 1843 linhas) | Concentra MSCX-001, 002, 005, 007, 009 e MUS-002, 003, 004, 009. Extrair `plano_passadas`/`selecionar` só se ajudar a testar a onda 6 | Ondas 6 e 7 |
| `src-tauri/src/pacote.rs` (6) | PART-004, PART-006, PERS-002 e ARQ-004 mexem aqui | Ondas 4, 15 e 19 |
| `src/lib/sintetizador.ts` (57) | REP-001, 002, 003, 004, AUD-003 e PERF-001, 002, 004 | Ondas 3, 8, 17 e 18 |
| `src/lib/Partitura.svelte` (7) | PART-003 e PERF-007 | Onda 22 e diagnóstico |

**Ruído da régua strict (não tratar por causa do Tezcat):**

- Ferramentas de manutenção fora do APK: `tools/analisar-timbres.py`, `tools/gerar-partituras.py`, `tools/gerar-icone-do-app.py`,
  `tools/contraste.py`, `tools/montar-*.py`, `tools/preparar-sons.py`, `tools/verificar-*.py` (76 dos 165 FAIL estão em `tools/`).
- Arquivos de teste: `pacote.rs` (teste), `main.rs` (teste), `hinario.rs` (teste), `tools/test_gerar_partituras.py`.
- Dicionários e dados: `src/lib/i18n/pt.ts`, `en.ts`, `es.ts`, `src/lib/timbres.ts`, `src/lib/licencas.ts`, `src/lib/instrumentos.ts`.
- Leitores de formato binário, em que ramificação é inerente: `src/lib/ogg.ts`, `src/lib/webm.ts`.
- Classes pequenas no limite da régua: `escuta.ts`, `suavizador.ts`, `detector.ts`, `metronomo.svelte.ts`, `organizar.ts`,
  `compartilhar.ts`, `sons/baixar.ts`, `sons/extrair.ts` (estas duas mudam nas ondas 5 e 18 por comportamento, não pela régua).
- Os três `.kt` reprovados: a forma não pede ação; os achados de comportamento (AND-001, AND-003) pedem.
- DIP em tipos do navegador (`AudioContext`, `IndexedDB`) é falso positivo para um app de WebView.

Sem baseline anterior, o Tezcat não diz o que piorou. Recomendo gravar o baseline do perfil que o projeto adotar, para a próxima rodada.

## Bloqueadores e melhorias

### Impede o próximo RC (ciclo de teste fechado)

| ID | Por quê | O que destrava |
|---|---|---|
| **DIR-001** (P1, decisão D-01) | Todo RC publicado no Release público leva no APK o endereço público dos 480 hinos e das partituras, contra a regra registrada do próprio projeto | Responder D-01 e aplicar a onda 1 (manifestos e documentos) |

Nenhum defeito técnico impede o próximo RC: não há P0, e nenhum P2 técnico está confirmado como perda de dados no fluxo principal.

### Condições para o ciclo com testadores (não impedem a tag, mas sem elas a rodada perde valor)

- DOC-002 (guia do testador) e o texto de DIR-001 no `apk-de-teste.md` (o antigo DOC-001): onda 1.
- INI-007 e PRIV-004 (roteiro de teste de uso atual e com proteção da voz): onda 1.
- Rodar o plano de verificação no aparelho (V1 a V16) no RC e registrar o resultado. Sem isso, a frente Android continua inconclusiva.

### Bloqueiam a publicação aberta (loja ou tag final pública)

| ID | Tipo |
|---|---|
| DIR-001 e DIR-002 | Direitos: autorização escrita e parecer sobre as camadas (D-01, D-02) |
| CICD-001, CICD-002, CICD-005 | Assinatura e imutabilidade do release (ondas 11 e 12, e A-02) |
| LIC-001 | Avisos de terceiros exigidos na redistribuição binária (pffft) |
| Plano de verificação V1 a V16 executado no APK do release | "APK do release testado em aparelho real" (checklist da 21) |
| Os P2 da categoria 4 que o aparelho confirmar (AND-001 a AND-004, REP-003, PERF-001) | Robustez: só viram bloqueador se forem confirmados |

Recomendado antes da publicação aberta, mas não bloqueador: SEG-001 (CSP), PRIV-001 (backup, conforme D-03), SEG-002, SEG-003, SEG-004.

### Melhorias

Tudo o mais (47 P2 e 102 P3, menos os itens acima) é melhoria, na ordem do plano de ajustes.

## Fatos demonstrados e o que depende de Android

**Demonstrado por leitura com evidência e, quando indicado, por teste existente:**

- A contradição de distribuição do conteúdo (DIR-001) e a falta de registro de autorização.
- Os defeitos do conversor MSCX-002 (fixado por teste existente), MUS-002, MUS-003, MSCX-004; e, com cadeia determinística,
  MUS-004, MSCX-003, MSCX-005.
- Os defeitos de estado do player (REP-001 com AUD-001, KAR-001, A11Y-001), de recuperação (PERS-001) e de texto (I18N-001, fixado
  por teste com o resultado errado).
- As configurações de segurança e release (CSP nula, `opener` sem uso, FileProvider largo, segredos e workflow), as lacunas de teste e
  CI, e as divergências de documentação.

**Depende de Android (fica como risco até o plano de verificação):** AND-001 a AND-005, REP-002 e REP-003 (efeito), UX-003, UX-004,
DES-001, I18N-006, PRIV-001 (o que o backup leva), PERS-002, os efeitos de PERF-001 a PERF-008, KAR-006, AUD-002, AUD-004, AUD-007,
GRV-002 (o tamanho do dano), PART-003, OFF-001 (o comportamento real do plugin HTTP) e o uso offline dos três pacotes.

## Veredito

**Aceite com condições** para o ciclo de teste fechado.

- **Por quê:** nenhum P0; o caminho comum (achar, abrir, tocar, ler, seek, parar, baixar com integridade) está correto pela leitura e
  coberto por 550 testes unitários, 232 testes Rust, 132 em Python e o e2e, todos verdes no commit auditado. Os defeitos estão nas
  bordas (janelas de carregamento, degradação do conversor, recuperação de erro, ciclo de vida do Android) e têm correção pequena e
  localizada na maioria.
- **O que impede o próximo RC:** só a decisão **D-01** (DIR-001). Enquanto ela não for respondida e aplicada, o próximo RC não deve
  sair no Release público com os manifestos atuais.
- **Condições do ciclo:** onda 1 aplicada (guia do testador, roteiro e textos) e o plano de verificação no aparelho executado no RC.
- **Para publicação aberta:** **reprovação** enquanto DIR-001, DIR-002, CICD-001, CICD-002, CICD-005 e LIC-001 estiverem abertos e o
  APK do release não tiver passado pelo plano de verificação.
- **Frente Android:** inconclusiva (concordo com a 18) até o plano de verificação rodar.

## Lacunas desta rodada

- **Nenhum aparelho Android nem emulador.** 28 dos 178 achados originais são `Risco a verificar`, e toda a frente de desempenho, Android e
  acessibilidade com TalkBack ficou sem medição.
- **Sem rede:** não se conferiu se os assets públicos existem (A-04), nem `npm audit`/`cargo audit`, nem os artefatos do `v0.3.6-rc7`.
- **Sem conteúdo real:** o formato das quiálteras (A-01), as voltas do MuseScore 3, a frequência dos casos do conversor nos hinos e os
  testes Rust ignorados (`conteudo_real`) ficaram sem prova.
- **Sem usuários:** os achados de descoberta (02) são heurísticos; o teste de uso (D-10) é o que os confirma.
- **Sem acesso às configurações do GitHub:** rulesets de tag, Environments, escopo dos segredos e do token do app de revisão.
- **Sem testes novos:** as regressões sugeridas pelas personas estão descritas nos relatórios e viraram a coluna "Validação" do plano;
  nenhuma foi escrita nesta rodada.
- **O coordenador não reexecutou cada achado.** Conferi por leitura os pontos que sustentam o bloqueador e as contagens (ver Método).

## Plano de regressão

Por correção, a regressão é a coluna "Validação" de cada item em `00-plano-de-ajustes.md` (AUTO quando um teste novo fica vermelho
sem a correção; MANUAL quando só o aparelho prova). Duas regras para todas as ondas:

1. A onda 2 (QA-001, QA-003, CICD-003) vem antes das ondas 3, 5, 8 e 10, porque é ela que dá rede aos stores com runes, ao contrato
   IPC e ao Kotlin.
2. Cada RC roda o plano de verificação V1 a V16 nos dois aparelhos e registra o resultado em `docs/apk-de-teste.md`. Um `Risco a
   verificar` só vira `Confirmado` (ou é fechado) com esse registro.
