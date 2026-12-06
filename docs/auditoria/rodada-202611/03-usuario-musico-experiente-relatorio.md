# Relatório da persona 03: músico experiente

## Identificação

- **Persona / auditor:** 03, músico experiente (leitura de partitura, quatro vozes, ensaio por naipe, instrumento de sopro que transpõe)
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6), cópia em `/home/eduardo/Development/BibliotecaMusical-auditoria`
- **Data:** 2026-11-26
- **Plataformas:** nenhuma executada. Revisão estática do código; sem aparelho Android e sem Chrome.
- **Artefatos analisados:** `src/lib/Player.svelte`, `reproducao.svelte.ts`, `vezes.ts`, `rotulo-vez.ts`, `instrumentos.ts`, `sintetizador.ts`, `preferencias.ts`, `Afinador.svelte`, `QualNota.svelte`, `afinador.ts`, `detector.ts`, `escuta.ts`, `suavizador.ts`, `tom.ts`, `afinadorPrefs.ts`, `notacao.ts`, `metronomo.ts`, `metronomo.svelte.ts`, `Metronomo.svelte`, `contexto.ts`, `gravador.ts`, `ruido.ts`, `filtroDeRuido.ts`, `Gravador.svelte`, `gravacaoEmCurso.svelte.ts`, `i18n/pt.ts` (e as listas em `en.ts`/`es.ts`); `docs/roadmap-ideas.md`, `docs/roadmap-pendencias.md`, `docs/apk-de-teste.md`, `docs/archive/ideia-detectar-nota-tocada.md`, `docs/archive/ideia-gravacao-com-contexto.md`; `evidencias/vitest.txt`.
- **Ambiente e pré-requisitos:** só leitura. Nenhum teste foi executado por mim; cito `evidencias/vitest.txt` (40 arquivos, 550 testes, todos passando neste commit).

### Caminhos do perfil (escrito para a 0.3.0)

| Caminho do perfil | Situação em `2260eac` |
|---|---|
| `docs/FORMATO.md` | existe |
| `src/lib/Player.svelte` | existe |
| `src/lib/vezes.ts` | existe |
| `src/lib/instrumentos.ts` | existe (só os sintetizados; os gravados estão em `realista.ts`) |
| `src/lib/partitura.ts` | existe |
| `src/lib/reproducao.svelte.ts` | existe |
| `docs/teste-de-uso.md` | existe |

Áreas novas desde a 0.3.0 que entraram no escopo: afinador (tom de referência, "Qual nota é essa?", transposição por instrumento, lista por tom, suavização), metrônomo (simples e compostos, pêndulo) e gravador (filtro de ruído, contexto, gravar com o hino no fone).

## Escopo e método

- **Dentro do escopo:** fluxo de estudo por naipe (isolar voz, volumes, instrumento por voz, andamento, transposição, vezes, introdução, final), terminologia, afinador, metrônomo e gravador **do ponto de vista de quem toca**.
- **Fora do escopo:** motor de áudio e corridas (07), timbres e volume (08), estrutura musical e conversor (06, 11), karaokê (09), partitura SVG (10). Cito os IDs deles quando tocam o meu fluxo.
- **Método:** revisão estática com cadeia `arquivo:linha`. O que só um aparelho prova fica como `Risco a verificar`.
- **Dados usados:** nenhum conteúdo de terceiros; só o código e as fixtures fictícias do repositório.

## Resumo executivo

- **Veredito:** Aceite com condições. A base musical está certa: a transposição desloca todas as vozes por igual e mantém os intervalos (`sintetizador.ts:220,231`), o andamento muda o tempo sem mexer na altura, a pausa entre as partes e a nomenclatura ("Introdução", "Primeira vez", "· final", "Soprano/Contralto/Tenor/Baixo") são as de um músico, e a tabela de transposição do afinador está correta para as classes de altura. Os problemas estão nas ferramentas de apoio: o metrônomo não soa compasso composto como composto, o gravador não deixa ler a partitura enquanto grava junto com o hino, e o filtro de ruído grava por cima do original sem avisar que é feito para fala.
- **Achados P0:** 0 | **P1:** 0 | **P2:** 3 | **P3:** 5
- **Riscos não verificados:** 6 (ver "Riscos a verificar")
- **Bloqueadores de publicação:** nenhum da minha área.

