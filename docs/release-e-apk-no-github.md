# Release e APK no GitHub

O workflow [`.github/workflows/release.yml`](../.github/workflows/release.yml) compila, assina e publica o Android no GitHub, sem depender da máquina do responsável. **Status (2026-12-08):** **funciona no GitHub** desde a tag `v0.3.0-rc1` (2026-11-24: APK e AAB assinados, `SHA256SUMS` e o pré-lançamento, conferidos baixando com `sha256sum -c`, `apksigner verify` e `aapt dump badging`; na época com o ID antigo `br.pro.bibliotecamusical`, `versionCode 3000`). O último pré-lançamento é a **`v0.3.42-rc42`** (2026-12-07, com APK, AAB e o `.ipa` sem assinatura). **Ainda não** saiu nenhuma tag final (sem `-rc`) e o envio automático à Play Store nunca rodou (seção "Para ligar").

| Gatilho | O que gera | Para quê |
|---|---|---|
| **Tag `vX.Y.Z`** (ex.: `v0.3.1`) | APK **e AAB assinados** com a chave de envio, o **`.ipa` do iPhone sem assinatura** (sideload; ver abaixo), `SHA256SUMS` e o **GitHub Release** com tudo anexado | Distribuir uma versão: **toda versão que vai para a Play Store** (faixa fechada e produção) sai já com a tag final |
| **Tag com sufixo** (`v0.3.1-rc1`) | O mesmo, mas o release sai como **pré-lançamento** | **Só para versões que NÃO vão para produção:** um APK de teste aos testadores (substitui o zip numerado do Nextcloud, que deixou de ser usado) |
| **Sob demanda** (Actions → release → Run workflow) | APK de **teste** com chave descartável de 3 dias, só como artefato do job (baixar exige entrar no GitHub). **Mesmo com os segredos cadastrados, esta execução nunca vê a chave de envio**: só as tags usam os segredos | Conferir o que está na `main` ou numa branch |

**Convenção (a partir da 1.0.0, decidida em 2026-12-18):** o sufixo `-rcN` é só para versões de teste que **não** vão para a Play Store. A versão que vai para a faixa fechada e depois para produção sai **já final** (`tools/release.py tag --final --aplicar`, ex.: `v1.0.0`), e é **esse mesmo `.aab`** que se testa e se promove: a tag do GitHub corresponde exatamente ao que está na loja. Motivos: (1) não há um segundo build "final" diferente do testado; (2) a `-rc` tem o mesmo `versionCode` da final, e subir as duas à Play travaria a segunda (o código só pode crescer). Se o teste achar um bug, a correção sai como a versão seguinte (1.0.1). O contador do `-rcN` segue global (maior das tags `-rc` + 1).

A cada PR ou push o `ci.yml` roda (tipos, testes, e2e, Rust). O release **não** roda a cada push (leva uns 15 minutos).

## Como lançar uma versão (ou um APK de teste)

1. Suba a versão **nos cinco lugares** (têm de ser iguais; o `tools/verificar-versoes.py` confere no `ci.yml`, a cada PR, e no `release.yml`, junto com a tag): `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json` e, do iOS, `src-tauri/gen/apple/bibliotecamusical_iOS/Info.plist` e `src-tauri/gen/apple/project.yml` (`CFBundleShortVersionString` e `CFBundleVersion`). O iOS acompanha sempre a versão do Android. **Use `tools/bump.py X.Y.Z`** (sem opção só mostra o que mudaria; **`--aplicar`** grava): ele sobe os cinco, os lockfiles e os textos que dizem "versão X" (READMEs, exemplo de nome do APK, modelo de bug), recusa versão que não seja maior, e **injeta no `CHANGELOG.md` o bloco "🔬 Code Quality" do Tezcat** (`tzt --changelog-inject`, o mesmo resumo condensado dos outros projetos; precisa do `tzt` instalado, `--sem-tezcat` pula, junto com `--aplicar`). Não mexe no histórico (tags rc, tabela de versões de `docs/apk-de-teste.md`): a linha dessa tabela leva o hash do commit e é à mão. O `versionCode` do Android sai da versão (`0.3.0` vira 3000, `0.3.1` vira 3001); **nunca reutilize** uma versão que já foi para a Play Store.
**Atalho (`tools/release.py`, I-42):** o mesmo caminho, em três comandos, **todos em simulação por padrão** (só `--aplicar`/`--apply` grava, abre PR ou cria tag; precisa do `gh` autenticado):

