**Português** · [English](CONTRIBUTING.en.md) · [Español](CONTRIBUTING.es.md)

# Como contribuir

Obrigado por querer ajudar. O projeto é pequeno, em português, e o app já está na **Google Play** (versão 1.x). Antes de abrir uma
*pull request*, leia o [`README.md`](README.md) (o que o app é) e a seção "Desenvolvimento" dele (como rodar).

## Regra de ouro: nada de hinário no Git

Este repositório tem **só código** e dados de teste **fictícios** (`src-tauri/tests/fixtures/`, `tests/amostras.ts`), com **uma exceção**: o pacote de exemplo
(`src-tauri/exemplo/`) traz 5 hinos de **domínio público**, cuja procedência está em `docs/licencas-de-terceiros.md` (para trocar ou somar um hino ali, siga [`docs/pacote-de-exemplo.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/pacote-de-exemplo.md): registre a fonte e a licença da edição lá; o gerador e as fontes moram no [repositório de pacotes](https://github.com/HyakoV3/biblioteca-musical-pacotes) e o resultado é copiado para `src-tauri/exemplo/`).
**Nunca** inclua letras, partituras, áudios ou arquivos `.mscx` de hinos reais, nem capturas de tela com eles: o conteúdo é de terceiros e só
circula com autorização. Conteúdo local fica em `content/` e `docs/privado/`, que o `.gitignore` já ignora. Não coloque no Git chaves, senhas,
keystores nem endereços internos (`docs/apk-de-teste.md` explica como o APK de teste é assinado, sem guardar a chave).

## Antes de abrir a PR

Rode o que o CI roda (só dados fictícios ou de domínio público; nada precisa de conteúdo real):

```bash
npm ci                              # (ou npm install)
npm run check                       # tipos (svelte-check, inclui tests/)
npm test                            # testes da lógica (Vitest)
python3 tools/verificar-traducoes.py
python3 tools/verificar-movimento.py
python3 tools/contraste.py
python3 -m pytest tools             # os testes das ferramentas em Python (o gerador de ícone usa o Pillow; use um ambiente virtual)
npm run test:e2e                    # karaokê num Chrome de verdade (precisa de Chrome ou Chromium); usa portas livres, então roda junto de outro e2e
npm run test:e2e:extras             # pacotes extras de hinos num Chrome de verdade (fixture sintética, sem rede); também usa portas livres
npm run tezcat                      # Tezcat no perfil strict: falha só se a PR piorar a forma do código (precisa do `tzt` instalado)
npm run build                       # o Tauri exige a pasta build/ para compilar o src-tauri
cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test --lib   # em src-tauri (no Linux, com as bibliotecas do Tauri)
```

**Tezcat (forma do código):** o projeto adota o perfil `strict` com uma catraca: `tezcat-baseline.json` congela a dívida conhecida e `npm run tezcat` falha em violação **nova ou piorada** (função maior, mais ramos, mais aninhamento). Desde 2026-12-07 (PR #613) o baseline está **vazio** (`{}`): não há dívida congelada, então qualquer aviso novo derruba a catraca. Ele roda no computador de quem contribui (o repositório do Tezcat é privado, então não está no CI). O arquivo só pode encolher: não rode `tools/tezcat.sh --baseline` para aceitar um aviso novo. Código novo deve nascer dentro da régua.

O teste de ponta a ponta do Gravador já falhou de vez em quando no CI sem erro na tela (ver [`docs/roadmap-implementadas.md`](docs/roadmap-implementadas.md));
se o job "Karaokê num Chrome de verdade" cair numa PR que não mexe nisso, rode-o de novo antes de procurar o defeito.

O CI (`.github/workflows/ci.yml`) tem **3 verificações obrigatórias** para entrar na `main`: **App** (tipos, testes e verificadores),
**Leitor do hinário (Rust, src-tauri)** e **Karaokê num Chrome de verdade**. (O conversor de partituras e os geradores de pacotes moram no [repositório de pacotes](https://github.com/HyakoV3/biblioteca-musical-pacotes), com o CI deles.) A `main` é protegida: toda
mudança entra por PR, sem *push* direto.

Os jobs de **iOS** (`ios-pr`, `ios-sonda` e `ios-aparelho`) rodam num runner macOS **hospedado** pelo GitHub (consome minutos) e **não são obrigatórios**. Por isso ficam **desligados**
(o check aparece `skipped`, neutro, e a PR não fica `UNSTABLE`), a menos que a variável do repositório `IOS_HOSPEDADO` valha `true` (ou a execução seja manual, por `workflow_dispatch`). Isso vale só para o iOS **das PRs**.
Quem tem permissão de administrar o repositório liga com `gh variable set IOS_HOSPEDADO --body true` e desliga com `gh variable delete IOS_HOSPEDADO`. Em tag, o `.ipa` sem assinatura do release
sai sempre, com ou sem a variável (ver [`docs/release-e-apk-no-github.md`](docs/release-e-apk-no-github.md)).

## O que a PR precisa ter

- **Uma coisa por PR**, com título e descrição que digam o que mudou e **como conferir** (no aparelho, quando for o caso).
- **Testes** para a lógica nova (Vitest em `tests/`, Rust ao lado do código). Um bug corrigido ganha o teste que o pegaria.
- **Teste de componente** (montar um `.svelte`, clicar e conferir o DOM): `tests/componentes/Nome.svelte.test.ts`, com `// @vitest-environment jsdom` na primeira linha e `montar`/`clicar`/`desmontarTudo` de `tests/componentes/apoio.ts`; os outros testes seguem em Node.
- **Textos da interface nos três idiomas** (português, inglês e espanhol, em `src/lib/i18n/`): o `npm run check` e o verificador de traduções
  acusam chave faltando. Ver [`docs/TRADUCOES.md`](docs/TRADUCOES.md).
- **Acessibilidade e aparência:** alvos de toque de pelo menos 44 px (2.75rem), contraste conferido nos temas (inclusive Alto contraste), estado nunca só
  por cor e respeito a "reduzir movimento". Ver [`docs/design-tokens.md`](docs/design-tokens.md).
- **CSS em `rem`, nunca em `px`:** os `.css` e os `<style>` do app não têm `px` (16 px = 1rem). Em comentários, escreva o `rem` e, para conferência,
  o `px` entre parênteses: `0.375rem (6 px)`. Só ficam em `px` as medidas lidas do DOM e gravadas em variáveis CSS (`Abas`, `Miniplayer`, `BotaoTroca`).
- **Scripts que gravam são simulação por padrão:** em `tools/`, o comando só mostra o que mudaria e grava apenas com `--aplicar` (ou `--apply`),
  como o `tools/bump.py`.
- **Documentação em dia:** se a mudança altera o que o app faz, ajuste o `README.md` e a doc do assunto em `docs/`. Ideia implementada sai de
  [`docs/roadmap-ideas.md`](docs/roadmap-ideas.md) para [`docs/implementadas/ideias.md`](docs/implementadas/ideias.md) (índice em [`docs/roadmap-implementadas.md`](docs/roadmap-implementadas.md)), e o
  que ficou pendente vai para [`docs/roadmap-pendencias.md`](docs/roadmap-pendencias.md).
  Ideia nova fica **inteira** numa seção `I-NN` de `roadmap-ideas.md`, com o feedback recebido; ela só vira arquivo separado ao ir para as implementadas
  (que é um sumário), e a ideia que cresce muito na implementação é subdividida em arquivos para o sumário não ficar gigante.
  O que é feito em `roadmap-pendencias.md` (itens `[x]`) sai de lá e vai para o arquivo certo de `docs/implementadas/` (`operacao.md`, `releases.md` ou `hinario.md`): em `roadmap-pendencias.md` ficam só os itens abertos.
  **Limpeza periódica de `docs/`:** documento de ideia, fase ou roadmap já concluído (ex.: `ideia-*.md` totalmente implementado) é movido para
  `docs/archive/`, sem alterar o texto, e entra no sumário `docs/implementadas/ideias.md` com o link novo (e os links que apontavam para ele são corrigidos).
- **Pacotes baixáveis:** se mexer no formato do hinário, nas partituras ou nos sons, siga [`docs/pacotes.md`](docs/pacotes.md),
  [`docs/pacotes.md`](docs/pacotes.md) e [`docs/pacotes.md`](docs/pacotes.md). No hinário e nas partituras, um pacote **publicado
  nunca muda de conteúdo**: sobe-se um arquivo com nome novo (o nome leva o início do SHA-256) e refaz-se o manifesto. Os sons gravados seguem a
  regra de [`docs/pacotes.md`](docs/pacotes.md) (nomes fixos por instrumento). Antes de colocar um arquivo numa pasta de link do
  servidor, confira que o zip da pasta fica abaixo do teto de download do app (ver [`docs/roadmap-pendencias.md`](docs/roadmap-pendencias.md), seção 8).

## Revisão

Cada PR do próprio repositório recebe uma **revisão automática** (o job `review`, que comenta no código quando a PR é aberta) e, a cada novo
*push*, um job que ajuda a resolver as conversas (`resolve`). Comentários válidos são corrigidos na mesma branch; os que não procedem recebem uma resposta explicando. Esses dois jobs
dependem de uma chave externa: em PRs vindas de *fork* eles não rodam ou falham por falta dela, e podem falhar também sem relação com o seu
código. Eles **não bloqueiam o *merge***: só as 3 verificações do CI bloqueiam.

## Commits

Seguimos **Conventional Commits** a partir de 2026-11-24: `tipo(escopo): resumo`, em português, com `feat`, `fix`, `docs`, `chore`, `ci`, `build`, `refactor`, `test` ou `perf`, e `!` depois do tipo numa mudança incompatível (ex.: `feat(sons): baixar do GitHub Release`, `ci(release): conferir permissões do APK`). O título da PR segue o mesmo formato (o merge é *squash*, então ele vira o commit). Dizer o **porquê** quando não for óbvio. Commits pequenos e coerentes valem
mais que um grande. Sem atribuição automática de ferramentas nos commits e nas PRs deste repositório.

**Responsável e etiqueta:** toda PR tem um *assignee* (quem a abriu) e uma etiqueta pelo tipo da mudança: `fix` é `bug`; funcionalidade nova é `feature`; melhoria de algo que já existe é `enhancement`; `chore`, `ci`, `build`, `refactor`, `test` e `perf` são `chore`; `docs` é `documentation` (e `accessibility` quando couber). O modelo da PR (`.github/PULL_REQUEST_TEMPLATE.md`) traz a lista de conferência.

## Contribuir com músicas

Além de código, dá para sugerir **música de domínio público** (ou transcrição sua, que você libera como domínio público ou CC0) para virar pacote. Transcreva no LilyPond, no MuseScore ou em outro editor e abra uma *issue* pelo modelo **Sugerir uma música**, com:

- o **arquivo** anexado (`.ly`, `.mxl`/`.musicxml` ou `.mscz`): só o link não dá para importar;
- o **link da fonte** e a **licença da edição**, como a página da fonte a declara;
- o título e o compositor, com o ano de morte (e o do letrista, se houver letra).

Não são aceitos arranjos de terceiros com copyright (o MuseScore.com tem muitos), capturas de tela nem PDFs escaneados. A revisão é voluntária: o responsável confere as notas e a licença, importa pelo gerador do [repositório de pacotes](https://github.com/HyakoV3/biblioteca-musical-pacotes) e credita a fonte em **Ajustes → Créditos e licenças**. O arquivo anexado fica só na *issue*: **não o coloque no Git** (veja a regra de ouro acima).

## Relatar problemas

Bug ou ideia: abra uma *issue* descrevendo o que você esperava e o que aconteceu (versão e commit aparecem em **Ajustes**, no cartão **Versão e estado**, que também copia o estado do app para colar no relato). **Falha de
segurança:** não abra *issue* pública, siga o [`SECURITY.md`](SECURITY.md).

## Licença

Ao contribuir, você concorda que o seu código fica sob a [licença MIT](LICENSE) do projeto. A licença não vale para conteúdo de hinários.
