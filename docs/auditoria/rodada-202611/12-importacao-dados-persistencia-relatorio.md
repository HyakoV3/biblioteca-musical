# Relatório da persona 12: importação, validação e persistência

## Identificação

- **Persona / auditor:** 12, importação, validação e persistência (fronteira Rust↔WebView, `localStorage`, IndexedDB e Cache API)
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6), worktree `/home/eduardo/Development/BibliotecaMusical-auditoria`
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código Rust e TypeScript, e testes unitários no Linux (Node). Nenhum aparelho Android.
- **Artefatos analisados:** `src-tauri/src/{hinario.rs,pacote.rs,lib.rs}`, `src/lib/{biblioteca.svelte.ts,pacote.ts,erros.ts,preferencias.ts,gravacoes.ts,metaGravacao.ts,instalando.svelte.ts,ultimoHino.svelte.ts,metronomoPrefs.ts,afinadorPrefs.ts,saidaAudio.ts,tema.svelte.ts,notacao.svelte.ts}`, `src/lib/i18n/index.svelte.ts`, `src/lib/hinario/*`, `src/lib/partituras/*`, `src/lib/sons/{armazenamento.ts,pacotes.svelte.ts,extrair.ts}`, `src/lib/Gravador.svelte` (só o trecho que guarda), `src/lib/LinhaPacote.svelte`, `src/routes/+page.svelte`, `src/routes/hino/[numero]/+page.svelte`, `src/routes/ajustes/+page.svelte`, `src/app.html`, `docs/FORMATO.md`.
- **Ambiente e pré-requisitos:** as evidências de `cargo test` (106 passaram, 4 ignorados) e de `vitest` (550 passaram) em `docs/auditoria/rodada-202611/evidencias/`. Rodei uma vez, sem efeito colateral, `npx vitest run` em 6 arquivos do meu domínio (83 testes passaram) e um `node -e` de uma linha para conferir a semântica do operador `in`.

### Caminhos do perfil (escritos para a 0.3.0) confirmados

| Caminho | Situação em `2260eac` |
|---|---|
| `src-tauri/src/hinario.rs`, `pacote.rs`, `lib.rs` | existem |
| `src/lib/biblioteca.svelte.ts`, `pacote.ts`, `preferencias.ts` | existem |
| `src/routes/ajustes/+page.svelte` | existe. **A importação manual de JSON e de zip saiu da tela.** Hinário e partituras agora só entram por download conferido pelo manifesto (`src/lib/hinario/hinario.svelte.ts`, `src/lib/partituras/partituras.svelte.ts`). |
| `docs/FORMATO.md` | existe (seção "Importar" já descreve o download) |
| `tests/pacote.test.ts`, `tests/preferencias.test.ts` | existem |
| Fora do perfil, no meu domínio desde a 0.3.0 | `src/lib/gravacoes.ts` (IndexedDB `bm-gravacoes`), `src/lib/sons/armazenamento.ts` (Cache API), `src/lib/metaGravacao.ts`, as preferências novas (metrônomo, afinador, saída de áudio, notação, último hino) |

## Escopo e método

- **Dentro do escopo:** validação do `hinario.json` no Rust, troca atômica de arquivos, tranca entre comandos, importação das partituras (zip em base64), remoção, volta ao exemplo, estado da biblioteca na interface, mensagens de erro do Rust, `localStorage`, IndexedDB das gravações e a gravação dos sons no Cache API.
- **Fora do escopo:** limpeza do SVG (`svg.rs`: personas 10 e 14), download e manifesto (13), ciclo de vida do Android (18), reprodução (07).
- **Método:** revisão estática com cadeia de chamadas, mais a leitura dos testes existentes. Nenhum teste novo foi escrito, e nenhum arquivo além deste relatório foi criado.
- **Dados usados:** só entradas sintéticas descritas neste relatório. Nada de conteúdo de terceiros.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 5
- **Riscos não verificados:** 4 (seção "Riscos a verificar")
- **Bloqueadores de publicação:** nenhum

O núcleo está bem feito. O Rust valida antes de gravar, grava o JSON num temporário e faz `rename`, serializa importações e remoções com uma tranca, prepara as partituras numa pasta à parte, recusa o zip inteiro por nome, limite ou duplicata e amarra as partituras ao `id` do hinário. O IndexedDB grava metadados e áudio numa transação só e trata a confirmação que chega depois do tempo limite. As preferências do `localStorage` são validadas ao ler e toleram armazenamento indisponível. O defeito real está na interface: um erro de carga do hinário **não sai mais da tela** sem reiniciar o app, nem depois de a pessoa resolver o problema.

