# Relatório da persona 10: partituras SVG e visualização

## Identificação

- **Persona / auditor:** 10, partituras SVG e visualização
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código; testes unitários (Node/vitest). Nenhum aparelho Android nem WebView usados.
- **Artefatos analisados:** `src/lib/Partitura.svelte`, `src/lib/partitura.ts`, `src/lib/partitura.css`, `src/lib/notas.ts`, `src/lib/compassos.ts`,
  `src/lib/partituras/{partituras.svelte.ts,baixar.ts,manifesto.json}`, `src/routes/hino/[numero]/+page.svelte`, `src/routes/ajustes/+page.svelte` (cartão Partituras),
  `src-tauri/src/svg.rs`, `src-tauri/src/pacote.rs`, `src-tauri/src/hinario.rs` (compassos, `carregar`), `tools/gerar-partituras.py`, `tools/mscx2json/src/main.rs` (índice dos compassos),
  `docs/pacote-de-partituras.md`, `docs/FORMATO.md`, `tests/partitura*.test.ts`, `tests/notas.test.ts`, `tests/compassos.test.ts`, `tests/partituras-baixar.test.ts`.
- **Ambiente e pré-requisitos:** worktree somente leitura; `node_modules` por link. Evidências da rodada em `docs/auditoria/rodada-202611/evidencias/`.

### Caminhos do perfil (escrito para a 0.3.0)

Todos os caminhos do perfil existem neste commit: `src/lib/Partitura.svelte` (492 linhas), `src/lib/partitura.ts`, `src/lib/partituras/partituras.svelte.ts`,
`src/lib/partituras/baixar.ts`, `src-tauri/src/svg.rs`, `src-tauri/src/pacote.rs`, `docs/pacote-de-partituras.md`, `tests/partitura.test.ts` e `tests/partitura-classes.test.ts`.
Entraram no escopo, por serem a cadeia do destaque: `src/lib/notas.ts` (destaque por nota, I-26), `src/lib/compassos.ts` e `src/lib/partitura.css`.

## Escopo e método

- **Dentro do escopo:** estados da aba (sem pacote, com pacote, sem partitura do hino, erro de leitura, SVG recusado); retrato e paisagem com volta ao retrato; zoom;
  rolagem; destaque de compasso, de nota e de ligadura; limpeza do SVG no Rust; inércia do SVG aceito; aviso de recusadas.
- **Fora do escopo:** o download, o manifesto e a integridade do pacote (13); a segurança geral do Tauri e da CSP (14); os direitos sobre as partituras (15);
  o conversor e a correção musical dos índices (11, 06); o relógio da reprodução (07).
- **Método:** revisão estática com `arquivo:linha`; `npx vitest run` de 5 arquivos do domínio; leitura das evidências de `cargo test` e `vitest` já gravadas.
- **Dados usados:** só os fixtures fictícios do repositório. Nenhuma partitura real foi aberta.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 6
- **Riscos não verificados:** 4 (seção "Riscos a verificar")
- **Bloqueadores de publicação:** nenhum.

**O SVG aceito permanece inerte e legível?** Sim, pelo código. `svg.rs` analisa com parser XML sem DTD (`svg.rs:120-126`), aceita só 16 elementos de forma e texto
(`svg.rs:31-34`) e uma lista fechada de atributos (`svg.rs:41-97`). Fica de fora tudo o que executa ou busca algo: `script`, `foreignObject`, `image`, `a`, animações,
`on*`, `style` (atributo e elemento), `xlink:href`, `url(`, `data:`, `javascript:`, escapes CSS (`svg.rs:101-109`). `href` só aponta para `#id`, e todo `id`
ganha o prefixo `bm-p-` (`svg.rs:254-269`). O app reescreve cada byte, escapando `& < > "` (`svg.rs:280-290`). Por isso nenhum `<` cru chega ao parser HTML, e as
integrações HTML do SVG (`title`, `desc`) não abrem brecha de mutação. O `<svg>` raiz não aceita `class` nem `transform` e sai sempre com `overflow="hidden"`
(`svg.rs:173-193`). A leitura limpa o arquivo outra vez (`pacote.rs:487`). Não achei vetor de script nem de recurso remoto. O único ponto fraco é de
disponibilidade (PART-002).

