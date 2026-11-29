# Relatório da persona 14: segurança da aplicação Tauri

## Identificação

- **Persona / auditor:** 14, segurança da aplicação Tauri (Rust/WebView, Android)
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código desktop e Android (Kotlin gerado e mantido em `src-tauri/gen/android`). Nenhum aparelho.
- **Artefatos analisados:** `src-tauri/capabilities/default.json`, `src-tauri/tauri.conf.json`, `src-tauri/src/{lib,hinario,pacote,svg}.rs`,
  `src-tauri/gen/android/app/src/main/AndroidManifest.xml`, `.../res/xml/file_paths.xml`, `.../java/br/pro/bibliotecamusical/{MainActivity,PonteCompartilhar,PonteServico,ServicoAudio}.kt`,
  `src-tauri/gen/android/app/build.gradle.kts`, `src/lib/biblioteca.svelte.ts`, `src/lib/sons/{baixar,extrair,armazenamento}.ts`,
  `src/lib/partituras/baixar.ts`, `src/lib/hinario/hinario.svelte.ts`, `src/lib/compartilhar.ts`, `src/lib/ruido.ts`, `src/lib/escuta.ts`,
  `src/lib/gravador.ts`, `src/lib/Partitura.svelte`, `src/lib/Icone.svelte`, os três `manifesto.json`, `.github/workflows/{ci,release}.yml`, `SECURITY.md`,
  e, como referência, `smplr` (node_modules) e o `RustWebChromeClient.kt` do `wry` no cache do cargo.
- **Ambiente e pré-requisitos:** worktree somente leitura. Evidências de teste: `docs/auditoria/rodada-202611/evidencias/`.

**Caminhos do perfil (0.3.0):** todos os dez ainda existem no commit auditado. Os novos que entram no escopo são `PonteCompartilhar.kt`,
`PonteServico.kt`, `ServicoAudio.kt`, `res/xml/file_paths.xml`, `src/lib/ruido.ts`, `src/lib/compartilhar.ts` e `src/lib/escuta.ts`.

## Escopo e método

- **Dentro do escopo:** comandos `invoke`, capacidades e plugins do Tauri, CSP, entrada não confiável (zip, base64, JSON, SVG), downloads e
  manifesto, pontes JavaScript do Android, `FileProvider`, permissões do Android (microfone, serviço em primeiro plano), AudioWorklet e
  WebAssembly empacotados, compartilhamento de áudio e texto.
- **Fora do escopo:** funcionamento do gravador e do afinador (personas de áudio), CI/CD e assinatura (21), persistência e IndexedDB em si (12).
- **Método:** revisão estática com cadeia entrada → controle → impacto. Não rodei build, e2e, `cargo`, nem nada com rede.
- **Dados usados:** nenhum dado de terceiros. Só leitura do código e das evidências já geradas.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 4
- **Riscos não verificados:** 2 (SEG-002, SEG-005)
- **Bloqueadores de publicação:** nenhum.

Resposta às perguntas do perfil:

- **Existe caminho comprovável de dado não confiável até operação perigosa?** Não encontrei. O zip de partituras passa por nomes exatos,
  limites lidos de verdade (não do cabeçalho), recusa de nomes repetidos e um SVG reescrito a partir de lista de permitidos
  (`src-tauri/src/pacote.rs:92-113`, `:134-149`, `:219-256`; `src-tauri/src/svg.rs:143-278`). Nenhum nome do zip vira caminho no disco
  (`pacote.rs:392`, o nome é montado a partir do número). O hinário importado só é exibido por interpolação do Svelte (escapada): os únicos
  `{@html}` são o SVG limpo (`src/lib/Partitura.svelte:435`) e os ícones do JSON embutido (`src/lib/Icone.svelte:20`). Os sons do smplr são
  lidos do Cache Storage e convertidos com `JSON.parse`, sem `eval` (`node_modules/smplr/dist/index.mjs`, `midiJsToJson`). O filtro de
  ruído carrega worklet e `.wasm` do próprio pacote do app (`src/lib/ruido.ts:5-9`, `?url` do Vite), sem rede.
- **O controle existe em todas as fronteiras necessárias?** Quase. A conferência de SHA-256 contra o manifesto embutido fica só no
  JavaScript (`src/lib/partituras/baixar.ts:80-83`, `src/lib/sons/extrair.ts:171`); o Rust aceita qualquer zip e qualquer JSON que a
  interface lhe entregar, mas reaplica a validação estrutural e a limpeza do SVG (também na leitura, `pacote.rs:487`). Essa escolha é
  aceitável **desde que** o JavaScript da WebView seja de confiança, e é justamente essa a camada sem defesa em profundidade: `csp: null`
  (SEG-001) e pontes nativas e microfone concedidos sem conferir a origem (SEG-002).

