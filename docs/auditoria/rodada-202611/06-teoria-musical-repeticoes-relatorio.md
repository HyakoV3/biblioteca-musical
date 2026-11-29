# Relatório da persona 06: teoria musical, andamento e repetições (rodada 2026-11)

## Identificação

- **Persona / auditor:** 06, teoria musical, andamento e repetições
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** só revisão estática e Node/Vitest no Linux. Não houve aparelho Android nem Chrome.
- **Artefatos analisados:** `docs/FORMATO.md`, `src/lib/vezes.ts`, `src/lib/compassos.ts`, `src/lib/tempo.ts`, `src/lib/rotulo-vez.ts`, `src/lib/karaoke.ts`, `src/lib/letra.ts`, `src/lib/reproducao.svelte.ts`, `src/lib/Player.svelte`, `src/lib/ControleAndamento.svelte`, `src/lib/AndamentoDoTopo.svelte`, `src/lib/sintetizador.ts` (transposição e conversão de tempo), `src/lib/contexto.ts`, `src-tauri/src/hinario.rs`, `tools/mscx2json/src/main.rs`, `tools/mscx2json/README.md`, `tests/vezes.test.ts`, `tests/compassos.test.ts`, `docs/roadmap-pendencias.md`.
- **Ambiente e pré-requisitos:** worktree somente leitura; Node v24.22.2; Vitest 5.1.1; `node_modules` por link. Não rodei build nem `cargo`: usei a saída de `docs/auditoria/rodada-202611/evidencias/`.

**Conferência dos caminhos do perfil (escrito para a 0.3.0):** os 10 caminhos existem neste commit (`docs/FORMATO.md` 317 linhas, `src/lib/vezes.ts` 114, `src/lib/compassos.ts` 49, `src/lib/tempo.ts` 13, `src/lib/rotulo-vez.ts` 20, `src/lib/karaoke.ts` 81, `src-tauri/src/hinario.rs` 864, `tools/mscx2json/src/main.rs` 3863, `tests/vezes.test.ts` 138, `tests/compassos.test.ts` 105). Nenhum foi removido.

## Escopo e método

- **Dentro do escopo:** quantas vezes o hino toca (uma por estrofe, final, limite de 8); introdução, passada normal e passada do final (de onde vem cada uma, alinhamento das vozes); pausas entre as partes e destaque da parte; durações, ligaduras, pausas e notas simultâneas no conversor; reconhecimento de repetições e o que acontece com uma estrutura não suportada; limites de andamento e transposição; índice e tempo dos compassos nas duas passadas.
- **Fora do escopo:** o relógio de áudio e o seek (07), o timbre (08), o karaokê da letra além da régua de tempo (09), o desenho da partitura (10) e o parsing do MuseScore fora da semântica musical (11). Quando um achado cai nessas áreas, cito a persona.
- **Método:** revisão estática com a cadeia de chamadas; execução de testes existentes; contas em Node, sem criar arquivo, importando `src/lib/vezes.ts` com `--experimental-strip-types`.
- **Dados usados:** só fictícios, os dos testes e amostras inventadas na linha de comando. Nenhuma letra ou partitura real.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 5 | **P3:** 5
- **Riscos não verificados:** 2 achados como `Risco a verificar` (MUS-005, MUS-008), mais 5 itens em "Riscos a verificar"
- **Bloqueadores de publicação:** nenhum. Para os **dados declarados**, o app toca a estrutura certa: introdução, N−1 vezes normais e o final, com pausa e destaque coerentes (cenários 1 e 2, abaixo). Os defeitos estão na **degradação** do conversor (final descartado, marcas ignoradas, pausa de voz) e em detalhes do andamento.

**Respostas às perguntas do perfil**

- *O app toca a estrutura correta para os dados declarados?* Sim. `vezes.ts` e `reproducao.svelte.ts` seguem o `FORMATO.md`: uma vez por estrofe (no máximo 8), no mínimo 2 com final, final só na última vez, introdução antes da 1ª vez e 2 s de pausa entre as partes. O índice e a régua dos compassos acompanham a passada (normal, final, introdução). A exceção é a pausa quando o andamento muda com o hino pausado (MUS-006).
- *Um caso que o conversor não reconhece é tratado de modo explícito?* **Em parte.** Quando o plano não é reconhecido, há aviso e leitura única em ordem, como está documentado e testado. Mas há três buracos: (a) um padrão reconhecido junto de outras marcas (salto, outra barra de repetição) é aceito **sem aviso** (MUS-002); (b) quando o final é descartado, o hino perde o trecho final em vez de cair na leitura em ordem (MUS-001); (c) os avisos só saem no terminal do conversor e não ficam no JSON (MUS-009).