### Respostas às perguntas do perfil

- **A operação é atômica quando precisa ser?** Na importação do `hinario.json`, sim do ponto de vista lógico: um arquivo inválido nunca substitui o atual (`hinario.rs:314-322`; teste `importar_invalido_nao_substitui_o_atual`). Contra queda de energia, não há garantia: falta `fsync` antes do `rename`. Na troca das partituras há uma janela não atômica (apaga a pasta antiga e só depois renomeia a nova), e a remoção do conteúdo tem duas etapas (PERS-002). No IndexedDB, sim: `salvar`, `apagar` e `apagarTodas` usam uma transação só sobre `meta` e `blobs` (`gravacoes.ts:169-172`, `:245-256`).
- **A persistência sobrevive a reinício e dados parciais?** Sobrevive a reinício: o Rust relê `content/hinario.json`, e as preferências e gravações ficam no WebView. Com dados parciais, o Rust se comporta bem (recusa o arquivo e mostra o erro, sem esconder o problema atrás do exemplo), mas a interface fica presa nesse erro (PERS-001). Para as preferências do `localStorage`, sim, com uma exceção pequena no idioma (PERS-004).

## Achados

### [P2] O erro de carga do hinário não some depois que a pessoa resolve o problema, e sem rede não há saída na interface

- **ID:** PERS-001
- **Status:** Confirmado (pela leitura do código; o fluxo não foi executado na interface)
- **Confiança:** Alta. A cadeia é curta e determinística: `erro` só é limpo dentro de `carregar()`, e `carregar()` sai logo no começo quando `pacote` já existe.
- **Ambiente:** `2260eac`, qualquer plataforma. Dado de teste: um `content/hinario.json` truncado (por exemplo `{ "versao": 1, "hinario": {`).
- **Evidência:**
  - `src/lib/biblioteca.svelte.ts:66-77`: `if (pacote || carregando) return;` vem antes de `erro = "";`, e no `catch` fica `erro = String(e)`.
  - `src/lib/biblioteca.svelte.ts:80-84`, `:109-112` e `:120-124`: `importar`, `removerPartituras` e `remover` mudam `pacote` e **não** limpam `erro`.
  - `src/routes/+page.svelte:149-151`: `{#if biblioteca.erro}` vem antes da lista, e o botão "Tentar de novo" chama `biblioteca.carregar()`, que sai sem fazer nada quando `pacote` já existe.
  - `src/routes/hino/[numero]/+page.svelte:246-248`: com `biblioteca.erro`, a tela do hino mostra só o erro.
  - `src-tauri/src/hinario.rs:229-233`: um `hinario.json` que existe e é inválido devolve erro, sem cair no exemplo (comportamento documentado em `docs/FORMATO.md`, "Onde o app lê").
  - `src/routes/ajustes/+page.svelte:105` e `src/lib/LinhaPacote.svelte:51-54`: com `pacote === null`, o hinário aparece como "não instalado", e o botão **Remover** não aparece. O único botão é **Baixar**, que precisa de rede.
- **Pré-condições:** um `hinario.json` ilegível em `content/`, seja por gravação interrompida (ver PERS-002), por versão incompatível depois de uma troca de app ou por erro de leitura.
- **Passos:** 1. Abrir o app com o `hinario.json` corrompido: aparece "Erro ao carregar o hinário". 2. Ir a Ajustes → Conteúdo → Baixar o hinário (com rede); a instalação dá certo e `pacote` passa a existir. 3. Voltar à tela inicial ou abrir um hino.
- **Esperado:** depois da instalação (ou de uma remoção), o erro some e a lista aparece. Sem rede, haveria um jeito de apagar o arquivo ruim e voltar ao exemplo.
- **Observado:** a tela inicial e a do hino continuam mostrando o erro antigo, e "Tentar de novo" não faz nada, até a pessoa fechar e abrir o app. Sem rede, não existe saída na interface. A única saída é "Limpar dados" do Android, que **também apaga as gravações do IndexedDB**.
- **Impacto:** depois de um arquivo corrompido, o fluxo principal (abrir hinos) fica bloqueado na sessão. Offline, ele fica bloqueado até haver rede, e a saída óbvia destrói as gravações da pessoa.
- **Recomendação:** zerar `erro` sempre que `pacote` receber um valor novo (em `importar`, `importarPartituras`, `removerPartituras` e `remover`) e, com `erro` presente, oferecer em Ajustes o **Remover conteúdo** (o comando `remover_conteudo` já apaga o `hinario.json` e volta ao exemplo).
- **Regressão sugerida:** teste unitário de `biblioteca` com `invoke` simulado: `carregar_hinario` rejeita, depois `remover_conteudo` resolve com o exemplo, e então `biblioteca.erro === ""` e `pacote.exemplo === true`. No e2e, conferir que a tela inicial lista os hinos depois disso.
- **Responsável sugerido:** interface (biblioteca e Ajustes)
- **Persona(s) de apoio:** 04 (estado da UI), 18 (recuperação no Android)