## Achados

### [P2] Compasso composto soa como simples: só o 1º clique é acentuado, e o andamento máximo corta o tempo pontuado em 80

- **ID:** MET-001
- **Status:** Confirmado
- **Confiança:** Alta. O acento depende só de `indice === 0`; não há outro caminho no código.
- **Ambiente:** `2260eac`, qualquer plataforma (lógica pura).
- **Evidência:**
  - `src/lib/metronomo.ts:316`: `const perfil = c.indice === 0 ? CLIQUE_FORTE : CLIQUE_FRACO;` (em 6, 9 e 12 os cliques 4, 7 e 10 saem fracos, iguais aos outros).
  - `src/lib/Metronomo.svelte:120`: só a bolinha `i === 0` é `forte`; as 12 marcas de um 12/8 aparecem iguais, sem grupo de 3.
  - `src/lib/Metronomo.svelte:70-74` e `contexto.ts:91,163` reconhecem que o tempo composto é "de 3 em 3" e calculam `bpm/3` "por tempo" (`pt.ts:240`), mas isso só aparece no texto da gravação, não no som nem na tela.
  - `src/lib/metronomo.ts:11`: `BPM_MAX = 240` vale por **clique** (colcheia). Um 6/8 com semínima pontuada acima de 80 não pode ser marcado.
  - `src/lib/i18n/pt.ts:435`: o andamento aparece como "N bpm", sem dizer que no composto é por colcheia.
- **Pré-condições:** aba Metrônomo.
- **Passos:** 1. Escolher "Compostos · 6". 2. Iniciar a 180. 3. Ouvir e olhar as marcas.
- **Esperado:** em 6/8, acento forte no 1 e acento secundário no 4 (em 9/8 no 4 e no 7; em 12/8 no 4, 7 e 10), com as marcas agrupadas de 3 em 3. O músico precisa sentir 2 tempos, não 6.
- **Observado:** pela leitura do código, um forte e cinco fracos iguais. Soa como um "6 por 4" rápido. Os grupos "Simples" e "Compostos" da tela não mudam o resultado.
- **Impacto:** erro musical localizado. Quem estuda um hino em compasso composto conta errado ou desiste do clique. Em 12/8, contar 12 cliques iguais é impraticável.
- **Recomendação:** nos compostos, tocar um acento intermediário no início de cada grupo de 3 (`indice % 3 === 0`) e agrupar as marcas, e mostrar o andamento também por tempo pontuado.
- **Regressão sugerida:** teste em `tests/metronomo.test.ts` que confira o perfil do clique por índice em 6, 9 e 12; teste de ouvido no aparelho.
- **Responsável sugerido:** desenvolvimento do metrônomo; apoio de 06 (unidade do andamento, 06 P3 "andamento sempre em semínimas").

### [P2] Gravar tocando junto com o hino impede ler a partitura: abrir o hino para e guarda a gravação

- **ID:** GRV-001
- **Status:** Confirmado
- **Confiança:** Alta. O comportamento está escrito e comentado no código.
- **Ambiente:** `2260eac`; o efeito real no Android (serviço em primeiro plano) não foi testado.
- **Evidência:**
  - `src/lib/Gravador.svelte:603-614`: no `onDestroy` da tela inicial, `if (estavaGravando) void pararEGuardarAoSair();`.
  - `src/lib/Gravador.svelte:563` (comentário): "A tela inicial se foi (a pessoa abriu um hino) com a gravação seguindo em outra aba: para, GUARDA o que foi gravado".
  - `docs/apk-de-teste.md:166` (pacote 054): "abrir um hino com a gravação em curso **para e guarda** a gravação".
  - O contexto "gravar com o hino no fone" existe (`contexto.ts:62-80`, I-38), mas o hino só pode tocar pelo miniplayer, fora da tela que mostra a partitura e a letra.