- `python3 tools/release.py preparar [X.Y.Z]` sugere a versão pelos commits desde a última tag (Conventional Commits; no 0.x tudo sobe só o patch, e `!` ou `BREAKING CHANGE` sobe o menor; de 1.0 em diante vale o semver), mostra os 14 arquivos do `bump.py`, o `versionCode` e o texto da PR com as notas agrupadas por tipo. Com `--aplicar` (a partir da `main` atualizada e limpa): cria `release/X.Y.Z`, roda o `bump.py --aplicar` (e `--sem-tezcat` se pedido), confere `verificar-versoes.py` e `cargo metadata --locked`, comita, envia e abre a PR `chore(release): versão X.Y.Z` com assignee e etiqueta `chore`, sem co-autoria.
- `python3 tools/release.py tag [--final]`, **só depois do merge e do CI da `main` no commit do bump**: sugere `vX.Y.Z-rcN` (o N é o maior das tags + 1, contador global); com `--aplicar` confere as 3 verificações do CI no commit (como o `release.yml`), cria a tag anotada e a envia. `--final` gera `vX.Y.Z` (a final também fala com a Play Store se `ENVIAR_PLAY_STORE=true`).
- `python3 tools/release.py conferir vX.Y.Z-rcN` espera o release, lista os arquivos, baixa e confere as somas do `SHA256SUMS` contra APK e AAB, e mostra o certificado com o `apksigner`, se ele estiver instalado. A linha da tabela de `docs/apk-de-teste.md` continua à mão.
- **O CHANGELOG lista todas as mudanças da versão** (um item por PR mesclada desde a última tag, agrupado por tipo, em `tools/mudancas.py`), **sem corte**. Antes, passando de 10 itens, o `bump.py` escrevia "… e mais N mudança(s)." no `CHANGELOG.md`; isso escondia mudanças de quem lê o changelog e as notas, e no 0.3.42 o revisor automático abriu uma conversa por causa disso, o que bloqueou o merge (a `main` exige conversas resolvidas). As versões antigas até a 0.3.42 ainda têm esse marcador no `CHANGELOG.md`; ficam como histórico (o `git log vA..vB` tem a lista inteira). Uma versão com muitos commits fica com um changelog longo: use o título dos commits (Conventional Commits) para que cada item diga algo a quem lê.

2. Passe `npm run check`, `npm test` e `npm run test:e2e`.
3. `git tag -a v0.3.1-rc1 -m "..." && git push origin v0.3.1-rc1` (teste) ou `v0.3.1` (versão). O sufixo **não conta** na conferência: `v0.3.1-rc1` vale quando as versões dos arquivos são `0.3.1`.
4. O workflow confere a tag × versões, o portão (tipos e testes), compila, roda `apksigner verify` e confere as **permissões** do APK, e publica o release com notas geradas dos commits.

**Permissões:** este app **baixa** os pacotes, então `INTERNET` é esperada. O passo "Reunir, conferir e somar" falha se aparecer qualquer permissão **fora da lista** (`INTERNET`, serviço em primeiro plano de mídia e de microfone, notificações, `WAKE_LOCK`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `ACCESS_NOTIFICATION_POLICY` do Não Perturbe do Gravador), porque um plugin novo pode trazer uma sem ninguém notar. Se uma permissão nova for **intencional**, acrescente-a na lista do workflow na mesma PR.