### [P3] A gravação em disco não é durável contra queda de energia, e duas trocas têm uma janela não atômica

- **ID:** PERS-002
- **Status:** Provável (as janelas estão no código; o efeito de uma queda de energia num aparelho real não foi provado)
- **Confiança:** Média. Depende do sistema de arquivos do aparelho (ext4 ou f2fs) e do momento da interrupção.
- **Ambiente:** `2260eac`, Rust no desktop e no Android
- **Evidência:**
  - `src-tauri/src/hinario.rs:319-322`: `std::fs::write(&tmp, json)` e logo depois `std::fs::rename(&tmp, …hinario.json)`, sem `File::sync_all` no temporário nem na pasta.
  - `src-tauri/src/pacote.rs:289-293`: a troca das partituras faz `remove_dir_all(partituras)` e **depois** `rename(partituras.novo, partituras)`. O comentário do módulo (`pacote.rs:12-13`) promete "tudo ou nada".
  - `src-tauri/src/hinario.rs:356-360`: `remover` apaga o `hinario.json` e **depois** as partituras. Se a segunda etapa falhar, a função devolve erro com o hinário já apagado, e a interface continua mostrando o pacote antigo (`biblioteca.svelte.ts:121` não atribui nada quando há erro).
- **Pré-condições:** queda de energia, processo morto pelo sistema ou erro de E/S no meio da troca.
- **Passos:** em ambiente de teste, injetar uma falha entre o `remove_dir_all` e o `rename` (ou matar o processo ali). Depois, reabrir.
- **Esperado:** o conteúdo anterior continua inteiro, ou o novo está inteiro.
- **Observado:** pela leitura do código, quem morre entre as duas chamadas da troca fica **sem partituras** (a pasta `partituras.novo` sobra, e `numeros()` devolve lista vazia). Um `hinario.json` renomeado sem `fsync` pode reaparecer vazio ou truncado depois de uma queda de energia, e isso leva ao PERS-001.
- **Impacto:** perda das partituras (dá para baixar de novo, cerca de 19 MB) ou um hinário ilegível. Não há perda de dado pessoal.
- **Recomendação:** dar `sync_all` no temporário antes do `rename` e, na troca das partituras, renomear a pasta antiga para `partituras.velho`, renomear a nova e só então apagar a velha. Na inicialização, se `partituras` faltar e `partituras.velho` existir, restaurar a velha.
- **Regressão sugerida:** teste Rust que simula a falha entre as etapas (com uma função de troca injetável) e confere que `numeros()` continua devolvendo as partituras antigas.
- **Responsável sugerido:** Rust (`hinario.rs`, `pacote.rs`)
- **Persona(s) de apoio:** 18 (morte do processo no Android), 14

### [P3] O hinário não tem faixa validada para notas, andamento, número do hino e nomes de voz