**O compasso destacado corresponde ao trecho audível?** Sim, quando o `hinario.json` e o pacote de SVG saem do mesmo `.mscx`. O destaque usa o N-ésimo
`g.measure` (`Partitura.svelte:301`), e o índice vem de `compassos`, que o conversor conta pelos `<Measure>` do `.mscx` (`tools/mscx2json/src/main.rs:1233-1241`).
A batida local e a lista certa (intro, normal ou final) vêm de `compassos.ts:41-51`. Nada no app nem no processo de geração confere que os dois artefatos
combinam (PART-001). Se não combinarem, o destaque some ou cai no compasso errado sem nenhum aviso.

## Achados

### [P2] Nada confere que os índices de `compassos` do hinário correspondem aos `g.measure` do pacote de SVG

- **ID:** PART-001
- **Status:** Risco a verificar
- **Confiança:** Média. A falta de conferência está no código. Que haja hoje um hino com contagem diferente, não verifiquei (as partituras reais ficam fora do Git).
- **Ambiente:** 2260eac, revisão estática
- **Evidência:**
  - `src/lib/Partitura.svelte:301-302`: `folha.querySelectorAll<SVGGElement>("svg g.measure")[indice]; if (!medida) return; // índice fora do desenho: sem destaque, sem quebrar`
  - `src-tauri/src/hinario.rs:78-91`: a validação de `compassos` só olha tempos finitos e crescentes, nunca o teto do índice.
  - `tools/mscx2json/src/main.rs:1233-1241`: o índice é a posição do `<Measure>` no `.mscx` (um pipeline). O SVG sai de `.mscx → MusicXML (MuseScore) → Verovio` (`tools/gerar-partituras.py:330-344`, outro pipeline).
  - `src-tauri/src/pacote.rs:261-263` e `pacote.rs:158-161`: a partitura se liga ao hinário só pelo `id`. Um hinário novo com o mesmo `id` e compassos diferentes mantém o pacote de SVG antigo (`hinario.rs:322-323`, `pacote.rs:442-447`).
  - `docs/FORMATO.md:182`: a correspondência foi "conferido nos hinos de amostra". O teste `conteudo_real` (`pacote.rs:558-600`) só confere a limpeza e a leitura de volta, não a contagem.
- **Pré-condições:** um hino em que o MuseScore ou o Verovio criam ou fundem compassos de um jeito diferente do `.mscx`; ou um hinário regerado (mesmo `id`) com o pacote de partituras antigo.
- **Passos:** 1. Instalar um hinário cujo `compassos.normal` tenha um índice a mais que os `g.measure` do SVG. 2. Abrir a aba Partitura com o karaokê ligado e tocar.
- **Esperado:** o processo de geração recusa a combinação, ou o app percebe e desliga o destaque desse hino.
- **Observado:** a verificar no aparelho. Pelo código, o índice que passa do fim não destaca nada. Um deslocamento de um compasso destaca o compasso vizinho, e o halo das notas desse compasso acende (`notas.ts:78`), sem nenhum aviso.
- **Impacto:** erro musical silencioso no recurso central da aba (o músico segue o compasso errado).
- **Recomendação:** acrescentar ao `conteudo_real`, ou a um verificador em `tools/`, a comparação, hino a hino e nas duas versões, entre `max(índice)+1` de cada lista de `compassos` e o número de `g.measure` do SVG, e rodá-lo antes de publicar qualquer um dos dois pacotes.
- **Regressão sugerida:** teste que monta um hinário fictício com 3 compassos e um SVG com 2 `g.measure` e espera a recusa ou o aviso.
- **Responsável sugerido:** 11 (conversor), com o apoio de 06 e de 13 (publicação dos dois pacotes).

### [P3] A limpeza aceita `<use>` encadeado sem limite: um SVG pequeno pode pedir milhões de instâncias ao renderizador