- **Pré-condições:** fone conectado; hino com partitura instalada.
- **Passos:** 1. Tocar um hino com só o naipe dos outros (ex.: soprano mudo). 2. Voltar à tela inicial, aba Gravador, Gravar. 3. Abrir a tela do hino para ler a própria parte.
- **Esperado:** o músico grava a própria voz por cima do acompanhamento, lendo a partitura, e manda ao professor. É o uso que o I-38 descreve (`roadmap-ideas.md:658`).
- **Observado:** pelo código, ao abrir o hino a gravação termina. Para seguir gravando, é preciso tocar de cor ou com a partitura em papel.
- **Impacto:** o fluxo central de estudo com gravação (tocar junto e se ouvir depois) fica cortado no ponto em que mais importa. Há contorno (partitura impressa), mas ele tira o sentido de a partitura estar no app.
- **Recomendação:** manter a gravação viva ao abrir a tela do hino, com o aviso "● Gravando · Parar" que já existe nas outras abas, como já acontece com a troca de abas (`Gravador.svelte:519-523`).
- **Regressão sugerida:** cenário e2e: gravar, abrir um hino, voltar e conferir que a gravação continua e é guardada inteira; teste no Android com a tela do hino aberta por mais de 1 minuto.
- **Responsável sugerido:** desenvolvimento do gravador; apoio de 20 (GRV ciclo de vida, 20 P3 "ciclo de vida da gravação dentro de `Gravador.svelte`") e 18.

### [P2] O filtro de ruído é feito para fala, grava por cima do original e não avisa quem grava instrumento

- **ID:** GRV-002
- **Status:** Provável (o dano ao som de instrumento é previsto pelo próprio projeto, mas só um teste no aparelho o mede)
- **Confiança:** Média. A parte destrutiva é certa pelo código; o tamanho do dano não.
- **Ambiente:** `2260eac`; RNNoise e GTCRN por AudioWorklet.
- **Evidência:**
  - `docs/roadmap-ideas.md:362`: "Esses filtros foram feitos para **fala** e tratam som contínuo e estável como ruído. **Notas longas de instrumento** (órgão, violino, flauta) e vozes em coro podem sair **apagadas ou 'aguadas'**. Por isso: desligado por padrão, rótulo claro, e, se possível, ouvir antes e depois. O **medidor** deve continuar lendo o sinal **original**".
  - `src/lib/filtroDeRuido.ts:8`: desligado por padrão (atende a primeira condição).
  - `src/lib/i18n/pt.ts:217-225`: os rótulos são "Desligado / Baixo / Médio / Alto" e o nome técnico; nada diz "para voz falada" nem avisa sobre instrumento (não atende o "rótulo claro").
  - `src/lib/gravador.ts:196-201`: com filtro neural, o `MediaRecorder` grava **só** a saída do filtro; o original não é guardado (não há "ouvir antes e depois").
  - `src/lib/gravador.ts:238`: "O medidor passa a ler a saída do filtro", o contrário do que pede `roadmap-ideas.md:362`.
  - `docs/roadmap-pendencias.md:153`: o teste "com voz e com instrumento" ainda está pendente.
- **Pré-condições:** filtro "Médio" ou "Alto" escolhido (a escolha é lembrada para as próximas gravações).
- **Passos:** 1. Escolher "Alto". 2. Gravar uma nota longa de trompete ou de órgão. 3. Ouvir.
- **Esperado:** quem grava instrumento sabe que o filtro pode apagar notas longas e pode recuperar o som original.
- **Observado:** a verificar no aparelho. O rótulo "Alto" sugere "mais limpo", e a escolha fica salva: a próxima gravação de instrumento sai filtrada sem aviso.
- **Impacto:** gravação de estudo com o timbre deformado, sem como recuperar. Quem manda ao professor pode ser corrigido por um defeito do filtro.
- **Recomendação:** dizer no rótulo ou na linha técnica que os filtros Médio e Alto são para voz falada e podem abafar notas longas de instrumento.
- **Regressão sugerida:** teste de texto i18n nos três idiomas; no aparelho, gravar nota longa de instrumento com cada filtro e comparar.
- **Responsável sugerido:** desenvolvimento do gravador; apoio de 08 (som) e 16 (textos).