- **ID:** PERS-003
- **Status:** Confirmado quanto à falta de validação. O efeito na reprodução é Provável.
- **Confiança:** Média. A entrada só chega por um manifesto com SHA-256 fixo no app, então o caso real é um erro do conversor ou do responsável, e não um ataque.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src-tauri/src/hinario.rs:143`: `Nota(pub f32, pub f32, pub u8)`, sem conferência de `inicio >= 0`, `duracao > 0` nem `midi <= 127`. `hinario.rs:26` (`numero: u32`, o 0 é aceito), `:39` (`andamento: Option<u32>`, aceita 0 ou 4 bilhões) e `:147` (`nome: String`, vazio ou repetido). Em `ler()` e `validar()` (`hinario.rs:175-222`, `:295-309`), só há conferência de versão, vozes do final e da introdução, lista vazia e números repetidos.
  - `src/lib/reproducao.svelte.ts:120` e `src/lib/Player.svelte:27,133`: usam `hino.andamento ?? 90` **sem** limitar a `ANDAMENTO_MIN` e `ANDAMENTO_MAX` (40 e 160, `reproducao.svelte.ts:41-42`). Com `andamento: 0`, `reproducao.svelte.ts:249,273` calcula `batida = decorrido * 0 / 60 = 0` (a busca não anda), enquanto `sintetizador.ts:198` usa `Math.max(andamento, 1)`.
  - `src/lib/sintetizador.ts:228-231` e `:66-69`: uma nota com `inicio` muito negativo gera um `ini` negativo, que vai para `setValueAtTime`. A Web Audio recusa tempo negativo com `RangeError`, no meio do agendamento.
  - `src-tauri/src/pacote.rs:102-105` recusa `hino-0.svg`, e `src/lib/preferencias.ts:238` recusa 0 como último hino. O hino 0 entra no hinário, mas não pode ter partitura nem ser "continuado".
- **Pré-condições:** um `hinario.json` com valores fora da faixa (gerado por erro do conversor ou editado à mão).
- **Passos:** ver as amostras E-09 a E-12 na tabela de entradas.
- **Esperado:** o Rust recusa (ou descarta, como já faz com `sincronia` e `compassos`) o que está fora da faixa, com um erro que diz o hino.
- **Observado:** o arquivo é aceito, e o problema só aparece ao tocar o hino.
- **Impacto:** um hino mudo, travado ou que não avança, sem uma mensagem que aponte o dado errado. Fica localizado num hino.
- **Recomendação:** em `ler()`, recusar com `["nota_invalida", hino, voz]` nota com tempo negativo ou não finito, duração `<= 0` ou `midi > 127`, e `andamento` fora de 20 a 300. Na interface, limitar `hino.andamento` à faixa do controle ao montar a configuração.
- **Regressão sugerida:** testes Rust com as amostras E-09 a E-12, e teste de `reproducao` com `andamento: 0`.
- **Responsável sugerido:** Rust (`hinario.rs`)
- **Persona(s) de apoio:** 07 (efeito na reprodução), 11 (o conversor deveria nunca gerar esses valores)

### [P3] Um idioma salvo com o nome de uma propriedade de `Object` derruba toda a interface

- **ID:** PERS-004
- **Status:** Confirmado (código, mais a semântica do `in` conferida no Node). Não reproduzido na tela.
- **Confiança:** Alta quanto ao mecanismo. A probabilidade é baixa, porque só o próprio app grava essa chave.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/i18n/index.svelte.ts:29`: `const ehIdioma = (x) => typeof x === "string" && x in IDIOMAS;`, e o `in` também enxerga o protótipo.
  - `src/lib/i18n/index.svelte.ts:64` e `:72`: `IDIOMAS[atual].dic[chave]`. Com `atual = "toString"`, a expressão vira `Function.prototype.toString.dic`, que é `undefined`, e o acesso seguinte lança `TypeError` em toda chamada de `t()`.
  - Execução: `node -e` mostrou que `"toString" in {pt,es,en}` é `true` (e o mesmo vale para `constructor`, `__proto__` e `valueOf`), enquanto `Object.hasOwn` dá `false`.
  - As demais leituras do `localStorage` usam `includes` ou `Object.keys` e não têm o problema (`tema.svelte.ts:14`, `estilos.ts:17`, `notacao.ts:8`, `saidaAudio.ts:19-20`, `afinadorPrefs.ts:118`).
- **Pré-condições:** `localStorage["idioma"]` com `toString`, `constructor`, `valueOf` ou outra propriedade de `Object.prototype` (armazenamento corrompido, versão futura ou edição pelo depurador).
- **Passos:** 1. Gravar `localStorage.idioma = "constructor"`. 2. Recarregar.
- **Esperado:** o valor inválido é descartado e vale o idioma do sistema, como nas outras preferências.
- **Observado (pela leitura):** a primeira chamada de `t()` lança erro, e o app não monta. O valor continua salvo, então o problema se repete em toda abertura.
- **Impacto:** o app fica inutilizável até "Limpar dados", o que apaga as gravações. A chance de acontecer é muito baixa.
- **Recomendação:** trocar `x in IDIOMAS` por `Object.hasOwn(IDIOMAS, x)`.
- **Regressão sugerida:** em `tests/`, ler o idioma inicial com `localStorage.idioma` igual a `"toString"` e `"__proto__"` e esperar o padrão.
- **Responsável sugerido:** i18n
- **Persona(s) de apoio:** 16 (dona do i18n)

### [P3] As mensagens de erro do Rust mentem sobre o pacote, falam de "hinário" para partituras e mostram o caminho interno