## Achados

### [P2] Final descartado: o trecho final nunca toca e o bloco "Final." fica sem música

- **ID:** MUS-001
- **Status:** Confirmado
- **Confiança:** Alta. Está no código, e o próprio teste do conversor fixa esse comportamento.
- **Ambiente:** `2260eac`, conversor `mscx2json` (desktop); efeito no app em qualquer plataforma
- **Evidência:**
  - `tools/mscx2json/src/main.rs:1338-1352`: a passada normal usa `p.normal` (compassos `0..f1`) sempre que há plano, e isso independe de o final sobreviver.
  - `main.rs:1384-1398`: se o número de vozes da passada do final difere do da normal, `final_ok = false` e sai o aviso "o final foi descartado".
  - `main.rs:1301-1307`: `separar_o_final` já moveu para o bloco "Final." as sílabas do trecho final **antes** da divisão em vozes, e isso não é desfeito.
  - `main.rs:3672-3711` (`final_descartado_nao_deixa_compassos_do_final`): o teste afirma que, com o final descartado, "a passada normal segue com o plano", ou seja, só os compassos 1 a 3.
- **Pré-condições:** partitura fictícia no padrão do 457 (início de repetição, 1ª casa com fim de repetição, 2ª casa, trecho final) em que o trecho final tem um acorde com mais notas simultâneas que o resto. Por exemplo, uma pauta chamada "S" (sem " e ") e um acorde de 2 notas no último compasso, como no teste citado.
- **Passos:** 1. Converter a partitura. 2. Importar o JSON. 3. Tocar "o hino todo" com 2 estrofes.
- **Esperado:** pelo `FORMATO.md` ("Outras estruturas... o conversor avisa e lê a partitura uma vez, em ordem"), a degradação segura é tocar a partitura inteira ao menos uma vez, final incluído.
- **Observado:** as duas vezes tocam só do começo ao fim da 1ª casa. A 2ª casa e o trecho final não soam em nenhuma vez, e o hino "termina" na 1ª casa, que musicalmente leva de volta ao começo. A letra mostra o bloco "Final." sem sincronia (`final` da sincronia é `None` em `main.rs:1433-1437`).
- **Impacto:** erro musical (o hino não termina) num caso que o conversor marca só com um aviso de terminal. A gravidade é média porque o aviso existe e, com o nome "Parte I e II" do hinário real, o `limite` reduz esse risco (`main.rs:1335`).
- **Recomendação:** quando o final for descartado, descartar também o plano: ler a partitura uma vez, em ordem, e desfazer a separação do "Final.", igual ao caminho de "estrutura não reconhecida".
- **Regressão sugerida:** no teste `final_descartado_nao_deixa_compassos_do_final`, exigir que a passada normal traga os compassos 1 a 6 e que a letra não tenha o parágrafo "Final.".
- **Responsável sugerido:** 11 (conversor), com 06 na regra musical. Persona(s) de apoio: 11, 09.

### [P2] Padrão de final reconhecido com outras marcas de repetição ou salto: elas são ignoradas sem aviso

- **ID:** MUS-002
- **Status:** Confirmado
- **Confiança:** Alta, pela leitura direta do código. Não há amostra real com essa combinação.
- **Ambiente:** `2260eac`, conversor
- **Evidência:**
  - `main.rs:1067-1089` (`registrar_marcas`): `inicio_repeticao` e `fim_repeticao` são `Option<usize>` **sobrescritos** a cada marca. Só a última barra de início e a última de fim ficam, e `Jump` e `Marker` não são lidos.
  - `main.rs:1103-1122` (`plano_passadas`): confere só as duas casas, a última barra de fim e `inicio_repeticao.unwrap_or(0) == 0`.
  - `main.rs:1408-1422`: o aviso "estrutura não reconhecida" só aparece no `else`, quando **não** há plano. Com plano, `Jump` (D.C., D.S.) e um ritornelo anterior passam calados.
  - `docs/FORMATO.md:80-81` promete: "Outras estruturas de repetição **não** são interpretadas: o conversor avisa".
