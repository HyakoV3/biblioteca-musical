# Relatório da persona 13: pacotes, download e uso offline

## Identificação

- **Persona / auditor:** 13, downloads, integridade e operação offline
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código web (Svelte/TS) e Rust; testes unitários no Linux (Node). Nenhum aparelho Android.
- **Artefatos analisados:** `src/lib/sons/*`, `src/lib/partituras/*`, `src/lib/hinario/*`, `src/lib/pacote.ts`, `src/lib/instalando.svelte.ts`, `src/lib/LinhaPacote.svelte`, `src/lib/AvisoHinario.svelte`, `src/lib/biblioteca.svelte.ts`, `src/lib/sintetizador.ts`, `src/lib/Player.svelte`, `src/routes/ajustes/+page.svelte`, `src/routes/+layout.svelte`, `src-tauri/src/{lib,pacote,hinario}.rs`, `src-tauri/capabilities/default.json`, `node_modules/fflate` 0.8.3, `node_modules/smplr`, `node_modules/@tauri-apps/plugin-http` 2.9.0, `docs/pacote-de-sons.md`, `docs/pacote-de-partituras.md`, `docs/pacote-do-hinario.md`, testes em `tests/` e `docs/auditoria/rodada-202611/evidencias/`.
- **Ambiente e pré-requisitos:** worktree somente leitura; sem rede, sem build, sem e2e (regras do briefing).

### Caminhos do perfil (escrito para a 0.3.0)

Todos os dez caminhos de partida existem. Desde a 0.3.0 surgiram, no mesmo domínio: o **pacote do hinário** baixável (`src/lib/hinario/`, `docs/pacote-do-hinario.md`), a trava comum `src/lib/instalando.svelte.ts`, a linha de pacote `src/lib/LinhaPacote.svelte`, a barra única `src/lib/pacote.ts` e o aviso de primeiro acesso `src/lib/AvisoHinario.svelte`. A hospedagem passou para os Releases do GitHub (`capabilities/default.json`: só `https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/*`). Hoje o manifesto de sons tem **um pacote só** (`todos`, 16 arquivos).

## Escopo e método

