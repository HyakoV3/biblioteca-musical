# Operação e infraestrutura: o que já está feito

Itens concluídos de publicação, CI/CD, revisão, testes, rotina de operação e Google Play/site, movidos de `roadmap-pendencias.md` em 2026-12-06 (seções 1 a 5, 8 e 10 de lá), com o texto como estava.

Voltar ao índice: [`../roadmap-implementadas.md`](../roadmap-implementadas.md). O que **falta** está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md).

## Publicação no GitHub

- [x] Repositório **público** criado em 2026-11-14: <https://github.com/HyakoV3/biblioteca-musical>. Um só e-mail de autor (o `noreply` do GitHub) e sem co-autoria.
- [x] Proteções da `main` (sem exclusão nem *force-push*, PR obrigatória, 4 verificações do CI), *secret scanning* e *push protection* ativos (conferido em 2026-11-23).
- [x] Dependabot (npm, cargo, GitHub Actions e Gradle): `.github/dependabot.yml` com um PR por ecossistema e as majors problemáticas ignoradas (2026-11-24). Alertas e correções automáticas de segurança do Dependabot ligados (conferido em 2026-11-27).
- [x] Arquivos da comunidade: `CONTRIBUTING.md` e `SECURITY.md` (2026-11-23).
- [x] Modelos de *issue* (defeito, melhoria e dúvida) e de *pull request*, e `CODEOWNERS` (`.github/`, PR #228, 2026-11-27).
- [x] **Configurações ligadas por `gh` em 2026-11-27:** só *squash* no merge, apagar a branch depois do merge, exigir conversas resolvidas na `main`, wiki desligada e o ruleset "Proteger tags de versão" (`v*`: sem apagar, atualizar nem mover). Conferido de novo em 2026-12-02 com `gh repo view` e `gh api` (squash único, `deleteBranchOnMerge`, wiki desligada, conversas resolvidas exigidas, ruleset presente); a descrição e os 8 tópicos também existem.
- [x] **Regra de ouro:** nada sensível no Git. Conteúdo de hinários e notas locais ficam fora do Git (`content/` e `docs/privado/`, no `.gitignore`). Conferido em 2026-12-02: `/content/*`, `/docs/privado/`, chaves de assinatura e `.env` estão no `.gitignore`. Segue valendo a cada PR.

## CI/CD (GitHub Actions)

- [x] **CI** (`.github/workflows/ci.yml`), a cada *pull request*, a cada *push* na `main` e sob demanda, com cache de npm e
      de cargo. Quatro tarefas: **App** (`npm run check`, `npm test`, os verificadores de tradução, movimento e
      contraste e `pytest tools`); **Conversor** (`cargo test` em `tools/mscx2json`); **Leitor** (`cargo test --lib` em `src-tauri`, com as
      bibliotecas do Tauri instaladas no Ubuntu 24.04); **Karaokê num Chrome de verdade** (`npm run test:e2e`).
- [x] **Limpeza do Rust e verificações no CI** (2026-11-15). O conversor e o `src-tauri` foram formatados (`cargo fmt`), as
      duas sugestões do clippy sobre `if` juntáveis foram aplicadas, e o CI agora roda `cargo fmt --check` e
      `cargo clippy --all-targets -- -D warnings` nos dois. Se uma versão nova do Rust trouxer um aviso novo do clippy, o CI
      vermelho é esperado: corrija o aviso (ou, se for falso positivo, silencie-o no ponto exato com `#[allow(...)]`).
- [x] **Android nas PRs (2026-11-26):** `android-pr.yml` compila o APK arm64 (chave descartável) quando a PR muda `src-tauri/**`, e confere as permissões com `tools/conferir-permissoes-apk.sh`, o mesmo script do release.
- [x] **Workflow de release escrito (2026-11-24)**, em [`release-e-apk-no-github.md`](../release-e-apk-no-github.md): tag `v*` gera APK e AAB assinados, `SHA256SUMS` e o GitHub Release (sufixo `-rc1` vira pré-lançamento); sob demanda gera um APK de teste. Assinatura condicional no Gradle (sem chave, o release sai `unsigned` e o fluxo manual dos APKs de teste não muda), conferência de permissões e de tag, `dependabot.yml` agrupado. Testado **localmente**; **não rodou no GitHub ainda**.
- [x] **Release ligado:** a chave de envio e os segredos foram cadastrados, e o release já gerou os pré-lançamentos até a `v0.3.9-rc10` (2026-11-27, APK de 11,4 MiB). O que se fazia: gerar a chave de envio (`keytool`, fora do repositório, com cópia e senha num cofre) e cadastrar `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` **num terminal normal** (comandos em `release-e-apk-no-github.md`); depois rodar o release sob demanda e a tag `v0.3.1-rc1`. Falta só a tag final (sem sufixo) e, se for o caso, o envio à Play Store.
- [x] **Sem conteúdo embutido além do exemplo** (conferido em 2026-12-02: o cabeçalho de `release.yml` declara que o `BM_PACOTE` nunca entra no CI, e `/content/*` está no `.gitignore`). O `BM_PACOTE` (hinos de terceiros) nunca entra no CI nem em *release* público; o que vai em todo APK é o pacote de exemplo de 5 hinos de domínio público ([`pacote-de-exemplo.md`](../pacote-de-exemplo.md)). Só o APK de teste fechado, gerado na máquina do responsável, leva conteúdo (`apk-de-teste.md`).
- [x] **iOS: build sem assinatura no CI** (fase A, PR #385, 2026-12-02: compila no simulador; PR #404, 2026-12-03: projeto Xcode versionado em `src-tauri/gen/apple`; PR #457, 2026-12-03: `.ipa` de aparelho sem assinatura em `.github/workflows/ios-aparelho.yml`; PR #458, 2026-12-03: a tag anexa o `.ipa` ao release). Instalação por sideload em [`../ios-instalar-no-iphone.md`](../ios-instalar-no-iphone.md). Falta o build assinado (TestFlight), que depende da conta Apple Developer.

## Revisão de código

- [x] **Fluxos trazidos** (`.github/workflows/`): `claude-code-review.yml` revisa cada *pull request* novo, com um
      comentário por problema, linha a linha e com sugestões que o GitHub aplica no botão "Commit suggestion";
      `claude-resolve-threads.yml`, a cada *push* no PR, confere se os pedidos do vandame-bot foram atendidos e resolve
      essas conversas. Nenhum deles tem nada específico de outro projeto.
- [x] **Para funcionar neste repositório, só o responsável pode fazer (feito; conferido em 2026-12-02):** `gh secret list` mostra os quatro nomes (`VANDAME_APP_ID`, `VANDAME_APP_PRIVATE_KEY`, `CLAUDE_CODE_OAUTH_TOKEN_ENTERPRISE` e `CLAUDE_CODE_OAUTH_TOKEN_PESSOAL`, cadastrados em 2026-11-15 e 2026-11-18) e o `vandame-bot` já posta revisões nos PRs (por exemplo no #385).
      1. cadastrar os segredos `VANDAME_APP_ID`, `VANDAME_APP_PRIVATE_KEY`, `CLAUDE_CODE_OAUTH_TOKEN_ENTERPRISE` e
         `CLAUDE_CODE_OAUTH_TOKEN_PESSOAL` (Settings, Secrets and variables, Actions). Os fluxos tentam primeiro o token
         *enterprise* e, se esse passo falhar, repetem com o *pessoal*;
      2. instalar o aplicativo vandame neste repositório (Settings, Applications, vandame, Configure, Repository access).
      Fazer as duas coisas **antes do primeiro pull request**: sem os segredos o job de revisão falha.
- [x] A revisão só roda em **pull requests** (feito: a `main` exige PR e as 4 verificações, e o fluxo de trabalho é ramo, PR e *squash*; conferido em 2026-12-02). Para ter revisão, o fluxo passa a ser ramo, PR em rascunho e *merge*, em
      vez de enviar direto para a `main`.
- [x] Repositório público (conferido em 2026-12-02: nenhum fluxo usa `pull_request_target`, o de resolver conversas só roda se `head.repo.full_name == github.repository`, e a aprovação para colaboradores é `first_time_contributors` em `gh api .../actions/permissions/fork-pr-contributor-approval`): os fluxos rodam em `pull_request`, então PRs de *forks* não recebem os segredos, e o de
      resolver conversas só roda em PR do próprio repositório. Ativar também "exigir aprovação para primeiros
      colaboradores" nas configurações de Actions.

## Testes automatizados

- [x] **Testes do app no repositório** (`tests/`, executor Vitest): `npm test`. **690 testes em 53 arquivos** (2026-11-27; hoje cerca de 1255, em 111 arquivos), só com dados
      **fictícios** (`tests/amostras.ts`) ou o pacote de exemplo de domínio público (`tests/exemplo.test.ts`, `tests/titulo.test.ts`; nenhum outro hino real entra no Git): partes e vezes do hino (introdução, final,
      pausas), sintetizador (reagendar na pausa, tempo audível, filtro de abertura dos metais, uma onda por altura),
      timbres por altura (interpolação das medidas, volume preservado; `tests/timbres.test.ts`), karaokê (validação e escolha da sílaba), pacote de
      sons (zips sintéticos adulterados, truncados e "bomba"), catálogo de sons gravados x manifesto, número do hino e
      preferências, créditos e licenças, tamanho e alinhamento da letra e a tradução dos erros do Rust, o envio da gravação (conversão WebM para Ogg: `tests/ogg.test.ts`), a saída de áudio e a barra dos pacotes. Os tipos dos testes
      passam por `npm run check`.
- [x] Regressão do `smplr`: `parar()` tem de esvaziar a fila do agendador (`tests/sintetizador.test.ts`). Conferido: sem
      a correção, o teste falha.
- [x] **Ponta a ponta do karaokê** (`npm run test:e2e`, `tests/e2e/karaoke.mjs`): sobe o Vite e um Chrome mudo, entrega
      um hino fictício por um `invoke` simulado do Tauri e confere sílaba, estrofe, tempo, pausa e o botão. Precisa de
      Chrome ou Chromium (variável `CHROME` indica o executável) e não sobra processo nem pasta temporária.
- [x] O conversor `tools/mscx2json` tem testes em Rust, dentro do repositório (`cargo test`: 142), e o leitor do app também
      (`cargo test --lib` em `src-tauri`: 131, mais 4 que só rodam sob pedido, com conteúdo real). As ferramentas em Python têm os seus (`pytest tools`: 183, em 2026-12-06).
- [x] **Store de reprodução testado** (`tests/reproducao.test.ts`, `tests/gravacao-reproducao.test.ts`): o Vitest compila as runes de `reproducao.svelte.ts` com o plugin do Svelte (`vitest.config.ts`), com um sintetizador falso (PR #202, 2026-11-26). Falta só montar componentes `.svelte` (seção 4 de `../roadmap-pendencias.md`).
- [x] Tudo isso roda no **CI** (seção 2), inclusive o teste de ponta a ponta.

## Operação do dia a dia

- [x] **Branches locais sem dono (conferido em 2026-11-24; em 2026-12-05 nenhuma delas existe mais no clone local, só as das PRs recentes):** `apk-070` e `apk-071-som` só têm um commit de *merge* (nenhum conteúdo próprio);
      `som-sem-religar-webview` só difere da `main` em comentários (o código entrou pela PR #142); `conversor-refrao` (4 *patches*),
      `worktree-card-i30-eneas` (2, os mesmos do `conversor-refrao`) e `docs-auditoria-perfis` (1) têm conteúdo próprio. O responsável decide quais apagar.

## Google Play, domínio e site

- [x] **Política de privacidade (URL pública)** (no ar em 2026-12-02: `https://bibliotecamusical.app/privacidade/` responde 200; versões em en e es; o endereço também aparece em Ajustes → Sobre desde o rc24). Texto que ela precisava dizer: Precisa dizer: o app não coleta dados pessoais; as gravações e o áudio do microfone ficam só no aparelho; o **único acesso à internet é o download opcional dos pacotes de som** (release do GitHub `biblioteca-musical-pacotes`), que não envia dado do usuário (o servidor vê o IP, como em qualquer download); sem analytics, anúncios nem SDK de coleta; o compartilhar de gravação passa pelo menu do Android.
- [x] **Landing page** (no ar em 2026-12-02 em `https://bibliotecamusical.app`, HTTPS e resposta 200; repositório `HyakoV3/biblioteca-musical-landingpage`; o plano antigo de usar um subdomínio do `driit.co` foi trocado pelo domínio próprio). Serve de URL da política de privacidade e de página de download do APK.
- [x] **DECIDIDO (2026-11-30) e feito (conferido em 2026-12-02: o domínio resolve e serve a landing por HTTPS; ver a I-55 em [`roadmap-ideas.md`](../roadmap-ideas.md)): o domínio será `bibliotecamusical.app`**, o mais em conta que não seja `.com.br`. **Comprar no Cloudflare Registrar** (a preço de custo): 1º ano cerca de US$ 8,20 e renovação cerca de US$ 14,20, ou seja, **cerca de US$ 36,60 em 3 anos (uns R$ 200)**, contra cerca de US$ 43 a 54 no Namecheap (renovação de US$ 17,98 ou US$ 23,18, a conferir no carrinho). O DNS fica na infra própria do responsável (os servidores de nomes se apontam normalmente). Notas: (1) o `.xyz` no Cloudflare sairia uns US$ 2 mais barato (cerca de US$ 34,70 em 3 anos), mas foi preterido pela reputação ruim em filtros de e-mail e de segurança; (2) o `.com.br` ficaria dentro da meta de uns R$ 100 (cerca de R$ 110 a 120 no Registro.br), mas o responsável preferiu o `.app`; (3) o `.io` foi descartado (cerca de US$ 150 em 3 anos e a continuidade da extensão é incerta); (4) o `.app` obriga HTTPS, então o site e a política de privacidade precisam de certificado; (5) no Cloudflare a renovação é automática e sem reembolso. **A fazer:** conferir que `bibliotecamusical.app` está livre e o preço de 3 anos no checkout do Cloudflare; comprar; apontar o DNS; subir a landing page e a política de privacidade nele. O ID do app (item abaixo) seguiria o domínio ao contrário: `app.bibliotecamusical`.
- [x] **Domínio (superado, o `.app` foi escolhido e está em uso): preços vistos no Namecheap em 2026-11-30** (só pesquisa, nada comprado). Meta do responsável: **cerca de R$ 100 por 3 anos (uns US$ 18 no total)**. Os preços da busca são de **promoção do primeiro ano**: `.xyz` US$ 1,50 (cheio US$ 21,48), `.online` US$ 0,98, `.one` US$ 1,98, `.ink` US$ 2,98, `.fit` US$ 2,98, `.app` US$ 7,48 (cheio US$ 17,98), `.org` US$ 8,48, `.io` US$ 29,98. **A renovação é bem mais cara** (fonte de terceiros, a conferir no carrinho: `.xyz` cerca de US$ 21,68 por ano no Namecheap e cerca de US$ 11,20 no Cloudflare Registrar, a preço de custo; `.online` cerca de US$ 35,88). Conta aproximada para 3 anos: `.xyz` ou `.app` no Namecheap passam de US$ 40, **acima da meta**; o `.com.br` do Registro.br (cerca de R$ 40 por ano, sujeito a conferir) fica perto de R$ 120 e não tem pegadinha de promoção. **Antes de comprar:** conferir o preço de 3 anos e o de renovação no carrinho e comparar com o Cloudflare Registrar. `.com.br` não é vendido no Namecheap.
- [x] **Escolher o domínio (superado: `bibliotecamusical.app`)** (para não depender do `driit.co`). Ainda sem disponibilidade verificada. Considerados: `bibliotecamusical.com.br` (cerca de R$ 40 por ano, passa confiança ao público brasileiro), `bibliotecamusical.app` (preço cheio de US$ 17,98 por ano no Namecheap, HTTPS obrigatório), `.mus.br` (extensão dos músicos; o Registro.br pode pedir comprovação), `.pro.br` (bate com o ID atual, mas só para profissões listadas), `.io` (caro, e a continuidade da extensão é incerta: descartado) e **`.xyz`** (a opção barata só no primeiro ano: promoção de US$ 1,50, mas a renovação sai por cerca de US$ 21,68 no Namecheap e cerca de US$ 11,20 no Cloudflare; ver o item de preços logo acima; reputação ruim em filtros de e-mail, então não usar e-mail do domínio como contato da Play). **Enquanto não houver domínio**, a política de privacidade pode ficar em `hyakov3.github.io/biblioteca-musical` (GitHub Pages, de graça; a Play aceita). O domínio decide também o ID do app (item abaixo).
- [x] **ID do app decidido (2026-12-01): `app.bibliotecamusical`** (o domínio `bibliotecamusical.app` ao contrário), no lugar de `br.pro.bibliotecamusical`. Trocado em `tauri.conf.json`, `build.gradle.kts` (namespace e applicationId), pacotes Kotlin (`java/app/bibliotecamusical/`), `release.yml` e `tools/conferir-permissoes-apk.sh`. **Consequências:** (1) o APK novo é **outro app** para o Android: não atualiza por cima dos rc anteriores (instala ao lado, sem os dados deles); (2) o app da Play Console foi criado com o ID antigo, então **é preciso criar um app novo na Play Console com `app.bibliotecamusical`** (e refazer as fichas) antes do primeiro AAB; (3) no desktop a pasta de dados passa a ser `app.bibliotecamusical` (a antiga `br.pro.bibliotecamusical` fica órfã); (4) a variável `ANDROID_APPLICATION_ID`, se existir no repositório, precisa ser atualizada.
- [x] **Snap do Android Studio removido** (feito pelo responsável em 2026-12-06; o Toolbox ficou só com a instalação própria, Patch 3). Registro vindo de `roadmap-pendencias.md`, sem PR.
- [x] **App novo na Play Console com `app.bibliotecamusical`** (consequência 2 do item do ID acima): o AAB do rc23 (versionCode 3023) foi enviado a ele em teste fechado e a rc37 está ao vivo na Play (informação do responsável; a data da criação do app não está registrada no repositório).
- [x] **Página de download do APK no site** (I-55; feita em 2026-12-02, PRs #3 e #4 do repositório `HyakoV3/biblioteca-musical-landingpage`): `https://bibliotecamusical.app` tem a seção "Baixar" e o atalho `/baixar/github` (resposta 302 conferida em 2026-12-06).
- [x] **README e descrição do repositório de pacotes corrigidos** (I-31/I-34; README na PR #1 do repositório `HyakoV3/biblioteca-musical-pacotes`, 2026-12-04; conferido em 2026-12-06): o README descreve o hinário e as partituras como pacotes dos Releases, e a descrição do repositório diz só "Pacotes opcionais do app Biblioteca Musical (sons gravados)", sem o servidor próprio.
- [x] **Anel do último hino e anel de foco da lista não são mais cortados** (corrigido pela #482, `25944c4`, 2026-12-04; no app desde o rc33, logo no rc37 ao vivo): o `content-visibility` cortava os dois anéis. Falta ver no aparelho (I-17, seção 7 de [`roadmap-pendencias.md`](../roadmap-pendencias.md)).
- [x] **Worktrees e branches dos agentes removidos** (2026-12-06): 47 worktrees em `.claude/worktrees/` (4,6 GB) e 102 branches locais, depois de conferir que cada ponta era a cabeça de uma PR mesclada ou já estava na `main` (uma correção que não tinha entrado, a do `escapar` em `svg/valores.rs`, foi para a `main` pela #567 antes de apagar). O repositório ficou só com a `main`, local e remota. Registro vindo de `roadmap-pendencias.md`, sem PR própria.
