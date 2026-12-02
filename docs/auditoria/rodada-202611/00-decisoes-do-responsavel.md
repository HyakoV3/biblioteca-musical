# Decisões que dependem do responsável — rodada 2026-11

> Commit auditado: `2260eac` (app 0.3.6). Coordenador: persona 00.
> Aqui ficam só as perguntas que o código não responde: direitos, política, produto e configuração do GitHub.
> Cada uma tem a pergunta objetiva, as opções e a recomendação do coordenador. Os IDs remetem ao `00-coordenador-relatorio.md`
> e ao `00-plano-de-ajustes.md`.

## Resumo

| ID | Pergunta (curta) | Bloqueia | Recomendação |
|---|---|---|---|
| D-01 | A distribuição pública dos 480 hinos e das partituras está autorizada por escrito? | **O próximo RC** e qualquer divulgação | Sem autorização escrita: manifestos em `"pacote": null` no Release público |
| D-02 | Quem detém os direitos de letra, música e edição, além do transcritor? | Publicação aberta (loja ou tag final) | Parecer jurídico antes de qualquer publicação aberta |
| D-03 | As gravações devem entrar no backup do Android? | Nada (P2 de privacidade) | Excluir os dados da WebView do backup |
| D-04 | Alvo de toque: 44 px ou 48 px? | Nada | Corrigir o README para 44 px agora; medir no teste de uso |
| D-05 | Qual a versão mínima de Android e de WebView suportada? | Nada (risco a verificar) | Manter `minSdk 24`, fixar um WebView mínimo e avisar abaixo dele |
| D-06 | Os controles de andamento, tom e instrumento continuam travados com o hino tocando? | Nada | Decidir depois do teste de uso; o padrão sugerido é pausar, aplicar e continuar sozinho |
| D-07 | Qual regra vale para a mistura de vozes entre hinos? | Nada | A preferência salva por nome de voz vale para todo hino ainda não tocado na sessão |
| D-08 | Quais instrumentos transpositores o afinador deve atender? | Nada | Manter os quatro tons, a menos que as orquestras atendidas usem outros |
| D-09 | Em compasso composto, o andamento mostrado é em semínima? | Nada | Manter a semínima e dizer isso no rótulo |
| D-10 | Rodar o teste de uso com músicos antes de mexer nos rótulos do player? | Nada | Sim, no ciclo do próximo RC, com o roteiro já corrigido |
| D-11 | Espanhol: "tú" ou "usted"? Variante latino-americana? | Nada | "tú" e espanhol latino-americano |
| A-01..A-05 | Ações só do responsável no GitHub e nos arquivos de origem | Ver cada uma | Ver a seção "Ações sem código" |

---

## D-01 — Distribuição pública do hinário e das partituras

- **Achado:** DIR-001 (persona 15, P1), com REQ-001 (01) e DOC-001 (22).
- **Fato:** `src/lib/hinario/manifesto.json:4` (e o manifesto das partituras) apontam para um Release do repositório público
  `biblioteca-musical-pacotes`. Quatro documentos do mesmo commit dizem que falta a autorização e que não se deve publicar
  (`docs/pacote-do-hinario.md:3,53`, `docs/archive/roadmap-fase-2.md`, `README.md`, `docs/apk-de-teste.md`). O `release.yml` publica APKs que
  baixam esse conteúdo. Ou seja: na prática, qualquer pessoa com o APK do Release baixa os 480 hinos.
- **Pergunta:** existe autorização **escrita** para distribuir publicamente o hinário e as partituras (letra, música e transcrição)?

| Opção | O que se faz | Consequência |
|---|---|---|
| **A.** Sim, e só falta registrar | Registrar num só lugar (`docs/archive/roadmap-fase-2.md`, Etapa 5, e `docs/licencas-de-terceiros.md`) e alinhar os quatro documentos | O DIR-001 cai para divergência de documentação (P3). O D-02 continua valendo para publicação aberta |
| **B.** Não | Os dois manifestos voltam a `"pacote": null` antes da próxima tag; tirar do ar os assets públicos e os links antigos; alinhar os quatro documentos | O APK público só mostra o exemplo. O teste fechado com conteúdo real precisa da opção C |
| **C.** Não, mas o teste fechado precisa do conteúdo | Manifestos com endereço de teste restrito, fora do repositório público, **e** o APK desse RC distribuído só ao grupo (não no Release público) | O link no APK deixa de ser público. Exige mudar como o RC chega aos testadores (DOC-002) |

**Recomendação:** **B** no Release público, já para o próximo RC. Se o ciclo fechado precisar do conteúdo real, **C** para o
grupo de teste. **A** só quando a autorização estiver escrita e arquivada.
**Bloqueia o próximo RC:** sim. É o único item desta rodada que impede o próximo RC no Release público.

