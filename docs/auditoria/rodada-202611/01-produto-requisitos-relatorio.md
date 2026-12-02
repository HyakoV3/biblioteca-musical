# Relatório da persona 01: produto, requisitos e escopo

## Identificação

- **Persona / auditor:** 01, produto, requisitos e escopo
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6, `package.json:3`)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código e da documentação. Nada rodou em aparelho Android nem no Chrome.
- **Artefatos analisados:** `README.md`, `docs/archive/roadmap-fase-2.md`, `docs/roadmap-pendencias.md`, `docs/roadmap-ideas.md`, `docs/archive/roadmap-implementadas.md`, `docs/pacote-do-hinario.md`, `docs/pacote-de-partituras.md`, `docs/pacote-de-sons.md`, `docs/licencas-de-terceiros.md`, `docs/apk-de-teste.md`, `docs/release-e-apk-no-github.md`, `docs/teste-de-uso.md`, `src/routes/+page.svelte`, `src/routes/ajustes/+page.svelte`, `src/routes/hino/[numero]/+page.svelte`, `src/lib/AvisoHinario.svelte`, `src/lib/hinario/*`, `src/lib/partituras/manifesto.json`, `src/lib/partitura.ts`, `src/lib/Partitura.svelte`, `src/lib/Player.svelte`, `src/lib/licencas.ts`, `src/lib/i18n/pt.ts`, `src-tauri/src/hinario.rs`, `src-tauri/src/lib.rs`, `src-tauri/exemplo/hinario.json`, `.github/workflows/release.yml`, e as saídas em `docs/auditoria/rodada-202611/evidencias/`.
- **Ambiente e pré-requisitos:** worktree somente leitura. Não rodei nenhum teste novo: cito as saídas que já estavam gravadas.

### Caminhos do perfil (escrito para a 0.3.0) conferidos

| Caminho do perfil | Existe no `2260eac`? |
|---|---|
| `README.md` | Sim |
| `docs/archive/roadmap-fase-2.md` | Sim, mas desatualizado (ver REQ-002) |
| `docs/roadmap-pendencias.md` | Sim |
| `docs/roadmap-ideas.md` | Sim |
| `src/routes/+page.svelte` | Sim. Agora tem quatro abas: Hinos, Afinador, Gravador e Metrônomo |
| `src/routes/ajustes/+page.svelte` | Sim. O botão de importar arquivo saiu, e o conteúdo agora vem por download |
| `src/routes/hino/[numero]/+page.svelte` | Sim |

A **importação manual de arquivo** (citada no checklist como "erro de importação") não existe mais na interface. O conteúdo entra só pelo download conferido (`docs/archive/roadmap-fase-2.md:84-85`). O comentário de `src-tauri/src/lib.rs:21` ("escolhido pelo usuário") ficou antigo.

## Escopo e método

- **Dentro do escopo:** o que o README, o Sobre e as telas prometem, comparado com o que está implementado; o estágio de entrega (o que está feito, o que está planejado e o que é exigência de publicação); os estados sem conteúdo, com conteúdo de exemplo e com erro; a transparência de app não oficial e gratuito; e o que pesa no objetivo de estudar uma voz.
- **Fora do escopo:** a avaliação jurídica dos direitos (persona 15), a segurança do download (14), o comportamento no aparelho (18), o som e o tempo (07 e 08).
- **Método:** revisão estática, seguindo a cadeia requisito → texto na interface → código → teste → evidência.
- **Dados usados:** só o pacote de exemplo fictício do repositório (`src-tauri/exemplo/hinario.json`). Não colei nenhuma letra, partitura ou amostra real.

## Resumo executivo

- **Veredito:** aceite com condições
- **Achados P0:** 0 | **P1:** 1 | **P2:** 3 | **P3:** 5
- **Riscos não verificados:** 3 (ver "Riscos/pendências")
- **Bloqueador de publicação:** REQ-001. A documentação diz que não há autorização para distribuir o hinário e as partituras, mas o app já os baixa de um endereço público. Enquanto o responsável não decidir e registrar a decisão, isso trava qualquer publicação aberta.

## Matriz requisito → interface → implementação → teste → estado comprovado