- **Pré-condições:** partitura fictícia com (a) um `<endRepeat>` no compasso 2 sem casa (ritornelo do começo) e, adiante, o padrão do 457; ou (b) o padrão do 457 mais um `<Jump>` (D.S. al Coda).
- **Passos:** 1. Converter. 2. Ler os avisos.
- **Esperado:** um aviso de que há marcas fora do padrão, ou a recusa do plano (leitura em ordem com aviso).
- **Observado (pelo código):** só sai "estrutura de repetição reconhecida". O ritornelo do caso (a) não se repete e o salto do caso (b) não acontece.
- **Impacto:** o hino toca uma estrutura diferente da escrita, sem nenhum sinal para o responsável.
- **Recomendação:** em `plano_passadas`, exigir que `Estrutura` tenha **exatamente** uma barra de início (ou nenhuma), uma de fim e nenhum `Jump`/`Marker`. Fora disso, devolver `None`, que já cai no aviso.
- **Regressão sugerida:** dois testes de conversor com as partituras fictícias (a) e (b), esperando o aviso "não reconhecida" e nenhum `final`.
- **Responsável sugerido:** 11. Persona(s) de apoio: 11.

### [P2] Voz em pausa recebe a nota da outra voz da mesma pauta

- **ID:** MUS-003
- **Status:** Confirmado (o mecanismo); a frequência nos hinos reais não foi medida
- **Confiança:** Média. O código é claro, mas não sei quantos hinos têm uma voz em pausa enquanto a outra da mesma pauta canta.
- **Ambiente:** `2260eac`, conversor
- **Evidência:**
  - `main.rs:325-329`: `Rest` só avança o tempo e não vira evento.
  - `main.rs:416-429`: os intervalos são montados só com as **notas** que soam, e `dedup_by_key(midi)` junta as alturas iguais.
  - `main.rs:441-447`: com `n` notas no intervalo e `max` vozes, `pos = r.min(n - 1)`. Com uma nota só, **todas** as vozes recebem essa nota.
  - `tools/mscx2json/README.md:59-60`: "Quando só uma nota soa, ela é repetida nas demais vozes (uníssono)". A regra presume uníssono e não separa uníssono de pausa.
- **Pré-condições:** pauta fictícia "Parte I e II" com 2 compassos: no 1º, Soprano e Contralto juntos; no 2º, Soprano em pausa (pausa escrita na voz 1) e Contralto cantando Dó4–Ré4.
- **Passos:** 1. Converter. 2. No app, silenciar tudo menos o Soprano. 3. Tocar.
- **Esperado:** silêncio do Soprano no 2º compasso.
- **Observado (pelo código):** o Soprano toca Dó4–Ré4, as notas do Contralto, no 2º compasso.
- **Impacto:** no treino por naipe (fluxo central do app), a pessoa aprende uma entrada que não existe na partitura.
- **Recomendação:** guardar as pausas de cada camada como intervalos de silêncio e, na divisão por altura, só repetir a nota nas vozes que **não** estão em pausa escrita naquele trecho.
- **Regressão sugerida:** teste de conversor com a pauta fictícia acima, exigindo que a voz 1 não tenha nota no 2º compasso.
- **Responsável sugerido:** 11, com 06 na regra musical. Persona(s) de apoio: 11, 03.

### [P2] Ligadura cortada entre passadas fica pendente e pode engolir outra ligadura da mesma altura

- **ID:** MUS-004
- **Status:** Provável
- **Confiança:** Média. O mecanismo é determinístico, mas não executei o `cargo`, e o caso real depende de existir ligadura entrando na 1ª casa.
- **Ambiente:** `2260eac`, conversor
- **Evidência:**
  - `main.rs:1125-1143` (`selecionar`): a passada do final pula a 1ª casa (`[0,a1)` e `[a2,n)`). O acorde do compasso `a1-1` mantém `ini_liga = true`, mas a nota que fecha a ligadura (na 1ª casa) não entra.
  - `main.rs:375-388` (`registrar`): uma nota com `ini_liga` fica em `pendentes`. Uma nota posterior com `fim_liga` procura `pendentes.iter().position(|(m, _)| *m == midi)`, ou seja, a **primeira** pendente com a mesma altura, que é a antiga.
  - `docs/roadmap-pendencias.md:109-110` já registra que "a ligadura que atravessa o corte entre passadas não é tratada", mas não menciona esse efeito em cadeia.