- **Dentro do escopo:** ciclo de vida dos três pacotes baixáveis (hinário, partituras, sons gravados): download, limites, SHA-256, extração, instalação, falhas, remoção, comportamento offline, progresso e duplo toque.
- **Fora do escopo:** limpeza dos SVG (`svg.rs`, persona 10/14), conteúdo e direitos (15), timbres e ganho dos gravados (08), desempenho medido (17), lifecycle Android (18).
- **Método:** revisão estática com cadeia de chamadas; leitura das dependências que fazem a conferência (fflate, smplr, plugin-http); execução de quatro arquivos de teste unitário.
- **Dados usados:** nenhum dado real. Só os manifestos (hashes e tamanhos) e fixtures sintéticas dos testes.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 7
- **Riscos não verificados:** 6 (seção "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum.

### Matriz online/offline (por leitura do código)

| Pacote | Onde fica | Conferência | Sem rede depois de instalado | Sobrevive a reinício | Sob limpeza/pressão |
|---|---|---|---|---|---|
| Hinário (`hinario-<sha8>.json`) | arquivo em `<app_data>/content/hinario.json` (Rust) | tamanho + SHA-256 do arquivo inteiro (JS), UTF-8 estrito, `validar` com 20 MiB (Rust), gravação atômica `tmp + rename` | Sim: lido do disco pelo `carregar_hinario` | Sim | Só some com "Limpar armazenamento" (esperado) |
| Partituras (`partituras-<sha8>.zip`) | pasta `<app_data>/content/partituras/` com marca `.hinario` | tamanho + SHA-256 do zip (JS); nomes exatos, duplicados, 2.000 entradas, 300 MiB, 8 MiB por SVG, leitura cortada no limite, limpeza de cada SVG (Rust); troca de pasta por `rename` | Sim: `ler_partitura` lê do disco | Sim | Idem acima |
| Sons gravados (`sons-<sha8>.zip`) | Cache API do WebView (`sons-gravados-v1`, chaves `/sons/<arquivo>`) | tamanho + SHA-256 de **cada** arquivo; o zip em si não é fixado; teto de 100 MiB no zip e no descompactado declarado | Sim, por código: `smplr` com `instrumentUrl` virtual e `storage` próprio, `loadLoopData` desligado (`node_modules/smplr/dist/index.mjs:4369`), nenhuma URL de rede | Sim, se o WebView não despejar o Cache | **A verificar**: depende do WebView honrar `navigator.storage.persist()`; se o Cache sumir, a voz cai na síntese sem aviso |

### Respostas às perguntas do perfil

- **Os pacotes instalados funcionam sem rede?** Pelo código, sim, os três. Hinário e partituras ficam em arquivos do app. Os sons ficam no Cache API e o `smplr` não faz pedido de rede (`src/lib/sons/armazenamento.ts:39-45`, `src/lib/sintetizador.ts:144`). Nada disso foi provado em aparelho: modo avião, reinício e despejo do Cache no Android continuam `Risco a verificar`.
- **Uma falha deixa estado parcial ou mensagem enganosa?** Estado parcial não, nos três fluxos: o hinário grava por `tmp + rename` (`src-tauri/src/hinario.rs:319-322`), as partituras por pasta de preparo (`src-tauri/src/pacote.rs:266-298`), e os sons desfazem o que gravaram quando o Cache falha (`src/lib/sons/pacotes.svelte.ts:52-60`). Há três exceções menores: um download que trava deixa a tela em "Baixando…" para sempre (OFF-001), a remoção dos sons não avisa quando falha (OFF-005) e uma corrida entre remover o hinário e instalar as partituras termina em erro depois do download inteiro (OFF-004).

## Achados

### [P2] Download sem tempo-limite nem cancelamento: uma conexão parada trava o pacote e as outras instalações

- **ID:** OFF-001
- **Status:** Provável
- **Confiança:** Média. O código não passa tempo-limite nem `signal`, e o plugin só tem os dois por opção. Falta medir num aparelho como o reqwest se comporta com a conexão parada.
- **Ambiente:** 2260eac, qualquer plataforma Tauri. Análise estática.
- **Evidência:**
  - `src/lib/sons/baixar.ts:15`: `resposta = await fetchNativo(url, { method: "GET" });` sem `connectTimeout` nem `signal`. O laço `for (;;) { await leitor.read() }` (`:34-44`) espera sem limite.
  - `node_modules/@tauri-apps/plugin-http/dist-js/index.js:48-49,61,123`: o plugin aceita `connectTimeout` e `signal` só quando são passados. Cada pedaço do corpo é um `invoke('plugin:http|fetch_read_body')` (`:136`) que espera o Rust.
  - `src/lib/sons/pacotes.svelte.ts:42`, `src/lib/partituras/partituras.svelte.ts:27-30`, `src/lib/hinario/hinario.svelte.ts:27`: enquanto a fase é `baixando`, um novo "Baixar" é ignorado. Partituras e hinário seguram `instalando.ocupar()` até o `finally`.
  - `src/routes/ajustes/+page.svelte:289,323` e `src/lib/AvisoHinario.svelte:58`: os botões ficam desabilitados por `instalando.ocupado`. O comentário de `src/lib/instalando.svelte.ts:3` diz que o "Importar" de arquivo também fica.
  - Não há nenhum botão de cancelar em `LinhaPacote.svelte:47-50`.
- **Pré-condições:** rede que conecta e depois para de entregar bytes sem fechar a conexão (Wi-Fi fraco, troca de rede no meio, portal cativo).
- **Passos:** 1. Ajustes → Conteúdo → Baixar partituras. 2. Cortar o tráfego no meio sem derrubar a conexão (proxy que segura os pacotes). 3. Esperar.
- **Esperado:** depois de um tempo-limite, a tela mostra o erro de rede e o botão Baixar volta. Ou a pessoa pode cancelar.
- **Observado:** a verificar no aparelho. Pelo código, a barra fica parada em "Baixando… N%" e o botão não volta. Enquanto isso, o download do hinário, o das partituras e o "Importar" ficam bloqueados até o app ser fechado.
- **Impacto:** fluxo de instalação travado até reiniciar o app, sem nenhuma mensagem. O contorno é fechar o app à força.
- **Recomendação:** em `baixarZip`, passar `connectTimeout` e um `AbortController` disparado quando nenhum pedaço chega por N segundos, e transformar o aborto em `ErroPacote("rede")`.
- **Regressão sugerida:** teste unitário de `baixarZip` com um `fetch` falso cujo `read()` nunca resolve (com timers falsos): a função rejeita com `rede` e a loja volta a `erro`, com `instalando.ocupado === false`.
- **Responsável sugerido:** persona 13 (apoio 18 para o teste em aparelho)

### [P3] O teto de descompactação dos sons pode ser contornado por entradas sem compressão (consumo de memória)

- **ID:** OFF-002
- **Status:** Provável
- **Confiança:** Média. A leitura do fflate 0.8.3 é direta, mas nada foi executado. O impacto depende de um pacote hostil num host que o app fixa.
- **Ambiente:** 2260eac, todas as plataformas. Análise estática.
- **Evidência:**
  - `src/lib/sons/extrair.ts:42-46`: o filtro soma `f.originalSize` (o tamanho descompactado **declarado**) contra `LIMITE_EXTRAIDO`.
  - `node_modules/fflate/esm/index.mjs:2701-2702`: numa entrada sem compressão (`c_2 == 0`), o fflate copia `slc(data, b, b + sc)`, em que `sc` é o tamanho **compactado** declarado (`:1855`). `slc` faz uma cópia nova (`:183`). Para as entradas comprimidas, a saída fica presa a `su` (`:2704`, `inflt` sem redimensionar quando `st.i == 2`, `:241`), e essas estão protegidas.
  - O filtro aceita qualquer caminho cujo nome-base seja esperado (`:43`), então vários caminhos diferentes ficam vivos ao mesmo tempo no resultado.
  - O mesmo `extrairEConferir` atende partituras e hinário quando o arquivo baixado não bate de cara (`src/lib/partituras/baixar.ts:25-37`).
- **Pré-condições:** o servidor do pacote entrega um zip montado de propósito. O escopo de rede só deixa o Release do repositório de pacotes, então isso exige que o host ou o Release estejam comprometidos.
- **Passos:** descrição da classe, sem roteiro: entradas armazenadas que declaram tamanho descompactado 0 e tamanho compactado grande passam pelo filtro sem somar nada, e cada uma é copiada inteira para a memória.
- **Esperado:** o teto vale para o que de fato é alocado (o maior entre o compactado e o descompactado) e para o número de entradas aceitas.
- **Observado:** o teto vale só para `originalSize`. O SHA-256 recusa o pacote no fim, então **nada é instalado**, mas antes disso o WebView pode ficar sem memória.
- **Impacto:** negação de serviço (a aba do WebView cai) e nenhuma instalação indevida. A probabilidade é baixa por causa do host fixo.
- **Recomendação:** no filtro, somar `Math.max(f.size, f.originalSize)` e recusar um nome-base esperado que apareça mais de uma vez.
- **Regressão sugerida:** em `tests/sons-extrair.test.ts`, um zip sintético com entradas armazenadas cujo `originalSize` declarado é 0 deve ser recusado como `tamanho` (ou `zip`) sem alocar além do teto.
- **Responsável sugerido:** persona 13 (apoio 14)

### [P3] Os sons instalados só são conferidos pelo nome: um manifesto novo não substitui os antigos

- **ID:** OFF-003
- **Status:** Confirmado (comportamento lido no código; a falta de comparação de versões está documentada para hinário e partituras)
- **Confiança:** Alta
- **Ambiente:** 2260eac
- **Evidência:**
  - `src/lib/sons/pacotes.svelte.ts:81,88`: `pacoteInstalado` e `instalado` olham só se o **nome** do arquivo está no Cache. `armazenamento.listar()` (`src/lib/sons/armazenamento.ts:27-31`) não guarda nem compara o SHA-256.
  - `docs/pacote-de-sons.md:39-53`: a troca de FluidR3 para GeneralUser GS manteve os nomes (`<instrumento>-mp3.js`) e recalibrou o `ganho` de cada instrumento em `realista.ts`.
  - `docs/pacote-do-hinario.md:56` ("O app não compara versões sozinho") e a ideia I-25 em `docs/roadmap-ideas.md:252` cobrem hinário e partituras, que se atualizam por Remover e Baixar.
- **Pré-condições:** aparelho que instalou sons com um APK antigo e atualizou para um APK com outro manifesto de sons.
- **Passos:** 1. Instalar os sons num APK com o manifesto A. 2. Atualizar para um APK com o manifesto B (mesmos nomes, outros SHA-256). 3. Abrir Ajustes → Sons gravados.
- **Esperado:** o app vê que os arquivos guardados não são os do manifesto atual e oferece "Baixar" (ou "Atualizar").
- **Observado:** aparece "Instalado" e o app toca as amostras antigas com o ganho calibrado para as novas.
- **Impacto:** timbre e volume diferentes do que foi medido, em silêncio. O contorno é Remover e Baixar de novo.
- **Recomendação:** guardar o SHA-256 de cada arquivo junto da entrada do Cache (num cabeçalho da `Response`, por exemplo) e contar como instalado só o que bate com o manifesto embutido.
- **Regressão sugerida:** teste da loja de sons com um Cache falso que tem o nome certo e o hash antigo: `pacoteInstalado` deve dar `false`.
- **Responsável sugerido:** persona 13 (apoio 08)

### [P3] Remover o hinário durante o download das partituras não é bloqueado

- **ID:** OFF-004
- **Status:** Provável
- **Confiança:** Média. A sequência sai do código. A tranca do Rust impede corromper os dados, então o efeito é só a falha no fim.
- **Ambiente:** 2260eac
- **Evidência:**
  - `src/routes/ajustes/+page.svelte:284-286`: o "Remover" do hinário aparece sempre que `hinarioInstalado`, sem olhar `instalando.ocupado` (o Baixar olha, `:289,323`). `LinhaPacote.svelte:51-52` não tem como desabilitar o Remover.
  - `src/routes/ajustes/+page.svelte:166-175`: `remover()` chama `biblioteca.remover()` direto.
  - `src-tauri/src/pacote.rs:262`: sem hinário, a importação das partituras é recusada com `partituras_sem_hinario`.
- **Pré-condições:** hinário instalado, partituras baixando.
- **Passos:** 1. Baixar partituras. 2. Durante o download, Hinário completo → Remover → confirmar. 3. Esperar o fim do download.
- **Esperado:** o Remover fica desabilitado enquanto há uma instalação em curso, como o "Importar".
- **Observado:** a verificar. Pelo código, o hinário some e as partituras, depois de baixadas e conferidas, são recusadas com erro.
- **Impacto:** download perdido e mensagem de erro depois de uma ação que a tela permitiu. Nenhum dado fica corrompido.
- **Recomendação:** passar `desabilitarRemover={instalando.ocupado}` (prop nova em `LinhaPacote`) nas linhas do hinário e das partituras.
- **Regressão sugerida:** teste de componente: com `instalando.ocupado`, o Remover do hinário fica `disabled`.
- **Responsável sugerido:** persona 13 (apoio 04)

### [P3] Remover os sons não trata erro: uma falha do Cache não dá retorno na tela

- **ID:** OFF-005
- **Status:** Confirmado (código)
- **Confiança:** Alta para a falta de tratamento. A frequência no aparelho é desconhecida.
- **Ambiente:** 2260eac
- **Evidência:** `src/lib/sons/pacotes.svelte.ts:68-73`: `remover` faz `await armazenamento.apagar(...)` sem `try/catch` e sem olhar `armazenamento.disponivel()`. `apagar` (`src/lib/sons/armazenamento.ts:33-36`) chama `caches.open`, que lança se o Cache API não existir ou falhar. O chamador `+page.svelte:360` não captura (`() => sons.remover(p.id)`).
- **Pré-condições:** Cache API indisponível ou com erro de E/S.
- **Passos:** 1. Sons instalados. 2. Fazer o Cache falhar. 3. Remover.
- **Esperado:** aviso de erro (`sons.erro_armazenamento`) e o estado relido.
- **Observado:** rejeição sem tratamento e nenhuma mensagem. O estado só se corrige no `atualizar` seguinte.
- **Impacto:** baixo: a pessoa toca em Remover e nada acontece.
- **Recomendação:** envolver `remover` em `try/catch`, pondo `andamentos[id] = { fase: "erro", erro: "armazenamento" }` e chamando `atualizar()` no `finally`.
- **Regressão sugerida:** teste da loja com um `caches` falso que lança: a fase vira `erro/armazenamento`.
- **Responsável sugerido:** persona 13

### [P3] O resumo do cartão Conteúdo ignora o andamento e o erro do hinário

- **ID:** OFF-006
- **Status:** Confirmado (código)
- **Confiança:** Alta
- **Ambiente:** 2260eac
- **Evidência:** `src/routes/ajustes/+page.svelte:146-164`: o resumo do cartão fechado mostra o erro e o progresso das **partituras** e dos **sons**, mas não lê `hinario.andamento`. O comentário de `:144-145` diz que o resumo existe porque "o progresso e o aviso ficam DENTRO do cartão e não se veriam com ele fechado".
- **Pré-condições:** download do hinário pelo aviso de primeiro acesso ou por Ajustes, e cartão Conteúdo fechado.
- **Passos:** 1. Começar a baixar o hinário. 2. Fechar o cartão Conteúdo. 3. Provocar um erro de rede.
- **Esperado:** "Hinário: Baixando… N%" e, no erro, o ícone de alerta.
- **Observado:** o resumo continua "Pacote de exemplo · …" sem alerta.
- **Impacto:** o erro do hinário fica escondido com o cartão fechado.
- **Recomendação:** incluir `hinario.andamento` no `resumoConteudo`, antes das partituras e com a mesma regra.
- **Regressão sugerida:** teste do derivado (ou e2e) com o hinário em `erro`: `alerta === true`.
- **Responsável sugerido:** persona 13 (apoio 04)

### [P3] Tamanho mostrado dos sons e documentação de rede e grupos desatualizados

- **ID:** OFF-007
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** 2260eac
- **Evidência:**
  - `src/routes/ajustes/+page.svelte:349,361`: o botão mostra `formatarMB(bytesDoPacote(p))`, a soma dos arquivos descompactados (38.204.534 bytes no manifesto, "38,2 MB"). Segundo `docs/pacote-de-sons.md:93`, o zip baixado tem 26,5 MB. O mesmo número serve de estimativa do progresso quando falta `content-length` (`src/lib/sons/pacotes.svelte.ts:48`).
  - `docs/pacote-de-sons.md:9-10,107-108`: fala em "quatro grupos na tela" e em "29,4 MB", mas o manifesto tem só `todos`. `:111-112` diz que a rede está "restrita ao endereço do servidor".
  - `docs/pacote-de-partituras.md:108-109`: "hoje só `https://fb.hm.hv2.xyz/*`", mas `capabilities/default.json` só permite o GitHub.
  - `src/lib/sons/baixar.ts:1-3`: o comentário ainda cita o File Browser e o "servidor dos sons".
  - `src-tauri/src/pacote.rs:1,12`: diz que o zip importa o `hinario.json`, mas `classificar` (`:92-113`) só aceita `partituras/`.
- **Pré-condições:** nenhuma.
- **Passos:** abrir Ajustes → Sons gravados e comparar com o tamanho do asset. Ler os trechos citados.
- **Esperado:** botão com o tamanho do download (ou "38,2 MB no aparelho") e documentação igual ao código.
- **Observado:** como descrito acima.
- **Impacto:** a pessoa vê um tamanho de download maior que o real, e quem mantém o projeto lê um escopo de rede que não existe mais.
- **Recomendação:** pôr no manifesto o tamanho do zip (`bytesZip`), gerado por `tools/montar-manifesto-sons.py`, usá-lo no botão e na estimativa, e atualizar os trechos de documentação citados.
- **Regressão sugerida:** o teste do manifesto confere que `bytesZip` existe e é maior que zero.
- **Responsável sugerido:** persona 22 (documentação) com 13

### [P3] Lojas de download e `baixarZip` sem teste; os testes atuais não passam pelo plugin HTTP nem pelo Cache

- **ID:** OFF-008
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** 2260eac. Execução local de `npx vitest run tests/sons-extrair.test.ts tests/partituras-baixar.test.ts tests/hinario-baixar.test.ts tests/pacote.test.ts`: 4 arquivos, 33 testes passaram.
- **Evidência:**
  - Os testes que existem cobrem a conferência pura: `tests/sons-extrair.test.ts:43-86` (adulterado, truncado, ausente, não-zip, bomba deflate) e `tests/partituras-baixar.test.ts`/`tests/hinario-baixar.test.ts` (com `baixar`, `sha256` e `instalar` **injetados**, `src/lib/partituras/baixar.ts:9-17`). No Rust, `cargo-app.txt` mostra 106 testes passando e 4 ignorados, dois deles com os arquivos reais (`src-tauri/src/pacote.rs:562,1806`).
  - Nenhum teste em `tests/` importa `sons/baixar.ts` (limite de `content-length`, corte no fluxo, erro no meio), `sons/pacotes.svelte.ts` (duplo toque, desfazer quando o Cache falha), `sons/armazenamento.ts`, `partituras/partituras.svelte.ts` ou `hinario/hinario.svelte.ts` (trava `instalando`).
  - `docs/pacote-de-sons.md:124-129`: "Ainda não testado em aparelho" e "[ ] Testar o download, a instalação e a remoção no emulador e no celular".
- **Pré-condições:** nenhuma.
- **Passos:** procurar nos testes as importações desses módulos.
- **Esperado:** cada regra de falha das lojas (duplo toque, desfazer, liberar a trava no erro) com um teste, e um roteiro em aparelho registrado.
- **Observado:** as regras existem no código, mas só estão provadas por leitura.
- **Impacto:** uma regressão nessas regras passa pelo CI.
- **Recomendação:** criar `tests/sons-pacotes.test.ts` com `baixarZip`, `extrairEConferir` e `armazenamento` simulados, cobrindo duplo toque, falha no meio de `guardar` e as rejeições de `baixarZip`.
- **Regressão sugerida:** o próprio teste novo, mais um roteiro manual de aparelho (modo avião, reinício, remover) em `docs/teste-de-uso.md`.
- **Responsável sugerido:** persona 19 (apoio 13)

## Itens verificados sem defeito (nenhum achado confirmado)

- **Duplo toque em Baixar:** nos três fluxos, a fase (ou `instalando.ocupar()`) muda **antes** do primeiro `await` (`sons/pacotes.svelte.ts:42-43`, `partituras/partituras.svelte.ts:27-33`, `hinario/hinario.svelte.ts:27-29`). Os botões também ficam desabilitados ou escondidos durante a fase.
- **Hash errado, zip truncado, arquivo a mais:** os sons recusam adulterado, truncado e ausente (testes passam). As entradas a mais são **ignoradas sem abrir** (filtro). Isso está de acordo com o desenho, porque cada arquivo aceito confere com o SHA-256. As partituras e o hinário fixam o SHA-256 do arquivo inteiro. Dentro do zip de partituras, um nome inesperado ou repetido recusa o pacote inteiro (`pacote.rs:225-247`).
- **Bomba deflate:** a saída fica presa ao tamanho declarado (fflate `out: new u8(su)`, sem redimensionar), e a soma declarada tem teto de 100 MiB. No Rust, `take(limite + 1)` corta cada SVG e a soma real é conferida (`pacote.rs:134-149,382-385`).
- **Perda de conexão no meio:** o plugin transforma o erro de leitura do corpo em `controller.error` (`plugin-http/dist-js/index.js:141-147`), que vira `ErroPacote("rede")` (`sons/baixar.ts:45-47`). Uma conexão que fecha limpa antes do fim cai em `integridade`, cuja mensagem ("não conferem… Tente de novo") também serve.
- **Navegar para outra tela durante o download:** o estado das lojas é do módulo, então o download segue e o progresso reaparece ao voltar.
- **Remover partituras sem afetar hinário e áudio:** `hinario::remover_partituras` apaga só `partituras/` e `partituras.novo` (`hinario.rs:344-350`, `pacote.rs:451-457`), com teste `remover_so_as_partituras_mantem_o_hinario` (`pacote.rs:1546`). Sons e gravações ficam em outro armazenamento. O Remover do **hinário** apaga as partituras de propósito (documentado em `docs/pacote-do-hinario.md:56`).
- **Volta à síntese:** o instrumento gravado que falha ao carregar toca na síntese (`sintetizador.ts:205-206`). O Player troca para o equivalente sintetizado quando o arquivo não está instalado, mas só depois do primeiro `atualizar` (`Player.svelte:104-109`, guarda `sons.carregado`), então nada se perde no começo.
- **Instalação interrompida (app morto no meio):** o hinário fica com `.tmp` e as partituras com `partituras.novo`, e os dois são limpos na próxima vez (`pacote.rs:333`, teste `sobra_de_importacao_interrompida_e_limpa`). Nos sons sobram só arquivos já conferidos, e o pacote aparece como "não instalado" até baixar de novo.
- **Escopo de rede:** uma URL só (`capabilities/default.json`), e a integridade não depende do host do redirecionamento, porque o SHA-256 vem embutido no app.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `npx vitest run` dos 4 arquivos de pacote | Linux, Node, worktree 2260eac | Passou (33/33) | execução nesta auditoria |
| T-02 | Suíte inteira do vitest | idem | Passou (550/550) | `evidencias/vitest.txt` |
| T-03 | `cargo test` do app | idem | Passou (106, 4 ignorados) | `evidencias/cargo-app.txt` |
| T-04 | Instalar sons, modo avião, tocar | Android | Não executado | sem aparelho |
| T-05 | Hash errado, zip truncado e zip com arquivo a mais pela rede real | Android | Não executado | sem rede ou servidor autorizado (coberto por fixture em T-01) |
| T-06 | Conexão parada no meio (OFF-001) | Android | Não executado | sem rede controlada |

## Testes não executados

- Todo o fluxo no aparelho: plugin HTTP com o redirecionamento do GitHub, `fetch_read_body` no WebView, Cache API e `smplr` lendo dele, modo avião depois de instalar, reinício do app, "Limpar cache" do Android e pressão de armazenamento.
- Conexão parada, rede lenta e troca de rede no meio do download (OFF-001).
- Memória de pico no aparelho para o zip de partituras (~19,4 MB: partes + cópia + base64 + cópia do `postMessage`) e para os sons (~26,5 MB de zip + 38 MB extraídos).
- e2e, build e qualquer download real, que o briefing proíbe.

## Riscos a verificar

- **Despejo do Cache API no Android:** `navigator.storage.persist()` pode ser negado (`armazenamento.ts:13-19`). Se o WebView limpar o Cache, os sons somem e a voz toca na síntese **sem aviso** até o próximo início. É preciso testar com pouco armazenamento e com "Limpar cache". Persona 18.
- **Cache API na origem do WebView Android** (`http://tauri.localhost`): depende de o Chromium tratar `*.localhost` como contexto seguro. Se `caches` não existir, o erro aparece como `armazenamento`. Confirmar no aparelho. Persona 18.
- **Memória de pico ao instalar partituras:** `baixarZip` segura `partes` e `saida` juntas (`sons/baixar.ts:31-55`), depois vem o base64 (4/3) e a cópia do IPC. É preciso medir num aparelho de entrada. Persona 17.
- **Desfazer nos sons apaga arquivos que já estavam válidos:** numa reinstalação depois de um despejo parcial, uma falha no meio de `guardar` apaga também os arquivos sobrescritos que já existiam (`pacotes.svelte.ts:52-59`). O efeito é só baixar de novo. Persona 13.
- **Troca de pasta das partituras:** entre `remove_dir_all(partituras)` e `rename` (`pacote.rs:289-293`), uma falha do `rename` deixa a pessoa sem as partituras antigas e sem as novas. É raro (mesmo sistema de arquivos). Persona 12.
- **Corpo truncado com fechamento limpo:** a mensagem vira "não conferem" em vez de "conexão". É aceitável, mas conferir no aparelho se o plugin fecha limpo ou com erro quando o Wi-Fi cai.

## Plano de regressão

1. Conexão parada: a loja volta a `erro/rede` e libera `instalando` (OFF-001).
2. `tests/sons-pacotes.test.ts`: duplo toque, falha de `guardar` com desfazer, remover com falha (OFF-005, OFF-008).
3. Zip com entradas armazenadas que declaram tamanho 0 é recusado (OFF-002).
4. Hash guardado nos sons: um manifesto novo marca "não instalado" (OFF-003).
5. No Android: instalar os três pacotes, modo avião, fechar e abrir, tocar com gravado, abrir partitura; remover partituras e conferir letra e áudio; "Limpar cache" e conferir os sons.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 14 (OFF-002), 18 (aparelho, Cache, modo avião), 17 (memória de pico), 19 (OFF-008), 22 (OFF-007), 04 (OFF-004, OFF-006), 08 (OFF-003, ganho dos gravados).
- **Pendências do responsável:** rodar o roteiro de aparelho que `docs/pacote-de-sons.md:129` ainda deixa em aberto. Decidir a I-25 (atualização de pacotes).
- **Recomendação de aceite:** aceitar com condições. A integridade e o "tudo ou nada" estão bem feitos nos três fluxos. Antes de abrir para mais testadores, tratar o OFF-001 e rodar o roteiro de aparelho.

## Veredito da persona

Aceite com condições. Nenhum P0 ou P1. A conferência por SHA-256 embutido, os limites no Rust e a instalação atômica respondem bem ao "pacote adulterado ou incompleto". O ponto fraco é a operação: um download sem tempo-limite pode travar todas as instalações, e o uso offline dos sons ainda não foi provado em aparelho.

## Para o coordenador (00)

**As 5 coisas mais importantes**
1. OFF-001 (P2): download sem tempo-limite nem cancelamento. Uma conexão parada prende o pacote e, pela trava `instalando`, o hinário, as partituras e o "Importar".
2. OFF-002 (P3): o teto de descompactação dos sons soma só o tamanho declarado. Entradas sem compressão passam e podem esgotar a memória. Não instala nada indevido.
3. OFF-003 (P3): os sons instalados são conferidos só pelo nome, então um manifesto novo não substitui as amostras antigas e o ganho fica errado.
4. O uso offline está correto por código nos três pacotes, mas **nada foi provado em aparelho** (Cache API, persistência, modo avião). A pendência já está escrita em `docs/pacote-de-sons.md:129`.
5. Integridade e atomicidade estão boas: SHA-256 fixado, nomes exatos e limites no Rust, `tmp + rename` e pasta de preparo, desfazer nos sons. Nenhum estado parcial encontrado.

**Possíveis duplicações:** OFF-002 com a persona 14 (segurança da entrada). OFF-007 com a 22 (documentação). OFF-008 com a 19 (lacunas de teste). Os riscos de Cache e WebView com a 18. A memória de pico com a 17. OFF-004 e OFF-006 tocam a 04 (estados da UI).

**Tratar primeiro:** OFF-001 (tempo-limite e aborto em `baixarZip`, mudança pequena e localizada), depois o roteiro de aparelho da seção "Plano de regressão" item 5, depois OFF-002 (uma linha no filtro).