- **ID:** PART-002
- **Status:** Risco a verificar. A aceitação pela limpeza está no código. O efeito no WebView não foi medido.
- **Confiança:** Média
- **Evidência:** `svg.rs:31-34` permite `use`, `g`, `symbol` e `defs`. `svg.rs:262-268` aceita qualquer `href="#id"` interno. Os únicos limites são 300 mil nós (`svg.rs:26`) e 40 níveis de aninhamento (`svg.rs:27, 144-146`). Nenhum dos dois limita a **expansão** das referências: k grupos, cada um com 10 `<use>` do anterior, desenham 10^k cópias com poucas dezenas de nós.
- **Pré-condições:** um pacote com um SVG construído assim. Hoje o pacote vem fixado por SHA-256 no manifesto que vai no APK (`src/lib/partituras/manifesto.json`), então o caminho exige trocar o pacote publicado e o manifesto. É uma defesa em profundidade, e não uma exposição aberta.
- **Passos:** a verificar com um fixture sintético reduzido (5 a 7 níveis de `use` aninhado) aberto na aba Partitura.
- **Esperado:** a limpeza recusa a referência a algo que já contém `use`, ou limita o total de instâncias.
- **Observado:** a verificar (travamento ou consumo de memória do WebView na hora de desenhar).
- **Impacto:** a aba Partitura do hino trava e pode derrubar o WebView. Não há execução de código nem vazamento.
- **Recomendação:** em `svg.rs`, recusar o `<use>` cujo alvo contém outro `<use>` (o Verovio só referencia glifos em `<defs>`), com o motivo na recusa.
- **Regressão sugerida:** teste em `svg.rs` com `<defs><g id="a"><use href="#b"/></g></defs><use href="#a"/>` esperando a recusa, e outro garantindo que o formato do Verovio (`VEROVIO`, `svg.rs:297`) continua aceito.
- **Responsável sugerido:** 14, com o apoio de 10.

### [P3] Virar o aparelho pela primeira vez troca a partitura por "Carregando..." e não preserva o ponto de leitura

- **ID:** PART-003
- **Status:** Provável
- **Confiança:** Média. A lógica está clara no código. O efeito visual não foi visto num aparelho.
- **Evidência:** `Partitura.svelte:33-41` troca a versão pela largura (`CONSULTA_PAISAGEM`, `partitura.ts:30`). `Partitura.svelte:50` e `:63-68`: a versão nova começa em `null`, e `:423-424` mostra `Estado carregando` no lugar da folha. A página encolhe e a rolagem da janela fica onde estava. Com o karaokê ligado e o hino tocando, `garantirVisivel` (`:281-290`) leva de volta ao compasso. Parado, ou com o karaokê desligado, nada leva o leitor de volta ao trecho que lia (as quebras de linha das duas versões são diferentes, `partitura.ts:21-24`).
- **Pré-condições:** hino com as duas versões. Leitura sem karaokê, ou com a música parada, rolada até o meio da partitura.
- **Passos:** 1. Abrir a aba Partitura em retrato e rolar até a metade. 2. Virar o aparelho. 3. Virar de volta.
- **Esperado:** o mesmo trecho continua à vista (por exemplo, o primeiro compasso visível antes da troca).
- **Observado:** a verificar. Pelo código: um quadro de "Carregando...", e depois a folha nova na posição de rolagem antiga, que mostra outro trecho. Durante a reprodução com o karaokê, o contexto se recupera sozinho. A reprodução não é interrompida (o estado dela não depende do componente).
- **Impacto:** quem lê sem o karaokê perde o lugar a cada giro.
- **Recomendação:** antes de trocar a versão, guardar o índice do primeiro `g.measure` visível e, quando a nova versão estiver no DOM, rolar até o mesmo índice.
- **Regressão sugerida:** teste de componente que troca `larga`, confere o `scrollIntoView` do mesmo índice e confirma que a reprodução não foi chamada.
- **Responsável sugerido:** 10, com o apoio de 04 e de 18 (rotação no Android).

### [P3] Uma paisagem inválida não volta ao retrato, e "Tentar de novo" repete um erro permanente