## D-02 — Camadas de direitos do hinário

- **Achado:** DIR-002 (15, P2, risco a verificar).
- **Fato:** toda a documentação de autorização trata só do transcritor (`docs/roadmap-ideas.md:460,597`). Letras, melodias e a
  edição do hinário têm titulares próprios (`docs/licencas-de-terceiros.md:9`), sem registro.
- **Pergunta:** a autorização do transcritor cobre a distribuição, ou é preciso também a dos titulares de letra, música e edição?

| Opção | Consequência |
|---|---|
| **A.** Pedir parecer jurídico sobre as camadas e registrar o resultado em `docs/licencas-de-terceiros.md` | Liberação feita com base completa |
| **B.** Liberar só com a autorização do transcritor | Risco de pedido de remoção, que o próprio plano trata como cenário que encerra a distribuição |

**Recomendação:** **A**, antes de qualquer publicação aberta (loja ou tag final). Não bloqueia o teste fechado se D-01 for B ou C.

## D-03 — Backup do Android e as gravações

- **Achado:** PRIV-001 (15, P2, risco a verificar), com SEG-005 (14) e o risco R1 da 18.
- **Fato:** `src-tauri/gen/android/app/src/main/AndroidManifest.xml:18-22` não declara `allowBackup`, `fullBackupContent` nem
  `dataExtractionRules`. O padrão do Android é fazer backup. As gravações moram no IndexedDB da WebView. O Sobre e o `SECURITY.md`
  dizem que elas ficam no aparelho. A 18 lembra que o Auto Backup tem teto de 25 MB e que os sons (~38 MB) passam dele.
- **Pergunta:** as gravações (e os dados da WebView) devem ir para o backup do sistema?

| Opção | Consequência |
|---|---|
| **A.** Excluir os dados da WebView do backup (`dataExtractionRules` para Android 12+ e `fullBackupContent` para Android 11 ou anterior) | Cumpre a promessa escrita e tira os sons do teto de 25 MB. As preferências da WebView também saem do backup |
| **B.** `allowBackup="false"` | Mais simples. Nada do app vai para o backup |
| **C.** Manter o backup | Trocar o texto de privacidade nos três idiomas e o `SECURITY.md` |

**Recomendação:** **A**. Item do plano: PRIV-001 (onda 10).

## D-04 — Alvo de toque: 44 px ou 48 px

- **Achado:** A11Y-004 (05, P3), com DES-003 (22).
- **Fato:** `README.md:44` e `docs/roadmap-pendencias.md:64` prometem 48 px. O CSS entrega 44 px (`min-height: 2.75rem`) no
  `Segmentado`, nas partes do hino e nas ações das gravações. 44 px cumpre o WCAG 2.5.8 (24 px). A barra do miniplayer tem 20 px de
  altura, com controle equivalente no Player.
- **Pergunta:** qual é a meta do projeto?

| Opção | Consequência |
|---|---|
| **A.** Subir para 3rem (48 px) | Cumpre o Material. Aperta mais a tela de 320 px (UX-001, UX-002) |
| **B.** Escrever "pelo menos 44 px" no README | Custo zero. A promessa passa a bater com a entrega |

**Recomendação:** **B** agora. No teste de uso (D-10), observar erros de toque dos músicos mais velhos e subir para 48 px se aparecerem.

## D-05 — Versão mínima de Android e de WebView

- **Achado:** AND-005 (18, P2, risco a verificar).
- **Fato:** `app/build.gradle.kts:46` define `minSdk = 24` (Android 7). O build e o CSS usam recursos de navegador recente. Nenhum
  código confere a versão da WebView.
- **Pergunta:** que aparelhos o projeto quer atender?

| Opção | Consequência |
|---|---|
| **A.** Manter `minSdk 24`, definir a versão mínima da WebView, fixar `build.target` do Vite nela e mostrar um aviso nativo abaixo dela | Aparelhos antigos com WebView atualizada continuam. Os outros recebem uma mensagem em vez de tela em branco |
| **B.** Subir o `minSdk` (por exemplo, para 26 ou 28) | Corta aparelhos antigos de irmãos da igreja. Não resolve WebView desatualizada em aparelho novo |

**Recomendação:** **A**. Antes, rodar o passo V-16 do plano de verificação num Android de 8 a 10.

## D-06 — Controles travados com o hino tocando

- **Achado:** INI-004 (02, P3).
- **Fato:** `src/lib/Player.svelte:35` (`editavel = estado !== "tocando"`): andamento, transposição, "Restaurar padrão" e instrumentos
  ficam desabilitados tocando. O motivo está escrito na tela. São seis passos para deixar mais devagar com o hino tocando.
