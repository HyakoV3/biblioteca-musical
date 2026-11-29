# Relatório da persona 18: Android, compatibilidade e ciclo de vida

## Identificação

- **Persona / auditor:** 18, Android, compatibilidade e ciclo de vida
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** projeto Android gerado e mantido (`src-tauri/gen/android`), lido sem aparelho. Nenhum APK instalado, nenhum emulador.
- **Artefatos analisados:** `AndroidManifest.xml`, `app/build.gradle.kts`, `gradle.properties`, `proguard-rules.pro`, `res/xml/file_paths.xml`, `res/values*/`, `MainActivity.kt`, `PonteServico.kt`, `ServicoAudio.kt`, `PonteCompartilhar.kt`, `src-tauri/tauri.conf.json`, `vite.config.js`, `src/app.html`, `src/routes/+layout.svelte`, `src/lib/{navegacao,servico,compartilhar,saidaAudio,gravador,ruido,metronomo}.ts`, `src/lib/Gravador.svelte`, `docs/apk-de-teste.md`, `docs/roadmap-*.md`; como referência (só leitura), `WryActivity.kt`, `RustWebChromeClient.kt` e `proguard-wry.pro` do `wry 0.57.2` (versão do `Cargo.lock`) no cache do cargo.
- **Ambiente e pré-requisitos:** sem aparelho Android. Tudo que depende de aparelho fica como `Risco a verificar`.

**Caminhos do perfil (0.3.0), conferidos:** os oito existem (`AndroidManifest.xml`, `app/build.gradle.kts`, `tauri.conf.json`, `+layout.svelte`, `navegacao.ts`, `Miniplayer.svelte`, `docs/apk-de-teste.md`, `docs/roadmap-pendencias.md`). Desde a 0.3.0 entraram, no meu domínio, `ServicoAudio.kt`, `PonteServico.kt`, `PonteCompartilhar.kt`, `res/xml/file_paths.xml` e as permissões de microfone e de serviço em primeiro plano.

## Escopo e método

- **Dentro do escopo:** manifesto e permissões, serviço em primeiro plano (hino, gravador, metrônomo), ciclo de vida da Activity e da WebView, tela bloqueada, mudança de saída de áudio, FileProvider e compartilhamento (do lado do ciclo de vida), backup automático (mecânica), minSdk, compatibilidade do WebView (AudioWorklet, WebAssembly, CSS e JS do build), botão Voltar.
- **Fora do escopo:** segurança das pontes e do FileProvider (14), privacidade do backup (15, PRIV-001), CI do Kotlin (21, CICD-003; 19, QA-006), pacotes e Cache API (13), persistência (12).
- **Método:** revisão estática, cruzando o código do app com o código do `wry` que o embrulha. Nenhum teste executado (não havia o que rodar sem aparelho).
- **Dados usados:** nenhum.

## Resumo executivo

- **Veredito:** Inconclusivo. O código Android é cuidadoso (corrida do `startForeground`, referência fraca da WebView, falha do serviço avisada ao JavaScript, MIME saneado, subpasta por envio). Mas os fluxos nativos **não foram confirmados em celular real** por esta auditoria, e há caminhos de ciclo de vida que o código não cobre: recriação da Activity, queda do renderizador da WebView, saída do fone e foco de áudio.
- **Achados P0:** 0 | **P1:** 0 | **P2:** 5 | **P3:** 1
- **Riscos não verificados:** todos os achados P2 são `Risco a verificar` ou `Provável`; mais 9 riscos na seção própria.
- **Bloqueadores de publicação:** nenhum do meu domínio.

**Perguntas do perfil:**