- **Pré-condições:** partitura fictícia no padrão do 457 em que o último Sol4 antes da 1ª casa está ligado ao 1º Sol4 da 1ª casa e, depois da 2ª casa, há outro par Sol4 ligado a Sol4.
- **Passos:** 1. Converter. 2. Ler `final.vozes` da voz 1.
- **Esperado:** na passada do final, o Sol4 antes da 1ª casa termina no fim do compasso, e o par ligado adiante soa com a duração somada.
- **Observado (pelo código):** a 2ª nota do par adiante é somada à nota **antiga**, que se alonga para dentro da 2ª casa. A 1ª nota do par fica com a duração escrita e a 2ª some: um buraco onde ela deveria soar.
- **Impacto:** nota errada e nota faltando na última vez, justamente a do final.
- **Recomendação:** ao montar cada passada, esvaziar `pendentes` no fim de cada segmento de `selecionar`. A ligadura cortada termina ali.
- **Regressão sugerida:** teste com a partitura fictícia acima, conferindo as durações da passada do final.
- **Responsável sugerido:** 11. Persona(s) de apoio: 11, 07.

### [P2] Tercina no formato do MuseScore 2 pode encurtar o resto do compasso

- **ID:** MUS-005
- **Status:** Risco a verificar
- **Confiança:** Baixa a média. Depende do formato exato do `.mscx` 2.06, que não está no repositório, porque só há fixtures fictícias em 3.02.
- **Ambiente:** `2260eac`, conversor
- **Evidência:**
  - `main.rs:282-293`: `<Tuplet>` empilha a razão, e só desempilha na hora se tiver `Chord`/`Rest` dentro (formato aninhado).
  - `main.rs:322-324`: no formato "marcador", só `<endTuplet/>` desempilha.
  - `main.rs:1948-1970`: os testes cobrem só esses dois formatos.
  - Até onde sei, no MuseScore 2 a tercina é declarada por `<Tuplet id="N">...</Tuplet>`, e cada acorde a referencia por `<Tuplet>N</Tuplet>` **dentro** do `Chord`, sem `endTuplet`. Nesse formato a razão 2/3 continuaria valendo para todas as notas seguintes da mesma voz até o fim do compasso. O `README` diz que os `.mscx` do hinário são `version="2.06"` (`tools/mscx2json/README.md:75`).
- **Pré-condições:** um `.mscx` 2.06 com uma tercina seguida de outra nota no mesmo compasso.
- **Passos:** 1. Converter. 2. Conferir o início e a duração da nota depois da tercina.
- **Esperado:** a nota seguinte começa no tempo certo e tem a duração escrita.
- **Observado:** a verificar.
- **Impacto:** se o risco se confirmar, o ritmo fica errado no resto do compasso e há um buraco até o compasso seguinte. Hinos têm poucas tercinas.
- **Recomendação:** conferir num `.mscx` 2.06 real, sem publicá-lo. Se o formato for esse, aplicar a razão por acorde a partir da referência `<Tuplet>N</Tuplet>` do próprio `Chord`.
- **Regressão sugerida:** fixture fictícia no formato 2.06 com tercina seguida de semínima.
- **Responsável sugerido:** 11. Persona(s) de apoio: 11.

### [P3] A pausa entre as partes deixa de ser 2 s quando o andamento muda com o hino pausado

- **ID:** MUS-006
- **Status:** Confirmado
- **Confiança:** Alta. É código e conta feita em Node.
- **Ambiente:** `2260eac`, front-end (qualquer plataforma)
- **Evidência:**
  - `src/lib/reproducao.svelte.ts:139-143`: a pausa vira **batidas** pelo andamento do momento em que se toca (`PAUSA_ENTRE_PARTES_S * c.andamento / 60`) e fica embutida em `agendado.vozes`.
  - `reproducao.svelte.ts:203-230`: `reagendar` reaproveita `agendado.vozes` com o andamento novo, e as batidas da pausa não são recalculadas.
  - Em Node, com `partesDoTudo` agendado a 60 bpm (pausa de 2 batidas) e retomado a 120 bpm, a pausa real é `2 × 60 / 120 = 1 s`.
  - `src/lib/Player.svelte:149-154`: a "duração prevista" usa o andamento atual (2 s) e passa a discordar do que toca.
  - `docs/FORMATO.md:64` promete uma "pausa de 2 segundos".