## Achados

### [P2] CSP desligada: sem defesa em profundidade para a WebView que tem invoke, pontes nativas e microfone

- **ID:** SEG-001
- **Status:** Confirmado (a configuração); o impacto depende de uma injeção de script, que não encontrei
- **Confiança:** Alta, a configuração é explícita e o próprio código a reconhece (`svg.rs:4`: "o app roda com `csp: null`")
- **Ambiente:** `2260eac`, desktop e Android, revisão estática
- **Evidência:**
  - `src-tauri/tauri.conf.json:24`: `"csp": null`
  - `src-tauri/capabilities/default.json:10-12`: o escopo de rede vale só para o plugin HTTP; o `fetch` da própria WebView não passa por ele.
  - `SECURITY.md:12`: "Pela rede, o app só acessa **um endereço**". Isso descreve o que o código faz, não o que a plataforma impede.
- **Pré-condições:** qualquer falha futura que injete marcação ativa (um `{@html}` novo, uma regressão no `svg.rs`, uma dependência npm comprometida).
- **Passos:** 1. Ler `tauri.conf.json`. 2. Conferir que não há `<meta http-equiv="Content-Security-Policy">` em `src/app.html` nem CSP no build. 3. Ver o que um script na página alcança: os seis comandos de `lib.rs:72-79` (inclusive `remover_conteudo`), `window.BmCompartilhar` e `window.BmServico`, o microfone e `fetch` para qualquer host.
- **Esperado:** uma CSP restritiva (por exemplo `default-src 'self'`; `script-src 'self' 'wasm-unsafe-eval'`; `connect-src` só para `ipc:` e `http://ipc.localhost`; `img-src`/`media-src` com `blob:`; `worker-src 'self' blob:`), de modo que uma falha na limpeza não vire execução de script nem saída de dados (gravações) para um host qualquer.
- **Observado:** nenhuma CSP. Hoje a proteção contra script no SVG é uma única camada (`svg.rs`), que está bem feita e testada (106 testes Rust passaram, `evidencias/cargo-app.txt:5`), mas é a única.
- **Impacto:** médio. Não há caminho de exploração demonstrado; uma falha isolada teria alcance amplo (apagar conteúdo, gravar pelo microfone já autorizado, enviar gravações para fora).
- **Recomendação:** definir `app.security.csp` em `tauri.conf.json` com a política acima e validar no APK que o worklet, o `.wasm` (`'wasm-unsafe-eval'`), o `blob:` das gravações, o Cache Storage e o script de inicialização do SvelteKit (o Tauri injeta os hashes dos scripts inline) continuam funcionando; ajustar a frase de `SECURITY.md:12` para dizer o que é imposto e o que é conduta do código.
- **Regressão sugerida:** teste que lê `tauri.conf.json` e falha se `csp` for `null` ou tiver `unsafe-eval`/`*` em `script-src`/`connect-src`; no e2e, conferir que nenhuma violação de CSP aparece no console ao abrir partitura, gravar com filtro RNNoise/GTCRN e tocar instrumento gravado.
- **Responsável sugerido:** mantenedor do app (Tauri); apoio da 21 para o teste no APK.

### [P3] Pontes JavaScript e permissão de microfone não conferem a origem, e a navegação da WebView não é restrita

- **ID:** SEG-002
- **Status:** Risco a verificar
- **Confiança:** Média. O código mostra a ausência de conferência; não achei nenhum caminho que carregue conteúdo de fora na WebView.
- **Ambiente:** `2260eac`, Android, revisão estática
- **Evidência:**
  - `MainActivity.kt:34` e `:38`: `addJavascriptInterface(..., "BmServico")` e `(..., "BmCompartilhar")`; essas interfaces ficam disponíveis para qualquer página e frame carregados na WebView.
  - `wry-0.58.0/src/android/kotlin/RustWebChromeClient.kt:60-80` (o lock usa `wry 0.57.2`, mesma lógica): `onPermissionRequest` concede o recurso (microfone) sem olhar `request.origin`.
  - `src-tauri/src/lib.rs:68-81`: nenhum `on_navigation` nem bloqueio de navegação externa.
  - Não há link externo na interface (`grep href=` em `src/**/*.svelte` só mostra rotas internas) nem uso de `window.open`.
