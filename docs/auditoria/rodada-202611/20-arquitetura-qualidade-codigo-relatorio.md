# Persona 20: relatório de arquitetura e qualidade de código (rodada 2026-11)

## Identificação

- **Persona / auditor:** 20, arquitetura e qualidade de código
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código (front Svelte/TS, Rust do Tauri, ponte Kotlin só de passagem). Nenhum aparelho Android.
- **Artefatos analisados:** código em `src/`, `src-tauri/src/`, `tests/`, `vitest.config.ts`, `package.json`, `Cargo.toml`/`Cargo.lock`; relatório do Tezcat `docs/auditoria/rodada-202611/00-tzt-tezcat-relatorio.md`; saídas em `docs/auditoria/rodada-202611/evidencias/`.
- **Ambiente e pré-requisitos:** worktree somente leitura. Não rodei teste, build nem e2e. As evidências de execução são as da rodada.

## Escopo e método

- **Dentro do escopo:** fronteiras UI → stores (`*.svelte.ts`) → `invoke` → comandos Rust → disco; contrato de erros Rust/TS; concorrência e cancelamento; isolamento das regras puras e o quanto dá para testá-las; duplicação de validações JS/Rust; triagem do Tezcat (forma ou defeito).
- **Fora do escopo:** correção musical (06/11), segurança do SVG (14), ciclo de vida no Android (18), desempenho medido (17), textos de tradução em si (16).
- **Método:** revisão estática, com rastreio dos três cenários do perfil e cruzamento com o histórico do git (quantos commits mexeram em cada arquivo).
- **Dados usados:** nenhum dado além do repositório (só fictícios).

**Caminhos do perfil (escrito para a 0.3.0), conferidos:** todos existem: `src/lib/biblioteca.svelte.ts`, `reproducao.svelte.ts`, `preferencias.ts`, `sons/pacotes.svelte.ts`, `partituras/partituras.svelte.ts`, `src-tauri/src/lib.rs`, `hinario.rs`, `pacote.rs`, `package.json`. Desde a 0.3.0 entraram, entre outros, `src/lib/hinario/hinario.svelte.ts` (download do hinário), `src/lib/instalando.svelte.ts` (um escritor por vez), `src-tauri/src/svg.rs` e a ponte Kotlin em `src-tauri/gen/android/.../bibliotecamusical/`. **A importação de arquivo pela tela não existe mais:** não há botão "Importar" em `src/routes` nem em `src/lib/*.svelte`. Sobraram restos dela (ver ARQ-005).

### Mapa do fluxo (checklist 1)