- **Pergunta:** a trava é uma decisão de projeto que fica?

| Opção | Consequência |
|---|---|
| **A.** Manter a trava | Nada a fazer. O atrito continua |
| **B.** Ao tocar num desses controles com o hino tocando, pausar, aplicar e continuar sozinho | O motor já reagenda ao continuar. Precisa das correções de estado da onda 3 antes |

**Recomendação:** decidir com os dados do teste de uso (D-10). Se houver atrito, **B**, depois da onda 3.

## D-07 — Regra da mistura de vozes entre hinos

- **Achado:** NAI-001 (03, P3).
- **Fato:** `src/lib/reproducao.svelte.ts:114-127` guarda a mistura por hino na memória e só lê as preferências por nome de voz na
  primeira vez. Voltar a um hino já aberto restaura a mistura antiga, e ela passa a ser o padrão dos outros hinos.
- **Pergunta:** qual regra o músico deve ver?

| Opção | Consequência |
|---|---|
| **A.** A preferência salva por nome de voz vale para todo hino ainda não tocado na sessão | Quem alterna naipes acha sempre a última escolha |
| **B.** Cada hino lembra a própria mistura na sessão, sem virar padrão global | Mais previsível por hino. A escolha não se propaga |

**Recomendação:** **A** (a da persona 03).

## D-08 — Instrumentos transpositores do afinador

- **Achado:** AFN-003 (03, P3).
- **Fato:** `src/lib/afinador.ts:87` só tem concerto, Si♭, Mi♭ e Fá. Faltam, por exemplo, Lá (oboé d'amore) e a tuba em Mi♭.
- **Pergunta:** as orquestras atendidas usam outros instrumentos transpositores?

**Opções:** **A.** manter os quatro; **B.** acrescentar os tons que faltarem. **Recomendação:** **A**, a menos que o responsável
confirme o uso.

## D-09 — Unidade do andamento em compasso composto

- **Achado:** MUS-008 (06, P3).
- **Fato:** `tools/mscx2json/src/main.rs:277-281` grava o andamento sempre em semínimas por minuto. Em 6/8 o hinário impresso pode
  indicar a semínima pontuada.
- **Pergunta:** que unidade o app mostra?

**Opções:** **A.** semínima, com o rótulo dizendo isso ("♩ = 90"); **B.** a unidade do compasso (converter no conversor e no app).
**Recomendação:** **A**: não muda dado nem som, e o MET-001 já mostra o tempo pontuado no metrônomo.

## D-10 — Teste de uso com músicos antes de mexer nos rótulos

- **Achados:** INI-003, INI-005, INI-006 e INI-004 (02). O roteiro está desatualizado (INI-007 com DOC-003) e não protege a voz dos
  participantes (PRIV-004).
- **Pergunta:** rodar o `docs/teste-de-uso.md`, corrigido, com 3 a 5 músicos no ciclo do próximo RC?

**Recomendação:** **sim**. Antes, a onda 1 corrige o roteiro (INI-007, PRIV-004). As decisões D-04 e D-06 saem desse teste.

## D-11 — Registro do espanhol

- **Achado:** I18N-002 (16, P3). `es.ts:198` usa "tú" e `es.ts:312` usa "usted" para a mesma mensagem.
- **Opções:** **A.** "tú" e espanhol latino-americano ("celular"); **B.** "usted".
- **Recomendação:** **A**, registrado em `docs/TRADUCOES.md`.

---

## Ações sem código (só o responsável pode fazer)

| ID | Ação | Origem | Quando |
|---|---|---|---|
| A-01 | Conferir se o formato das quiálteras dos `.mscx` de origem é o do MuseScore 2 com `<Tuplet>N</Tuplet>` dentro do `<Chord>` (procurar no arquivo, sem publicá-lo). Também conferir se há algum `.mscx` salvo no MuseScore 3 ou 4 | MSCX-001, MUS-005, MSCX-006 | Antes de gerar o próximo pacote do hinário (onda 6) |
| A-02 | Criar o Environment `release` com regra "só tags `v*`" e revisor obrigatório; mover para ele os segredos `ANDROID_*` e `PLAY_SERVICE_ACCOUNT_JSON`; proteger as tags `v*` por ruleset | CICD-002 | Antes da tag final pública |
| A-03 | Conferir as permissões da instalação do app de revisão (token entregue ao agente) | CICD-009 | Na onda 11 |
| A-04 | Conferir se os assets públicos de hinário e partituras e os links antigos do servidor existem (para executar D-01) | DIR-001 | Junto com D-01 |
| A-05 | Conferir o arquivo local de correções da letra: há `trocar` sobre sílaba repetida em outra camada? | MSCX-003 | Antes de gerar o próximo pacote do hinário |