- **Pré-condições:** a WebView navegar para uma página que não é do app (link novo, redirecionamento, conteúdo de pacote).
- **Passos:** 1. Conferir as linhas acima. 2. Num APK, verificar se uma navegação para fora fica na WebView ou é entregue ao navegador.
- **Esperado:** a WebView só exibe a origem do app; pontes e microfone só valem para ela.
- **Observado:** a verificar no aparelho. No código, nada impede.
- **Impacto:** baixo hoje (não há como chegar lá); alto se surgir um caminho, porque a página de fora herdaria pontes e microfone.
- **Recomendação:** registrar um `on_navigation` no `WebviewWindowBuilder` (ou no plugin) que só aceite a origem do app (`tauri://localhost`, `http(s)://tauri.localhost`) e mande o resto para o navegador do sistema.
- **Regressão sugerida:** teste unitário Rust da função que decide a navegação (aceita a origem do app, recusa `https://` qualquer); no e2e Android, abrir uma URL externa e conferir que a WebView não sai do app.
- **Responsável sugerido:** mantenedor do app (Android/Tauri).

### [P3] Plugin `opener` habilitado sem uso

- **ID:** SEG-003
- **Status:** Confirmado
- **Confiança:** Alta, `grep` não encontra nenhum import de `@tauri-apps/plugin-opener` em `src/` (só a menção em `src/lib/licencas.ts:142`).
- **Ambiente:** `2260eac`, todas as plataformas
- **Evidência:** `src-tauri/capabilities/default.json:8` (`opener:default`, que inclui `allow-open-url` para `http`, `https`, `mailto`, `tel` e `allow-reveal-item-in-dir`, conforme `src-tauri/gen/schemas/acl-manifests.json`); `src-tauri/src/lib.rs:70`; `src-tauri/Cargo.toml:23`; `package.json:23`.
- **Pré-condições:** nenhuma.
- **Passos:** 1. Procurar uso do plugin em `src/`. 2. Ver a permissão concedida.
- **Esperado:** só as permissões que o app usa.
- **Observado:** a permissão de abrir URLs e revelar arquivos está concedida e não é usada.
- **Impacto:** baixo; amplia o que um script injetado poderia fazer (soma com SEG-001).
- **Recomendação:** remover `opener:default` da capacidade, o `.plugin(tauri_plugin_opener::init())` e as duas dependências; se no futuro houver link externo, voltar com permissão restrita (`opener:allow-open-url` com escopo de URL).
- **Regressão sugerida:** teste que lê `capabilities/default.json` e confere a lista exata de permissões (como o release já faz com as permissões do Android, `release.yml:149-160`).
- **Responsável sugerido:** mantenedor do app; apoio da 20 (dependências).

### [P3] `FileProvider` expõe raízes mais largas do que o compartilhamento precisa

- **ID:** SEG-004
- **Status:** Confirmado (a configuração); sem exposição demonstrada
- **Confiança:** Alta. O provider não é exportado e só entrega a URI concedida, então o risco é só de configuração frouxa.
- **Ambiente:** `2260eac`, Android
- **Evidência:** `src-tauri/gen/android/app/src/main/res/xml/file_paths.xml:3-4`: `cache-path path="."` e `external-files-path path="."`, com nomes de modelo (`my_cache_images`, `my_images`). O app só compartilha de `cache/compartilhar/<instante>/` (`PonteCompartilhar.kt:26`, `:38-41`) e não usa `getExternalFilesDir`. O provider é `exported="false"` com `grantUriPermissions="true"` (`AndroidManifest.xml:42-46`).
- **Pré-condições:** nenhuma.
- **Passos:** 1. Ler `file_paths.xml`. 2. Comparar com o que `PonteCompartilhar` grava.
- **Esperado:** uma única raiz, `cache-path path="compartilhar/"`.
- **Observado:** todo o cache e toda a pasta externa do app são endereçáveis pelo provider. `SECURITY.md:19-21` descreve isso corretamente, mas a segunda raiz não tem uso.
- **Impacto:** baixo. Um erro futuro que gere URI de outro arquivo do cache (por exemplo, dados da WebView) não seria barrado pela configuração.
- **Recomendação:** restringir `file_paths.xml` a `<cache-path name="compartilhar" path="compartilhar/" />` e atualizar `SECURITY.md`.
- **Regressão sugerida:** teste em aparelho: compartilhar uma gravação continua funcionando (WhatsApp, Telegram, Arquivos).
- **Responsável sugerido:** mantenedor do app (Android).

### [P3] Backup do Android não é configurado: gravações de voz podem sair do aparelho pelo backup

