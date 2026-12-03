# Sonda de recursos do WKWebView no simulador do CI (Fase A2 do iOS)

Objetivo: saber, sem Mac e sem conta Apple, o que o WKWebView do iOS oferece ao app (Tauri) antes de escrever qualquer Swift. Roda em `.github/workflows/ios-sonda.yml` (em PR que mexe em `tools/sonda-webkit/**`, ou à mão).

## Como funciona
1. `tools/sonda-webkit/` (`index.html` + `sonda*.js`: a base, as sondas por assunto e o principal) é uma página independente: **não está em `src/`**, então o app normal (Android e iOS) nunca a inclui. O job `Build normal sem a sonda` roda `npm run build` e falha se achar a marca `BM_SONDA_WEBKIT_MARCADOR` em `build/`.
2. O job macOS compila o app para o simulador com `tauri ios build --config`, trocando só nessa chamada `frontendDist` (para a pasta da sonda), `withGlobalTauri` e a CSP. Nada disso toca o `tauri.conf.json`.
3. `xcrun simctl` instala e abre o app. O simulador usa a rede do host: a página faz `POST` do relatório para `tools/sonda-webkit/ouvinte.py` (só em 127.0.0.1). Plano B embutido: ler o `localStorage` do contêiner do app (`ler-localstorage.py`). Também há captura de tela e log do simulador nos artefatos.
4. `tabela.py` gera a tabela do resumo do job; o artefato `ios-sonda-webkit` guarda o JSON, a tela e os logs.

## O que ela mediu (runtime do simulador do runner: iOS 26.5, `macos-26`)
Valores vistos no log do CI (run 47004395996). O user agent do WebKit é congelado e diz "iPhone OS 18_7" mesmo no iOS 26.5.

| Recurso | Resultado |
|---|---|
| Contexto seguro em `tauri://localhost` | funciona (`isSecureContext=true`) |
| Cache API com chave `https://` | funciona (open/put/match/delete; run 47006791639) |
| Cache API com chave relativa (vira `tauri://`) | **não funciona**: `Request url is not HTTP/HTTPS` (as chaves do app precisam ser `https://`) |
| IndexedDB (Blob) | funciona; `storage.persist()` devolveu `false`; quota ~10 GB no simulador |
| MediaRecorder | existe; `webm;codecs=opus`, `webm`, `mp4` e `mp4;codecs=mp4a.40.2` suportados; `ogg/opus`, `aac` e `wav` não |
| `getUserMedia` | **sem** `NSMicrophoneUsageDescription`: `navigator.mediaDevices` **ausente** (duas rodadas, `isSecureContext=true`, sem `webkitGetUserMedia`). **Com** `src-tauri/Info.ios.plist` (microfone + `UIBackgroundModes: audio`), run 47112834369 (PR #451): `mediaDevices=true`, `MediaDevices`, `MediaStream` e `RTCPeerConnection` presentes; só a **existência** foi medida (a sonda não chama `getUserMedia`, então o pedido de permissão e a captura real seguem sem prova) |
| AudioContext / AudioWorklet / OfflineAudioContext | funcionam (`AudioContext` nasce `suspended`) |
| WebAssembly e SIMD | funcionam |
| `navigator.audioSession` | existe; aceita `type = "playback"` |
| `navigator.share` e `canShare({files})` | existem e aceitam arquivo |
| Screen Wake Lock | existe, mas `request()` falhou com `NotAllowedError` |
| Web Worker `blob:` | funciona |
| IPC do Tauri (`invoke`) | funciona (devolveu a versão do app) |

## Limites (não concluir além disto)
- Simulador não reproduz tela bloqueada, interruptor de silêncio, Bluetooth nem microfone real: **áudio em segundo plano continua só testável em aparelho**.
- "Só com iOS ≥ X" exige rodar em mais de um runtime; esta rodada mediu só o iOS 26.5. O `MediaRecorder` em WebM é esperado só a partir de versões recentes do iOS, mas isso não foi medido aqui.
- `getUserMedia` (captura e permissão de verdade) e `wakeLock` precisam de conferência em aparelho antes de qualquer decisão.

## Próximos passos
Rodar em outros runtimes (se a imagem tiver); conferir se as chaves de `caches` do app são `https://`; fazer o pico no aparelho (plano do iOS).

## `navigator.mediaDevices` e o `Info.ios.plist` (PR #451)
- A CLI do Tauri (`tauri ios build`) junta, nesta ordem, o `Info.plist` do projeto, `src-tauri/Info.plist`, `src-tauri/Info.ios.plist` e `bundle.iOS.infoPlist`, e grava o resultado de volta em `src-tauri/gen/apple/bibliotecamusical_iOS/Info.plist` (por isso o arquivo versionado já traz as chaves do `Info.ios.plist`; o `ios-pr.yml` avisa se a árvore ficar suja).
- Conferido no log do CI: o `Info.plist` do `.app` tem `NSMicrophoneUsageDescription` e `UIBackgroundModes = [audio]`.
- Hipótese que o resultado sustenta: o WKWebView só expõe `navigator.mediaDevices` quando o app declara o uso do microfone; sem a chave, a API some em vez de falhar na chamada. A rodada de controle (`workflow_dispatch` com `sem_info_ios`, que apaga o `Info.ios.plist` antes de compilar) confirmou a causa: no run 47116292828 (controle, sem as chaves) a sonda mediu `"mediaDevices" in navigator=false` (`MediaDevices`, `MediaStream` e `RTCPeerConnection` existem; só `navigator.mediaDevices` some), e no run 47112834369 (com as chaves) `mediaDevices=true`. Mesmo runtime, iOS 26.5.
- Texto do `NSMicrophoneUsageDescription`: um só, em português. A localização (`InfoPlist.strings` em `pt.lproj`, `en.lproj`, `es.lproj`) exige alterar o `project.pbxproj` versionado (grupo de variantes e fase de recursos) e o `CFBundleLocalizations`, o que não dá para provar sem Xcode; fica como pendência.
- Falta o aparelho: o pedido de permissão do iOS, a captura real, o áudio com a tela bloqueada (`UIBackgroundModes`) e a revisão da Apple sobre esse modo.