- **ID:** PERS-005
- **Status:** Confirmado
- **Confiança:** Alta (textos e chamadas no código)
- **Ambiente:** `2260eac`, nos três idiomas
- **Evidência:**
  - `src/lib/i18n/pt.ts:24` (e `en.ts:24`, `es.ts:24`): `zip_inesperado` diz "Só entram hinario.json e partituras/hino-N.svg". Mas o `hinario.json` **recusa** o pacote (`pacote.rs:654-655`, `docs/FORMATO.md` "nada de `hinario.json`"), e a variante `hino-N-paisagem.svg`, que é aceita, não aparece no texto.
  - `src/lib/i18n/pt.ts:17-19`: `gravar`, `ler` e `remover` dizem "o hinário", mas também são usados pelas partituras (`pacote.rs:124-126`, `:414`, `:425`, `:454`, `:471`).
  - `src-tauri/src/hinario.rs:232`, `:339` e `pacote.rs:414`, `:425`, `:471`: o detalhe de `ler` é `format!("{}: {e}", arquivo.display())`, ou seja, o caminho absoluto da pasta de dados do app, que a tela mostra (`+page.svelte:150`).
  - `src/routes/ajustes/+page.svelte:173`: `t("remover.erro", { erro: String(err) })` **sem** `traduzirErro`, então mostra o JSON cru (`["remover","…"]`). O mesmo fluxo em `hinario.svelte.ts:59` e em `+page.svelte:150` passa por `traduzirErro`.
  - `src-tauri/src/hinario.rs:177`: o detalhe de `json_invalido` é a mensagem do `serde_json`, em inglês, nas três línguas.
- **Pré-condições:** um erro de E/S ou um pacote recusado.
- **Passos:** forçar a falha em `remover_conteudo` (pasta sem permissão, em ambiente de teste) e ler o aviso em Ajustes.
- **Esperado:** uma mensagem traduzida e verdadeira, sem caminho interno.
- **Observado:** um texto que orienta errado (manda pôr `hinario.json` no zip), um JSON cru e um caminho absoluto.
- **Impacto:** confunde quem lê e dá suporte, sem quebrar nenhum fluxo.
- **Recomendação:** corrigir o texto de `zip_inesperado`, separar os códigos de partitura (`partituras_gravar` etc.), mandar só o nome do arquivo (e não o caminho) no detalhe e passar o erro de Ajustes por `traduzirErro`.
- **Regressão sugerida:** em `tests/erros.test.ts`, conferir que nenhum texto `erro.rust.*` cita `hinario.json` como aceito no zip, e conferir o `remover` de Ajustes com um erro em JSON.
- **Responsável sugerido:** interface e Rust
- **Persona(s) de apoio:** 16 (texto nos três idiomas), 14 (caminho interno)

### [P3] O `FORMATO.md` e o código guardam restos da importação manual e contradizem a validação

- **ID:** PERS-006
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `docs/FORMATO.md:165` diz que a sincronia com "estrofe 0" é descartada, mas o código a aceita como coro (`hinario.rs:115-122`; teste `sincronia_com_o_coro_na_estrofe_0_e_aceita`), e o próprio documento diz isso na linha 151.
  - `docs/FORMATO.md:14-19`: o exemplo traz `armadura` e `modo` (o Rust os ignora em silêncio, já que não há `deny_unknown_fields`) e `"partitura": "partituras/001.pdf"`, que contradiz o `partituras/hino-N.svg` da linha 228.
  - `src/lib/pacote.ts:4-6`: `LIMITE_JSON_BYTES` "conferido em Ajustes pelo `file.size`" não é usado em nenhum lugar (o seletor de arquivo saiu). O mesmo resto aparece em `src/lib/instalando.svelte.ts:3` ("desabilitar o Importar de arquivo") e em `src/lib/hinario/hinario.svelte.ts:39`.
  - `src-tauri/src/pacote.rs:1`: "importa o `hinario.json` e os `partituras/hino-N.svg`", mas o zip não aceita `hinario.json`.
- **Pré-condições:** nenhuma
- **Passos:** ler os trechos citados
- **Esperado:** o documento de formato bate com o leitor.
- **Observado:** contradições pontuais, e uma constante morta que dá a impressão de existir uma barreira de tamanho que não existe na interface. O limite real é o do Rust (`hinario.rs:296`), mais o tamanho exato do manifesto.
- **Impacto:** quem gera um hinário à mão ou confere a validação pode ser enganado. Nenhum efeito no app.
- **Recomendação:** alinhar o `FORMATO.md` ao leitor (estrofe 0, exemplo sem campos não lidos e com `.svg`) e apagar `LIMITE_JSON_BYTES` e os comentários sobre o "Importar" de arquivo.
- **Regressão sugerida:** um teste Rust que lê o exemplo do `FORMATO.md` e confere que todo campo é conhecido.
- **Responsável sugerido:** documentação
- **Persona(s) de apoio:** 22 (documentação), 20 (código morto)

