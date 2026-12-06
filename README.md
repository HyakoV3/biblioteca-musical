**Português** · [English](README.en.md) · [Español](README.es.md)

# Biblioteca Musical

Aplicativo gratuito e de código aberto para músicos em treino: estudar hinos ouvindo cada voz (soprano, contralto,
tenor e baixo) e acompanhando a letra. Feito com **Rust + Tauri 2** e interface em **Svelte 5 (SvelteKit) +
TypeScript**. O alvo principal é o **Android**; o desktop funciona para desenvolver.

> **Aviso:** projeto **não oficial**, sem vínculo com a Congregação Cristã no Brasil. O app não é vendido e não pode
> ser usado para vender conteúdo.

**Estado:** em desenvolvimento, em teste fechado com músicos (versão 0.3.38). Ainda não há versão publicada em loja. Quer ajudar? Veja o [`CONTRIBUTING.md`](CONTRIBUTING.md); falhas de segurança, o [`SECURITY.md`](SECURITY.md).

## Sobre o conteúdo

Este repositório contém **somente código**.

- **Exceção:** os **5 hinos de domínio público** do pacote de exemplo (`src-tauri/exemplo/`), com a procedência de cada um em [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md) e o [guia do pacote](docs/pacote-de-exemplo.md).
- **Fora do repositório:** nenhum outro hino real está aqui. Letras, partituras e áudios ficam fora do Git (na pasta `content/`, que é ignorada) e só devem ser distribuídos com autorização de quem detém os direitos. A do transcritor, Enéias Ramos, está registrada em [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md); a dos autores das letras e músicas e da edição, não.
- **Fora do app:** o hinário e as partituras não vêm dentro dele. A pessoa os baixa uma vez em Ajustes (o primeiro acesso oferece o download do hinário) e eles ficam no aparelho.
- **Conferência:** o download é conferido por tamanho e SHA-256, com uma barra de andamento (90% o download, o resto a conferência e a instalação). Os pacotes levam o SHA-256 no nome (`hinario-<sha8>.json`, `partituras-<sha8>.zip`); ver [`docs/pacote-do-hinario.md`](docs/pacote-do-hinario.md) e [`docs/pacote-de-partituras.md`](docs/pacote-de-partituras.md).
- **Testes:** os arquivos de `tools/mscx2json/tests/fixtures/` são **fictícios**.
- **Formato dos dados:** [`docs/FORMATO.md`](docs/FORMATO.md).

O código foi escrito do zero: nenhum código ou arquivo de outros aplicativos foi copiado.

## Recursos

- **Ouvir:** o hino todo ou só uma parte, com volume, instrumento e andamento por voz, e transposição de tom.
- **Ler:** letra com karaokê e partitura com o compasso que está soando em destaque (a partitura é opcional, baixada em Ajustes).
- **Buscar:** por número, título, autoria, verso ou tom, com o atalho **Continuar de onde parou**.
- **Praticar:** afinador (dá o tom e diz a nota que você toca), metrônomo e gravador, que seguem com a tela bloqueada.
- **Som:** sintetizado no aparelho por padrão, com um pacote opcional de instrumentos gravados e controle da saída de áudio ([`docs/pacote-de-sons.md`](docs/pacote-de-sons.md), [`docs/saida-de-audio.md`](docs/saida-de-audio.md)).
- **Para todos:** claro, escuro e alto contraste, em português, espanhol e inglês, com alvos de toque de 44 px ([`docs/design-tokens.md`](docs/design-tokens.md), [`docs/TRADUCOES.md`](docs/TRADUCOES.md)).

Todos os detalhes estão em [`docs/funcionalidades.md`](docs/funcionalidades.md).

## Conversor de partituras

`tools/mscx2json` (Rust) converte arquivos do MuseScore (`.mscx`) para o formato do app (`hinario.json`). Quem for usar conteúdo
próprio faz a conversão na sua máquina e publica o arquivo para o app baixar (ver [`docs/pacote-do-hinario.md`](docs/pacote-do-hinario.md)).

## Roadmap

O que já foi **entregue** está em [`docs/roadmap-implementadas.md`](docs/roadmap-implementadas.md). O que **falta**
(testes com músicos, publicação, CI/CD, revisão, conteúdo completo, direitos e iOS) está em
[`docs/roadmap-pendencias.md`](docs/roadmap-pendencias.md), e as ideias futuras, em [`docs/roadmap-ideas.md`](docs/roadmap-ideas.md).

## Desenvolvimento

Requisitos: Rust, Node.js e as [dependências do Tauri](https://tauri.app/start/prerequisites/)
(no Linux: webkit2gtk e rsvg2).

```bash
npm install
npm run tauri dev            # desktop
npm run tauri android init   # uma vez
npm run tauri android dev    # Android
npm run check                # tipos (svelte-check, inclui tests/)
npm test                     # testes da lógica (Vitest), só com dados fictícios ou de domínio público
npm run test:e2e             # karaokê num Chrome de verdade (precisa de Chrome ou Chromium)
```

Os testes do conversor e do leitor em Rust: `cargo test` em `tools/mscx2json` e `cargo test --lib` em `src-tauri`.

Instalar: [Android](docs/android.md) · [iPhone](docs/ios.md).

APK de teste fechado: [`docs/apk-de-teste.md`](docs/apk-de-teste.md) (como é gerado, assinado e entregue; o zip leva o commit no nome).

Para contribuir (o que a PR precisa ter e o que o CI exige): [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licença

[MIT](LICENSE): vale para o código. Não se aplica a conteúdo de hinários. Licenças de terceiros:
[`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md).