- *Os fluxos nativos foram confirmados em celular real?* Não por esta auditoria. O `docs/apk-de-teste.md` registra testes do responsável (serviço, tela bloqueada, estalo; APK `2952dc6` e `c732025`), mas deixa pendentes "hino, metrônomo e gravação por vários minutos com a tela bloqueada" (`docs/apk-de-teste.md:137`), o AudioWorklet no WebView (`:128`) e o WhatsApp com o texto (`:130`).
- *A retomada restaura um estado coerente?* Na rotação, sim pelo código: a Activity trata `orientation|screenSize|smallestScreenSize|screenLayout|uiMode|locale` (`AndroidManifest.xml:24`), então não é recriada. Fora disso (fonte do sistema, tamanho de exibição, renderizador morto), não: o serviço e as flags estáticas ficam de um app que já não existe (AND-001, AND-002).

## Achados

### [P2] Recriação da Activity deixa o serviço em primeiro plano órfão, com wake lock sem limite

- **ID:** AND-001
- **Status:** Risco a verificar
- **Confiança:** Média. O código mostra as condições; que o Tauri recarregue a página ao recriar a Activity é o comportamento do `wry` (`Rust.onCreate` a cada `onCreate`), mas não vi no aparelho.
- **Ambiente:** `2260eac`, Android, revisão estática
- **Evidência:**
  - `AndroidManifest.xml:24`: `configChanges` sem `fontScale`, `density`, `fontWeightAdjustment`, `colorMode`, `navigation`, `touchscreen`. Mudar o tamanho da fonte ou da exibição nas configurações do sistema recria a Activity.
  - `MainActivity.kt:69`: `if (isFinishing) stopService(...)`. Numa recriação `isFinishing` é falso e o serviço fica (o comentário supõe que a recriação é por rotação, que não acontece).
  - `ServicoAudio.kt:50-57`: `tocando`, `gravando` e `metronomo` são estáticos e sobrevivem à Activity; `PonteServico.kt:55-61` só zera os avisos, não as flags.
  - `ServicoAudio.kt:175`: com `gravando || metronomo` o wake lock é `acquire()` **sem limite**.
  - `src/lib/servico.ts:9`: a página nova começa com `ligadoCom = null` e não sabe do serviço que ficou.
  - `src/lib/gravador.ts` (`ondataavailable` empilha em `this.pedacos`): a gravação em curso só existe na memória da página até o `parar()`.
- **Pré-condições:** metrônomo ou gravação ligados (ou um hino tocando), app em segundo plano.
- **Passos:** 1. Ligar o metrônomo e ir para a tela inicial do Android. 2. Em Configurações, mudar o tamanho da fonte. 3. Voltar ao app. 4. Ver a notificação, o som e, com `adb shell dumpsys power | grep bm:`, o wake lock. 5. Repetir com uma gravação em curso.
- **Esperado:** a recriação ou para o serviço e solta a CPU, ou a página nova reassume o estado; a gravação em curso é guardada ou o app avisa que se perdeu.
- **Observado:** a verificar. Pelo código: a página recarrega sem som, a notificação "Metrônomo / Clique ligado" continua, o wake lock parcial fica preso até a pessoa tocar em "Parar" na notificação, e a gravação em memória se perde sem aviso.
- **Impacto:** bateria drenada sem som; gravação perdida; estado incoerente na retomada.
- **Recomendação:** no `onDestroy`, parar o serviço sempre que a WebView for destruída (não só com `isFinishing`) e zerar as flags estáticas, já que o som e a gravação vivem na WebView e morrem com ela.
- **Regressão sugerida:** roteiro manual em aparelho: metrônomo, gravação e hino, cada um com troca de fonte do sistema e com "Não manter atividades" ligado nas opções do desenvolvedor; conferir que não sobra notificação nem wake lock.
- **Responsável sugerido:** mantenedor do app (Android). Apoio: 12 (gravação perdida), 20.

### [P2] Sem `onRenderProcessGone`: a queda do renderizador da WebView derruba o app e leva a gravação em curso