- **Pré-condições:** hino fictício com introdução e 3 estrofes.
- **Passos:** 1. Tocar "o hino todo" a 60 bpm. 2. Pausar. 3. Mudar para 120 bpm. 4. Continuar.
- **Esperado:** 2 s entre as partes.
- **Observado:** 1 s (com 120 → 60, seriam 4 s).
- **Impacto:** pequeno. O tempo de respirar muda e a duração prevista erra. O destaque da parte continua certo, porque `marcos` e notas estão na mesma régua.
- **Recomendação:** ao reagendar com o andamento diferente, remontar `vozes` e `marcos` com `partesDoTudo`/`montarTudo` no andamento novo e converter a posição pela parte e pela batida local.
- **Regressão sugerida:** teste do módulo de reprodução (com o sintetizador simulado) que mede o intervalo entre o fim da 1ª vez e o começo da 2ª antes e depois da troca de andamento.
- **Responsável sugerido:** 07. Persona(s) de apoio: 07.

### [P3] Andamento e final vindos do pacote não são limitados nem validados

- **ID:** MUS-007
- **Status:** Confirmado
- **Confiança:** Alta para o código. O caso só nasce de um JSON editado à mão, porque o conversor tira o andamento do MuseScore.
- **Ambiente:** `2260eac`, Rust e front-end
- **Evidência:**
  - `src-tauri/src/hinario.rs:39`: `andamento: Option<u32>` aceita 0 e qualquer valor; `ler` (`hinario.rs:175-222`) não o confere.
  - `src/lib/reproducao.svelte.ts:41-42,120`: o limite é de 40 a 160 bpm, mas o valor inicial é `hino.andamento ?? 90`, sem limitar.
  - `src/lib/Player.svelte:132-134`: `restaurarPadrao` volta ao valor cru, enquanto `ControleAndamento.svelte:16-18` limita no duplo clique. São dois resultados para "restaurar".
  - Com `andamento: 0`, `sintetizador.ts:198` toca a 1 bpm (`Math.max(andamento, 1)`), mas `reproducao.svelte.ts:337` e `:369` calculam a batida com 0: a batida é sempre 0, e o karaokê, o destaque do compasso e a parte ficam parados.
  - `src/lib/vezes.ts:21` (`temFinal`) só confere o número de vozes. Um `final` com todas as listas de notas vazias é aceito, e a última vez fica muda. Já `temIntroducao` (`vezes.ts:51`) exige alguma nota.
- **Pré-condições:** `hinario.json` fictício com `andamento: 0` (ou 300), ou com `final` sem notas.
- **Passos:** 1. Importar. 2. Abrir o hino e tocar.
- **Esperado:** andamento limitado a 40–160 (ou recusado, com aviso), e final sem notas tratado como ausente, como a introdução.
- **Observado:** "0 bpm" (ou "300 bpm") no controle, o som num andamento e o destaque em outro; com o final vazio, a última vez é silêncio.
- **Impacto:** baixo. Só acontece com um pacote malformado, que o processo de publicação, com SHA-256 no manifesto, torna improvável.
- **Recomendação:** limitar `hino.andamento` a `[ANDAMENTO_MIN, ANDAMENTO_MAX]` num único ponto (`config`) e exigir em `temFinal` alguma nota, como em `temIntroducao`.
- **Regressão sugerida:** testes em `vezes.test.ts` (final sem notas) e na configuração da reprodução (andamento 0 e 300).
- **Responsável sugerido:** 07 (reprodução). Persona(s) de apoio: 07, 12.

### [P3] Os avisos de estrutura do conversor não ficam registrados no pacote

- **ID:** MUS-009
- **Status:** Confirmado
- **Confiança:** Alta.
- **Ambiente:** `2260eac`, conversor
- **Evidência:**
  - `main.rs:1806-1809`: os avisos (estrutura reconhecida, "não reconhecida", "final descartado", notas omitidas) só vão para o `stderr`.
  - `main.rs:1649-1717` (`para_json`): nenhum campo guarda esses avisos.
- **Pré-condições:** conversão do hinário inteiro.
- **Passos:** 1. Converter. 2. Depois, procurar quais hinos foram lidos "uma vez, em ordem".
- **Esperado:** dá para auditar, depois de publicado o pacote, que hinos tiveram a estrutura degradada.
- **Observado:** a informação se perde quando o terminal fecha. O app e o JSON não sabem que o hino toca uma estrutura simplificada.
- **Impacto:** a degradação é explícita para quem converte, no momento da conversão, e invisível depois. Com MUS-001 e MUS-002, isso dificulta achar os hinos afetados.
- **Recomendação:** gravar um relatório de avisos por hino (arquivo ao lado da saída, fora do Git) junto com a conversão.
- **Regressão sugerida:** teste de `executar` que confere o relatório com um hino de estrutura não reconhecida.
- **Responsável sugerido:** 11. Persona(s) de apoio: 11, 19.