- **Reprodução:** `Player.svelte` → `reproducao.alternar/tocar` (`src/lib/reproducao.svelte.ts:130-187`) → `vezes.ts` (regras puras, testadas em `tests/vezes.test.ts`) → `Sintetizador.tocar` → `agendarNota` (`src/lib/sintetizador.ts:46`). O cancelamento usa o contador `geracao` (`reproducao.svelte.ts:95`, conferido em `:155` e `:219`), e as buscas repetidas na barra se juntam em `buscaPendente` (`:97`, `:260-281`). O desenho é bom: um estado global, os guardas comentados, as regras musicais fora do store.
- **Partituras:** `ajustes/+page.svelte:310-323` → `partituras.baixar` (`partituras/partituras.svelte.ts:24-47`) → `baixarEInstalar` com dependências injetadas (`partituras/baixar.ts:43-54`, testado em `tests/partituras-baixar.test.ts`) → `biblioteca.importarPartituras` (base64 e `Channel`, `biblioteca.svelte.ts:88-106`) → `importar_partituras` (`async`, `lib.rs:37-47`) → `pacote::importar_zip_com_progresso` (com a tranca, pasta de preparo e troca, `pacote.rs:213-310`).
- **Exclusão:** `ajustes/+page.svelte:166-175` → `biblioteca.remover` → `remover_conteudo` (síncrono, `lib.rs:62-65`) → `hinario::remover` (`hinario.rs:353-363`) → `carregar` → `reproducao.limpar()`. Não sobra cache velho: a rota do hino lê de `biblioteca.pacote` (`$derived`), a `Partitura` é montada de novo a cada hino (`{#key hino.numero}`, `hino/[numero]/+page.svelte:333`), e `configs` da reprodução é limpo.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 2 | **P3:** 3
- **Riscos não verificados:** 3 (ver "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum.

A arquitetura está adequada ao estágio do projeto. As regras puras estão isoladas e testadas (550 testes no vitest e 106 no cargo, `evidencias/vitest.txt` e `evidencias/cargo-app.txt`). `svelte-check` passa sem erro nem aviso em 359 arquivos (`evidencias/check.txt`), o `strict` do TS está ligado (`tsconfig.json`), o front não tem nenhum `any` nem `@ts-ignore`, e o Rust de produção não tem `unwrap`/`expect` fora de `lib.rs:81`. O contrato de erro `["codigo", ...]` bate dos dois lados: os 20 códigos emitidos pelo Rust são exatamente os 20 de `src/lib/erros.ts:10-31`. Os problemas reais estão em três lugares: o modelo de threads dos comandos Tauri, o que não dá para testar nos stores com runes, e as pontas soltas do contrato de erro.

## Achados

### [P2] Comandos síncronos que pegam a tranca do conteúdo rodam na thread principal; "Remover hinário" fica disponível durante a instalação das partituras

- **ID:** ARQ-001
- **Status:** Provável
- **Confiança:** Média. O bloqueio sai do código e da regra do Tauri 2 (comando sem `async` roda na thread principal; versão `2.12.7` em `src-tauri/Cargo.lock:4002-4003`). Quanto dura e se o Android mostra ANR não foi medido.
- **Ambiente:** `2260eac`, revisão estática
- **Evidência:**
  - `src-tauri/src/lib.rs:16-25, 49-65`: `carregar_hinario`, `importar_hinario`, `remover_partituras`, `ler_partitura` e `remover_conteudo` são `fn` síncronas. Só `importar_partituras` é `async`, e o comentário em `lib.rs:36` diz que é "para rodar fora da thread da interface".
  - `src-tauri/src/hinario.rs:283-292`: `static TRANCA: Mutex<()>`, que não é reentrante. `importar` a pega em `:315`, `remover_partituras` em `:346` e `remover` em `:355`.
  - `src-tauri/src/pacote.rs:219`: `importar_zip_com_progresso` segura a mesma tranca durante a importação **inteira** (descompactar e limpar os ~960 SVG com `svg::limpar`, gravar e trocar a pasta).
  - `src/routes/ajustes/+page.svelte:276-289`: a linha do hinário mostra "Remover" sempre que `hinarioInstalado` é verdadeiro. Só o **Baixar** olha para `instalando.ocupado` (`:289`). Em `src/lib/LinhaPacote.svelte:51-52` o botão de remover nunca é desabilitado.
  - `src/lib/instalando.svelte.ts:1-3`: a regra "um escritor por vez" no JS só cobre os downloads.
- **Pré-condições:** hinário instalado e pacote de partituras publicado.
- **Passos:** 1. Ajustes → Partituras → Baixar. 2. Durante "Instalando…", tocar em Remover na linha do hinário e confirmar. 3. Observar se a interface responde até a instalação acabar.
- **Esperado:** a interface segue respondendo, e a remoção espera ou fica desabilitada enquanto outro conteúdo é instalado.
- **Observado:** pelo código, `remover_conteudo` entra na thread principal e para em `trancar()` até `importar_partituras` soltar a tranca. Enquanto isso a thread principal fica presa: no desktop, a janela congela; no Android, a thread da interface pode não processar toques nem os avisos do `Channel` de progresso (a verificar). Fora dessa corrida, `remover_conteudo` (apagar centenas de arquivos) e `importar_hinario` (validar até 20 MiB de JSON) também fazem E/S e parse na thread principal.
- **Impacto:** tela congelada por alguns segundos, num caminho pouco usado mas fácil de alcançar, e possível ANR no Android. O contrato "um escritor por vez" está repartido em três lugares que não combinam entre si: `instalando` no JS, a `TRANCA` no Rust e o modelo de threads dos comandos.
- **Recomendação:** declarar como `async` todos os comandos que pegam a tranca ou mexem no disco (`importar_hinario`, `remover_partituras`, `remover_conteudo`, e de preferência `carregar_hinario` e `ler_partitura`), do mesmo jeito que `importar_partituras` já é. A espera pela tranca passa a acontecer fora da thread da interface. Desabilitar o "Remover" com `instalando.ocupado` é um complemento de UX e não substitui isso.
- **Regressão sugerida:** teste em Rust com duas threads (`importar_zip` com um zip sintético grande e `remover` ao mesmo tempo), conferindo o estado final (sem hinário e sem `partituras.novo`). No aparelho, repetir os passos acima e cronometrar a resposta da interface.
- **Responsável sugerido:** 20 (dono). Apoio: 18 (ANR), 17 (tempo de importação), 12 (estado final).

### [P2] Os stores com runes (`*.svelte.ts`), onde ficam os guardas de concorrência, não podem ser testados na configuração atual do vitest

- **ID:** ARQ-002
- **Status:** Confirmado (fato de estrutura; nenhuma falha de comportamento demonstrada)
- **Confiança:** Alta. `vitest.config.ts` tem `environment: "node"` e nenhum plugin do Svelte, e como existe um `vitest.config.ts` o `vite.config.js` (onde está o `sveltekit()`) não é lido pelos testes. Assim `$state` não é compilado. Nenhum teste importa um `.svelte.ts` a não ser por `import type` (`tests/compassos.test.ts:2`).
- **Ambiente:** `2260eac`
- **Evidência:** lógica sem nenhum teste unitário:
  - `src/lib/reproducao.svelte.ts:92-97, 148-158, 203-242, 260-281`: o contador `geracao` (Parar durante o `await`), `trocando` e `buscaPendente` (juntar as buscas da barra), mais a conversão de batida e andamento ao continuar com ajustes novos (`:244-254`).
  - `src/lib/biblioteca.svelte.ts:94-103`: o `ativo` que descarta mensagens do `Channel` que chegam depois de o `invoke` terminar.
  - `src/lib/partituras/partituras.svelte.ts:24-47`, `src/lib/hinario/hinario.svelte.ts:23-51`, `src/lib/instalando.svelte.ts`: ocupar e liberar, e as transições de fase.
  - A cobertura que existe é o e2e no Chrome (`tests/e2e/karaoke.mjs`). Ele não foi rodado nesta rodada (não aparece em `evidencias/`) e não prova o Android.
- **Pré-condições:** nenhuma.
- **Passos:** 1. Ler `vitest.config.ts`. 2. Procurar em `tests/` um import de valor de `*.svelte.ts`: não há nenhum.
- **Esperado:** as regras de concorrência da reprodução e da instalação, que já foram corrigidas mais de uma vez (os comentários citam casos vistos, por exemplo `biblioteca.svelte.ts:92-93`), têm teste unitário com um sintetizador ou um `invoke` falso.
- **Observado:** dá para testar as regras puras (`vezes.ts`, `partituras/baixar.ts`, `erros.ts`...), mas não as que guardam o estado. Uma regressão no `geracao` ou no `buscaPendente` só aparece no e2e ou nas mãos de quem usa.
- **Impacto:** o fluxo central (tocar, pausar, buscar e parar) depende de guardas assíncronos sem rede de proteção automática. Isso não é um defeito de agora, é um risco de mudança: `reproducao.svelte.ts` já teve 16 commits.
- **Recomendação:** compilar as runes nos testes, acrescentando `svelte()` de `@sveltejs/vite-plugin-svelte` (já está nas devDependencies) aos `plugins` do `vitest.config.ts`. Depois, escrever os testes de `reproducao` e `biblioteca` com `Sintetizador` e `invoke` falsos (`vi.mock`).
- **Regressão sugerida:** "Parar durante `sint.tocar` pendente não deixa som agendado"; "três `irPara` seguidos durante um reagendamento aplicam só o último"; "mensagem do canal depois do fim do `invoke` não chama `aoProgredir`".
- **Responsável sugerido:** 20. Apoio: 19 (automação; pode duplicar com uma lacuna de cobertura dela), 07 (temporização e seek).

### [P3] O ciclo de vida da gravação mora dentro de `Gravador.svelte`, com duas rotas de guardar quase iguais

- **ID:** ARQ-003
- **Status:** Confirmado (estrutura); nenhum defeito de comportamento demonstrado
- **Confiança:** Média. O risco é de manutenção. A perda de gravação em si é das personas 12 e 18.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/Gravador.svelte` tem 801 linhas, 7 `$effect`, as flags `gravando`, `protegida`, `tentativa`, `ocupado` e `destruido` (`:36-88`) e 26 commits no histórico (`git log -- src/lib/Gravador.svelte`). É o arquivo de pior nota no Tezcat (score 0, SRP com 48 funções).
  - Duas rotas para guardar a gravação, com regras parecidas e escritas duas vezes: `guardar` (`:214-250`) e `pararEGuardarAoSair` (`:565-601`). A mensagem do limite de espera está duplicada como literal (`:220`) e como constante (`:563`), e a segunda rota reconhece o estouro do prazo **comparando o texto** da mensagem (`:581`).
  - A parte de dispositivo já está fora do componente e testada (`gravador.ts`, `gravacoes.ts`, `metaGravacao.ts`, `organizar.ts`). O que sobra no componente é justamente a máquina de estados.
- **Pré-condições:** nenhuma.
- **Passos:** ler os trechos acima.
- **Esperado:** a máquina de estados da gravação (iniciar, parar, guardar com prazo, sair de cena, serviço do Android) num módulo que dê para testar, com o componente só desenhando.
- **Observado:** a máquina está no componente, e dá para testá-la só pelo e2e.
- **Impacto:** cada mudança nova (contexto, filtro de ruído, serviço em primeiro plano) mexe nas mesmas flags compartilhadas. Se as duas rotas de guardar divergirem, uma gravação pode ser perdida sem aviso, e nenhum teste unitário pegaria isso.
- **Recomendação:** na próxima mudança do Gravador, extrair a máquina de estados para `src/lib/gravacaoEmCurso.svelte.ts` (que já existe e já faz o espelho global), com uma única função de guardar com prazo (um `ErroDePrazo` próprio no lugar da comparação de texto), e cobri-la com os testes que ARQ-002 libera.
- **Regressão sugerida:** testes com um `gravador` e um `gravacoes` falsos: estouro do prazo seguido de escrita tardia; sair de cena durante a parada; gravação vazia.
- **Responsável sugerido:** 20. Apoio: 12 (persistência), 18 (ciclo de vida no Android).

### [P3] Erros do Rust fora do contrato `["codigo", ...]` chegam em português às telas em inglês e espanhol

- **ID:** ARQ-004
- **Status:** Confirmado
- **Confiança:** Alta. O caminho do texto até a tela está no código.
- **Ambiente:** `2260eac`, idioma en ou es
- **Evidência:**
  - `src-tauri/src/pacote.rs:345-352, 366, 371, 377, 387, 397`: `Recusada.motivo` é uma frase em português ("o hinário não tem esse hino", "passa de 8 MiB", "(paisagem) ..."), e os motivos de `svg::limpar` também (`src-tauri/src/svg.rs:129-207`).
  - `src/routes/ajustes/+page.svelte:332-337` mostra `partituras.recusadas[0].motivo` dentro de `partituras.recusadas`. Em `src/lib/i18n/en.ts:143` sai "First reason: {motivo}", e o motivo vem em português.
  - `src-tauri/src/lib.rs:12`: "pasta de dados indisponível" é texto solto, fora de `erro()`. Em `lib.rs:18` o mesmo erro é engolido por `.ok()` (cai no pacote de exemplo sem avisar).
- **Pré-condições:** idioma inglês ou espanhol; um pacote com alguma partitura recusada.
- **Passos:** 1. Trocar o idioma para English. 2. Instalar um pacote com um SVG que o filtro recusa. 3. Ler o aviso.
- **Esperado:** o motivo no idioma da pessoa, como já acontece com os 20 códigos de `ERROS_DO_RUST`.
- **Observado:** a frase do aviso sai em inglês e o motivo em português.
- **Impacto:** pequeno e localizado (o aviso só aparece quando há recusa), mas é a mesma fronteira que o projeto já resolveu com códigos, e ficou pela metade.
- **Recomendação:** levar `Recusada.motivo` ao mesmo formato `["codigo", ...]` de `hinario::erro` (com códigos como `svg_elemento`, `svg_atributo`, `sem_hino_no_hinario`...) e passá-lo por `traduzirErro` na tela.
- **Regressão sugerida:** um teste em Rust que confira que todo `motivo` decodifica como `["codigo", ...]`, e um teste em TS que confira que todo código novo tem texto nos três idiomas (o mesmo molde de `tests/erros.test.ts:45-53`).
- **Responsável sugerido:** 20. Apoio: 16 (textos). Se 16 abrir o mesmo sintoma, este é o mecanismo, e a contagem fica uma só.

### [P3] Regras de conteúdo duplicadas e sobras da importação por arquivo; uma das cópias mostra o JSON cru do erro

- **ID:** ARQ-005
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/hinario/hinario.svelte.ts:53-61`: `hinario.remover()` não é chamado em lugar nenhum. A página tem a sua própria cópia (`src/routes/ajustes/+page.svelte:166-175`), e a cópia mostra `String(err)` **sem** `traduzirErro` (`:173`). Numa falha de E/S a pessoa vê `["remover","..."]`, enquanto a versão do store traduziria.
  - O código do erro de download vira texto em quatro lugares, com regras diferentes: `ajustes/+page.svelte:98-102` (sons, com `armazenamento`), `:110-115` e `:130-137` (hinário e partituras: tudo que não é `rede` vira "arquivo") e `src/lib/AvisoHinario.svelte:31-36`. O `fase === "baixando" || … "conferindo" || … "instalando"` se repete em `ajustes/+page.svelte:279, 313, 353` e em `LinhaPacote.svelte:47`.
  - Sobras da importação por arquivo, que saiu da tela: `LIMITE_JSON_BYTES` (`src/lib/pacote.ts:4-6`) só é usado num teste (`tests/pacote.test.ts:56`). Os comentários de `pacote.ts:4-5`, `instalando.svelte.ts:2-3` e `hinario.svelte.ts:39` citam um "Importar" de arquivo em Ajustes que não existe mais. O download do hinário, por sua vez, não confere os 20 MiB antes de mandar o texto ao Rust (só o Rust confere, `hinario.rs:296-298`).
- **Pré-condições:** nenhuma para ler. Para ver o JSON cru: uma falha ao apagar o conteúdo.
- **Passos:** ler os trechos acima.
- **Esperado:** uma só função para cada regra (remover o conteúdo, código → texto) e comentários e constantes que reflitam o app atual.
- **Observado:** as regras estão repetidas com pequenas divergências, e há código morto que se apresenta como contrato ("É o mesmo limite do Rust... conferido em Ajustes").
- **Impacto:** baixo. O risco é a próxima mudança corrigir uma cópia e esquecer a outra (já aconteceu com a falta do `traduzirErro`).
- **Recomendação:** apagar a cópia da página e chamar `hinario.remover()`, juntando o mapeamento código → texto numa função só ao lado de `traduzirErro`, e no mesmo passo tirar `LIMITE_JSON_BYTES` e os comentários sobre a importação por arquivo.
- **Regressão sugerida:** teste unitário da função única de mapeamento (cada `CodigoErro` → uma chave existente nos três idiomas).
- **Responsável sugerido:** 20. Apoio: 22 (documentação no código), 16.

## Triagem do Tezcat (perfil strict): o que vale tratar e o que é régua

O Tezcat mede forma. Cruzei cada arquivo reprovado com o histórico de mudanças, a existência de testes e o risco que a forma traz. Resultado: **dos 54 arquivos reprovados, 3 valem tratamento por razão própria, cerca de 8 valem só quando forem mexidos, e o resto é ruído da régua para este projeto.**

### Vale tratar (há consequência concreta)

| Arquivo | Violação do Tezcat | Por que vale | Achado |
|---|---|---|---|
| `src/lib/Gravador.svelte` | SRP 48 funções, 618 linhas, 4 métodos > 30 linhas | Máquina de estados no componente, sem teste unitário, 26 commits, duas rotas de guardar | ARQ-003 |
| `src/lib/reproducao.svelte.ts` | SRP 28 funções, `tocar` 58 linhas, `reagendar` 40 | **O tamanho é ruído**; o problema real é não ter teste dos guardas | ARQ-002 |
| `src/lib/gravacoes.ts` / `gravador.ts` (classe) | SRP 14–15 métodos, nesting 4 | Só pelo lado das rotas de guardar duplicadas que os usam; a classe em si está testada | ARQ-003 |

### Tratar só quando for mexer (forma pesada, mas estável e testada)

| Arquivo | Violação | Avaliação |
|---|---|---|
| `tools/mscx2json/src/main.rs` | 1843 linhas, `converter_com` com 353 linhas e 28 ramos | Hotspot real (30 commits) e fonte dos dados musicais de todos os hinos, mas com 126 testes passando (`evidencias/cargo-mscx2json.txt`). Dividir por fase (ler, vozes, letra, JSON) na próxima mudança grande, não antes. Correção musical: 11. |
| `src/lib/Partitura.svelte` | `destacarCurvas` 82 linhas, nesting 5 | É DOM do karaokê; a parte pura já foi para `notas.ts` e `compassos.ts` (testados). Extrair só se o destaque mudar. |
| `src-tauri/src/pacote.rs` (módulo) | `importar_zip_com_progresso` 104 linhas, `preparar` 7 parâmetros | Código de segurança e atomicidade, bem testado. Refatorar por forma aumenta o risco. No máximo, juntar os parâmetros de `preparar` num `struct` quando for mexer. |
| `src/lib/compartilhar.ts` | `enviarAgora` nesting 5 | Fluxo de plataforma, pequeno. |
| `src/lib/contexto.ts` | `montarContexto`/`linhasDoContexto` nesting 4 | Funções puras e testadas (`tests/contexto.test.ts`). |
| `src/lib/webm.ts` | `lerOpusDoWebm` com 18 ramos | Um parser de contêiner é ramificado por natureza; manter enquanto os testes de `ogg`/`webm` passarem. |
| `src-tauri/gen/android/.../PonteServico.kt`, `ServicoAudio.kt`, `PonteCompartilhar.kt` | SRP, `onStartCommand` 51 linhas | **Correção ao relatório do Tezcat:** estes três arquivos são do app, não do modelo do Tauri (`git ls-files` mostra só eles e `MainActivity.kt` no pacote do app). Pesam, mas são de 18. |
| `tools/gerar-partituras.py`, `tools/analisar-timbres.py` | `marcar_notas` 65 linhas, `gerar_hino` 9 parâmetros | Ferramentas fora do APK. Só se voltarem a mudar muito. |

### Ruído da régua (não tratar)

- **DIP em tipos do próprio navegador ou da linguagem** (`gravador.ts`, `escuta.ts`: `Float32Array`, `DOMException`, `ArrayBuffer`, `Intl.NumberFormat`). Injetar isso não traz nada.
- **Tamanho de dicionário e de arquivo de teste:** `i18n/pt|en|es.ts` (~507 linhas cada), o `mod testes` de `pacote.rs` (1360), de `hinario.rs` (500) e de `mscx2json` (2020), e `tools/test_gerar_partituras.py` (630).
- **Violações exatamente no limite** ("6 branches (limite: 6)", "5 parâmetros (limite: 5)", "30 linhas (limite: 30)"): `Gravador.iniciar`, `QualNota.iniciar`, `suavizador.entrar`, `baixar.baixarZip`, `ogg.pagina`, `organizar.mesclar`, `verificar-movimento.main` e outros.
- **Tabelas de busca e listas de permitidos com muitos ramos:** `svg.rs::escrever` (13 ramos; é o filtro do SVG, não deve ser mexido por forma), `licencas.ts::textoDaLicenca`, `instrumentos.ts::tipoDaVoz`, `hinario.rs::ler`.
- **Módulos coesos com muitas funções pequenas:** `preferencias.ts` (28 funções, todas pares ler e salvar validados), `busca-hinos.ts` (31 funções puras e testadas, 1 commit), `metronomo.ts`/`metronomo.svelte.ts`.
- **`main()` de script de linha de comando** em `tools/*.py` (`contraste.py` com 32 ramos, `verificar-traducoes.py`, `montar-*.py`, `preparar-sons.py`): é o tratamento de argumentos de uma ferramenta de manutenção.
- **`sintetizador.ts::agendarNota`** com 7 parâmetros: uma função interna, com uma chamada só (`:231`).

## Verificações sem achado (checklist)

- **Regras puras isoladas (2):** sim. `vezes.ts`, `letra.ts`, `karaoke.ts`, `notas.ts`, `compassos.ts`, `busca-hinos.ts`, `organizar.ts`, `partituras/baixar.ts` (com dependências injetadas) e `erros.ts` têm teste próprio em `tests/`.
- **Tipos na fronteira (5):** `Hino`/`Pacote` em `biblioteca.svelte.ts:8-38` espelham à mão as `struct` de `hinario.rs:15-165`; conferi campo a campo e batem (opcionais do Rust ↔ `?: … | null`). O `invoke<T>` não valida em tempo de execução, mas quem valida o JSON importado é o Rust, então é aceitável. O `localStorage` é validado ao ler (`preferencias.ts:19-46`).
- **Validação duplicada JS/Rust (7):** os limites batem (20 MiB do JSON, 150 MiB do zip; `pacote.ts:6,10` ↔ `hinario.rs:281`, `pacote.rs:44`). O teste `tests/pacote.test.ts:55-56` só fixa o lado JS, então uma mudança no Rust não seria percebida, mas o Rust é quem decide e o JS só antecipa. O corte do download em 100 MiB (`sons/extrair.ts:9`) torna a guarda de 150 MiB em `biblioteca.svelte.ts:89` inalcançável na prática; isso já está documentado em `pacote.ts:8-9`.
- **Cancelamento e mudança de rota (3):** a reprodução sobrevive à navegação de propósito (`reproducao.svelte.ts:1-2`); a `Partitura` é recriada a cada hino; o `Channel` tardio é descartado. O ponto fraco é o modelo de threads (ARQ-001) e a falta de testes (ARQ-002).
- **"Conteúdo mudou → `reproducao.limpar()`" (pergunta do perfil):** a regra fica nos chamadores (`hinario.svelte.ts:39`, `:56`, `ajustes/+page.svelte:170`) e não em `biblioteca.importar/remover`. Hoje todos os chamadores a seguem, então não há achado, mas é mais um contrato só por convenção (fica junto de ARQ-005).
- **Dependências (8):** 7 dependências de execução, todas usadas (`pitchy`, `smplr`, `fflate`, `@sapphi-red/web-noise-suppressor`, três do Tauri). Ferramentas atuais (Svelte 5, Kit 3, Vite 8, TS 6, Vitest 5). Nada sobrando para uma equipe de uma pessoa. Licenças: 15.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npm run check` (rodado pela coordenação) | desktop | Passou (0 erros, 0 avisos, 359 arquivos) | `evidencias/check.txt` |
| T-02 | `vitest run` (coordenação) | node | Passou (40 arquivos, 550 testes) | `evidencias/vitest.txt` |
| T-03 | `cargo test` do app e do `mscx2json` (coordenação) | desktop | Passou (106 + 4 ignorados; 126) | `evidencias/cargo-app.txt`, `evidencias/cargo-mscx2json.txt` |
| T-04 | Conferência dos códigos de erro Rust ↔ `ERROS_DO_RUST` (grep de `erro("…")`) | estático | Batem (20 = 20) | `src-tauri/src/*.rs`, `src/lib/erros.ts:10-31` |
| T-05 | Busca por `unwrap`/`expect` fora de testes no Rust do app | estático | Só `lib.rs:81` (o `run()` do Tauri) | `src-tauri/src/*.rs` |
| T-06 | Corrida remover × instalar partituras (ARQ-001) | — | Não executado | — |

## Testes não executados

- **ARQ-001 no aparelho:** cronometrar a interface durante "Remover hinário" com as partituras instalando, e ver se há ANR. Precisa de Android e de um pacote real de partituras (persona 18).
- **ARQ-001 no desktop:** reproduzir o congelamento no `tauri dev`. Builds e `tauri` não são permitidos nesta rodada.
- **e2e (`npm run test:e2e`):** proibido nesta rodada e ausente em `evidencias/`. É a única cobertura atual dos stores (ARQ-002) e do Gravador (ARQ-003).
- Nenhum `npx vitest run` adicional: não havia arquivo de teste já existente que provasse algo além do que está em `evidencias/vitest.txt`, e a regra da rodada não me deixa criar um.

## Riscos a verificar

- Thread principal presa em `trancar()` impede a entrega dos avisos do `Channel` de progresso no Android (e pode chegar a travar de vez, se `Channel::send` esperar pela thread principal). Motivo da incerteza: o comportamento interno do Tauri no Android. Verificação: ARQ-001 no aparelho. Persona 18.
- `carregar_hinario` engole a falha de `app_data_dir` (`lib.rs:18`, `.ok()`) e mostra o pacote de exemplo como se nada houvesse instalado. No Android essa falha é improvável. Verificação: um teste com o diretório indisponível. Persona 12.
- Tempo de `importar_partituras` com o pacote completo (~960 SVG) num celular modesto, que é o que define o tamanho da janela de ARQ-001. Persona 17.

## Plano de regressão

1. Remover o hinário durante a instalação das partituras: a interface responde, e o estado final é sem hinário e sem `partituras.novo` (Rust com duas threads + aparelho).
2. Testes unitários de `reproducao.svelte.ts` e `biblioteca.svelte.ts` com as runes compiladas no vitest (ARQ-002).
3. Teste do motivo de recusa codificado e traduzido nos três idiomas (ARQ-004).
4. Teste da função única de código → texto do download (ARQ-005).

## Encaminhamentos e decisão

- **Outras personas a envolver:** 18 e 17 (ARQ-001), 19 e 07 (ARQ-002), 12 e 18 (ARQ-003), 16 (ARQ-004), 22 (ARQ-005).
- **Pendências do responsável:** decidir se ARQ-002 (ligar a compilação das runes no vitest) entra antes da próxima mudança em `reproducao` ou no Gravador.
- **Recomendação de aceite:** aceite com condições. Nada bloqueia o teste fechado. ARQ-001 é uma correção pequena e deve entrar logo.

## Veredito da persona

**Aceite com condições.** A estrutura está acima do que se espera de um projeto 0.3.x de uma pessoa: as regras puras estão isoladas e testadas, o contrato de erro usa códigos e bate dos dois lados, o Rust de produção não tem `unwrap` e o `svelte-check` passa limpo. **Uma regra crítica espalhada sem contrato claro?** Sim, "um escritor do conteúdo por vez": ela está metade no JS (`instalando`, que só cobre os downloads), metade no Rust (`TRANCA`), e o modelo de threads dos comandos Tauri não acompanha (ARQ-001). **Uma refatoração que reduz risco comprovado?** Duas pequenas: tornar `async` os comandos de disco (ARQ-001) e compilar as runes nos testes para cobrir os guardas de concorrência (ARQ-002). A grande ("dividir os arquivos que o Tezcat reprova") **não** se justifica por si: só o Gravador tem razão concreta (ARQ-003), e mesmo ele só deve ser mexido na próxima mudança, com teste.

## Para o coordenador (00)

**As 5 coisas mais importantes:**

1. **ARQ-001 (P2):** comandos de disco síncronos na thread principal mais a tranca do Rust. "Remover hinário" durante a instalação das partituras prende a interface. Correção de poucas linhas (`async fn`).
2. **ARQ-002 (P2):** os guardas de concorrência da reprodução e da instalação (`geracao`, `buscaPendente`, `ativo` do canal) não têm teste unitário porque o vitest não compila runes. Ligar o plugin do Svelte no `vitest.config.ts` libera isso.
3. **Tezcat:** das 54 reprovações, só `Gravador.svelte` (e, por tabela, `reproducao.svelte.ts` pela falta de testes) tem consequência concreta. O resto é forma estável e testada, ou ruído da régua (DIP em tipos do navegador, dicionários, arquivos de teste, valores no limite, `main()` de script). Os três `.kt` de `src-tauri/gen/android/.../bibliotecamusical/` são do app, não do modelo do Tauri, ao contrário do que o relatório do Tezcat supõe.
4. **ARQ-004 (P3):** os motivos de partitura recusada saem em português nas telas en/es. É o único trecho da fronteira Rust/TS fora do contrato `["codigo", ...]`.
5. **ARQ-005 (P3):** `hinario.remover()` está morto e a cópia na página mostra o JSON cru do erro; há restos da importação por arquivo (constante e comentários).

**Possível duplicação:** ARQ-002 com a 19 (lacuna de cobertura); ARQ-004 com a 16 (texto sem tradução: aqui está o mecanismo); ARQ-001 com a 18, se ela observar ANR no aparelho; ARQ-003 com a 12 e a 18, se elas abrirem perda de gravação (aqui está só a causa estrutural).

**Tratar primeiro:** ARQ-001 (barato e evita congelamento), depois ARQ-002 (protege o fluxo central antes das próximas mudanças em `reproducao` e no Gravador). ARQ-003 só depois de ARQ-002.