- **ID:** AND-002
- **Status:** Risco a verificar
- **Confiança:** Média. A ausência do tratamento é certa (procurei no app e no `wry 0.57.2`); a frequência de o sistema matar o renderizador com a tela bloqueada não é conhecida.
- **Ambiente:** `2260eac`, Android
- **Evidência:**
  - Nenhum `onRenderProcessGone` em `src-tauri/gen/android/app/src` nem em `wry-0.57.2/src/android/kotlin/` (o cliente da WebView é do `wry`). Sem ele, a partir do Android 8, o Android encerra o processo do app quando o renderizador cai.
  - `MainActivity.kt:27-29`: `setRendererPriorityPolicy(IMPORTANT, false)` reduz, mas não elimina, a chance de o sistema matar o renderizador com pouca memória.
  - `src/lib/gravador.ts:120` (64 kbit/s) e o acúmulo em `this.pedacos`: uma hora de gravação são cerca de 29 MB na memória da página, e nada vai para o IndexedDB antes do `parar()`.
  - Com o app morto, `ServicoAudio` some junto (mesmo processo), então aqui não sobra notificação; perde-se o que estava gravado.
- **Pré-condições:** gravação longa com a tela bloqueada num aparelho com pouca memória.
- **Passos:** 1. Começar uma gravação e bloquear a tela. 2. Derrubar o renderizador: num APK de depuração, `adb shell kill` no processo `sandboxed_process` da WebView; no release, pressão de memória com outros apps abertos. 3. Abrir o app e ver a lista de gravações.
- **Esperado:** o app sobrevive ou, no mínimo, a gravação até ali fica guardada.
- **Observado:** a verificar. Pelo código, o app fecha e a gravação inteira se perde, sem aviso na volta.
- **Impacto:** perda de dado do usuário (gravação de ensaio), localizada e dependente do aparelho.
- **Recomendação:** guardar os pedaços da gravação no IndexedDB à medida que chegam (o `start(1000)` já entrega um por segundo) e montar o arquivo no `parar()`, recuperando na abertura o que ficou sem fechar.
- **Regressão sugerida:** teste unitário do armazenamento incremental (pedaços guardados, abertura recupera a gravação incompleta); em aparelho, matar o processo do renderizador durante a gravação e conferir a recuperação.
- **Responsável sugerido:** mantenedor do app. Apoio: 12 (persistência), 20 (GRAV em `Gravador.svelte`).

### [P2] Fim do hino com a tela bloqueada, durante a gravação, refaz o `startForeground` com tipo microfone em segundo plano

- **ID:** AND-003
- **Status:** Risco a verificar
- **Confiança:** Baixa a média. A sequência está no código; se o Android 14+ recusa refazer `startForeground` com `microphone` a partir de segundo plano num serviço que já está nesse tipo é o ponto que só o aparelho decide.
- **Ambiente:** `2260eac`, Android 14 ou mais novo (`targetSdk = 37`, `app/build.gradle.kts:47`)
- **Evidência:**
  - `PonteServico.kt:71-77` → `:203-207`: quando o hino para (`parar()`) e a gravação segue, `desligarSeOcioso` chama `ligar("")`, que com o serviço ativo faz `startService` (`:174-182`).
  - `ServicoAudio.kt:110-113`: cada `onStartCommand` refaz `startForeground(..., MICROPHONE)` enquanto `gravando`.
  - `ServicoAudio.kt:117-131`: se o Android recusar, `gravando = false`, `aoFalhar` e `stopSelf()`; no JS, `Gravador.svelte:551-554` para a gravação se a página estiver escondida.
  - `src/routes/+layout.svelte:27-29`: o fim natural do hino chama `sincronizarServico(false, ...)` sem toque da pessoa, ou seja, em segundo plano.