| Requisito (origem) | Interface | Implementação | Teste | Estado comprovado |
|---|---|---|---|---|
| Ouvir o hino todo ou uma parte, com o destaque da parte que soa (README:24) | Hino → Ouvir | `Player.svelte`, `reproducao.svelte.ts` | vitest (`vezes`, `karaoke`), e2e `tests/e2e/karaoke.mjs` | Implementado. Confirmado no aparelho pelo responsável (archive I-09 e I-10), com pendências de aparelho em `roadmap-pendencias.md:126` |
| Volume, silenciar e instrumento por voz (README:26) | Ouvir → cartões Vozes e Instrumentos | `Player.svelte:283-312` | `instrumento.test.ts` | Implementado. Não há o atalho "só esta voz" (REQ-007) |
| Andamento de 1 e de 5 bpm, transposição (README:28) | Ouvir e topo da Letra | `ControleAndamento.svelte`, `tom.ts` | `tom.test.ts` | Implementado |
| Sons gravados opcionais (README:29-32) | Ajustes → Conteúdo → Sons | `sons/*`, `sons/manifesto.json` | `sons-extrair.test.ts` | Implementado. O README dá a origem errada (REQ-003) |
| Busca de hinos (README:33) | Hinos → busca | `busca-hinos.ts`, `+page.svelte:42-58` | `busca-hinos.test.ts` | Implementada além do que se descreve (REQ-006) |
| Último hino e "Continuar de onde parou" (README:33) | Hinos | `+page.svelte:80-114`, `ultimoHino.svelte.ts` | nenhum e2e (`roadmap-pendencias.md:146,151`) | Abre o hino, mas não retoma a posição (REQ-005) |
| Letra por estrofe, karaokê (README:34) | Hino → Letra | `hino/[numero]/+page.svelte:98-184` | `karaoke.test.ts`, e2e | Implementado |
| Partitura opcional, com o compasso e a nota em destaque (README:35) | Hino → Partitura | `Partitura.svelte`, `partitura.ts` | `partitura.test.ts`, e2e | Implementada. O caminho a partir do pacote de exemplo tem um degrau a mais (REQ-009) |
| Afinador: tom de referência e "Qual nota é essa?" (README:36) | Aba Afinador | `Afinador.svelte`, `QualNota.svelte`, `detector.ts` | `afinador.test.ts`, `detector.test.ts`, `suavizador.test.ts` | Implementado. A calibração no aparelho está pendente (`roadmap-ideas.md:611,639`) |
| Gravador: filtro de ruído, organização, envio em Ogg (README:37) | Aba Gravador | `Gravador.svelte`, `gravacoes.ts`, `filtroDeRuido.ts`, `ogg.ts` | `gravador.test.ts`, `organizar.test.ts`, `ogg.test.ts`, `filtroDeRuido.test.ts` | Implementado. O filtro não foi testado no aparelho (`roadmap-pendencias.md:153`) |
| Metrônomo de 30 a 240 bpm, compassos 2, 3, 4, 6, 9 e 12 (README:38) | Aba Metrônomo | `metronomo.ts:10-15` | `metronomo.test.ts` | Implementado, com os valores iguais aos do README |
| Saída de áudio com buffers (README:39) | Ajustes → Saída de áudio | `saidaAudio.ts`, `ajustes/+page.svelte:60-90` | `saidaAudio.test.ts` | Implementada |
| Três idiomas, temas, contraste (README:42-44) | Ajustes | `i18n/*`, `tema.svelte.ts` | `evidencias/py-verificar-traducoes.txt`, `py-contraste.txt` | Implementado |
| O hinário não vem no app: baixar no primeiro acesso (README:15-18) | Diálogo `AvisoHinario`, Ajustes → Conteúdo | `hinario/aviso.ts:22-24`, `hinario.svelte.ts` | `hinario-baixar.test.ts:74-77`, e2e `karaoke.mjs:1678-1686` | Implementado e claro (ver "Estados sem conteúdo") |
| Aviso de app não oficial (README:7) | Ajustes, uma vez só | `ajustes/+page.svelte:186-195` | e2e `karaoke.mjs:1789-1795` | Some depois do "Concordo" (REQ-004) |
| Exigência de publicação: autorização do conteúdo antes de distribuir (`archive/roadmap-fase-2.md:109,115`) | não se aplica | manifestos apontam para um endereço público | nenhum | Contraditório (REQ-001) |
| Exigência de publicação: chave própria e release por tag (`archive/roadmap-fase-2.md:97`) | não se aplica | `release.yml:171-192` | o rc1 funcionou (`release-e-apk-no-github.md:3`) | Feito, mas o roadmap ainda marca como pendente (REQ-002) |
| Planejado: laço de trecho (I-16), pular parte (I-18), atualização de pacotes (I-25), MediaSession | sem interface | não existe | não se aplica | Ausência intencional, sem botão quebrado. Não vira defeito |