## Chave e segredos (uma vez, num terminal normal)

**Proteja as tags:** só tags usam a chave de envio, então vale restringir quem pode criar `v*` (Settings → Rules → Rulesets → tags), para que quem tem acesso de escrita não assine código por uma tag qualquer. O workflow também não grava as senhas no ambiente dos outros passos (só nos dois passos de compilação), não deixa o token no `.git/config` (`persist-credentials: false`) e não usa cache do npm, que num fluxo que assina seria um risco de envenenamento.

**A chave nunca entra no Git** (`*.jks`, `*.keystore`, `keystore.properties` e `*.idsig` estão no `.gitignore`). Guarde uma cópia do `.jks` e das senhas num cofre seu.

```sh
# 1. a chave de envio (fora do repositório; escolha uma senha forte e guarde-a)
keytool -genkeypair -keystore ~/.android/bibliotecamusical-upload.jks -alias bibliotecamusical \
  -keyalg RSA -keysize 4096 -validity 9125 -dname "CN=Biblioteca Musical, O=Biblioteca Musical, C=BR"

# 2. os segredos (cada comando de senha pergunta o valor; use um terminal normal: no `!` do Claude o prompt grava valor VAZIO)
base64 -w0 ~/.android/bibliotecamusical-upload.jks | gh secret set ANDROID_KEYSTORE_BASE64 --repo HyakoV3/biblioteca-musical
gh secret set ANDROID_KEYSTORE_PASSWORD --repo HyakoV3/biblioteca-musical
gh secret set ANDROID_KEY_ALIAS --repo HyakoV3/biblioteca-musical        # bibliotecamusical
gh secret set ANDROID_KEY_PASSWORD --repo HyakoV3/biblioteca-musical
```

| Nome | O quê |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | a chave de envio (`.jks`) em base64 |
| `ANDROID_KEYSTORE_PASSWORD` | senha do keystore |
| `ANDROID_KEY_ALIAS` | alias da chave (`bibliotecamusical`) |
| `ANDROID_KEY_PASSWORD` | senha da chave (se omitida, vale a do keystore) |
| `PLAY_SERVICE_ACCOUNT_JSON` | (opcional) conta de serviço do Play Console, para enviar o AAB |

Variável (não secreta): `ENVIAR_PLAY_STORE=true`, que liga o envio à faixa **interna** da Play Store, como rascunho, **só nas tags finais** (a `-rc` tem o mesmo `versionCode` da final e travaria o envio dela); sem o segredo `PLAY_SERVICE_ACCOUNT_JSON` o job falha com uma mensagem clara. O `applicationId` é fixo no Gradle. **Depois de cadastrar, confira** (o GitHub só mostra "Set": um segredo vazio só aparece como erro no workflow, "The 'client-id' input must be set to a non-empty string" ou "a chave de assinatura não abriu"). Com a Play App Signing ativa, a chave guardada é só a de **envio**: se for perdida, o Google permite trocá-la.

**No Gradle** (`src-tauri/gen/android/app/build.gradle.kts`): o release é assinado **só** se existirem `keystore.properties` (modelo em `src-tauri/gen/android/keystore.properties.example`) ou as variáveis `BM_KEYSTORE`, `BM_KEYSTORE_PASSWORD`, `BM_KEY_ALIAS` e `BM_KEY_PASSWORD` (o workflow as define a partir dos segredos). **Sem elas** o release continua saindo `unsigned`, e o fluxo dos APKs de teste da máquina do responsável (`apk-de-teste.md`: `zipalign` e `apksigner` com a chave de depuração) **não muda**.

## Release imutável e portões (onda 11 da auditoria)

O que o `release.yml` passou a exigir, e o que **só o responsável** liga no GitHub (nada disso se aplica por código):

