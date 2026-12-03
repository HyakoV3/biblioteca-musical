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
| `getUserMedia` | `navigator.mediaDevices` **ausente** em duas rodadas, com `isSecureContext=true` e sem `webkitGetUserMedia` (causa não determinada: pode ser limite do simulador ou da configuração do WKWebView; falta testar com `NSMicrophoneUsageDescription` e em aparelho) |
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
- `getUserMedia` e `wakeLock` precisam de conferência em aparelho antes de qualquer decisão.

## Próximos passos
Rodar em outros runtimes (se a imagem tiver), e testar `getUserMedia` com `NSMicrophoneUsageDescription` no `Info.ios.plist`; conferir se as chaves de `caches` do app são `https://`; fazer o pico no aparelho (plano do iOS).