### [P3] "Outra nota" do afinador toca sempre em som real, mesmo com "Meu instrumento" em Si♭, Mi♭ ou Fá

- **ID:** AFN-001
- **Status:** Confirmado (o comportamento); a confusão é `Provável`
- **Confiança:** Alta para o código, Média para o impacto.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/Afinador.svelte:78-80,126`: `freqNota = frequenciaDe(midiDe(classe, oitava), LA_PADRAO)` e o nome `nomeDaNota(classe…)`, sem olhar o instrumento.
  - `src/lib/QualNota.svelte:43,139-141`: a transposição (`DESLOCAMENTO_ESCRITO`) só vale dentro do cartão "Qual nota é essa?".
  - A preferência "Meu instrumento" (`afinadorPrefs.ts:203`) fica guardada, mas só esse cartão a usa.
- **Passos:** 1. Em "Qual nota é essa?", escolher Si♭ (trompete). 2. Em "Outra nota", escolher Dó e tocar.
- **Esperado:** ou o Dó escrito do trompete (Si♭ real), ou um aviso "som real (concerto)".
- **Observado:** soa o Dó real (Ré escrito para o trompete), e a tela não diz que é som real.
- **Impacto:** o mesmo aparelho fala duas línguas na mesma aba. O músico de sopro que pede "a minha nota" ouve outra, a um tom de distância.
- **Recomendação:** marcar "Outra nota" como "som real (concerto)" quando o instrumento escolhido transpõe.
- **Regressão sugerida:** teste de componente que confira o rótulo com cada tom escolhido.
- **Responsável sugerido:** desenvolvimento do afinador; apoio de 04 (UX).

### [P3] Salto de sétima menor ou maior no "Qual nota é essa?" é tratado como erro de oitava e mostra a nota antiga como viva

- **ID:** AFN-002
- **Status:** Confirmado (lógica); o efeito percebido é `Risco a verificar`
- **Confiança:** Média. A conta é determinística; o atraso real depende do aparelho.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/detector.ts:271` (`SALTO_DE_OITAVA_CENTS = 1000`) e `:105`: `Math.abs(centsEntre(f, m)) < SALTO_DE_OITAVA_CENTS`. Uma sétima menor afinada mede exatamente 1000 cents e já cai no filtro; sétima maior e oitava também.
  - `src/lib/detector.ts:274` (`CONFIRMAR_SALTO = 5`) com leitura a cada 50 ms (`escuta.ts:5`): pelo menos ~250 ms de atraso, mais a mediana de 200 ms.
  - `src/lib/detector.ts:92`: durante esse tempo devolve `tipo: "nota"` com a leitura **anterior**, sem esmaecer.
- **Passos:** 1. Ouvir. 2. Tocar Sol4 e emendar Fá5 (ou um salto de oitava num exercício de ligadura de lábio).
- **Esperado:** a nota nova aparece em ~200 ms, como num passo menor; o filtro de oitava só pega erros de um quadro (que são de 1200 cents).
- **Observado:** pela conta, a nota antiga fica na tela, viva, por pelo menos ~250 ms a mais.
- **Impacto:** pequeno para afinar nota sustentada; incomoda em arpejos e ligaduras de lábio de metais.
- **Recomendação:** subir o limite para perto da oitava (por exemplo 1150 cents), já que o erro do MPM é de oitava.
- **Regressão sugerida:** caso em `tests/detector.test.ts` com salto de sétima menor que deve valer no quadro seguinte.
- **Responsável sugerido:** desenvolvimento do afinador.