- **Pré-condições:** fone ligado; hino tocando; gravação começada com o app visível; tela bloqueada antes do fim do hino.
- **Passos:** 1. Ligar um fone, tocar um hino. 2. No Gravador, gravar. 3. Bloquear a tela e esperar o hino acabar. 4. Desbloquear e conferir se a gravação seguiu até o fim ou parou quando o hino acabou; ver `adb logcat -s bm` ("startForeground recusado").
- **Esperado:** a gravação segue até a pessoa parar.
- **Observado:** a verificar.
- **Impacto:** gravação cortada no meio do ensaio (o que foi gravado é guardado).
- **Recomendação:** ao só tirar o tipo de mídia, não refazer o `startForeground` com o tipo microfone a partir de segundo plano: manter o serviço como está (tipo combinado) até a gravação acabar, e só atualizar o texto da notificação pelo `NotificationManager.notify`.
- **Regressão sugerida:** o cenário acima no roteiro de APK, em Android 14 e 15.
- **Responsável sugerido:** mantenedor do app (Android).

### [P2] Desligar o fone não pausa o som, e o app não usa foco de áudio

- **ID:** AND-004
- **Status:** Provável
- **Confiança:** Média. O código não trata nada disso (certo); que o Web Audio da WebView siga tocando no alto-falante ao tirar o fone é o comportamento conhecido do Chromium, não visto aqui no aparelho.
- **Ambiente:** `2260eac`, Android
- **Evidência:**
  - Nenhuma ocorrência de `BECOMING_NOISY`, `requestAudioFocus`, `devicechange` ou `MediaSession` em `src/` nem em `src-tauri/gen/android/app/src`.
  - `src/lib/saidaAudio.ts:57-61,86-96`: a rota é lida só ao criar o `AudioContext`; `PonteServico.kt:113-129` (`temFone`) só é consultado ao começar a gravar e ao ligar hino ou metrônomo (`Gravador.svelte:153,505,531`).
- **Pré-condições:** hino ou metrônomo tocando no fone (com fio ou Bluetooth), por exemplo durante uma gravação com contexto.
- **Passos:** 1. Tocar um hino com fone. 2. Tirar o fone (ou desligar o Bluetooth). 3. Repetir com uma gravação em curso. 4. Repetir recebendo uma ligação.
- **Esperado:** o som pausa ao perder o fone (padrão do Android para apps de mídia); numa ligação, o som cede.
- **Observado:** a verificar. Pelo código, o hino passa a sair no alto-falante, no culto ou no ensaio, e, com o Gravador ligado, entra na gravação; numa ligação, o som do app continua por cima.
- **Impacto:** som alto inesperado em público e gravação contaminada; contorno: pausar à mão.
- **Recomendação:** registrar no `MainActivity` um receptor de `AudioManager.ACTION_AUDIO_BECOMING_NOISY` que avise o JavaScript pela ponte (como os avisos de "Parar" já fazem), e o JS pausar hino e metrônomo.
- **Regressão sugerida:** teste unitário do lado JS (o aviso pausa hino e metrônomo); em aparelho, tirar o fone com fio e desligar o Bluetooth durante hino, metrônomo e gravação.
- **Responsável sugerido:** mantenedor do app. Apoio: 07 (motor), 08 (áudio).

### [P2] `minSdk = 24` sem conferir a versão do WebView, com build e CSS de navegador recente