Os testes, conforme as evidências: `vitest` passou 550 de 550 em 40 arquivos (`evidencias/vitest.txt`); `svelte-check` deu 0 erros (`evidencias/check.txt`); `cargo test` do app passou 106, com 4 ignorados (`evidencias/cargo-app.txt`). **Nada disso prova o Android.**

## Estados sem conteúdo, de exemplo e de erro (checklist 3, 4 e 8)

- **Instalação limpa:** o Rust devolve o pacote de exemplo com `exemplo: true` (`src-tauri/src/hinario.rs:224-246`). O nome do exemplo já diz "dados fictícios" (`src-tauri/exemplo/hinario.json`, campo `nome`). O diálogo modal oferece o download e explica que o app não traz os hinos (`AvisoHinario.svelte:39-62`, `pt.ts:376-379`). A lista avisa "Você está vendo um pacote de exemplo" e põe um link para Ajustes (`+page.svelte:217-219`, `pt.ts:150`). **Fica claro.** Nenhum achado.
- **Hino sem vozes** (o hino 3 do exemplo tem 0 vozes): só aparece a aba Letra, com o aviso "Este hino não tem notas para tocar neste pacote" (`hino/[numero]/+page.svelte:37,43,274-276`, `pt.ts:459`). Fica claro.
- **Hino sem letra:** mostra "Sem letra neste pacote" (`hino/[numero]/+page.svelte:317-318`).
- **Sem partituras:** a aba aparece com um aviso e o botão "Abrir Ajustes" (`Partitura.svelte:401-403`), mas leva a um botão desabilitado quando só há o exemplo (REQ-009).
- **Rede indisponível:** o download do hinário, das partituras e dos sons mostra "Não foi possível baixar. Confira a conexão e tente de novo" (`pt.ts:126`, `ajustes/+page.svelte:291-293`, `AvisoHinario.svelte:54`). Depois de baixado, o Sobre promete que funciona sem internet (`pt.ts:420`). Não verifiquei isso no aparelho.
- **Hinário instalado e corrompido:** o caminho para sair existe, mas não está à vista (REQ-008).
- **Erro de importação manual:** a função saiu da interface. O que sobra são as mensagens de recusa do download e do Rust, traduzidas (`erros.ts`), que são das personas 12 e 13.

## Achados

### [P1] O app distribui o hinário completo e as partituras por um endereço público, e a documentação diz que falta a autorização

- **ID:** REQ-001
- **Status:** Confirmado (a contradição entre o requisito documentado e o que foi entregue). A avaliação jurídica fica com a persona 15.
- **Confiança:** Alta para a contradição, porque os manifestos e os documentos estão no mesmo commit. Baixa para saber se a autorização veio e não foi registrada: não há evidência disso no repositório.
- **Ambiente:** `2260eac`, revisão estática
- **Evidência:**
  - `src/lib/hinario/manifesto.json:4`: o `url` aponta para um Release do repositório `HyakoV3/biblioteca-musical-pacotes`. `docs/pacote-do-hinario.md:3` diz que esse repositório é **público**, e `docs/pacote-do-hinario.md:53` diz que o arquivo tem **os 480 hinos**.
  - `src/lib/partituras/manifesto.json:4`: o mesmo, para `partituras-fcb6ca0f.zip`, com os 480 hinos (`docs/pacote-de-partituras.md:17`).
  - `docs/archive/roadmap-fase-2.md:109`: "[ ] Autorização do autor das transcrições … **Sem ela, não baixar mais nada.**". Na linha 115: "[ ] Confirmar direitos … antes de distribuir".
  - `docs/pacote-de-partituras.md:9-12`: a autorização "ainda não veio", e "Publicar o pacote num link público é distribuir esse trabalho … Enquanto não houver pacote publicado, o manifesto do app fica `"pacote": null`".
  - `docs/licencas-de-terceiros.md:10`: "A autorização do autor para distribuir o hinário e os pacotes ainda não está registrada".
  - `docs/roadmap-ideas.md:533` (I-34): "hinário e partituras no servidor até haver autorização … (um repositório público seria distribuição pública de conteúdo de terceiros)".
  - `docs/apk-de-teste.md:6-7`: "Use só em teste fechado. **Não publique** o APK (loja, redes, link aberto) antes da autorização". Mas `.github/workflows/release.yml:191` cria um GitHub Release com o APK a cada tag, e esse APK baixa os pacotes acima.
  - `docs/archive/roadmap-fase-2.md:9-10`: a decisão de deixar o conteúdo completo "por último, com os 5 hinos de amostra" não vale mais na prática.