### [P3] O andamento é sempre em semínimas; em compasso composto ou binário pode divergir da unidade do hinário

- **ID:** MUS-008
- **Status:** Risco a verificar
- **Confiança:** Baixa. Não sei quantos hinos estão em 6/8, 9/8 ou 2/2, nem como o hinário impresso escreve o andamento deles.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `main.rs:277-281`: `andamento = round(tempo × 60)`. O `<tempo>` do MuseScore é em semínimas por segundo, então o valor é sempre em semínimas por minuto.
  - `main.rs:1243-1251`: 6/8 vira compasso de 3 batidas (semínimas), o que está correto para a régua interna.
  - `src/lib/AndamentoDoTopo.svelte:22` e `pt.ts:435` mostram só "N bpm", sem dizer a unidade. O Metrônomo trata compasso composto (`contexto.ts:240`, "bpm por clique / por tempo"), mas o player de hinos não.
- **Pré-condições:** hino fictício em 6/8 com semínima pontuada = 60.
- **Passos:** 1. Converter. 2. Ver o andamento no topo da aba Letra.
- **Esperado:** a pessoa entende qual é a unidade (por exemplo, ♩. = 60 ou "90 bpm (semínima)").
- **Observado:** "90 bpm" (a verificar com o responsável se é isso que se espera).
- **Impacto:** confusão ao comparar com o metrônomo ou com a indicação da partitura. O som continua correto.
- **Recomendação:** decidir com o responsável a unidade mostrada em compasso composto e, se for a semínima, dizê-lo no rótulo.
- **Regressão sugerida:** teste de conversor 6/8 e teste de rótulo.
- **Responsável sugerido:** 06 com o responsável. Persona(s) de apoio: 22, 16.

### [P3] O comentário de `vezesDoHino` contradiz o código