### [P3] A lista de instrumentos por tom não cobre todos os que transpõem: falta tom de Lá (oboé d'amore) e a tuba em Mi♭

- **ID:** AFN-003
- **Status:** Risco a verificar (depende da lista de instrumentos que o responsável quer atender)
- **Confiança:** Baixa. A lista atual está certa no que tem; a falta só pesa se esses instrumentos forem usados.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/afinador.ts:87`: `DESLOCAMENTO_ESCRITO = { concerto: 0, si_bemol: 2, mi_bemol: 9, fa: 7 }` (só quatro tons).
  - `src/lib/i18n/pt.ts:191-194`: a tuba em clave de sol aparece só em Si♭; não há tom de Lá (oboé d'amore, clarinete em Lá) nem requinta em Mi♭.
  - Os valores atuais conferem: Si♭ +2, Mi♭ +9, Fá +7 (classes de altura); esconder a oitava no instrumento que transpõe (`QualNota.svelte:133-135`) evita o erro de oitava do sax tenor e do barítono.
- **Esperado:** quem toca um desses instrumentos acha o seu tom.
- **Observado:** a verificar com o responsável quais instrumentos as orquestras atendidas usam.
- **Impacto:** quem toca oboé d'amore lê errado por uma terça menor se escolher "Dó".
- **Recomendação:** confirmar com o responsável a lista de instrumentos e, se o oboé d'amore entrar, acrescentar o tom de Lá (+3).
- **Regressão sugerida:** teste de `notaEscrita` para cada tom.
- **Responsável sugerido:** responsável do produto (01); apoio de 06.

### [P3] Voltar a um hino já aberto na sessão mostra a mistura antiga de vozes e a grava como padrão para os outros hinos

- **ID:** NAI-001
- **Status:** Confirmado (pelo código)
- **Confiança:** Média. A sequência é clara pelo código; a reação do músico não foi observada.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/lib/reproducao.svelte.ts:114-127`: `config(hino)` guarda a mistura por hino na memória (`configs`) e só lê as preferências por nome de voz (`lerVoz`) na primeira vez.
  - `src/lib/Player.svelte:41-48`: um `$effect` grava a mistura do hino aberto como preferência global por nome de voz (`salvarVozes`) já ao montar.
- **Passos:** 1. Hino 5: deixar só o contralto (silenciar S, T, B). 2. Hino 10 (herda só o contralto): trocar para só o tenor. 3. Voltar ao hino 5. 4. Abrir o hino 20.
- **Esperado:** uma regra só: ou a mistura é de cada hino, ou é a última escolhida.
- **Observado:** no passo 3 o hino 5 volta com só o contralto, e essa mistura volta a ser o padrão: o hino 20 abre com só o contralto, e não com o tenor escolhido por último.
- **Impacto:** o músico que alterna naipes entre hinos acha a voz errada ligada e precisa conferir o cartão "Vozes" a cada hino.
- **Recomendação:** decidir uma regra e aplicar só ela: por exemplo, ler as preferências salvas também ao reabrir um hino ainda não tocado na sessão.
- **Regressão sugerida:** teste do store (quando os runes forem testáveis, ver 19 e 20) com a sequência acima.
- **Responsável sugerido:** desenvolvimento do player; apoio de 07 e 01 (01 P3 "solo exige silenciar uma a uma").

### [P3] A tonalidade do hino na tela não acompanha a transposição

- **ID:** NAI-002
- **Status:** Confirmado
- **Confiança:** Alta.
- **Ambiente:** `2260eac`.
- **Evidência:**
  - `src/routes/hino/[numero]/+page.svelte:51`: mostra `hino.tonalidade` sem somar `cfg.transposicao`.
  - `src/lib/Player.svelte:154-156`: o resumo do cartão diz só "+2 semitons".
  - O contexto da gravação já mostra tom e transposição separados (`contexto.ts:176-180`), o que é correto ali.
