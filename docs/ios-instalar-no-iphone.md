# Instalar o app no iPhone sem conta paga da Apple (sideload)

**Onde baixar:** na página de **Releases** do repositório, em cada versão (tag `v*`), o arquivo `bibliotecamusical-<versão>-sem-assinatura.ipa`, sem precisar de login; o hash está no `SHA256SUMS` do release (`shasum -a 256 -c` ou `sha256sum`). Se a execução do iOS falhar numa tag, o release sai sem o `.ipa` (o Android não espera por ele): nesse caso rode o `ios-aparelho.yml` sob demanda e baixe o artefato.

O workflow `ios-aparelho.yml` compila o app para o aparelho (arm64) **sem assinatura** e guarda o resultado como artefato (`ios-ipa-sem-assinatura`, 7 dias, em Actions, na execução do workflow): `bibliotecamusical-<versão>-sem-assinatura.ipa` e o `.sha256` (confira com `shasum -a 256 -c`). Não há release, loja nem segredo. O `.ipa` sem assinatura **não instala sozinho**: é preciso assiná-lo com o seu Apple ID, num Mac, por um dos caminhos abaixo.

> O que o CI prova (log do job): o `.app` sai, é arm64 (`lipo`/`file`), da plataforma IOS e não do simulador (`vtool`), o `Info.plist` tem a mesma versão do Android, `MinimumOSVersion`, `NSMicrophoneUsageDescription` e `UIBackgroundModes = [audio]`, o `.ipa` passa em `unzip -t` com `Payload/<app>.app` na raiz, e a reassinatura de teste é aceita: primeiro ad hoc (`codesign --force --sign -`) e depois com um certificado autoassinado descartável, assinado pelo hash (`codesign --force --sign <hash>`), com `codesign --verify --deep --strict` passando (run 47144823220). A cópia reassinada é descartada, não é guardada nem instalável: serve só para provar que o pacote é reassinável. O pacote sai **sem assinatura** de propósito. O que **só o aparelho** prova: que instala, abre, pede o microfone e toca com a tela bloqueada.

## Caminho 1: Sideloadly (ou AltStore) com Apple ID gratuito
1. Baixe o `.ipa` da página de Releases (ou, em build de teste, do artefato "ios-ipa-sem-assinatura" em Actions, que vem dentro de um zip).
2. No iPhone: **Ajustes, Privacidade e Segurança, Modo Desenvolvedor**, ligar e reiniciar (o item só aparece depois que um app de desenvolvedor é instalado ou o aparelho é ligado ao Mac).
3. Ligue o iPhone ao Mac por cabo e confie no computador.
4. Abra o Sideloadly, escolha o `.ipa`, entre com o seu Apple ID e instale (o AltStore faz o mesmo pelo AltServer).
5. No iPhone: **Ajustes, Geral, VPN e Gerenciamento de Dispositivo**, toque no seu Apple ID e **Confiar**.
6. Abra o app.

Limites da conta gratuita: o perfil vale **7 dias** (depois o app deixa de abrir; reinstale ou renove pelo Sideloadly/AltStore) e há no máximo **3 apps** de sideload ao mesmo tempo por Apple ID. O identificador do app (`app.bibliotecamusical`) pode ser trocado pelo Sideloadly se já estiver em uso por outra conta.

## Caminho 2: pelo Xcode
1. `git clone` do repositório, `npm ci`, instale o Xcode, o XcodeGen e o CocoaPods (`brew install xcodegen cocoapods`) e o Rust da versão de `rust-toolchain.toml`, depois `rustup target add aarch64-apple-ios`.
2. `npm run tauri -- ios build --target aarch64 --debug` (o Xcode cuida da assinatura) ou abra, no Xcode, `src-tauri/gen/apple/bibliotecamusical.xcodeproj`.
3. No Xcode, em Signing & Capabilities, escolha o seu Team (Apple ID pessoal) e mude o Bundle Identifier para um que seja seu.
4. Escolha o iPhone como destino e execute. Confie no perfil como no passo 5 acima.

## Se algo falhar
- "Modo Desenvolvedor" ausente: instale primeiro qualquer app de desenvolvedor, ou conecte ao Xcode.
- App fecha ao abrir depois de 7 dias: o perfil expirou, reinstale.
- Erro de assinatura do Sideloadly: confira o Apple ID e a verificação em duas etapas (senha específica de app, se pedida).