- **Pré-condições:** APK desta `main`, com rede.
- **Passos:** 1. Instalar do zero. 2. Tocar "Baixar" no diálogo do primeiro acesso. 3. O app baixa o hinário de 480 hinos do endereço público do manifesto.
- **Esperado:** o que foi entregue segue o portão documentado (manifesto `null` até haver autorização registrada), ou o portão é atualizado com a decisão e a autorização registradas.
- **Observado:** o portão está aberto no código e fechado em quatro documentos. A nota de 2026-11-24 (`pacote-do-hinario.md:3`) mudou a hospedagem para o público sem fechar nem revisar os itens que dependem da autorização.
- **Impacto:** o estágio do projeto fica indefinido: "teste fechado" no README e no `apk-de-teste.md`, mas distribuição aberta de fato. Há risco de conteúdo de terceiros e de reclamação, e qualquer publicação (loja, divulgação) fica travada.
- **Recomendação:** o responsável decide e **registra num só lugar** (`archive/roadmap-fase-2.md`, Etapa 5) se a distribuição pública está autorizada. Se não estiver, os dois manifestos voltam a `"pacote": null` (ou a um canal restrito) antes da próxima tag. Se estiver, os quatro documentos citados são atualizados juntos.
- **Regressão sugerida:** um teste no CI que falhe se um manifesto de conteúdo de terceiros tiver `url` diferente de vazio enquanto um marcador (por exemplo `docs/licencas-de-terceiros.md`, "autorização registrada: sim") não existir.
- **Responsável sugerido:** o responsável do projeto, com a 15 (direitos) e a 21 (release).
- **Persona(s) de apoio:** 15 (dona da análise de direitos), 21, 00

### [P2] Os documentos de estado contradizem o que foi entregue

- **ID:** REQ-002
- **Status:** Confirmado
- **Confiança:** Alta. Comparei cada item com o código e com outro documento do mesmo commit.
- **Ambiente:** `2260eac`
- **Evidência:**
  - O `README.md:53` chama o `archive/roadmap-fase-2.md` de "fase atual", mas `docs/archive/roadmap-fase-2.md:121-128` lista o gravador (I-03), o afinador (I-13), o último hino (I-17) e o metrônomo (I-20) como "Ideias sem etapa ainda". Os quatro estão implementados (`src/routes/+page.svelte:3-6,80-81`; `docs/archive/roadmap-implementadas.md:187,192`).
  - `docs/archive/roadmap-fase-2.md:97` deixa "Chave de assinatura própria" pendente, mas `docs/release-e-apk-no-github.md:3` diz que o rc1 saiu assinado com a chave de envio.
  - `docs/roadmap-pendencias.md:33` deixa "Ligar o release" pendente, apesar do mesmo `release-e-apk-no-github.md:3`.
  - `docs/roadmap-pendencias.md:123` diz que os sons gravados devem ser hospedados "também no GitHub Releases (hoje … File Browser)", mas `src/lib/sons/manifesto.json` já aponta para o GitHub (`docs/pacote-de-sons.md:93`).
  - `docs/roadmap-pendencias.md:154` deixa "renomear a gravação" pendente, mas `docs/roadmap-ideas.md:621` diz que está implementado e o README (linha 37) o promete.
  - `docs/roadmap-ideas.md:533` (I-34) diz que o hinário e as partituras ficam no servidor, o que contradiz `docs/pacote-do-hinario.md:3` (ver REQ-001).
  - `docs/roadmap-ideas.md:520-522` ainda dá a I-32 como "anotada", quando a I-35 (`:611`) a implementou.
