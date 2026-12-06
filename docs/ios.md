**Português** · [English](ios.en.md) · [Español](ios.es.md)

# Baixar e instalar no iPhone

O app é **independente e não oficial**. Hoje **não há app na App Store nem na TestFlight**: elas exigem a conta paga da Apple Developer, que o projeto ainda não tem (ver a seção do iOS em [`roadmap-pendencias.md`](roadmap-pendencias.md)).

## Com um programa (loja)

**App Store e TestFlight:** ainda não existem.

Link da loja: será preenchido assim que o app for lançado.

## Sem programa (o que existe hoje)

- **`.ipa` sem assinatura.** Cada release no GitHub traz `bibliotecamusical-<versão>-sem-assinatura.ipa` (se o job do iOS falhar numa tag, o release sai sem ele). Ele **não instala sozinho**: precisa ser assinado com o seu Apple ID, num Mac. O passo a passo, os limites do perfil gratuito e o que já foi confirmado estão em [`ios-instalar-no-iphone.md`](ios-instalar-no-iphone.md).
- **Simulador.** O `.github/workflows/ios-pr.yml` compila o app para o simulador do iPhone, sem assinatura, nas PRs que mexem no app. É só uma conferência de que compila; não é um jeito de distribuir.

Como o release é gerado: [`release-e-apk-no-github.md`](release-e-apk-no-github.md).

### Conferir o arquivo baixado (SHA-256)

Baixe o `SHA256SUMS` do mesmo release, na mesma pasta do `.ipa`:

```sh
grep "\.ipa" SHA256SUMS | shasum -a 256 -c            # macOS
sha256sum -c --ignore-missing SHA256SUMS       # Linux
```

`OK` quer dizer que o arquivo não foi alterado.

## Em computador ou em outros sistemas

O projeto **não publica** instalador para computador (o desktop roda só para desenvolver, `npm run tauri dev`). Um Mac só entra como a máquina que assina e instala o `.ipa` no iPhone. Para o Android, veja [`android.md`](android.md).