## Tabela de invariantes

| # | Invariante | Onde se garante | Situação |
|---|---|---|---|
| I1 | JSON inválido, de versão desconhecida, vazio ou com número repetido nunca substitui o hinário atual | `hinario.rs:295-322` (valida antes de gravar; temporário e `rename`) | Garantido; testes `importar_invalido_nao_substitui_o_atual` e `importar_rejeita_vazio_e_numero_repetido` passaram (`evidencias/cargo-app.txt`) |
| I2 | O `final` e a `introducao` têm as mesmas vozes da passada normal, na mesma ordem | `hinario.rs:195-220` | Garantido; testes passaram |
| I3 | `sincronia` e `compassos` malformados derrubam só o extra, não o hino | `hinario.rs:184-193` | Garantido; testes passaram |
| I4 | Hinário inválido em disco mostra erro, e não o exemplo | `hinario.rs:229-233` | Garantido no Rust; a interface fica presa no erro (PERS-001) |
| I5 | Uma importação ou remoção por vez | `hinario.rs:283-292`, tranca em `importar`, `remover`, `remover_partituras` e no zip | Garantido; testes `*_espera_a_tranca` e `importacoes_em_paralelo_deixam_o_disco_consistente` |
| I6 | Um zip com nome inesperado, repetido, grande demais ou com muitos arquivos não toca no disco | `pacote.rs:219-259` | Garantido; testes passaram |
| I7 | Nenhum nome do zip vira caminho no disco | `pacote.rs:92-113`, `:392` | Garantido |
| I8 | A troca das partituras é tudo ou nada | `pacote.rs:284-298` | Parcial: há uma janela entre apagar e renomear (PERS-002) |
| I9 | As partituras valem só para o hinário com o mesmo `id` | `pacote.rs:420-448` (marca `.hinario`) | Garantido; testes `importar_json_de_outro_hinario_apaga_as_partituras` e `marca_ilegivel_nao_apaga_as_partituras_e_o_erro_sobe` |
| I10 | Remover as partituras mantém o hinário, a letra e o áudio | `pacote.rs:451-457`, `hinario.rs:344-350` | Garantido; teste `remover_so_as_partituras_mantem_o_hinario` |
| I11 | Remover o conteúdo volta ao exemplo, não mexe nas gravações e é idempotente | `hinario.rs:353-363` | Garantido (`remover_volta_ao_exemplo`); a ordem das duas etapas não é atômica (PERS-002) |
| I12 | Preferência corrompida ou armazenamento indisponível voltam ao padrão sem quebrar | `preferencias.ts`, `metronomoPrefs.ts`, `afinadorPrefs.ts`, `saidaAudio.ts`, `tema.svelte.ts`, `notacao.svelte.ts`, `app.html:11-18` | Garantido, com exceção do idioma (PERS-004) |
| I13 | Uma gravação entra com metadados e áudio juntos, ou não entra | `gravacoes.ts:37-60`, `:169-172` (uma transação, `abort` no erro síncrono) | Garantido |
| I14 | Uma gravação confirmada depois do tempo limite não some nem duplica | `Gravador.svelte:214-251` (`salvando.then` insere ou apaga) | Garantido no código; no aparelho, a verificar (persona 18) |
| I15 | Nome e estrela lidos do IndexedDB são validados | `gravacoes.ts:201`, `metaGravacao.ts:36-40` | Garantido em `listarTodas` (o único caminho usado pela tela) |
| I16 | Uma conexão do IndexedDB fechada pelo sistema é reaberta | `gravacoes.ts:104-110` | Garantido |
| I17 | Um pacote de sons com falha no meio não fica pela metade | `sons/pacotes.svelte.ts:98-106` | Parcial (ver o risco R3) |

## Amostras de entrada fictícias (esperado e real)

"Real" vem dos testes já rodados neste commit (`evidencias/cargo-app.txt`) ou da leitura do código, como indicado.