- **Passos:** 1. Ler o README e seguir o link "fase atual". 2. Comparar com as abas da tela inicial.
- **Esperado:** um documento de estado que bata com o commit, com o feito, o planejado e as exigências de publicação separados.
- **Observado:** os três documentos de roadmap divergem entre si e do código.
- **Impacto:** quem testa, quem contribui e o coordenador não sabem o que está prometido, o que está feito e o que bloqueia a publicação. É o mesmo mecanismo que escondeu o REQ-001.
- **Recomendação:** fechar a fase 2 com uma revisão única dos itens: marcar o feito, mover o que não está pronto para "Ideias" e dar uma etapa nova ao gravador, ao afinador e ao metrônomo.
- **Regressão sugerida:** um item no modelo de PR ("atualizei o roadmap?") e uma checagem que liste as I-NN do `archive` que ainda aparecem como abertas em `archive/roadmap-fase-2.md` e `roadmap-pendencias.md`.
- **Responsável sugerido:** o responsável, com a 22
- **Persona(s) de apoio:** 22, 00

### [P2] O README atribui os sons gravados ao FluidR3 (MIT), mas o banco é o GeneralUser GS

- **ID:** REQ-003
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:** `README.md:31`: "pacote de instrumentos gravados (FluidR3, licença MIT)". Em sentido contrário: `src/lib/licencas.ts:35-40` (os créditos do app citam o GeneralUser GS, com a "GeneralUser GS License v2.0"); `docs/licencas-de-terceiros.md:44,66-68` ("Banco atual (desde 2026-11-15): GeneralUser GS"; o FluidR3 "deixou de ser distribuído"); `docs/pacote-de-sons.md:5`. O README foi mexido no próprio commit auditado (`2260eac`, #199).
- **Passos:** 1. Ler o README, seção Recursos. 2. Abrir Ajustes → Créditos e licenças.
- **Esperado:** a mesma origem e a mesma licença nos dois lugares.
- **Observado:** o README declara outra obra e outra licença.
- **Impacto:** a informação de licença de terceiro sai errada na página pública do projeto. É pequena de corrigir, mas a obrigação de crédito é da GeneralUser GS.
- **Recomendação:** trocar, no `README.md:31`, "FluidR3, licença MIT" por "GeneralUser GS, licença própria que permite redistribuir", com um link para `docs/licencas-de-terceiros.md`.
- **Regressão sugerida:** um teste que confira se todo nome de banco citado no README aparece em `CREDITOS` (`src/lib/licencas.ts`).
- **Responsável sugerido:** 22
- **Persona(s) de apoio:** 15, 22

### [P2] O aviso de app não oficial só aparece em Ajustes e some depois do "Concordo"

- **ID:** REQ-004
- **Status:** Confirmado
- **Confiança:** Alta para o comportamento (há código e um e2e que o fixam). Média para o impacto, que não foi medido com usuários.
- **Ambiente:** `2260eac`
- **Evidência:** `src/routes/ajustes/+page.svelte:186-195`: o único lugar da interface com `sobre.aviso` ("independente e não oficial. Não tem ligação com a Congregação Cristã no Brasil", `pt.ts:409`), dentro de `{#if !ciente}`. O `grep` de `sobre.aviso` em `src/` só encontra esse uso. O e2e `tests/e2e/karaoke.mjs:1789-1795` confirma que o aviso some depois do clique. O diálogo do primeiro acesso (`AvisoHinario.svelte:39-62`) não fala disso. O Sobre (`pt.ts:411-424`) diz "gratuito", mas não diz "não oficial". A barra de Ajustes mostra "Em nome do Senhor Jesus" (`pt.ts:407`, `ajustes/+page.svelte:181-183`), e o conteúdo baixado é o hinário usado na CCB.
- **Passos:** 1. Instalar do zero. 2. Usar só as abas da tela inicial e um hino: nenhum aviso aparece. 3. Abrir Ajustes, tocar "Concordo". 4. Voltar a Ajustes e abrir o Sobre: não há mais nenhuma menção de que o app não é oficial.
- **Esperado:** a declaração de app não oficial e sem vínculo fica sempre consultável (no Sobre, por exemplo) e é vista por quem nunca abre Ajustes.
- **Observado:** quem não abre Ajustes nunca a vê, e quem concorda deixa de tê-la no app.
- **Impacto:** com o tom institucional da interface e o hinário completo baixado, o músico pode achar que o app é da CCB. É justamente o que o README (linha 7) quer evitar.
- **Recomendação:** pôr o texto de `sobre.aviso` como o primeiro parágrafo fixo do cartão Sobre. O destaque com "Concordo" pode continuar como está.
- **Regressão sugerida:** um e2e: depois do "Concordo", abrir o Sobre e conferir que o texto `sobre.aviso` está lá.
- **Responsável sugerido:** 22 ou o responsável
- **Persona(s) de apoio:** 15, 02

### [P3] "Continuar de onde parou" só reabre o hino, sem voltar ao ponto em que estava

- **ID:** REQ-005
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:** `src/routes/+page.svelte:170-175`: é um link para `/hino/N`, sem posição. `pt.ts:152`: "Continuar de onde parou". `docs/roadmap-pendencias.md:151`: "a posição (retomar de onde estava tocando) não foi feita". O Player sempre começa do início (`hino/[numero]/+page.svelte:192-194` abre na aba Ouvir).
- **Passos:** 1. Tocar um hino até a 3ª estrofe e sair. 2. Fechar o app (ou tocar Parar). 3. Na lista, tocar "Continuar de onde parou".
- **Esperado:** o rótulo promete o que a função faz.
- **Observado:** abre o hino no começo.
- **Impacto:** é uma expectativa frustrada, mas o atalho para o hino continua útil.
- **Recomendação:** trocar o rótulo por "Último hino aberto" (já existe em `pt.ts:153`), em pt, en e es, até a posição ser guardada.
- **Regressão sugerida:** conferir, no verificador de traduções, que as três línguas mudaram juntas.
- **Responsável sugerido:** 16 ou 22
- **Persona(s) de apoio:** 02, 16

### [P3] O README e o Sobre descrevem a busca como "por número ou título", e ela faz mais do que isso

- **ID:** REQ-006
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:** `README.md:33` e `pt.ts:413` (`sobre.fazer_1`) dizem "número ou título". O placeholder da busca (`pt.ts:7`) e o motor (`src/routes/+page.svelte:42`, `src/lib/busca-hinos.ts`, `docs/roadmap-ideas.md:646-648`, I-37) cobrem número, título, autoria, letra e tom.
- **Esperado:** a descrição pública bate com a função.
- **Observado:** a descrição diz menos do que a função faz. Não há promessa descumprida.
- **Impacto:** o músico não fica sabendo que pode buscar por um verso, que é justamente quem lembra a letra e não o número.
- **Recomendação:** atualizar o `README.md:33` e o `sobre.fazer_1` (nos três idiomas) para "número, título, autoria, verso ou tom".
- **Regressão sugerida:** nenhuma automática. Conferir na revisão da PR.
- **Responsável sugerido:** 22
- **Persona(s) de apoio:** 16, 22

### [P3] Ouvir só a própria voz exige silenciar as outras uma a uma

- **ID:** REQ-007
- **Status:** Confirmado (a ausência do atalho)
- **Confiança:** Média. O impacto não foi medido com músicos, e o roteiro já prevê a tarefa.
- **Ambiente:** `2260eac`
- **Evidência:** `src/lib/Player.svelte:283-312`: cada voz tem só o interruptor de silenciar e o volume, sem "só esta voz". `docs/teste-de-uso.md` (tarefa 5) pede justamente "Ouça só a voz do tenor, sem as outras". A escolha fica lembrada por nome de voz (`Player.svelte:41-49`), o que suaviza o problema nos hinos seguintes. O laço de trecho (I-16) continua só anotado (`roadmap-ideas.md:21-23`), e isso não é defeito.
- **Passos:** 1. Abrir um hino de 4 vozes. 2. Ouvir só o tenor: são 3 toques e a leitura de 4 linhas.
- **Esperado:** o objetivo principal ("estudar uma voz separadamente", README:3-4) resolvido com um toque.
- **Observado:** três toques, e o inverso (ouvir todas menos a sua) também pede vários.
- **Impacto:** é atrito no fluxo central. Ninguém fica bloqueado.
- **Recomendação:** pôr em cada voz uma ação "Só esta" (solo) que silencia as outras, com o botão "Redefinir" já existente para desfazer.
- **Regressão sugerida:** um teste da lógica de configuração das vozes (solo, depois redefinir) e a tarefa 5 do roteiro com músicos.
- **Responsável sugerido:** 03
- **Persona(s) de apoio:** 03, 02, 05

### [P3] Com o hinário instalado e corrompido, a tela inicial oferece só um "Tentar de novo" que repete o erro

- **ID:** REQ-008
- **Status:** Provável
- **Confiança:** Média. A cadeia está no código, mas não reproduzi.
- **Ambiente:** `2260eac`, desktop ou Android
- **Evidência:** `src-tauri/src/hinario.rs:225-239`: com o arquivo inválido, `carregar` devolve um erro, e não o exemplo. `src/routes/+page.svelte:149-151` mostra o erro e "Tentar de novo", que lê o mesmo arquivo. Em Ajustes, com `pacote === null`, o cartão mostra "…" (`ajustes/+page.svelte:272-273`), `hinarioInstalado` é falso (linha 105), então não aparece o Remover (linha 284) nem um aviso de erro. O caminho de saída (Baixar, que sobrescreve em `hinario.rs:314-322`) existe, mas nada o indica.
- **Pré-condições:** `content/hinario.json` ilegível (gravação interrompida, armazenamento corrompido). Os dados de teste são fictícios.
- **Passos:** 1. Pôr um `hinario.json` inválido na pasta de conteúdo. 2. Abrir o app. 3. Tocar "Tentar de novo".
- **Esperado:** junto do erro, a orientação "Baixe o hinário de novo em Ajustes", ou o cartão Conteúdo mostrando o estado de erro.
- **Observado:** a verificar. Pelo código, o erro se repete e a saída não está indicada.
- **Impacto:** o músico pode reinstalar o app, e com isso perder as gravações (o IndexedDB).
- **Recomendação:** na tela inicial, abaixo do erro, pôr um link para `/ajustes` com o texto "Baixar o hinário de novo".
- **Regressão sugerida:** um e2e com um `hinario.json` fictício inválido, que confira a mensagem e o link.
- **Responsável sugerido:** 04 ou 12
- **Persona(s) de apoio:** 12, 04

### [P3] Sem o hinário baixado, a aba Partitura manda para Ajustes, onde o botão está desabilitado

- **ID:** REQ-009
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`, pacote de exemplo
- **Evidência:** `src/lib/partitura.ts:12-18`: sem nenhuma partitura instalada, a aba aparece em **todo** hino, inclusive no hino 3 do exemplo, que não tem vozes. `Partitura.svelte:401-403` e `pt.ts:47-48` dizem "baixe-as em Ajustes, em Conteúdo". Em Ajustes, `desabilitarBaixar={… || !hinarioInstalado}` (`ajustes/+page.svelte:323`), e só ali aparece "Baixe primeiro o hinário completo" (linhas 325-328, `pt.ts:133`).
- **Passos:** 1. Ficar com o pacote de exemplo ("Agora não" no diálogo). 2. Abrir um hino e ir à aba Partitura. 3. Tocar "Abrir Ajustes".
- **Esperado:** o texto da aba já diz o que fazer primeiro, ou o botão leva ao hinário.
- **Observado:** o botão Baixar das partituras está desabilitado, e a explicação aparece num segundo passo.
- **Impacto:** é um degrau a mais na instalação limpa. Não bloqueia, porque a explicação existe.
- **Recomendação:** com `biblioteca.pacote.exemplo`, mostrar na aba Partitura o texto "Baixe primeiro o hinário em Ajustes" e levar o botão a `/ajustes` sem `?abrir=partituras`, com o Conteúdo aberto no hinário.
- **Regressão sugerida:** um e2e com o pacote de exemplo: a aba Partitura mostra o texto do hinário.
- **Responsável sugerido:** 04
- **Persona(s) de apoio:** 04, 10

## Respostas às perguntas do perfil

- **Existe requisito publicamente prometido e não cumprido?** No recurso, não: o que o README e o Sobre prometem está implementado (ver a matriz). As exceções são de texto: "Continuar de onde parou" promete mais do que faz (REQ-005), e o README dá a origem errada dos sons (REQ-003). O descumprimento relevante é de **requisito de publicação**: o portão de autorização do conteúdo, documentado em quatro lugares, está contrariado pelos manifestos (REQ-001).
- **Alguma decisão de UX torna o treino mais difícil do que precisa?** Sim, e de forma leve: não há "só esta voz" (REQ-007), e a instalação limpa tem um degrau a mais para chegar às partituras (REQ-009). O laço de trecho (I-16) é a próxima função de alto impacto no estudo, e está corretamente marcada como futura.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Saídas gravadas do `vitest` | desktop (Node), rodado uma vez pela coordenação | Passou (550/550) | `evidencias/vitest.txt` |
| T-02 | Saída gravada do `svelte-check` | desktop | Passou (0 erros) | `evidencias/check.txt` |
| T-03 | Saída gravada do `cargo test` do app | desktop | Passou (106; 4 ignorados) | `evidencias/cargo-app.txt` |
| T-04 | Leitura do pacote de exemplo (contagem de vozes por hino) | Python `-I`, só leitura | 3 hinos, o 3º sem vozes, nenhum com sincronia | `src-tauri/exemplo/hinario.json` |
| T-05 | Conferir os textos da interface contra o README | estático | Divergências em REQ-003, REQ-005 e REQ-006 | citado nos achados |

## Testes não executados

- Instalação limpa num aparelho Android (o diálogo do primeiro acesso, o download real, o modo avião depois): pede aparelho e rede, e a rede não estava autorizada.
- O REQ-008 com um `hinario.json` corrompido de verdade: pede o app rodando (e2e ou aparelho), e o e2e não estava autorizado.
- O roteiro `docs/teste-de-uso.md` com músicos (a etapa 1 da fase 2 também o dá como pendente): depende do responsável. O roteiro não tem tarefa de instalação limpa, porque começa com o hinário já baixado (`teste-de-uso.md:8`). Sugiro acrescentar uma.
- Conferir se o repositório de pacotes é mesmo público e se o asset está no ar: pede rede. Tomei a afirmação de `docs/pacote-do-hinario.md:3`.

## Riscos/pendências

- Se a autorização do autor das transcrições já existe e só não foi registrada, o REQ-001 cai para uma divergência de documentação (P2). Para verificar, o responsável precisa confirmar e registrar. Dono: 15.
- O Sobre promete que "depois de baixados, tudo funciona sem internet" (`pt.ts:420`), e isso não foi verificado no aparelho. Dono: 13 e 18.
- O filtro de ruído (Baixo, Médio, Alto) segue uma ordem de força que ainda é palpite (`roadmap-ideas.md:318`). Se o "Alto" não soar mais forte, o rótulo engana. Dono: 08 e 18.

## Plano de regressão

1. Depois do REQ-001: o manifesto tem que bater com o estado de autorização registrado (teste no CI).
2. Depois do REQ-004 e do REQ-009: e2e no pacote de exemplo, que confira o Sobre com o aviso e o texto da aba Partitura.
3. Depois do REQ-007: teste da lógica de solo e redefinição das vozes, e a tarefa 5 do roteiro com músicos no Android.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 15 (REQ-001, REQ-003, REQ-004), 21 (REQ-001), 22 (REQ-002, REQ-003, REQ-006), 03 (REQ-007), 04 e 12 (REQ-008, REQ-009).
- **Pendências do responsável:** a decisão registrada sobre a distribuição pública do conteúdo (REQ-001) e a revisão do roadmap (REQ-002).
- **Recomendação de aceite:** aceite com condições. O app cumpre o que promete como ferramenta de treino. O que impede uma publicação aberta é a pendência de estágio e de direitos do REQ-001.

## Veredito da persona

**Aceite com condições.** As funções prometidas estão implementadas e cobertas por testes unitários e pelo e2e. Os estados sem conteúdo e de exemplo estão claros para o usuário. A condição é resolver o REQ-001 antes de qualquer tag de release pública ou divulgação.

## Para o coordenador (00)

1. **REQ-001 (P1):** os manifestos do hinário e das partituras apontam para um repositório público com os 480 hinos, e quatro documentos dizem que a autorização não veio e que não se deve publicar. O `release.yml` publica APKs que baixam esse conteúdo.
2. **REQ-002 (P2):** os roadmaps estão desatualizados e se contradizem: o gravador, o afinador e o metrônomo aparecem como ideias, e a chave e o release como pendentes.
3. **REQ-004 (P2):** o aviso de app não oficial só aparece em Ajustes e some para sempre depois do "Concordo". O Sobre não o repete.
4. **REQ-003 (P2):** o README dá a licença errada dos sons (FluidR3/MIT no lugar de GeneralUser GS).
5. **REQ-007 (P3):** falta o "só esta voz" no fluxo central de estudo.

**Possível duplicação:** o REQ-001 com a 15 (direitos) e a 21 (o release publica o APK); o REQ-003 com a 15 e a 22; o REQ-002 com a 22; o REQ-008 com a 12; o REQ-009 com a 04 e a 10.

**Tratar primeiro:** o REQ-001, que é uma decisão do responsável e não pede código (o manifesto `null` ou o registro da autorização). Logo depois, os REQ-003 e REQ-004, que são uma linha de texto cada.