| O que | Como funciona | Ação do responsável |
|---|---|---|
| Disparo manual numa tag | Recusado no início do job (o release é imutável); sob demanda só vale num branch | — |
| Release já existente | O job `publicar` falha em vez de sobrescrever (`--clobber` saiu). Para refazer um envio que falhou no meio: apague o release e a tag e gere de novo | — |
| Tag na `main` com o CI verde | O job confere que o commit da tag é ancestral da `main` e que os 3 checks de build passaram naquele commit. Se o CI da `main` ainda roda, espere e reexecute | — |
| Certificado fixado | Com a variável `ANDROID_CERT_SHA256`, o APK e o AAB assinados têm de trazer esse certificado (sem a variável, só avisa) | Cadastrar a variável (Settings → Secrets and variables → Actions → **Variables**) com a impressão digital SHA-256 do certificado de envio, só hexadecimal |
| Auditoria no release | `npm audit --audit-level=high` (com as dependências de build) e `cargo audit` no `src-tauri/Cargo.lock` antes de compilar | — |
| Rust fixo | `rust-toolchain.toml` com a versão exata (hoje 1.99.1), usado no CI, nas PRs do Android e no release. Subir a versão é um commit | — |
| Gradle fixo | `distributionSha256Sum` no `gradle-wrapper.properties` e validação do `gradle-wrapper.jar` no CI. Ao subir o Gradle, atualize a soma (a oficial está em `services.gradle.org/distributions/gradle-X-bin.zip.sha256`) | — |
| Proteção de tags | Regra do repositório (Settings → Rules → Rulesets) que só deixa criar tags `v*` a quem tem permissão e proíbe apagá-las e movê-las | **Feito em 2026-11-27**: ruleset "Proteger tags de versão" em `refs/tags/v*` (sem apagar, atualizar nem mover). A criação segue liberada a quem tem escrita |

Fica para depois: fixar por SHA as actions dos workflows do Claude e dar o escopo de PR ao token da revisão (CICD-009), que depende da ação A-03 do responsável.

## Conteúdo

