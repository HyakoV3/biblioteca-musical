# Relatório 02: músico iniciante (descoberta e aprendizado do app)

## Identificação

- **Persona / auditor:** 02, músico iniciante (inspeção heurística, sem participante real)
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** nenhuma executada. Leitura do código e dos textos da interface (`src/lib/i18n/pt.ts`).
- **Artefatos analisados:** `src/routes/+page.svelte`, `src/routes/hino/[numero]/+page.svelte`, `src/lib/Player.svelte`, `src/lib/Miniplayer.svelte`, `src/lib/Abas.svelte`, `src/lib/AndamentoDoTopo.svelte`, `src/lib/ControleAndamento.svelte`, `src/lib/Passo.svelte`, `src/lib/Cartao.svelte`, `src/lib/Busca.svelte`, `src/lib/rotulo-vez.ts`, `src/lib/vezes.ts`, `src/lib/reproducao.svelte.ts` (só `alternar`), `src/lib/preferencias.ts` (cartões), `src/lib/i18n/pt.ts`, `docs/teste-de-uso.md`, relatórios da onda 1 (01, 06 a 15, 19 a 21).
- **Ambiente e pré-requisitos:** sem aparelho, sem emulador, sem participante. Tudo o que depende de uma pessoa entender ou não um rótulo fica como `Risco a verificar` ou `Provável`.

### Caminhos do perfil (escrito para a 0.3.0) conferidos

| Caminho | Existe em `2260eac`? |
|---|---|
| `docs/teste-de-uso.md` | Sim (22 tarefas, já cobre afinador, gravador e metrônomo) |
| `src/routes/+page.svelte` | Sim (agora com abas Hinos, Afinador, Gravador, Metrônomo) |
| `src/routes/hino/[numero]/+page.svelte` | Sim |
| `src/lib/Player.svelte` | Sim |
| `src/lib/Miniplayer.svelte` | Sim |
| `src/lib/Abas.svelte` | Sim |

## Escopo e método

- **Dentro do escopo:** as tarefas do checklist do perfil e os três cenários prioritários, simulados passo a passo pelo código: achar hino por número e por título, achar a letra e as estrofes, tocar, pausar e continuar, achar o miniplayer, isolar o tenor, reduzir o andamento e entender andamento × tom, achar introdução e final.
- **Fora do escopo:** correção musical do que toca (06, 07, 08), leitor de tela (05), navegação e estados (04), afinador, gravador e metrônomo além da descoberta da aba (16, 17).
- **Método:** revisão estática e avaliação heurística (visibilidade do estado, correspondência com a linguagem do usuário, consistência, prevenção de erro). **Não é teste com pessoas.** Estudo com músicos exige consentimento e o protocolo de `docs/teste-de-uso.md`.
- **Dados usados:** nenhum conteúdo de hinário. Só os textos da interface e o código.

## Resumo executivo