- **ID:** MUS-010
- **Status:** Confirmado
- **Confiança:** Alta.
- **Ambiente:** `2260eac`
- **Evidência:** `src/lib/reproducao.svelte.ts:36` diz "1 se não tem final; senão uma por estrofe", mas `totalDeVezes` (`src/lib/vezes.ts:29-32`) dá uma vez por estrofe **com ou sem** final, como está em `FORMATO.md:50-51` e no teste `vezes.test.ts:41,132-137`.
- **Pré-condições:** nenhuma.
- **Passos:** 1. Ler o comentário. 2. Comparar com `totalDeVezes`.
- **Esperado:** o comentário descreve a regra em vigor.
- **Observado:** descreve a regra antiga.
- **Impacto:** risco de alguém "corrigir" o código seguindo o comentário.
- **Recomendação:** trocar o comentário pela regra de `totalDeVezes`.
- **Regressão sugerida:** não se aplica.
- **Responsável sugerido:** 20. Persona(s) de apoio: 20.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npx vitest run tests/vezes.test.ts tests/compassos.test.ts tests/karaoke.test.ts tests/letra.test.ts` | Linux, Node 24.22.2, Vitest 5.1.1 | Passou (4 arquivos, 44 testes) | execução nesta auditoria |
| T-02 | Suíte inteira do front-end | idem | Passou (40 arquivos, 550 testes) | `evidencias/vitest.txt` |
| T-03 | `cargo test` do conversor (inclui `estrutura_nao_reconhecida_le_em_ordem_e_avisa_em_vez_de_adivinhar`, `final_descartado_nao_deixa_compassos_do_final`, `tercina_estilo_marcador_e_aninhado`) | rodado uma vez pelo coordenador | Passou (126) | `evidencias/cargo-mscx2json.txt` |
| T-04 | `cargo test` do app (inclui a recusa de `final`/`introducao` com vozes diferentes) | idem | Passou (106, 4 ignorados) | `evidencias/cargo-app.txt` |
| T-05 | **Cenário 1:** 2 estrofes e final só na última. Em Node: `totalDeVezes = 2`; partes `[1, 0–2, normal]`, `[2, 4–8, final]` com pausa de 2 batidas | Node, `vezes.ts` | Passou | contas desta auditoria |
| T-06 | **Cenário 2:** introdução, 3 estrofes e pausa (60 bpm, 2 batidas). Partes `intro 0–1`, `1ª 3–5`, `2ª 7–9`, `3ª 11–13`: ordem e pausas certas | Node, `vezes.ts` | Passou | contas desta auditoria |
| T-07 | **Cenário 3:** repetição não suportada. Ritornelo sem casas e três casas caem em "não reconhecida", com leitura em ordem e aviso | testes do conversor | Passou (pelos testes); ver MUS-001 e MUS-002 para os buracos | `main.rs:3266-3294`, `3616-3629` |
| T-08 | Pausa agendada a 60 bpm e retomada a 120 bpm | Node | Falhou (1 s em vez de 2 s) | MUS-006 |
| T-09 | `temFinal` com nomes trocados: o TS aceita (`true`), e o Rust recusa antes (`hinario.rs:195-209`) | Node + leitura | Passou (a defesa fica no Rust) | contas desta auditoria |
| T-10 | Transposição de ±6 semitons: `midi + transposicao` (`sintetizador.ts:220,231`) e `frequencia = 440·2^((m−69)/12)` (`:22`). Cobre as 12 classes de nota (−6 e +6 são a mesma classe, uma oitava de diferença) | leitura | Passou | `reproducao.svelte.ts:43`, `Player.svelte:137-138` |
| T-11 | Durações: ponto (`base × (2 − 0,5^pontos)`), pausa de compasso, anacruse (`len`), tônica pela armadura (`tonica_pc`, `NOMES_MAIOR`/`NOMES_MENOR` de −7 a +7) | leitura + testes do conversor | Passou | `main.rs:135-143`, `1567-1621`, `3763-3790` |
| T-12 | Índice dos compassos: a passada do final pula a 1ª casa e mantém o índice escrito; a introdução inclui o compasso do `*` | `tests/compassos.test.ts`, `main.rs:3570-3612` | Passou | T-01, T-03 |

## Comparação entre as regras documentadas e os testes (checklist 8)

- Uma vez por estrofe, no máximo 8, no mínimo 2 com final, final só na última (`FORMATO.md:50-52`): coberto em `vezes.test.ts:40-58`.
- Pausa de 2 s e ordem introdução → vezes (`FORMATO.md:53,63-64`): coberta em `vezes.test.ts:79-130`, mas **sem** o caso da troca de andamento (MUS-006).
- Introdução só com as mesmas vozes e alguma nota: coberta (`vezes.test.ts:67-77`). Para o final, a regra "alguma nota" não existe nem é testada (MUS-007).
- Compassos: régua por passada, índice escrito, último aceso na pausa (`FORMATO.md:181-198`): cobertos em `compassos.test.ts`.
- "Outras estruturas... o conversor avisa" (`FORMATO.md:80-81`): coberto só quando **não** há plano. Faltam o plano com marcas extras (MUS-002) e o final descartado (MUS-001).

## Testes não executados e limitações

- **Ouvir o resultado em aparelho Android** (cenários 1 e 2, troca de andamento na pausa): sem aparelho. Os testes no Node não provam o som nem o relógio no Android.
- **`cargo test` com as partituras fictícias de MUS-002, MUS-003 e MUS-004:** a rodada proíbe build, e criar fixture é alterar o repositório. Ficaram descritas como regressões sugeridas.
- **Formato da tercina do MuseScore 2.06 (MUS-005):** não há `.mscx` 2.06 no repositório, e não se pode trazer partitura real.
- **Frequência nos hinos reais** (voz em pausa numa pauta dupla, ligadura entrando na 1ª casa, compasso composto): exige o conteúdo real, fora do repositório.
- **e2e:** proibido nesta rodada.

## Riscos a verificar

- **Casa de volta no MuseScore 3/4** (`<Spanner type="Volta">` com `next`/`prev`, sem `endSpanner`): `registrar_marcas` (`main.rs:1072-1085`) só fecha a casa por `endSpanner`, então o padrão do 457 escrito no MS3 cairia em "não reconhecida". A degradação é segura (há aviso). Verificar se algum arquivo do hinário não é 2.06. Persona 11.
- **D.C./D.S. escritos como texto de pauta** (e não como `<Jump>`) não disparam aviso nenhum: o hino é lido uma vez, em ordem, em silêncio (`main.rs:1413-1422`). Verificar nos `.mscx` reais. Persona 11.
- **Fermatas e mudanças de andamento** no meio da peça são ignoradas: só o primeiro `<Tempo>` vale (`main.rs:277`) e não há tratamento de `Fermata`. O som sai metronômico; decidir com o responsável se isso é aceitável. Personas 07 e 08.
- **Mais de 8 estrofes:** `totalDeVezes` corta em 8 (`vezes.ts:31`) sem aviso na interface. Num hino com final, o final cairia na 8ª vez e as estrofes 9+ nunca acenderiam. O limite está documentado, mas o corte silencioso não. Verificar se existe hino assim. Persona 09.
- **Notas iguais em vozes diferentes da mesma pauta** são fundidas (`main.rs:427`) e o cruzamento de vozes troca as notas de voz. Isso está documentado como aproximação (`README.md:78-79`); fica como limitação, não como defeito. Persona 11.

## Plano de regressão

1. Conversor: as partituras fictícias de MUS-001 a MUS-004 (final descartado, plano com `Jump` ou ritornelo extra, voz em pausa, ligadura que entra na 1ª casa) com as saídas esperadas descritas em cada achado.
2. Front-end: o intervalo entre as partes depois de trocar o andamento na pausa (MUS-006); andamento fora do limite e final sem notas (MUS-007).
3. Android real: tocar "o hino todo" de um hino com introdução e final, conferir o destaque da parte e do compasso e trocar o andamento com o hino pausado.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 11 (MUS-001 a MUS-005 e MUS-009), 07 (MUS-006 e MUS-007), 03 (efeito de MUS-003 no treino por naipe), 09 (o bloco "Final." órfão de MUS-001 e o corte em 8 estrofes), 20 (MUS-010), 22 e 16 (unidade do andamento, MUS-008).
- **Pendências do responsável:** confirmar o formato das tercinas do 2.06; dizer se há hinos com voz em pausa numa pauta "Parte I e II", em compasso composto ou com D.C./D.S. em texto; decidir a unidade do andamento.
- **Recomendação de aceite:** aceite com condições. A semântica no app está certa para os dados declarados; as condições são MUS-001, MUS-002 e MUS-003 no conversor antes de gerar o próximo pacote do hinário.

## Testes não executados

- Escuta e cronometragem no Android (cenários 1 e 2 e MUS-006): falta aparelho.
- `cargo test` com novas fixtures fictícias (MUS-002, MUS-003, MUS-004) e conversão de um `.mscx` 2.06 com tercina (MUS-005): falta autorização para criar arquivos e rodar build, e não há amostra 2.06 no repositório.
- Medir a frequência dos casos nos hinos reais: o conteúdo real está fora do repositório.
- e2e: proibido nesta rodada.

## Para o coordenador (00)

**As 5 coisas mais importantes**

1. **MUS-001 (P2):** com o final descartado, o hino nunca toca o trecho final, termina na 1ª casa e mostra um bloco "Final." sem música. O teste do conversor fixa esse comportamento.
2. **MUS-002 (P2):** padrão do 457 junto de outro ritornelo ou de um `Jump` é aceito sem aviso, contra o que o `FORMATO.md` promete.
3. **MUS-003 (P2):** a voz em pausa numa pauta dupla recebe as notas da outra (o "uníssono" presumido), o que afeta o treino por naipe.
4. **MUS-004 (P2):** a ligadura cortada na passada do final fica pendente e engole a próxima ligadura da mesma altura: uma nota some na última vez.
5. Para os dados declarados, **a estrutura tocada está certa**: vezes, final, introdução, pausas, destaque da parte, régua e índice dos compassos e transposição de ±6. A única exceção no app é a pausa depois de trocar o andamento na pausa (MUS-006, P3).

**Possível duplicação:** MUS-001 a MUS-005 e MUS-009 estão no conversor e podem aparecer também no relatório da **11**: consolidar sob a 11 como dona técnica, com a regra musical daqui. MUS-006 e MUS-007 podem duplicar com a **07** (reprodução). MUS-010 pode duplicar com a **20**.

**Tratar primeiro:** MUS-001 e MUS-002 juntos (os dois mexem em `plano_passadas` e no caminho de degradação, uma correção pequena), depois MUS-003, antes de gerar o próximo pacote do hinário. MUS-005 só depois de conferir um `.mscx` 2.06 real.
