**Português** · [English](README.en.md) · [Español](README.es.md)

# Biblioteca Musical

Aplicativo gratuito e de código aberto para músicos em treino: estudar hinos ouvindo cada voz (soprano, contralto,
tenor e baixo) e acompanhando a letra. Feito com **Tauri 2 + Svelte 5 (SvelteKit) +
TypeScript + Rust**, com ponte nativa em **Kotlin** no Android (o iOS está em preparo, ainda sem ponte nativa em Swift).
O alvo principal é o **Android**; o desktop funciona para desenvolver.

> **Aviso:** projeto **não oficial**, sem vínculo com a Congregação Cristã no Brasil. O app não é vendido e não pode
> ser usado para vender conteúdo.

**Estado:** em desenvolvimento ativo e disponível na [Google Play](https://play.google.com/store/apps/details?id=app.bibliotecamusical) (o site é [bibliotecamusical.app](https://bibliotecamusical.app)). A versão da loja pode ficar um passo atrás da mais recente aqui no GitHub (versão 1.4.0); veja as [versões](https://github.com/HyakoV3/biblioteca-musical/releases). Quer ajudar? Veja o [`CONTRIBUTING.md`](CONTRIBUTING.md); falhas de segurança, o [`SECURITY.md`](SECURITY.md).

## Sobre o conteúdo

Este repositório contém **somente código**.

- **Exceção:** os **5 hinos de domínio público** do pacote de exemplo (`src-tauri/exemplo/`), com a procedência de cada um em [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md) e o [guia do pacote](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/pacote-de-exemplo.md).
- **Fora do repositório:** nenhum outro hino real está aqui. Letras, partituras e áudios ficam fora do Git (na pasta `content/`, que é ignorada) e só devem ser distribuídos com autorização de quem detém os direitos. A do transcritor, Enéias Ramos, está registrada em [`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md); a dos autores das letras e músicas e da edição, não.
- **Fora do app:** o hinário e as partituras não vêm dentro dele. A pessoa os baixa uma vez em Ajustes (o primeiro acesso oferece o download do hinário) e eles ficam no aparelho.
- **Conferência:** o download é conferido por tamanho e SHA-256, com uma barra de andamento (90% o download, o resto a conferência e a instalação). Os pacotes levam o SHA-256 no nome (`hinario-<sha8>.json`, `partituras-<sha8>.zip`); ver [`docs/pacotes.md`](docs/pacotes.md) e [`docs/pacotes.md`](docs/pacotes.md).
- **Testes:** os arquivos de `src-tauri/tests/fixtures/` são **fictícios**.
- **Formato dos dados:** [`docs/FORMATO.md`](docs/FORMATO.md).

O código foi escrito do zero: nenhum código ou arquivo de outros aplicativos foi copiado.

## Recursos

- **Ouvir:** o hino todo ou só uma parte, com volume, instrumento e andamento por voz, e transposição de tom. "Só a minha voz" destaca uma voz ou omite a sua; dá para repetir um trecho (com "Acelerar") e ouvir a contagem de entrada e o clique durante o hino.
- **Ler:** letra com karaokê e partitura com o compasso que está soando em destaque (a partitura é opcional, baixada em Ajustes).
- **Buscar:** por número, título, autoria, verso ou tom, com o atalho **Continuar de onde parou**.
- **Praticar:** afinador (dá o tom e diz a nota que você toca, com o tom do seu instrumento), metrônomo e gravador, que seguem com a tela bloqueada.
- **Som:** sintetizado no aparelho por padrão, com um pacote opcional de instrumentos gravados e controle da saída de áudio ([`docs/pacotes.md`](docs/pacotes.md), [`docs/saida-de-audio.md`](docs/saida-de-audio.md)).
- **Para todos:** claro, escuro e alto contraste, em português, espanhol e inglês, com alvos de toque de 44 px ([`docs/design-tokens.md`](docs/design-tokens.md), [`docs/TRADUCOES.md`](docs/TRADUCOES.md)).

Todos os detalhes estão em [`docs/funcionalidades.md`](docs/funcionalidades.md).

## Pacotes e conversor de partituras

A geração dos pacotes mora no [repositório de pacotes](https://github.com/HyakoV3/biblioteca-musical-pacotes): o conversor `mscx2json` (Rust, de arquivos do MuseScore `.mscx` para o `hinario.json` do app), os geradores de partituras e de sons, as fontes de domínio público e o passo a passo para publicar. Aqui ficam só o formato ([`docs/FORMATO.md`](docs/FORMATO.md)), o pacote de exemplo embutido e o que o app confere ao baixar (ver [`docs/pacotes.md`](docs/pacotes.md)).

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
npm run tauri android dev    # Android
```

Testes e verificações (tipos, Vitest, e2e, Python e Rust): a lista completa, a que o CI roda, está em [`CONTRIBUTING.md`](CONTRIBUTING.md#antes-de-abrir-a-pr).

Instalar: [Android](docs/android.md) · [iPhone](docs/ios.md).

APK de teste fechado: [`docs/apk-de-teste.md`](docs/apk-de-teste.md) (como é gerado, assinado e entregue; o zip leva o commit no nome).

Ficha da Play (textos, notas da versão, capturas e vídeo): [`docs/ficha-da-loja.md`](docs/ficha-da-loja.md).

Para contribuir (o que a PR precisa ter e o que o CI exige): [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licença

[MIT](LICENSE): vale para o código. Não se aplica a conteúdo de hinários. Licenças de terceiros:
[`docs/licencas-de-terceiros.md`](docs/licencas-de-terceiros.md).