- **ID:** SEG-005
- **Status:** Risco a verificar
- **Confiança:** Média. O padrão do Android com `allowBackup` ausente é permitir backup; não comprovei que os dados da WebView entram nele.
- **Ambiente:** `2260eac`, Android (`targetSdk = 37`, `build.gradle.kts:47`)
- **Evidência:** `AndroidManifest.xml:18-22`: o `<application>` não declara `allowBackup`, `fullBackupContent` nem `dataExtractionRules`. As gravações ficam no IndexedDB `bm-gravacoes` (`src/lib/gravacoes.ts:21`), dentro dos dados da WebView na pasta de dados do app, que o Auto Backup inclui por padrão (só exclui cache e `no_backup`). `SECURITY.md:19`: "a gravação fica no aparelho e só sai quando a pessoa toca em **Enviar**".
- **Pré-condições:** aparelho com backup na nuvem ou transferência entre aparelhos ligada.
- **Passos:** 1. Instalar o APK, gravar. 2. `adb shell bmgr backupnow br.pro.bibliotecamusical` (ou transferência de aparelho). 3. Verificar se o IndexedDB entra no backup.
- **Esperado:** decisão explícita (incluir ou excluir) e `SECURITY.md` coerente com ela.
- **Observado:** a verificar.
- **Impacto:** baixo; é a conta da própria pessoa, mas contradiz a promessa escrita sobre a gravação.
- **Recomendação:** declarar `dataExtractionRules` (Android 12+) e `fullBackupContent` excluindo a pasta de dados da WebView, ou documentar em `SECURITY.md` que o backup do sistema pode levar as gravações.
- **Regressão sugerida:** conferir o manifesto mesclado do APK no `release.yml` (atributo presente) e um teste manual de backup.
- **Responsável sugerido:** mantenedor do app; apoio da 12 (persistência) e da 21 (APK).

## O que conferi e está correto (nenhum achado confirmado)