- **ID:** PART-004
- **Status:** Confirmado (código)
- **Confiança:** Alta
- **Evidência:** `src-tauri/src/pacote.rs:469-488`: a volta ao retrato só acontece quando a paisagem **não existe** (`NotFound => continue`). Se ela existe e a limpeza a recusa, `return svg::limpar(&texto).map_err(invalida)` devolve o erro, mesmo com um retrato válido. Na interface, `Partitura.svelte:425-427` oferece só "Tentar de novo", que lê o mesmo arquivo e falha igual. O caso real é uma versão nova do app que aperta a lista de permitidos: as partituras já instaladas são limpas de novo na leitura e passam a ser recusadas.
- **Pré-condições:** `partituras/hino-N-paisagem.svg` presente e recusado pela limpeza atual, com `hino-N.svg` válido.
- **Passos:** 1. Abrir o hino N com a tela larga. 2. Ler o erro "A partitura do hino N não pôde ser mostrada: ...". 3. Tocar em "Tentar de novo".
- **Esperado:** mostrar o retrato (como quando a paisagem falta) ou, no erro permanente, levar a Ajustes → Partituras para baixar de novo.
- **Observado:** o erro se repete a cada toque, sem caminho de saída na própria tela.
- **Impacto:** localizado. Em retrato o hino aparece, e o contorno é reinstalar as partituras em Ajustes.
- **Recomendação:** em `ler_partitura`, tratar a paisagem recusada como ausente e cair no retrato (registrando o motivo).
- **Regressão sugerida:** teste em `pacote.rs` com a paisagem inválida e o retrato válido, esperando o retrato.
- **Responsável sugerido:** 10, com o apoio de 13.

### [P3] O motivo da recusa do SVG aparece sempre em português, também na interface em inglês e em espanhol

- **ID:** PART-005
- **Status:** Confirmado (código)
- **Confiança:** Alta
- **Evidência:** os motivos são textos fixos em português no Rust (`svg.rs:126-152`, `:171`, `:178`, `:207`; `pacote.rs:366, 371, 377, 387`). Eles entram sem tradução em `erro.rust.partitura_invalida` (`src/lib/i18n/en.ts:27`, `es.ts:27`: `{motivo}`) e no aviso das recusadas (`src/routes/ajustes/+page.svelte:333-338`, `motivo: partituras.recusadas[0].motivo`).
- **Pré-condições:** idioma en ou es, e uma partitura recusada.
- **Passos:** 1. Trocar o idioma para English. 2. Instalar um pacote com um SVG recusado ou abrir uma partitura inválida.
- **Esperado:** a mensagem inteira no idioma escolhido, ou ao menos uma categoria traduzida ("conteúdo não permitido").
- **Observado:** "The score of hymn 5 could not be shown: elemento não permitido: <script>".
- **Impacto:** baixo. É informação técnica e rara.
- **Recomendação:** devolver do Rust um código de motivo (`elemento`, `atributo`, `xml`, `tamanho`, `utf8`, ...) mais o detalhe, e traduzir o código na interface.
- **Regressão sugerida:** teste de `traduzirErro` com o código de motivo nos três idiomas.
- **Responsável sugerido:** 16, com o apoio de 10.

### [P3] Uma pasta `partituras/` ilegível impede o hinário inteiro de carregar

- **ID:** PART-006
- **Status:** Provável. O caminho está no código. A falha de E/S não foi provocada.
- **Confiança:** Média
- **Evidência:** `src-tauri/src/hinario.rs:234`: `let partituras = crate::pacote::numeros(dir, &hinario.hinario.id)?;` dentro de `carregar`. `pacote.rs:409-415, 425-428`: um erro de leitura da marca `.hinario` ou da pasta vira `Err` (é de propósito, comentário em `pacote.rs:418-419`). O `?` propaga o erro e o hinário instalado, que estava íntegro, não é entregue (`biblioteca.svelte.ts:66-73` guarda só o `erro`).
- **Pré-condições:** falha de permissão ou de E/S em `content/partituras/` (cartão com defeito, restauração de backup com dono errado). É raro na pasta privada do app.
- **Passos:** a verificar: deixar `partituras/.hinario` ilegível e abrir o app.
- **Esperado:** o hinário abre, as partituras aparecem como indisponíveis e o erro é mostrado no cartão Partituras.
- **Observado:** a verificar. Pelo código, `carregar` falha inteiro.
- **Impacto:** um extra opcional derruba o fluxo principal (a letra e o som), contrariando o item 8 do checklist ("sem perder o hinário já instalado").
- **Recomendação:** em `carregar`, tratar o erro de `numeros` como "sem partituras" e levar o motivo num campo à parte do `Pacote`, em vez de propagá-lo.
- **Regressão sugerida:** teste em `hinario.rs` com `partituras/` sem permissão de leitura (Unix), esperando o hinário com `partituras: []`.
- **Responsável sugerido:** 12, com o apoio de 18.