- **ID:** AND-005
- **Status:** Risco a verificar
- **Confiança:** Média. As versões mínimas vêm da documentação das ferramentas e das tabelas de suporte, não de teste.
- **Ambiente:** `2260eac`, Android 7 a 9 com WebView desatualizado, ou aparelhos sem Play Store
- **Evidência:**
  - `app/build.gradle.kts:46`: `minSdk = 24` (Android 7).
  - `vite.config.js`: nenhum `build.target`; o Vite 8.3.8 (`node_modules/vite/package.json`) usa o padrão "baseline amplamente disponível", que pressupõe Chrome de 2023 em diante. O Vite não acrescenta polyfills de API.
  - CSS que o Chrome antigo ignora: `color-mix()` (Chrome 111) em `src/routes/+page.svelte:270,274`, `src/lib/Passo.svelte:46`, `src/lib/Segmentado.svelte:34` (o item ativo do controle segmentado perde o fundo); `:has()` (Chrome 105) em `src/lib/Busca.svelte:91-92` (anel de foco da busca).
  - `env(safe-area-inset-*)` em `Barra.svelte:53`, `Abas.svelte:85,97`, `Miniplayer.svelte:69`, `+layout.svelte:74,80`, com `enableEdgeToEdge()` (`MainActivity.kt:18`) e `targetSdk = 37` (o Android 15+ força ponta a ponta). WebViews mais antigos devolvem zero e a barra do topo e as abas ficam sob a barra de status e de gestos.
  - `src/lib/ruido.ts:19`: sem AudioWorklet o filtro cai para "sem filtro" e avisa (bom); não há aviso equivalente para o app inteiro com WebView velho.
  - Nada em `MainActivity.kt` confere `WebView.getCurrentWebViewPackage()`.
- **Pré-condições:** aparelho com WebView antigo (Android 7 a 9 sem atualizar o "Android System WebView"/Chrome).
- **Passos:** 1. Num emulador Android 7 com a imagem sem Play Store, instalar o APK. 2. Abrir e conferir se a tela carrega. 3. Conferir o controle segmentado, o anel da busca e o recorte do topo num Android 15 com WebView atual e com o de fábrica.
- **Esperado:** ou o app funciona no WebView mínimo que a `minSdk` deixa instalar, ou avisa "atualize o WebView" em vez de abrir em branco.
- **Observado:** a verificar.
- **Impacto:** tela em branco ou controles sem estado visível em aparelhos antigos de irmãos da igreja, sem mensagem.
- **Recomendação:** definir a versão mínima do WebView suportada, fixar `build.target` do Vite nela e, no `MainActivity`, mostrar um aviso nativo quando o WebView instalado for anterior.
- **Regressão sugerida:** teste em Vitest que lê `vite.config.js` e confere o `build.target` fixado; roteiro com um emulador no WebView mínimo declarado.
- **Responsável sugerido:** mantenedor do app. Apoio: 17 (desempenho em aparelho fraco), 05 (visual).

### [P3] Manifesto anuncia Android TV, mas sem banner e com microfone implicitamente obrigatório

- **ID:** AND-006
- **Status:** Confirmado
- **Confiança:** Alta, pelo manifesto.
- **Ambiente:** `2260eac`, Android
- **Evidência:** `AndroidManifest.xml:15-16` (`leanback` não obrigatório) e `:31-32` (`LEANBACK_LAUNCHER`), sem `android:banner` no `<application>` nem na `<activity>` (`:18-27`); `:10` `RECORD_AUDIO` sem `<uses-feature android:name="android.hardware.microphone" android:required="false"/>` nem `touchscreen` opcional. `res/layout/activity_main.xml` é o "Hello World" do modelo, sem uso.
- **Pré-condições:** publicação na Play ou instalação em TV.
- **Passos:** 1. Ler o manifesto. 2. `aapt dump badging` no APK e ver as features implícitas.
- **Esperado:** ou o suporte a TV é declarado inteiro (banner, features opcionais), ou é retirado.
- **Observado:** suporte pela metade, herdado do modelo do Tauri; o app não foi pensado para controle remoto.
- **Impacto:** baixo: listagem confusa na Play, ícone ausente no launcher de TV.
- **Recomendação:** retirar a categoria `LEANBACK_LAUNCHER` e o `uses-feature` de leanback (o app é de celular).
- **Regressão sugerida:** a conferência de permissões do `release.yml` passa a conferir também a ausência de `LEANBACK_LAUNCHER`.
- **Responsável sugerido:** mantenedor do app.

## O que foi conferido e está correto (sem achado)