- **Passos:** 1. Hino em Sol maior. 2. Transpor +2. 3. Olhar o título.
- **Esperado:** "Sol maior (soando em Lá maior)" ou equivalente.
- **Observado:** "Sol maior" e, no cartão, "+2 semitons".
- **Impacto:** o músico precisa fazer a conta para saber em que tom vai tocar ou cantar junto; a partitura (no tom original) e o som divergem sem aviso.
- **Recomendação:** quando a transposição não é zero, mostrar ao lado da tonalidade o tom que soa.
- **Regressão sugerida:** teste puro de "tonalidade + semitons" com a grafia de `notacao.ts`.
- **Responsável sugerido:** desenvolvimento do player; apoio de 06 e 10.

## Respostas às perguntas da persona

- **Um músico reconhece a estrutura reproduzida?** Sim, com as ressalvas de 06 (final descartado, 06 P2) e 11 (quiálteras do MuseScore 2, 11 P1). Introdução, vezes, pausa de 2 s e final têm nomes e ordem de músico (`pt.ts:482-505`, `vezes.ts`).
- **O resultado é musicalmente utilizável?** Para ouvir e estudar o naipe, sim: transposição mantém os intervalos, andamento não muda a altura, cada voz tem volume e mudo. Limites: não há laço de um trecho (planejado como I-16, `roadmap-ideas.md:21`), andamento, tom e instrumento só mudam com o hino pausado (`Player.svelte:34`, `pt.ts:442-443`), e os gravados cortam notas longas no andamento lento (08 P2), justamente o cenário de estudo lento.

## Checklist do perfil

| Item | Resultado |
|---|---|
| 1. Isolar e reativar vozes sem perder volumes | Volume e mudo são separados (`Player.svelte:287-310`); reativar mantém o volume. Ver NAI-001 e 08 P2 (mudo durante o início). |
| 2. Instrumento por voz | Lista por faixa (`instrumentos.ts:56-61`); padrão é órgão em todas (pouca distinção, domínio de 08). |
| 3. Partes, final e hino todo | Ver 06 e 11. |
| 4. Transposição e andamento | Correto: o mesmo deslocamento em todas as vozes (`sintetizador.ts:220,231`); andamento só escala o tempo. Ver NAI-002. |
| 5. Introdução para cada vez com pausa | Correto no código; 06 P3 e 07 P3 sobre a pausa depois de mudar o andamento. |
| 6. Nomenclatura | Coerente nos três idiomas para "vez", "Intro", "final" e vozes. |
| 7. Sintetizado e gravado no estudo | Ver 08 P2 (notas longas) e 07 P3 (erro falso ao parar durante a carga). |
| 8. Dados opcionais sem falsa expectativa | Gravados só aparecem se instalados (`Player.svelte:90`); ver 01 P3 sobre a partitura sem hinário. |

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Leitura da lógica do acento do metrônomo | estático | Falhou (MET-001) | `metronomo.ts:316` |
| T-02 | Leitura do ciclo de vida do gravador ao abrir um hino | estático | Falhou (GRV-001) | `Gravador.svelte:603-614` |
| T-03 | Conferência da tabela de transposição (Si♭, Mi♭, Fá) | estático | Passou | `afinador.ts:87`, `pt.ts:191-194` |
| T-04 | Transposição igual em todas as vozes | estático | Passou | `sintetizador.ts:220,231` |
| T-05 | Suíte Vitest do commit | rodada pela coordenação | Passou (550/550) | `evidencias/vitest.txt` |
| T-06 | Tocar, gravar e afinar num aparelho | Android | Não executado | sem aparelho |

## Testes não executados

- Todo teste em Android: precisão do "Qual nota é essa?" com trompete, trombone pedal, tuba, voz com vibrato e órgão (o detector só foi testado com som sintético, `apk-de-teste.md:130`); metrônomo com tela bloqueada e no fone Bluetooth; gravação com serviço em primeiro plano; filtros de ruído com instrumento.
- Escuta comparativa sintetizado x gravado no estudo de naipe e no andamento mínimo (40).
- Nenhum `npx vitest run` adicional: a suíte de `evidencias/` cobre o que existe, e os achados acima não têm teste a rodar.