Os APKs do GitHub saem **só com o pacote de exemplo embutido** (5 hinos de domínio público, ver [`pacote-de-exemplo.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/pacote-de-exemplo.md)), nunca com o hinário real (o `BM_PACOTE` nunca entra no CI): o repositório é público e o conteúdo é de terceiros. Depois de instalar, o hinário e as partituras são **baixados pelo app** (ver `docs/pacotes.md`). O AAB da Play Store tem teto de 200 MB (a `v0.3.42-rc42` tem o APK, arm64 e armv7, com 18.261.111 bytes e o AAB com 11.303.745; na `v0.3.9-rc10`, só arm64, eram 11.958.353 e 7.074.619).

## O que a assinatura muda para quem testa

- O APK de **release** (chave de envio) e o de **teste da máquina** (chave de depuração) têm assinaturas **diferentes**: o Android **não instala um por cima do outro**. Quem passar do zip de teste para o APK do GitHub precisa desinstalar antes (os dados do app, como as gravações, vão junto: exportar antes).
- O APK sob demanda usa uma chave descartável **diferente a cada execução**, então também não atualiza por cima de nenhum outro.

## Identificador do app (applicationId)

`app.bibliotecamusical` (`tauri.conf.json` e `build.gradle.kts`; trocado em 2026-12-01 do antigo `br.pro.bibliotecamusical`, ver `roadmap-pendencias.md`). **Não pode mudar depois de publicado na Play Store.**

## Dependabot

`.github/dependabot.yml` agrupa as atualizações menores e patches em **um PR por ecossistema** (npm, cargo no `src-tauri`, GitHub Actions e Gradle) e **ignora as majors problemáticas**: SvelteKit e adapter-static (andam juntos) e TypeScript (conflita com o `svelte-check`). As dependências do Android (Gradle, Kotlin, androidx) **não são compiladas pelo CI normal**: antes de mesclar um PR delas, rode o release sob demanda na branch.

A frequência é **mensal** (`interval: monthly`, desde 2026-12-22). Os PRs de **segurança** do Dependabot não seguem esse agendamento: chegam assim que há aviso.

## Armadilhas já vividas (no Nicska, o app irmão)

- **`cargo install cargo-audit` passa de 30 minutos** no CI (compila do zero): use `taiki-e/install-action`.
- **Dependabot só roda o CI com a `main` atual:** peça `@dependabot rebase`. Em lote os PRs conflitam no lockfile.
- **Token do Claude sem crédito** derruba o passo da revisão em 2 s, sem mensagem (o `review` e o `resolve` não bloqueiam o merge).
- **Actions fixadas por SHA** (como no `release.yml`): resolva o SHA da tag com `gh api repos/<dono>/<repo>/git/ref/tags/<tag>` (e, se for tag anotada, `git/tags/<sha>`). Os SHAs do `release.yml` foram conferidos em 2026-11-24.

## Limites conhecidos

- **arm64 e armv7** (`--target aarch64 armv7`), a partir do `v0.3.24-rc25`: o armv7 existe porque alguns aparelhos de 64 bits rodam o sistema em 32 bits (o **Galaxy A13** de um testador aparecia como "não compatível" no Play com o app só arm64). O passo "Reunir, conferir" falha se faltar uma das duas pastas `lib/` no APK ou no AAB. Emuladores x86 continuam sem suporte no release (para o emulador, ver `docs/apk-de-teste.md`).
- O alinhamento de 16 KB das bibliotecas nativas (exigido pela Play Store em Android 15 ou mais) é **conferido com um aviso** (`zipalign -c -P 16 4`), que não derruba o release; o fluxo manual dos APKs de teste já alinha com `zipalign -P 16 4`.
- **iOS (`.ipa` sem assinatura):** a tag também gera `bibliotecamusical-<versão>-sem-assinatura.ipa` (a versão da tag, sem o sufixo `-rcN`, como o APK), anexado ao GitHub Release e somado no `SHA256SUMS`. Não há conta paga da Apple: o `.ipa` **não está assinado** e exige sideload (Sideloadly, AltStore ou Xcode, com o Apple ID do próprio usuário; passo a passo em `docs/ios-instalar-no-iphone.md`). Como funciona:
  - O job `ios` do `release.yml` chama o `ios-aparelho.yml` (`workflow_call`, o mesmo que roda nas PRs e sob demanda), num runner macOS, em paralelo ao Android. Antes de compilar, `tools/verificar-versoes.py --tag` confere que o iOS está na mesma versão do Android e da tag. Sem segredo algum e com permissão só de leitura.
  - **O iOS nunca segura o Android.** O job tem tempo máximo de 30 minutos, e o `publicar` roda mesmo se o `ios` falhar ou estourar o tempo (`if: !cancelled() && android == success`; o `play` também usa resultados explícitos, para o iOS não pular o envio do AAB). Release é imutável (não se anexa arquivo depois), então o `.ipa` tem de estar pronto antes do `gh release create`: o `publicar` baixa o artefato `ios-ipa-sem-assinatura`, confere com `unzip -t` e o anexa; se faltar, solta um `::warning::` no log e o release sai só com APK e AAB. Uma fila longa do runner macOS atrasa o release (o `publicar` espera o `ios` terminar), e o GitHub não permite cancelar só um job: cancelar a execução cancela tudo, inclusive o release. O recurso é esperar, ou, se o runner macOS estiver parado, apagar a tag e refazê-la depois.
  - Fora da tag, o `.ipa` sai como artefato do `ios-aparelho.yml` (PRs que mexem em `src-tauri/**` e sob demanda), por 7 dias.
  - **O iOS das PRs liga e desliga pela variável `IOS_HOSPEDADO`; o da tag NÃO.** Os jobs `macos-26` das PRs (`ios-pr`, `ios-sonda` e o `ios-aparelho` quando chamado por `pull_request`) ficam `skipped` (neutro) e nenhuma PR fica `UNSTABLE` por causa deles, a menos que a variável valha `true` (ou a execução seja manual, por `workflow_dispatch`). Ligar: `gh variable set IOS_HOSPEDADO --body true`; desligar: `gh variable delete IOS_HOSPEDADO` (sem editar workflow). No `release.yml`, o `ios-aparelho.yml` chamado por `workflow_call` enxerga o `github.event_name` de quem chamou (o push da tag), que não é `pull_request`: **a tag sempre gera o `.ipa`** (a rc46 o gerou no `macos-26` hospedado). Se um dia faltarem minutos hospedados, o job `ios` falha ou fica na fila, mas **não segura o release**: o `publicar` usa `!cancelled()`, depende só do `android` ter dado `success`, e o download do artefato `ios-ipa-sem-assinatura` é `continue-on-error`, com o `::warning::` no log. Nada mais depende do `.ipa`: `tools/release.py` não o confere.
  - O projeto Xcode gerado está versionado em `src-tauri/gen/apple` (sem `build/`, `Externals/`, `Pods/` nem `assets/`, que o build refaz). Enviar à TestFlight/App Store continua dependendo da conta paga da Apple (ver `docs/roadmap-pendencias.md`, seção 2).

## Para ligar (estado e o que falta)

1. **Feito (2026-11-24):** chave de envio gerada e 4 segredos cadastrados (`~/.android/bibliotecamusical-upload.jks` e `.senha`, só do responsável; **guardar cópia num cofre**), nenhum vazio.
2. **Feito:** execução sob demanda na `main` (APK de teste) e a tag `v0.3.0-rc1` (APK + AAB assinados, `SHA256SUMS`, pré-lançamento) passaram no GitHub. Na primeira execução sob demanda apareceu um bug (o passo de conferência caía sem AAB), corrigido na PR #157.
3. **Feito:** os APKs dos pré-lançamentos já rodam em aparelhos (por exemplo, o Diagnóstico de som exportado de um Moto G54 em 2026-12-06 traz a 0.3.38, commit `a19adc4`, o da `v0.3.38-rc38`; a seção 15 de [`roadmap-pendencias.md`](roadmap-pendencias.md) registra o que falta conferir em cada rc). Quem tem um APK de teste antigo, da chave de depuração, precisa **desinstalar antes** (a chave é outra).
4. **Falta:** a tag final (sem sufixo) e, se for o caso, `ENVIAR_PLAY_STORE=true` (o primeiro envio à Play é manual: o app precisa existir no Play Console, e é preciso o segredo `PLAY_SERVICE_ACCOUNT_JSON`). A versão subiu para 0.3.1 (`v0.3.1-rc2`, `versionCode` 3001), para **0.3.2** (`v0.3.2-rc3`, `versionCode` 3002), para **0.3.3** (`v0.3.3-rc4`, `versionCode` 3003) para **0.3.4** (`v0.3.4-rc5`, `versionCode` 3004) e para **0.3.5** (`v0.3.5-rc6`, `versionCode` 3005) em 2026-11-25 e para **0.3.6** (`v0.3.6-rc7`, `versionCode` 3006) e para **0.3.7** (`v0.3.7-rc8`, `versionCode` 3007) em 2026-11-26 e para **0.3.8** (`v0.3.8-rc9`, `versionCode` 3008) em 2026-11-26 e para **0.3.9** (`v0.3.9-rc10`, `versionCode` 3009) em 2026-11-27, e assim por diante até a **0.3.42** (`v0.3.42-rc42`, 2026-12-07; `versionCode` 3042 pela regra acima). A tabela completa, com as somas, está em [`apk-de-teste.md`](apk-de-teste.md); o certificado é o mesmo em todos, então um atualiza por cima do outro.
5. **Feito:** o zip numerado no Nextcloud deixou de ser o caminho; `docs/apk-de-teste.md` descreve a entrega pelo GitHub.