- **Veredito:** Aceite com condições. Os fluxos básicos (achar por número, abrir, tocar, ler a letra, achar o miniplayer) são descobríveis pelo código: a busca aceita número, título sem acento, autoria e verso; Enter no número abre o hino; o hino abre direto na aba Ouvir; o cartão Vozes vem aberto; o miniplayer aparece fora do painel Ouvir e leva de volta ao hino. As travas estão nos passos de estudo: o tom mostrado não acompanha a transposição, o nome das partes ("1ª", bandeira) não bate com o da letra ("Estrofe 1"), mudar o andamento pede pausar antes, e o botão principal não muda de rótulo quando passa a pausar.
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 6
- **Riscos não verificados:** 5 (listados em "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum da minha área.

### Respostas às perguntas do perfil

**O que o músico não encontra em 60 segundos (previsão heurística, a confirmar com pessoas):**

1. Ouvir só o tenor: três toques em ícones de alto-falante, sem ação "só esta voz" (já registrado como REQ-007 pela 01; não repito).
2. Ouvir uma única estrofe: os botões mostram "Intro", "1ª", "2ª", "3ª" e uma bandeira, sem título visível. A letra fala em "Estrofe 1" (INI-003).
3. Deixar mais devagar com o hino tocando: os controles estão desabilitados e é preciso pausar antes (INI-004).
4. O tom em que o hino está soando depois de transpor: não aparece em lugar nenhum (INI-001).
5. O karaokê e o "manter a tela ligada": só ícones no topo, sem nome visível (INI-006).

**Qual rótulo induz uma ação diferente da esperada:**

- "Tocar o hino todo": tocando, o mesmo botão pausa; pausado, continua do meio (INI-002).
- "Tonalidade: …" no cabeçalho: continua mostrando o tom original depois da transposição (INI-001).
- "Continuar de onde parou": abre o hino do começo (REQ-005, da 01; não repito).

## Achados

### [P2] Depois de transpor, o cabeçalho continua mostrando a tonalidade original, e o app não diz em que tom o hino está soando

- **ID:** INI-001
- **Status:** Confirmado (o tom exibido não muda). A confusão do iniciante é `Provável`.
- **Confiança:** Alta para o comportamento (leitura direta do código). Média para o impacto.
- **Ambiente:** `2260eac`, qualquer plataforma
- **Evidência:**
  - `src/routes/hino/[numero]/+page.svelte:48-55`: o subtítulo é `t("hino.tonalidade", { tom: nomeDaTonalidade(hino.tonalidade, …) })`, com `hino.tonalidade` fixo do hinário. Não lê `cfg.transposicao`.
  - `src/lib/Player.svelte:262-272`: a transposição mostra só `+2 semitons` (`pt.ts:474-476`). Nenhum lugar da UI chama `nomeDaTonalidade` com a transposição aplicada (busca por `nomeDaTonalidade` em `src/**/*.svelte`: só `+page.svelte:201` e `hino/[numero]/+page.svelte:51`).
  - `src/routes/hino/[numero]/+page.svelte:334`: a `Partitura` não recebe a transposição; a partitura continua no tom original enquanto o áudio soa transposto.
  - Nomenclatura: o cartão se chama "Andamento e Tom" (`pt.ts:464`), o controle dentro dele se chama "Transposição" (`pt.ts:59`), e o valor vem em "semitons". Nenhum texto explica os termos.
- **Pré-condições:** hino com tonalidade declarada e com som.
- **Passos:** 1. Abrir um hino; o cabeçalho diz "Tonalidade: Sol maior" (exemplo). 2. Aba Ouvir → cartão "Andamento e Tom" → Transposição `+` duas vezes. 3. Tocar.
- **Esperado:** o app mostra o tom que está soando (por exemplo "Lá maior (+2)") no cartão e no cabeçalho, ou deixa claro que o cabeçalho é o tom escrito.
- **Observado:** o cartão diz "+2 semitons" e o cabeçalho continua "Tonalidade: Sol maior"; a partitura também.
- **Impacto:** o iniciante que transpõe para cantar ou tocar mais confortável lê um tom errado no topo e na partitura. É informação musical incorreta na tela, num ponto só, com contorno (voltar a 0). Também impede a tarefa do perfil "explicar a diferença entre andamento e tom": o cartão diz "Tom", o controle diz "Transposição" e a unidade é "semitom", sem ligar uma coisa à outra.
- **Recomendação:** mostrar o tom resultante no valor do controle de transposição ("Lá maior · +2 semitons") e no cabeçalho, com o original entre parênteses quando diferente.
- **Regressão sugerida:** teste unitário de uma função "tom transposto" (tonalidade + semitons → nome, nas duas notações e nos três idiomas); tarefa 7 do roteiro com músicos.
- **Responsável sugerido:** 03 (UI do player)
- **Persona(s) de apoio:** 06 (nomes dos tons, enarmonia), 10 (partitura não transposta), 22

### [P3] As partes do hino têm um nome no player ("1ª", bandeira) e outro na letra ("Estrofe 1"), e o final só se distingue por um ícone

- **ID:** INI-003
- **Status:** Confirmado (a diferença de vocabulário e a ausência de rótulo visível). A dificuldade de achar "ouvir uma vez" é `Risco a verificar`.
- **Confiança:** Média. O texto completo existe para o leitor de tela; a dúvida é só de quem enxerga a tela.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/Player.svelte:189-196`: o botão mostra `rotuloCurtoDaVez` ("1ª", `pt.ts:494-501`) ou "Intro" (`pt.ts:503`); o final ganha só o ícone `bandeira` (`Player.svelte:194`).
  - `src/lib/Player.svelte:197`: o nome do grupo, "Tocar só uma parte" (`pt.ts:505`), é só `aria-label`; não há título visível sobre a fileira.
  - `src/lib/Player.svelte:84-88`: o nome completo ("Terceira vez · final", `pt.ts:484,490`) vai só no `aria-label`. Na tela ele aparece apenas no miniplayer (`Miniplayer.svelte:19-23`), que fica oculto enquanto o painel Ouvir está à vista (`Miniplayer.svelte:14`).
  - `src/routes/hino/[numero]/+page.svelte:309`: a letra rotula "Estrofe {n}" (`pt.ts:328`), "Coro" e "Final".
- **Pré-condições:** hino com mais de uma estrofe, ou com introdução.
- **Passos:** 1. Abrir o hino na aba Ouvir. 2. Pedir: "ouça só a segunda estrofe" ou "ouça a última vez, a que termina diferente".
- **Esperado:** a fileira tem um título visível e os botões usam a mesma palavra da letra, com o final escrito ("3ª · final" ou "Estrofe 3 · final").
- **Observado:** uma fileira sem título, com "Intro 1ª 2ª 3ª" e uma bandeira; a palavra "vez" não aparece na tela do player e não há ligação visível com "Estrofe".
- **Impacto:** é o cenário 2 do perfil (ouvir uma vez e depois o hino todo) e o item 6 do checklist. Quem não associa "1ª" a "estrofe" tende a tocar o hino todo e esperar.
- **Recomendação:** pôr um título visível curto sobre a fileira ("Tocar só uma estrofe") e trocar a bandeira por texto ("final") no último botão.
- **Regressão sugerida:** tarefas 8 e 9 do roteiro com músicos; conferir no verificador de traduções que pt, en e es mudaram juntos.
- **Responsável sugerido:** 03
- **Persona(s) de apoio:** 06 (o termo musical certo: "vez", "estrofe", "volta"), 05 (rótulos acessíveis já existem)

### [P3] Para mudar o andamento, o tom ou o instrumento com o hino tocando é preciso pausar antes; os controles ficam apagados

- **ID:** INI-004
- **Status:** Confirmado (a trava). O quanto isso atrapalha o iniciante é `Risco a verificar`.
- **Confiança:** Alta para a trava; Média para o impacto (é uma decisão de projeto, e o motivo aparece escrito).
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/Player.svelte:35`: `editavel = estado !== "tocando"`; `Player.svelte:147-152` (via `ControleAndamento.svelte:147-152`), `:266-267`, `:274`, `:351-355`: botões de andamento, transposição, "Restaurar padrão" e a lista de instrumentos ficam `disabled` tocando.
  - `src/lib/Player.svelte:245-249`: a explicação "Pause ou pare a reprodução para alterar andamento, tom e instrumentos." (`pt.ts:442`) fica no cartão de tocar.
  - `src/lib/AndamentoDoTopo.svelte:94,106`: no topo da aba Letra, o mesmo controle desabilitado com "Pause para alterar o andamento." (`pt.ts:331`), num painel que não tem botão de pausar.
  - `src/lib/Miniplayer.svelte:45-58`: o miniplayer tem pausar, o link para o hino e parar; não tem andamento.
- **Pré-condições:** hino tocando.
- **Passos (cenário 3 do perfil):** 1. Tocar um hino e voltar para a lista. 2. Tocar no título no miniplayer: o hino abre na aba Ouvir (`hino/[numero]/+page.svelte:192-194`). 3. Abrir o cartão "Andamento e Tom" (vem fechado: `preferencias.ts:54`). 4. Os botões estão apagados; pausar. 5. Mudar o andamento. 6. Continuar.
- **Esperado:** "deixe mais devagar" resolvido com o hino tocando, ou com um passo só.
- **Observado:** seis passos, com controles apagados no caminho. O aviso existe, e o cartão de tocar fica logo acima, o que ajuda.
- **Impacto:** atrito no fluxo central de estudo (reduzir o andamento). Ninguém fica bloqueado.
- **Recomendação:** ao tocar num controle de andamento ou tom com o hino tocando, pausar, aplicar e continuar sozinho (o motor já reagenda ao continuar, `pt.ts:443`), em vez de apagar o controle.
- **Regressão sugerida:** tarefa 6 do roteiro com o hino já tocando; teste do store de reprodução para "mudar andamento tocando" quando o store for testável (ver 19).
- **Responsável sugerido:** 07 (motor), com 03 na UI
- **Persona(s) de apoio:** 07, 04

### [P3] "Tocar o hino todo" mantém o rótulo enquanto toca e enquanto está pausado: tocando, pausa; pausado, continua do meio

- **ID:** INI-002
- **Status:** Confirmado (o comportamento). A leitura errada pela pessoa é `Provável`.
- **Confiança:** Alta para o código; Média para o impacto (o ícone muda para pausa).
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/Player.svelte:82`: `rotuloTudo` é fixo: "Tocar o hino todo" (`pt.ts:504`) ou "Tocar" (`pt.ts:430`), seja qual for o estado.
  - `src/lib/Player.svelte:171-179`: só o ícone muda (`play`/`pause`, `:79-80`).
  - `src/lib/reproducao.svelte.ts:299-304`: `alternar` na mesma parte pausa se está tocando e continua se está pausado; só recomeça do início quando está parado.
- **Pré-condições:** hino na aba Ouvir.
- **Passos:** 1. Tocar "Tocar o hino todo". 2. Tocar de novo no mesmo botão: pausa. 3. Tocar de novo: continua do ponto, não do começo.
- **Esperado:** o texto diz o que o toque vai fazer ("Pausar", "Continuar"), e "tocar o hino todo" começa do início.
- **Observado:** o texto promete tocar o hino todo nas três situações.
- **Impacto:** quem quer "ouvir de novo do começo" acha que o botão faz isso e ouve só o resto; quem quer recomeçar precisa achar o "Parar" antes. Atrito pequeno.
- **Recomendação:** trocar o texto visível do botão conforme o estado ("Pausar" tocando, "Continuar" pausado), como já faz o `aria-label` dos botões de cada vez (`Player.svelte:84-88`).
- **Regressão sugerida:** tarefa 9 do roteiro; um teste de componente do rótulo nos três estados.
- **Responsável sugerido:** 03
- **Persona(s) de apoio:** 05, 07

### [P3] A aba Letra mostra o andamento no topo, mas não tem como começar a tocar dali

- **ID:** INI-005
- **Status:** Confirmado (falta o controle). O impacto é `Risco a verificar`.
- **Confiança:** Média. O hino abre na aba Ouvir, então o caso só aparece para quem foi para a Letra antes de tocar.
- **Ambiente:** `2260eac`
- **Evidência:** `src/routes/hino/[numero]/+page.svelte:238-244` e `:189`: na Letra, o topo tem o andamento (`AndamentoDoTopo`), o karaokê e a tela ligada, e nenhum tocar. O miniplayer só aparece se algo já está tocando (`Miniplayer.svelte:14`).
- **Pré-condições:** nada tocando; aba Letra aberta.
- **Passos:** 1. Abrir um hino e ir para a Letra. 2. Ajustar o andamento pelo botão "90 bpm" do topo. 3. Procurar onde tocar para acompanhar a letra.
- **Esperado:** um tocar à vista na tela onde o karaokê acontece.
- **Observado:** só voltando para a aba Ouvir.
- **Impacto:** um passo a mais e a sensação de que o andamento no topo "não faz nada".
- **Recomendação:** mostrar o miniplayer também com o hino parado na aba Letra (com o "Tocar o hino todo"), ou um botão tocar no topo junto do andamento.
- **Regressão sugerida:** tarefa 3 seguida de 4 do roteiro, começando na Letra.
- **Responsável sugerido:** 03
- **Persona(s) de apoio:** 04, 09

### [P3] Karaokê, manter a tela ligada e o andamento do topo são só ícone; o nome fica no `title`, que não aparece no toque

- **ID:** INI-006
- **Status:** Risco a verificar
- **Confiança:** Baixa. O ícone pode bastar; só um teste mostra.
- **Ambiente:** `2260eac`, Android (toque)
- **Evidência:** `src/routes/hino/[numero]/+page.svelte:211-235`: os dois botões têm `aria-label` e `title` (`pt.ts:319-326`), sem texto visível. `src/lib/AndamentoDoTopo.svelte:100-101`: o botão mostra "90 / bpm"; "bpm" não é explicado em nenhum texto da interface (`pt.ts:330,435`). Em tela de toque o `title` não aparece.
- **Pré-condições:** hino com som.
- **Passos:** 1. Pedir "deixe a tela acesa enquanto o hino toca" (tarefa 20 do roteiro). 2. Pedir "ligue o karaokê".
- **Esperado:** o iniciante identifica os dois botões sem tentar.
- **Observado:** a verificar.
- **Impacto:** função escondida para quem não reconhece o ícone de marca-texto ou de olho.
- **Recomendação:** medir nas tarefas 17 e 20 do roteiro antes de mexer; se travar, explicar os ícones num balão na primeira abertura de um hino.
- **Regressão sugerida:** tarefas 17 e 20 do roteiro.
- **Responsável sugerido:** 22
- **Persona(s) de apoio:** 04, 05, 22

### [P3] O roteiro de teste com músicos pergunta por rótulos que não aparecem mais na tela e não cobre o cenário "voltar ao hino para mudar a velocidade"

- **ID:** INI-007
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `docs/teste-de-uso.md:40` (tarefa 8): "Entende os botões 'Primeira vez... Terceira vez · final'?". Na tela os botões dizem "1ª … 3ª" com uma bandeira (`Player.svelte:189-196`); o texto longo só existe no leitor de tela.
  - `docs/teste-de-uso.md:37` (tarefa 5): "Entende o 'Parte III' ou 'Tenor'?". O conversor já troca "Parte I a IV" por Soprano, Contralto, Tenor e Baixo (`tools/mscx2json/README.md:52`; `docs/archive/roadmap-uxui-inicial.md:200`).
  - `docs/teste-de-uso.md:38,42`: as tarefas 6 (devagar) e 10 (sair e pausar) são separadas; nenhuma pede mudar o andamento com o hino já tocando depois de sair da tela (cenário 3 do perfil, e o ponto de INI-004).
- **Esperado:** o roteiro descreve o que a pessoa vê.
- **Observado:** dois itens com rótulos antigos e um cenário de estudo fora.
- **Impacto:** o condutor do teste anota a coisa errada e o atrito de INI-004 não aparece nos resultados.
- **Recomendação:** atualizar as tarefas 5 e 8 para os rótulos atuais e acrescentar a tarefa do roteiro complementar abaixo ("com o hino tocando, saia da tela, volte e deixe mais devagar").
- **Regressão sugerida:** revisar o roteiro a cada mudança de rótulo no player (lista de conferência da PR).
- **Responsável sugerido:** 22 ou o responsável
- **Persona(s) de apoio:** 15 (o roteiro já tem um ponto de privacidade aberto por ela)

## Observações sem achado (o que funciona pelo código)

- **Achar por número:** o número exato vem primeiro e Enter abre o hino (`src/routes/+page.svelte:51-58`; `busca-hinos.ts:195`). O teclado mostra a tecla de busca (`enterkeyhint="search"`, `:159`).
- **Achar por título com ou sem acento:** a busca remove acentos e caixa (`busca-hinos.ts:56-71`) e procura também em autoria e verso, com o trecho destacado (`+page.svelte:189-195`). A descrição pública diz menos do que isso (REQ-006, da 01).
- **Letra e estrofes:** cada estrofe tem um título "Estrofe N", "Coro" ou "Final" (`hino/[numero]/+page.svelte:309`); o coro e o final em negrito.
- **Mini-player:** aparece em qualquer tela menos no painel Ouvir do próprio hino, acima das abas, com pausar, parar, a parte que soa e o link de volta (`Miniplayer.svelte:13-58`). O hino da lista que toca ganha ícone, não só cor (`+page.svelte:196-199`).
- **Vozes:** o cartão Vozes vem aberto por padrão (`preferencias.ts:54`), cada voz tem nome escrito, estado "silenciada" ou "%" e volume (`Player.svelte:282-311`). Silenciar e volume valem tocando. Falta o "só esta voz" (REQ-007).
- **Restaurar:** os "dois cliques no valor" ficam escondidos (`Passo.svelte:194`), mas há botões visíveis "Restaurar padrão", "Redefinir vozes" e "Redefinir instrumentos" (`Player.svelte:274,315,371`).

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Conferir os caminhos do perfil | leitura | Passou (todos existem) | tabela acima |
| T-02 | Simular as tarefas 1 a 10 e 20 a 21 do roteiro pelo código | leitura | Feito; achados INI-001 a INI-007 | citações acima |
| T-03 | Conferir que nenhum lugar mostra o tom transposto | `grep nomeDaTonalidade` em `src/**/*.svelte` | Confirmado: só o tom original | INI-001 |
| T-04 | Testes unitários e e2e deste commit | rodados uma vez pelo coordenador | vitest 550/550; e2e do karaokê OK | `evidencias/vitest.txt`, `evidencias/e2e.txt` |
| T-05 | Teste moderado com músicos | aparelho + pessoas | Não executado | ver abaixo |

## Testes não executados

- **Teste moderado com 3 a 5 músicos** (`docs/teste-de-uso.md`): sem participantes nem protocolo de consentimento nesta rodada. É o que prova ou derruba INI-002, INI-003, INI-005 e INI-006.
- **Tempo por tarefa e "travou em 60 s":** só com pessoas.
- **Android real:** toque, tamanho do texto ampliado do sistema, miniplayer sobre a barra de gestos, painel do andamento do topo (`popover`) na WebView do Android. Chrome e testes unitários não provam Android.
- **Celular deitado** (abas viram barra lateral, `Abas.svelte:16-24`): não visto.
- Não rodei nenhum teste (nem `vitest`): não havia o que verificar com teste unitário nos meus achados.

## Riscos a verificar

- Iniciante não liga "1ª" a "estrofe" — vocabulário — tarefas 8 e 9 do roteiro — 02 com 06.
- Iniciante interpreta "Tocar o hino todo" como recomeçar — rótulo fixo — tarefa 9 — 02.
- Controles apagados durante a reprodução parecem quebrados — trava de edição — tarefa 6 com o hino tocando — 02 com 07.
- Ícones de karaokê e tela ligada não reconhecidos — só ícone — tarefas 17 e 20 — 02 com 22.
- O painel `popover` do andamento no topo abre e fecha direito na WebView do Android — API recente — aparelho — 18.

## Roteiro complementar (para somar a `docs/teste-de-uso.md`, sem dados pessoais)

Ler em voz alta, sem dizer onde tocar. Anotar: conseguiu (sim / com dificuldade / não), tempo aproximado, o que tentou, palavras que estranhou.

| # | Tarefa | O que observar |
|---|---|---|
| A | "Você só sabe o número 457. Ouça só o tenor." (cenário 1) | Usa a busca ou rola a lista? Acha o cartão Vozes? Quantos toques até silenciar as outras três? |
| B | "Ouça só a segunda estrofe e depois o hino inteiro." (cenário 2) | Liga "2ª" a "estrofe"? Depois, toca em "Tocar o hino todo" e espera que recomece? |
| C | "Com o hino tocando, volte para a lista. Agora deixe mais devagar." (cenário 3) | Usa o miniplayer para voltar? O que faz diante dos botões apagados? Lê o aviso de pausar? |
| D | "Deixe o hino um tom acima. Em que tom ele está agora?" | Acha "Transposição"? Entende "semitom"? Que tom responde, e de onde tirou? |
| E | "Qual a diferença entre o andamento e o tom?" (pergunta final, sem mostrar a tela) | Explica com as palavras do app ou com as dele? |

Lista de observação: termo que a pessoa usou para cada coisa (ex.: "velocidade" para andamento, "mais agudo" para transposição); tentativas erradas na ordem; se pediu ajuda. Sem nome, sem foto, sem gravar a voz da pessoa.

## Plano de regressão

1. Após INI-001: com +2 semitons, o cartão e o cabeçalho mostram o tom transposto nas notações Dó-Ré-Mi e C-D-E e nos três idiomas.
2. Após INI-002: o botão principal diz "Pausar" tocando e "Continuar" pausado.
3. Após INI-003: a fileira das partes tem título visível e o último botão diz "final".
4. Teste unitário recomendado: função de tom transposto (INI-001) e rótulo do botão principal por estado (INI-002).
5. Em Android real: tarefas A a E do roteiro complementar.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 03 (INI-001, INI-002, INI-003, INI-005), 06 (termos de INI-001 e INI-003), 07 (INI-004), 10 (partitura não transposta, em INI-001), 22 (INI-006, INI-007), 04 (navegação Letra ↔ Ouvir, INI-005).
- **Pendências do responsável:** decidir se a trava "pause para alterar" (INI-004) fica; organizar uma rodada do roteiro com 3 a 5 músicos.
- **Recomendação de aceite:** aceite com condições: INI-001 antes de divulgar a transposição como recurso de estudo; o resto entra no próximo ciclo e na rodada com músicos.

## Veredito da persona

Um iniciante consegue, pelo que o código mostra, achar um hino, abrir, tocar, ler a letra e voltar pelo miniplayer sem ajuda. Ele tende a travar nos passos de estudo: isolar a voz (REQ-007), ouvir uma estrofe só (INI-003), deixar mais devagar com o hino tocando (INI-004) e saber em que tom está depois de transpor (INI-001, o único com informação errada na tela). Nada disso está provado com pessoas: é inspeção heurística.

## Para o coordenador (00)

**As 5 coisas mais importantes:**

1. **INI-001 (P2):** depois de transpor, o cabeçalho e a partitura continuam no tom original; o tom que soa não aparece em lugar nenhum.
2. **INI-003 (P3):** as partes se chamam "1ª/2ª/3ª" com uma bandeira no player e "Estrofe N" na letra; a fileira não tem título visível.
3. **INI-004 (P3):** mudar andamento, tom ou instrumento pede pausar antes (cenário 3 do perfil: seis passos).
4. **INI-002 (P3):** "Tocar o hino todo" pausa quando está tocando e continua do meio quando está pausado, sem mudar o texto.
5. **INI-007 (P3):** o roteiro de teste com músicos cita rótulos antigos ("Primeira vez…", "Parte III") e não cobre o cenário 3. Mandei um roteiro complementar (tarefas A a E).

**Possível duplicação:** "só esta voz" é o REQ-007 da 01, e "Continuar de onde parou" sem a posição é o REQ-005 da 01: citei os dois e não os repeti. A partitura não transposta (parte de INI-001) pode aparecer na 10. A trava de edição (INI-004) toca na 07, que tratou de mudanças durante o carregamento, mas não da trava em si. O comentário errado de `vezesDoHino` já é da 06.

**Tratar primeiro:** INI-001 (é a única informação errada na tela, e a correção é local). Depois, uma rodada do roteiro com músicos para decidir INI-002, INI-003 e INI-004 com dados, e não por opinião.
