**Português** · [English](android.en.md) · [Español](android.es.md)

# Baixar e instalar no Android

O app é **independente e não oficial** e está em **teste fechado**. O Android é o alvo principal do projeto.

## Com um programa (loja)

**Google Play.** O app está em teste fechado na Play Console, aberto só a testadores convidados; ainda não há página pública na loja.

Link da loja: será preenchido assim que o app for lançado.

## Sem programa (direto do GitHub)

1. Abra a página de [Releases](https://github.com/HyakoV3/biblioteca-musical/releases) e escolha a versão mais nova (a de cima).
2. Baixe o arquivo `bibliotecamusical-<versão>.apk` (o que termina em `.apk`).
3. No aparelho, permita **instalar apps desconhecidos** para o navegador ou o gerenciador de arquivos e toque no `.apk`. O Play Protect pode avisar que o app não é conhecido (esperado num APK de teste).
4. Ao atualizar, instale por cima. **Não desinstale**: desinstalar apaga as gravações e os pacotes baixados.

Com um computador e o `adb` (depuração USB ligada no aparelho): `adb install -r bibliotecamusical-<versão>.apk`.

O `.aab` do mesmo release **não é para instalar**: é o formato que só a loja usa; o `SHA256SUMS` só serve para conferir o arquivo (veja abaixo). Como o release é gerado e assinado: [`release-e-apk-no-github.md`](release-e-apk-no-github.md); a tabela de versões, tamanhos e somas: [`apk-de-teste.md`](apk-de-teste.md).

### Conferir o arquivo baixado (SHA-256)

Baixe também o `SHA256SUMS` do mesmo release, na mesma pasta do `.apk`:

```sh
sha256sum -c --ignore-missing SHA256SUMS      # Linux
grep "\.apk" SHA256SUMS | shasum -a 256 -c            # macOS
```

No Windows (PowerShell): `Get-FileHash .\bibliotecamusical-<versão>.apk -Algorithm SHA256` e compare o valor com a linha do arquivo no `SHA256SUMS`. A linha `OK` (ou o valor igual) quer dizer que o arquivo não foi alterado.

## Em computador ou em outros sistemas

O projeto **não publica** instalador para computador. O `src-tauri/tauri.conf.json` não restringe os alvos, então o desktop roda para **desenvolver** (`npm run tauri dev`, ver o [README](../README.md)), mas nenhum fluxo do `.github/workflows/` gera ou publica um app para Windows, macOS ou Linux. Também não há jeito testado de rodar o app Android em computador. Ainda não há.

Para o iPhone, veja [`ios.md`](ios.md).