- **Permissões:** só `INTERNET`, microfone (`RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`), serviço em primeiro plano com os dois tipos, `POST_NOTIFICATIONS` e `WAKE_LOCK` (`AndroidManifest.xml:3-13`). O microfone é pedido em tempo de execução só quando a página pede (`RustWebChromeClient.kt` do `wry`, `onPermissionRequest`); a notificação, uma vez por abertura, no primeiro uso do serviço (`PonteServico.kt:220-225`). Nenhum pedido inesperado.
- **Serviço em primeiro plano:** tipos `mediaPlayback|microphone` declarados (`:38`) e escolhidos por estado (`ServicoAudio.kt:110-113`); a parada pedida antes do `startForeground` é adiada (`:133-139`, `PonteServico.kt:210-216`), o que evita a queda de "não chamou startForeground"; recusa do Android vira aviso ao JS (`ServicoAudio.kt:117-131`); `START_NOT_STICKY` (coerente: sem WebView não há som); `PendingIntent` imutáveis (`:195-206`); avisos estáticos com referência fraca da WebView (`PonteServico.kt:26`).
- **Tela bloqueada:** prioridade do renderizador mantida (`MainActivity.kt:27-29`); a WebView não é religada a cada `onResume` (decisão documentada, `:41-44`); metrônomo agenda 2 s à frente com a página escondida (`metronomo.ts:24,297-302`).
- **FileProvider e compartilhar (ciclo de vida):** provider não exportado; uma subpasta por envio, limpeza de envios com mais de uma hora; `soltar()` no `onDestroy` fecha o arquivo; o MIME vai sem parâmetros (`compartilhar.ts:236`), então o Intent combina com o que os apps declaram. As raízes largas do `file_paths.xml` são da persona 14 (P3 dela).
- **Rotação, tema e idioma:** não recriam a Activity (`AndroidManifest.xml:24`).
- **Voltar:** o `WryActivity` volta no histórico da WebView e, na raiz, delega ao Android (que no 12+ manda a tarefa para trás, sem matar o som); `navegacao.ts:13` cobre a tela aberta direto.
- **R8 no release:** `optimization.enable` sem regra própria para `@JavascriptInterface` (`proguard-rules.pro` só tem comentários; o `proguard-wry.pro` guarda só o nome das classes do pacote). Os APKs de teste são release (`docs/apk-de-teste.md:64`) e o botão "Parar" da notificação e o compartilhar foram usados pelo responsável, o que indica que a regra padrão do AGP está valendo. Sem achado; ver risco R7.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Conferir caminhos do perfil | estático | Passou | seção Identificação |
| T-02 | Manifesto, permissões, `configChanges`, backup | estático | Falhou em parte | AND-001, AND-006, R1 |
| T-03 | Serviço em primeiro plano: transições de estado | estático | Falhou em parte | AND-001, AND-003 |
| T-04 | Ciclo de vida do `wry` (pausa, recriação, renderizador) | estático | Falhou em parte | AND-001, AND-002 |
| T-05 | Saída de áudio e interrupções | estático | Falhou | AND-004 |
| T-06 | minSdk, build e CSS contra WebView antigo | estático | Falhou em parte | AND-005 |
| T-07 | Todos os cenários em aparelho | Android | Não executado | sem aparelho |

## Testes não executados

Nenhum teste em aparelho ou emulador foi feito. Ficam por fazer, com o APK `v0.3.6-rc7` ou o da 0.3.7, de preferência em dois aparelhos (um Android 14/15 arm64 atual e um Android 8 a 10 de entrada), sem generalizar a partir do emulador x86_64:

1. **Cenário 1 do perfil:** hino tocando → Home → voltar → girar → pausar. Conferir som, miniplayer e notificação.
2. **Cenário 2:** baixar hinário, partituras e sons em Wi-Fi, encerrar o processo (`adb shell am force-stop` não, use "Encerrar" nas informações do app com ele em segundo plano), abrir em modo avião, tocar com gravado e abrir partitura.
3. **Cenário 3:** upgrade do APK por cima (mesma chave) com preferências, gravações e pacotes instalados; conferir que tudo continua. Reinstalação com outra chave exige desinstalar e apaga as gravações (documentado, `docs/apk-de-teste.md:89`).
4. Os passos de AND-001 a AND-005.
5. Tela bloqueada por 15 minutos com: hino, metrônomo, gravação sem filtro, gravação com RNNoise e com GTCRN (R3, R4).
6. Teclado virtual sobre a busca e sobre o campo de renomear gravação (R5); fonte do sistema no máximo; paisagem com a barra lateral de abas.
7. Primeira gravação e primeiro hino num aparelho limpo em Android 13+: o diálogo de notificação e o de microfone (R6).
8. `adb shell bmgr backupnow` e restauração (R1).
9. `logcat` durante tudo isso, filtrando `bm` e `AndroidRuntime`, sem dados pessoais.

## Riscos a verificar

- **R1. Backup (complemento a PRIV-001 da 15 e ao P3 da 14, sem repetir):** além da privacidade, o Auto Backup tem teto de 25 MB por app; os sons no Cache API da WebView (cerca de 38 MB descompactados) e as partituras em arquivos do app passam disso, e acima do teto o Android não faz backup nenhum, nem das preferências. Na transferência entre aparelhos (sem teto), os dados da WebView voltam sem garantia de coerência com os pacotes. A regra de exclusão que 14 e 15 recomendam resolve também isto. Verificação: `bmgr` e transferência. Persona 15.
- **R2. Metrônomo com a tela bloqueada por mais de 5 minutos:** o Chromium aplica a limitação intensa de temporizadores a páginas escondidas há mais de 5 minutos, com exceção para páginas que tocam som. A janela de 2 s (`metronomo.ts:24`) só aguenta se a exceção valer no WebView. Verificação: 15 minutos com a tela bloqueada, ouvindo falhas no clique.
- **R3. Gravação com filtro neural e tela bloqueada:** `gravador.ts` encerra a gravação se o `AudioContext` sair de `running` (`ctx.onstatechange`). Se o WebView suspender o contexto ao pausar a página, a gravação com RNNoise ou GTCRN para ao bloquear a tela. Verificação: item 5 acima. Persona 08.
- **R4. AudioWorklet e WebAssembly no WebView:** a origem `http://tauri.localhost` precisa ser contexto seguro (o Chromium trata `*.localhost` assim) para AudioWorklet, `getUserMedia` e Cache API. O microfone funciona nos testes do responsável, o que indica que sim; o AudioWorklet segue sem teste (`docs/apk-de-teste.md:128`). Persona 13 levantou o mesmo para o Cache API.
- **R5. Teclado virtual com ponta a ponta:** com `targetSdk = 37` e `enableEdgeToEdge()`, o redimensionamento da janela pelo teclado depende de a WebView aplicar os recuos; não há `windowSoftInputMode` nem `interactive-widget`. Campos perto do rodapé (renomear gravação, `ItemGravacao.svelte`) podem ficar sob o teclado. Persona 04.
- **R6. Pedido de permissão concorrente:** o `WryActivity` guarda um só `permissionListener` (`WryActivity.kt:46-48` do `wry`). Hoje a ordem é segura (o serviço da gravação só liga depois de o microfone ser concedido, `Gravador.svelte:161,174`), mas um pedido de notificação disparado enquanto o do microfone espera (por exemplo, afinador ouvindo e hino começando) substituiria o aviso e deixaria o `getUserMedia` pendurado. Verificação: item 7.
- **R7. Regras do R8 implícitas:** a sobrevivência dos métodos das pontes no release depende da regra padrão do AGP 9, não de uma regra do projeto. Uma mudança do AGP ou do modelo do Tauri pode removê-los sem erro de build. Verificação: `apkanalyzer dex packages` no APK do release, procurando `PonteServico.iniciar`. Persona 21.
- **R8. Despejo de armazenamento:** as gravações não pedem `navigator.storage.persist()` (R5 da persona 12); no WebView o despejo é improvável, não provado.
- **R9. `ARQ-001` da persona 20** (comando síncrono na thread principal durante "Remover hinário"): possível ANR no Android; cronometrar no aparelho.