| # | Entrada sintética | Esperado | Real | Fonte |
|---|---|---|---|---|
| E-01 | `{ quebrado` sobre um hinário válido | recusa `json_invalido`; o atual fica | igual | teste `importar_invalido_nao_substitui_o_atual` |
| E-02 | `{"versao":2,...}` | recusa `versao` | igual | `rejeita_versao_desconhecida` |
| E-03 | `"hinos":[]` | recusa `vazio` | igual | `importar_rejeita_vazio_e_numero_repetido` |
| E-04 | dois hinos com `numero: 5` | recusa `repetido 5` | igual | idem |
| E-05 | `final` com vozes em outra ordem | recusa `vozes_final` com os nomes | igual | `final_com_vozes_diferentes_das_da_passada_normal_e_recusado` |
| E-06 | `sincronia` com `de >= ate` ou tempo negativo | hino entra sem karaokê | igual | `sincronia_malformada_e_descartada_sem_recusar_o_hino` |
| E-07 | `compassos` fora de ordem ou vazios | hino entra sem destaque | igual | `compassos_malformados_sao_descartados_sem_recusar_o_hino` |
| E-08 | JSON com mais de 20 MiB | recusa `grande_demais` | igual (pelo código, `hinario.rs:296`; não há teste dedicado) | leitura |
| E-09 | nota `[-1000, 1, 60]` | recusa ou descarte com aviso | **aceita**; ao tocar, tempo negativo vai à Web Audio | leitura (PERS-003) |
| E-10 | nota `[0, -2, 60]` ou `[0, 0, 60]` | recusa | **aceita**; vira uma nota de 0,05 s (`sintetizador.ts:66`, `:230`) | leitura |
| E-11 | nota `[0, 1, 200]` (MIDI acima de 127) | recusa | **aceita**; frequência de cerca de 20 kHz | leitura |
| E-12 | `"andamento": 0` | recusa ou limite a 40 | **aceito**; o sintetizador usa 1 bpm, e a busca calcula batida 0 | leitura |
| E-13 | `"numero": 0` | coerente em todo o app | entra no hinário; partitura e "continuar" recusam o 0 | leitura |
| E-14 | `hinario.json` truncado em disco ao abrir | erro, com saída na interface | erro que não some, e sem saída offline | leitura (PERS-001) |
| E-15 | zip com `../hinario.json` ou `partituras/hino-01.svg` | recusa o pacote inteiro, sem gravar | igual | `nome_inesperado_recusa_o_pacote_inteiro_sem_gravar_nada` |
| E-16 | zip cujo cabeçalho declara um tamanho menor que o real | leitura cortada no limite | igual | `cabecalho_que_mente_sobre_o_tamanho_nao_fura_o_limite` |
| E-17 | `localStorage["prefs.vozes"] = "[1,2]"` ou um JSON quebrado | padrão | igual | `preferencias.ts:19-27`; `tests/preferencias.test.ts` passou |
| E-18 | `localStorage.idioma = "toString"` | idioma do sistema | **TypeError em `t()`** | leitura e `node -e` (PERS-004) |
| E-19 | registro do IndexedDB com `titulo` de controles ou `favorita: "sim"` | título limpo ou removido; sem estrela | igual | `metaGravacao.ts:22-40`; `tests/gravacoes.test.ts` passou |

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `cargo test` do app (rodado pelo coordenador) | Linux | Passou: 106 ok, 4 ignorados (exigem arquivos reais) | `evidencias/cargo-app.txt` |
| T-02 | `vitest` completo (rodado pelo coordenador) | Linux, Node | Passou: 550 de 550 | `evidencias/vitest.txt` |
| T-03 | `npx vitest run` de `preferencias`, `pacote`, `gravacoes`, `erros`, `hinario-baixar` e `partituras-baixar` | Linux, Node | Passou: 6 arquivos, 83 testes | execução desta auditoria |
| T-04 | `node -e` com o `in` e o `Object.hasOwn` sobre `{pt,es,en}` | Node | `toString`, `constructor`, `__proto__` e `valueOf` dão `true` com `in` | execução desta auditoria |
| T-05 | Erro de carga seguido de recuperação na interface | | Não executado (sem app rodando; só leitura) | PERS-001 |
| T-06 | Queda de energia no meio da troca | | Não executado (exige aparelho ou injeção de falha) | PERS-002 |

## Testes não executados

- **E2e e app rodando** (proibido pelo briefing): o PERS-001 não foi visto na tela, só deduzido do código.
- **Android real:** a durabilidade do `rename` sem `fsync` no f2fs ou no ext4, a morte do processo no meio da troca das partituras, o IndexedDB da WebView com cota cheia e o `navigator.storage.persist()`.
- **Teste novo de injeção de falha** no Rust ou na interface: exigiria criar arquivos, o que o briefing proíbe.
- **Entradas E-09 a E-12** num hinário real tocando: só estão analisadas no código.

## Riscos a verificar