## Riscos a verificar

- **Clareza mínima 0,9** (`detector.ts:264`) pode descartar voz com vibrato e metais graves: o afinador fica em "—". Verificar no aparelho com os instrumentos de `archive/ideia-detectar-nota-tocada.md:132`. Persona 08.
- **Faixa de 30 a 2100 Hz** (`detector.ts:261-262`) exclui as notas de violino acima de Dó7; pouco uso nos hinos. Verificar com o responsável.
- **Fone Bluetooth e metrônomo:** o pêndulo desconta `outputLatency` (`metronomo.ts:145-148`); se o aparelho informar mal, o pêndulo e o clique se separam. Personas 18 e 17.
- **Metrônomo com a tela bloqueada** (janela de 2 s, `metronomo.ts:24`, e serviço Kotlin): só o aparelho prova. Persona 18.
- **Tom de referência no Android:** o `TomSustentado` tem contexto próprio (`tom.ts:41`); conferir que a frequência sai exata (a sonda só existe em DEV, `tom.ts:59`).
- **"Até parar" do tom fixo no Lá 440** (`afinador.ts:5`): sem calibração (442 etc.). Só é problema se algum grupo atendido afina diferente; confirmar com o responsável.

## Plano de regressão

1. Metrônomo em 6, 9 e 12 com acento a cada 3 cliques (teste unitário + ouvido).
2. Gravar, abrir um hino, voltar: gravação inteira e contínua (e2e + Android).
3. Gravar nota longa de instrumento com cada filtro e comparar com sem filtro (Android).
4. Detector: salto de sétima menor reconhecido no quadro seguinte (Vitest).
5. Sequência de três hinos com mistura de vozes diferente (teste do store).

## Encaminhamentos e decisão

- **Outras personas a envolver:** 06 (unidade do andamento), 08 (gravados no andamento lento), 18 (tela bloqueada, serviço), 04 (rótulos do afinador e do filtro), 16 (texto do filtro nos três idiomas).
- **Pendências do responsável:** lista de instrumentos atendidos (AFN-003); regra de mistura de vozes entre hinos (NAI-001); se gravar lendo a partitura é um caso a atender (GRV-001).
- **Recomendação de aceite:** aceite com condições: corrigir MET-001 e GRV-001 antes de divulgar o metrônomo e o gravador a músicos.

## Para o coordenador (00)

**As 5 coisas mais importantes**

1. MET-001 (P2): compasso composto sem acento nos tempos 4, 7 e 10, e teto de 80 por semínima pontuada.
2. GRV-001 (P2): abrir a tela do hino para e guarda a gravação: não dá para gravar lendo a partitura.
3. GRV-002 (P2): filtro de ruído de fala grava por cima do original, sem aviso para instrumento; o medidor lê o sinal filtrado, contra o que o próprio roadmap pede.
4. AFN-001 (P3): "Outra nota" toca em som real mesmo com o instrumento em Si♭/Mi♭/Fá, sem dizer isso.
5. A base musical do player está certa (transposição, andamento, nomes); os riscos maiores do estudo por naipe estão em 06, 08 e 11.

**Possível duplicação**

- NAI-001 encosta em 01 P3 ("solo exige silenciar uma a uma") e em 08 P2 (mudo durante o início): a causa é outra (cache por hino x preferência global).
- MET-001 encosta em 06 P3 ("andamento sempre em semínimas"), que é sobre o player; o meu é sobre o metrônomo.
- GRV-001 encosta em 20 P3 (ciclo de vida da gravação dentro de `Gravador.svelte`); a parte de arquitetura é deles, o efeito no músico é meu.

**Tratar primeiro:** MET-001 (correção pequena e localizada em `metronomo.ts:316` e `Metronomo.svelte:120`) e o rótulo de GRV-002 (só texto); depois GRV-001, que exige mexer no ciclo de vida do gravador.