## Matriz aparelho / Android / build

| Aparelho | Android | WebView | Build | Arquitetura | Executado |
|---|---|---|---|---|---|
| (nenhum) | n/a | n/a | n/a | n/a | Não |
| Sugerido: celular atual do responsável | 14 ou 15 | atual | release `v0.3.6-rc7` / 0.3.7 | arm64-v8a | Pendente |
| Sugerido: celular de entrada | 8 a 10 | o que vier | idem | armeabi-v7a ou arm64 | Pendente |
| Sugerido: emulador Android 7 sem Play | 7.0 | de fábrica | idem | x86_64 | Pendente (só AND-005) |

## Plano de regressão

1. AND-001: troca de fonte do sistema e "Não manter atividades" com hino, metrônomo e gravação; nenhuma notificação ou wake lock sobra.
2. AND-002: gravação recuperada após matar o renderizador; teste unitário do armazenamento incremental.
3. AND-003: gravação com hino no fone, tela bloqueada, até o fim do hino, em Android 14 e 15.
4. AND-004: tirar o fone com fio e o Bluetooth durante hino, metrônomo e gravação; o som pausa.
5. AND-005: teste do `build.target`; abrir no WebView mínimo declarado.
6. Os três cenários do perfil a cada release.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 12 (AND-002, gravação só na memória), 07 e 08 (AND-004, R3), 13 (R4, cache), 14 e 15 (R1), 17 (AND-005, aparelho fraco), 19 e 21 (R7, Kotlin fora do CI), 20 (ARQ-001).
- **Pendências do responsável:** rodar o roteiro de "Testes não executados" e registrar a matriz preenchida em `docs/apk-de-teste.md`.
- **Recomendação de aceite:** aceite com condições para teste fechado; antes de uma distribuição mais larga, tratar AND-001, AND-002 e AND-004 e ter a matriz com pelo menos dois aparelhos.

## Veredito da persona

Inconclusivo. O código nativo é bem pensado nos casos que já deram problema (estalo, `startForeground`, recusa do serviço), mas os caminhos de ciclo de vida que ainda não apareceram no aparelho do responsável (recriação da Activity, queda do renderizador, fone desconectado, WebView antigo) não estão cobertos, e nenhum fluxo nativo foi confirmado por esta auditoria em celular real.

## Para o coordenador (00)

**As 5 coisas mais importantes:**

1. AND-001 (P2): recriar a Activity (fonte ou tamanho de exibição do sistema) deixa o serviço com wake lock sem limite e sem som, e perde a gravação em curso.
2. AND-002 (P2): sem `onRenderProcessGone` e com a gravação inteira só na memória, a queda do renderizador perde a gravação toda.
3. AND-004 (P2): tirar o fone não pausa o hino nem o metrônomo, e o app não cede o áudio numa ligação.
4. AND-003 (P2): o fim do hino com a tela bloqueada pode derrubar o serviço da gravação no Android 14+.
5. AND-005 (P2): `minSdk 24` sem versão mínima de WebView, com build e CSS de navegador recente.

**Duplicações:** o backup (R1) é PRIV-001 da 15 e o P3 da 14; eu só acrescento o teto de 25 MB. As raízes do FileProvider são da 14. O Kotlin fora do CI é CICD-003 (21) e QA-006 (19). Cache API e `*.localhost` (R4) também estão na 13. AND-002 toca a 12 (persistência) e a 20 (estrutura do Gravador).

**Tratar primeiro:** AND-002 e AND-001 juntos (guardar a gravação em pedaços e parar o serviço quando a WebView morre resolve a perda de gravação nos dois casos), depois AND-004.