- **R1:** `hinario.json` vazio ou truncado depois de uma queda de energia (falta de `fsync`). Só um aparelho mostra. Persona 18.
- **R2:** comandos `importar_hinario`, `remover_conteudo` e `remover_partituras` síncronos (`lib.rs:22-25`, `:50-53`, `:62-65`, sem `async`). O Tauri pode rodá-los na thread principal, e um JSON de 4 MB seria analisado ali, travando a tela. Persona 17.
- **R3:** pacote de sons. `sons/pacotes.svelte.ts:98-106` grava arquivo por arquivo com os **mesmos nomes** da versão anterior e, se falhar no meio, apaga os já gravados. Numa atualização, os arquivos sobrescritos somem, e os demais continuam na versão velha. `pacoteInstalado` (`:127`) confere só o nome, não o SHA-256. Fica com a persona 13 (dona dos pacotes); não repito o achado.
- **R4:** atualizar o hinário exige **Remover** (que apaga também as partituras) e depois **Baixar** (`LinhaPacote.svelte:51-54`: com o hinário instalado não há Baixar), mesmo quando o `id` é o mesmo e as partituras serviriam (`pacote::alinhar` as manteria). Persona 13.
- **R5:** o IndexedDB das gravações não pede `navigator.storage.persist()` (só os sons pedem, em `sons/armazenamento.ts:13-19`). Na WebView do Android, os dados do app não costumam ser despejados, mas não está provado. Persona 18.

## Plano de regressão

1. PERS-001: um teste de `biblioteca` com `invoke` simulado (o carregar falha, o remover ou importar dá certo, e então `erro` fica vazio), mais o e2e "hinário corrompido → Remover conteúdo → lista do exemplo".
2. PERS-002: um teste Rust com falha injetada entre as etapas da troca, conferindo que as partituras antigas continuam.
3. PERS-003: testes Rust com E-09 a E-12, esperando recusa com código e hino.
4. PERS-004: um teste do idioma inicial com chaves do protótipo.
5. PERS-005: um teste de textos de `erro.rust.*` e do `remover` de Ajustes.
6. Android real: matar o app durante "Instalando partituras" e reabrir; o hinário e as partituras (as velhas ou as novas) precisam estar inteiros.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 04 e 18 (PERS-001), 18 e 14 (PERS-002), 07 e 11 (PERS-003), 16 (PERS-004 e PERS-005), 22 e 20 (PERS-006), 13 (R3 e R4), 17 (R2).
- **Pendências do responsável:** decidir se o app oferece "Remover conteúdo" quando a carga falha, e se a validação de faixa das notas é recusa ou descarte.
- **Recomendação de aceite:** aceite com condições. Corrigir o PERS-001 antes de uma liberação mais ampla; o resto pode entrar nas próximas versões.

## Veredito da persona

Aceite com condições. A validação e a escrita no Rust são cuidadosas, os testes cobrem bem as entradas malformadas e a tranca, e as gravações do IndexedDB são transacionais. O ponto fraco é a recuperação: um hinário ilegível prende a interface no erro e, sem rede, empurra a pessoa a limpar os dados do app, o que apaga as gravações.

## Para o coordenador (00)

**As 5 coisas mais importantes:**
1. **PERS-001 (P2):** o erro de carga do hinário não some sem reiniciar o app, e offline não há como sair dele sem "Limpar dados", que apaga as gravações.
2. **PERS-002 (P3):** a troca das partituras apaga a pasta velha antes de renomear a nova, e o `hinario.json` não leva `fsync`. Isso pode alimentar o PERS-001.
3. **PERS-003 (P3):** notas, andamento e número do hino sem faixa validada. O andamento do JSON não é limitado à faixa do controle.
4. **PERS-004 (P3):** `x in IDIOMAS` aceita `toString` e derruba o app em toda abertura. A correção é de uma linha (`Object.hasOwn`).
5. **PERS-005 (P3):** o erro de `zip_inesperado` diz que o `hinario.json` entra no zip, o que é falso; o erro de Ajustes aparece como JSON cru; o erro de leitura mostra o caminho absoluto.

**O que pode duplicar:** o PERS-003 com a persona 07 (efeito de valores ruins na reprodução) e a 11 (o conversor). O PERS-004 e o PERS-005 com a 16. O PERS-006 com a 22. Os riscos R3 e R4 são da 13, e o R2 é da 17. O PERS-005 (caminho interno) pode aparecer também na 14.

**O que tratar primeiro:** o PERS-001, porque é barato (limpar `erro` ao trocar o `pacote` e mostrar "Remover conteúdo" quando a carga falha) e tira o único caminho que leva a pessoa a apagar as próprias gravações. Logo depois, o PERS-004, que é uma linha, e a troca segura das partituras do PERS-002.