### [P3] A documentação do pacote de partituras contradiz o código

- **ID:** PART-007
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:**
  - `src-tauri/src/pacote.rs:1` ("importa o `hinario.json` e os `partituras/hino-N.svg`") e `:5` ("só `hinario.json`, a pasta `partituras/`..."). Mas `classificar` (`pacote.rs:92-113`) recusa `hinario.json`, e o teste confirma (`pacote.rs:654`). `docs/FORMATO.md:247` está certo.
  - `docs/pacote-de-partituras.md:7-8`: "Enquanto não houver pacote publicado, o manifesto do app fica `"pacote": null`". Mas `src/lib/partituras/manifesto.json` aponta para um asset publicado.
  - `docs/pacote-de-partituras.md` ("Gerar e publicar", passo 3): "`src-tauri/capabilities/default.json` (hoje só `https://fb.hm.hv2.xyz/*`)". Mas `default.json:12` só permite `https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/*`, como diz o próprio cabeçalho do documento.
- **Impacto:** quem mantém o projeto se guia por um formato e um endereço que não valem mais.
- **Recomendação:** corrigir o cabeçalho de `pacote.rs` e reescrever "Gerar e publicar" e "Direitos" de `docs/pacote-de-partituras.md` para o estado atual (release no GitHub).
- **Regressão sugerida:** nenhuma automatizada. Basta revisar ao fechar a PR.
- **Responsável sugerido:** 22. A nota de "Direitos" (autorização "ainda não veio" junto de um pacote já publicado) fica para a 15, que eu não reavalio.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npx vitest run tests/partitura.test.ts tests/partitura-classes.test.ts tests/partituras-baixar.test.ts tests/notas.test.ts tests/compassos.test.ts` | Node, worktree em 2260eac | Passou: 5 arquivos, 72 testes | execução desta auditoria |
| T-02 | `vitest` completo | Node | Passou: 40 arquivos, 550 testes | `evidencias/vitest.txt` |
| T-03 | `cargo test` do app (inclui `svg::testes` e `pacote::testes`) | Linux | Passou: 106, 0 falhas, 4 ignorados (`svgs_gerados_passam_na_limpeza` e `conteudo_real` precisam de dados reais) | `evidencias/cargo-app.txt` (o arquivo guarda só o fim da saída) |
| T-04 | Revisão da limpeza contra a classe XSS por SVG embutido (script, eventos, `foreignObject`, `use` externo, `url()`, CSS global, colisão de `id`, mutação HTML em `title`/`desc`) | estático | Nenhum vetor achado | `svg.rs:31-290` e os testes `svg.rs:393-683` |
| T-05 | Estados da aba: `sem_pacote` com link para Ajustes, `nao_tem` sem aba, `tem` com carregando, erro e tentar de novo | estático | Coerente | `partitura.ts:12-18`, `Partitura.svelte:398-438`, `+page.svelte:40-43` |
| T-06 | Volta ao retrato quando falta a paisagem | estático | Coerente (exceto a paisagem inválida, PART-004) | `pacote.rs:462-489` |
| T-07 | Zoom guardado como escala e validado | estático e unitário | Coerente | `partitura.ts:39-62`, `preferencias.ts:175-189` |
| T-08 | Troca de orientação durante a passada final | estático | Sem perda de estado: a lista `final` vem do `ponto()`, e o destaque é refeito no DOM novo (`Partitura.svelte:339-354, 358-395`) | revisão |
| T-09 | Partituras recusadas não apagam o que já estava instalado | estático | Coerente: com 0 aceitas a pasta não é trocada, e o aviso aparece em Ajustes | `pacote.rs:284-298`, `ajustes/+page.svelte:332-339` |

## Testes não executados e limitações

- Nada foi executado em Android nem no WebView: nem a rotação real (PART-003), nem o desenho com `use` encadeado (PART-002), nem a rolagem com o miniplayer e a barra lateral, nem o alto contraste. Chrome e testes unitários não provariam Android.
- Os testes Rust ignorados `conteudo_real` e `svgs_gerados_passam_na_limpeza` exigem o pacote e o hinário reais, que ficam fora do Git e são de terceiros. Não foram rodados.
- O `cargo test` não foi rodado de novo (o briefing proíbe o build). Usei a evidência gravada.
- Não criei fixtures SVG em disco (o briefing proíbe alterar arquivos). Os casos sintéticos sugeridos estão descritos em cada achado.
- O e2e (`tests/e2e/karaoke.mjs`) não foi rodado (proibido).

## Riscos a verificar

- **Pedaço de curva no compasso errado.** Uma ligadura partida no fim da linha pode ter o segundo pedaço desenhado no `g.measure` do sistema seguinte, e o `data-t` dele é relativo ao compasso da nota que abre (`tools/gerar-partituras.py:233-260`, `notas.ts:78`). Verificar num hino com uma ligadura que atravessa o sistema. Persona 09/11.
- **SVG sem `viewBox` no raiz.** A limpeza não exige `viewBox` (`svg.rs:115-141`), e a CSS `height:auto` (`Partitura.svelte:460`) num SVG sem `viewBox` pode cortar o desenho. O gerador sempre põe o `viewBox` (`gerar-partituras.py:125`). Só importa para um pacote fora do gerador. Persona 13.
- **Ligação só pelo `id` entre o hinário e as partituras.** Faz parte de PART-001. Verificar se o `id` muda a cada geração do hinário. Persona 11/13.
- **Classes do app reutilizadas pelo pacote.** `class` é livre nos elementos internos. Um SVG poderia usar `destaque-nota` ou `barra-compasso` e herdar a pintura dourada (`Partitura.svelte:470-491`). Só afeta a pintura dentro do SVG, sem layout nem script. Risco baixo, coberto em parte por `tests/partitura-classes.test.ts`. Persona 14.

## Plano de regressão

1. Verificador de contagem `compassos` × `g.measure` nos pacotes reais antes de cada publicação (PART-001).
2. Teste `svg.rs` contra `use` encadeado (PART-002) e teste `pacote.rs` da paisagem inválida que volta ao retrato (PART-004).
3. Teste de `carregar` com a pasta de partituras ilegível (PART-006).
4. No Android real: girar o aparelho na passada final com o karaokê ligado e desligado; zoom de 50% e 400%; alto contraste.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 11 (PART-001), 14 (PART-002), 16 (PART-005), 12/18 (PART-006), 22 e 15 (PART-007), 04/18 (PART-003).
- **Recomendação de aceite:** aceite com condições. A limpeza do SVG é sólida e bem testada. A condição é fechar PART-001 antes do próximo pacote de partituras ou de hinário.

## Para o coordenador (00)

**As 5 coisas mais importantes:**
1. A limpeza do SVG (`svg.rs`) não tem vetor de script nem de recurso remoto conhecido: lista de permitidos, reescrita byte a byte, sem CSS do pacote, `id` com prefixo e raiz com `overflow="hidden"`. O SVG aceito é inerte.
2. PART-001 (P2): nenhuma conferência entre os índices de `compassos` e os `g.measure`. Um desencontro gera um destaque errado e silencioso.
3. PART-002 (P3): `<use>` encadeado sem limite. É risco de travar a renderização, mitigado pelo SHA-256 fixado.
4. PART-006 (P3): um erro de leitura em `partituras/` derruba o carregamento do hinário inteiro.
5. PART-004 (P3): a paisagem inválida não volta ao retrato, e "Tentar de novo" não tem saída.

**Possíveis duplicações:** PART-002 com a 14 (segurança); PART-005 com a 16; PART-006 com a 12; PART-007 com a 22 (e a nota de direitos com a 15); PART-001 com a 11 (conversor) e a 13 (publicação dos pacotes).

**Tratar primeiro:** PART-001 (um verificador barato no processo de geração evita um erro musical silencioso), depois PART-006 e PART-004.