- **Comandos `invoke`** (`lib.rs:16-65`): seis, todos operando em `<app_data>/content`; nenhum recebe caminho da interface. `ler_partitura` monta o nome a partir de `u32` (`pacote.rs:470`).
- **Base64 e zip** (`pacote.rs:192-256`): tamanho do texto conferido antes de decodificar; zip ≤ 150 MiB, ≤ 2.000 entradas, total declarado ≤ 300 MiB, cada SVG lido com `take(limite+1)` (≤ 8 MiB) e total lido conferido de novo; nomes repetidos recusados; troca atômica por `partituras.novo` + `rename`; trava global (`hinario::trancar`).
- **SVG** (`svg.rs`): parser sem DTD, limite de nós e de profundidade, lista de elementos e atributos, `href` só `#id`, `url(`, `javascript:`, `data:`, `\` e `<` recusados nos valores, `<style>` descartado, atributo `style` recusado, `id` com prefixo, raiz sem `class`/`transform` e com `overflow="hidden"`, saída reescrita e escapada (texto de `<title>`/`<desc>`, pontos de integração HTML, sai com `&lt;`). Limpo na importação e de novo na leitura.
- **JSON do hinário** (`hinario.rs:281-321`): ≤ 20 MiB, versão conferida, gravação por arquivo temporário + `rename`. O `id` do hinário não vira caminho.
- **Downloads:** as três URLs dos manifestos estão dentro do escopo de `default.json:12`; teto de 100 MiB por `content-length` e por contagem de bytes (`sons/baixar.ts:21-42`); descompactação no JS só dos nomes esperados, com soma dos tamanhos declarados e conferência de tamanho real e SHA-256 (`sons/extrair.ts:144-175`). O SHA-256 prova correspondência com o manifesto embutido no app, não autoria; como o manifesto vai no binário, trocar o asset no GitHub não basta para entrar no app.
- **Compartilhar** (`PonteCompartilhar.kt`): nome saneado (`[^A-Za-z0-9._-]`, 80 caracteres), tipo MIME validado por regex, escrita só em `cache/compartilhar/<instante>/`, limpeza de envios com mais de uma hora, `FLAG_GRANT_READ_URI_PERMISSION` só para a URI do arquivo, texto limitado a 4.000 caracteres e só quando a pessoa marca "com contexto" (`ItemGravacao.svelte:162`). O contexto (`src/lib/contexto.ts`) não tem dado pessoal.
- **Android:** `ServicoAudio` não exportado, `PendingIntent` com `FLAG_IMMUTABLE` (`ServicoAudio.kt:195-205`), cleartext só no build debug (`build.gradle.kts:44`, `:63`), depuração da WebView só em `debug_assertions` ou com a feature `devtools`, que o `Cargo.toml` não liga (`wry main_pipe.rs:254`). O release confere a lista exata de permissões do APK (`release.yml:149-160`).
- **Microfone:** pedido só ao gravar ou ao tocar em Ouvir; trilhas paradas e contexto fechado ao terminar (`escuta.ts:34-35`, `:69-71`; `gravador.ts:389-414`). Ciclo de vida fino é das personas de áudio.
- **AudioWorklet e WebAssembly:** `@sapphi-red/web-noise-suppressor` 0.4.2, carregado por `import()` sob demanda, worklet e `.wasm` do próprio bundle (`ruido.ts:1-33`). Nada é baixado.
- **Dependências:** a CI roda `npm audit --omit=dev --audit-level=high` (`ci.yml:36`) e `cargo audit` (`ci.yml:93-97`), e há `dependabot.yml`. Não rodei nenhum dos dois (usam a rede).

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Testes Rust de `pacote`, `hinario`, `svg` (nomes inválidos, repetidos, zip ruim, limites, SVG proibido) | evidência pronta | Passou (106, 4 ignorados) | `evidencias/cargo-app.txt:5` |
| T-02 | Testes JS (inclui extrair/baixar/compartilhar) | evidência pronta | Passou (550) | `evidencias/vitest.txt` |
| T-03 | Inventário de `{@html}`, `innerHTML`, `eval`, `new Function` em `src/` | grep | Dois `{@html}`, ambos de fonte controlada | `Partitura.svelte:435`, `Icone.svelte:20` |
| T-04 | Uso do plugin `opener` no front-end | grep | Nenhum | SEG-003 |
| T-05 | URLs dos manifestos dentro do escopo HTTP | leitura | Passou | `src/lib/*/manifesto.json` |
| T-06 | Parser de sons do smplr sem `eval` | leitura | Passou (`JSON.parse`) | `node_modules/smplr/dist/index.mjs` |

## Testes não executados

- Tudo em aparelho Android: navegação para fora da WebView (SEG-002), backup (SEG-005), compartilhamento com `file_paths.xml` restrito (SEG-004), CSP no APK (SEG-001). Sem aparelho e sem autorização de build.
- `cargo audit` e `npm audit`: precisam de rede.
- Fuzzing do `svg.rs` e do leitor de zip: fora do permitido (sem fuzzing agressivo); a cobertura atual é por casos sintéticos.
- Conferência do comportamento do `tauri-plugin-http` em redirecionamentos (o `default.json:11` diz que só a URL inicial é conferida); não verifiquei no código do plugin.

## Riscos a verificar

- SEG-002: navegação externa e pontes. Verificação: APK + URL externa. Persona 14, apoio 21.
- SEG-005: backup das gravações. Verificação: `bmgr` no aparelho. Persona 14, apoio 12.

## Plano de regressão

1. Depois da CSP: abrir partitura, gravar com RNNoise e GTCRN, tocar instrumento gravado, baixar os três pacotes e compartilhar, sem violação de CSP no console (Android real).
2. Teste automatizado que fixa a CSP e a lista de permissões da capacidade.
3. Teste do decisor de navegação em Rust.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 12 (backup e IndexedDB), 20 (dependência `opener`), 21 (validação no APK, manifesto mesclado).
- **Pendências do responsável:** decidir a CSP e a política de backup.
- **Recomendação de aceite:** aceite com condições (SEG-001 antes de abrir para um público maior).

## Para o coordenador (00)

**As 5 coisas mais importantes:**

1. `csp: null` (SEG-001): a limpeza do SVG é a única camada contra script, e um script na página alcança `invoke`, pontes, microfone e rede sem limite de host.
2. As pontes `BmCompartilhar`/`BmServico` e a concessão do microfone não conferem a origem, e não há bloqueio de navegação (SEG-002).
3. O caminho de entrada não confiável (zip, base64, JSON, SVG) está bem protegido no Rust, com testes; nenhum caminho até operação perigosa.
4. Permissões a mais: `opener:default` sem uso (SEG-003) e `FileProvider` com raízes largas (SEG-004).
5. Sem regra de backup, as gravações podem sair do aparelho pelo backup do sistema, contra o que diz `SECURITY.md` (SEG-005).

**Possível duplicação:** SEG-005 com a 12 (persistência) e com a 21 (manifesto do APK); SEG-003 com a 20 (dependências). A validação da CSP no APK toca a 21.

**Tratar primeiro:** SEG-001 (CSP), junto com SEG-003 (remoção do `opener`), porque reduzem a superfície no mesmo passo e só exigem configuração e um teste no APK.
