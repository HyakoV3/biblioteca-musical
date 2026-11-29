# Relatório 21 — CI/CD, APK e cadeia de fornecimento

## Identificação

- **Persona / auditor:** 21 — CI/CD, APK e cadeia de fornecimento
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** GitHub Actions (leitura dos workflows), build Android (leitura do Gradle e do manifesto). Nenhum aparelho.
- **Artefatos analisados:** `.github/workflows/{ci,release,claude-code-review,claude-resolve-threads}.yml`, `.github/dependabot.yml`, `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `tools/mscx2json/Cargo.lock`, `src-tauri/build.rs`, `src-tauri/tauri.conf.json`, `src-tauri/gen/android/{build.gradle.kts,app/build.gradle.kts,gradle/wrapper/gradle-wrapper.properties,keystore.properties.example,.gitignore,app/.gitignore,app/src/main/AndroidManifest.xml}`, `vite.config.js`, `.gitignore`, `docs/release-e-apk-no-github.md`, `docs/apk-de-teste.md`, `docs/roadmap-pendencias.md`, `SECURITY.md`, as tags do Git e `docs/auditoria/rodada-202611/evidencias/`.
- **Ambiente e pré-requisitos:** worktree somente leitura; sem rede; sem acesso às configurações do repositório no GitHub (rulesets, environments, escopo dos segredos).

**Caminhos do perfil (escrito para a 0.3.0):** todos os da lista existem. Acrescentei `.github/workflows/release.yml`, `.github/dependabot.yml`, `tools/mscx2json/Cargo.lock`, `src-tauri/build.rs` e o wrapper do Gradle, que o perfil não citava.

## Escopo e método

- **Dentro do escopo:** gatilhos, permissões e fixação das actions; segredos e assinatura; APK e AAB; lockfiles e Dependabot; rastreabilidade (versão, commit, SHA-256); ausência de conteúdo de terceiros no CI; gates de liberação.
- **Fora do escopo:** segurança do app em execução (CSP, download dos pacotes: personas 12 e 14), licenças das dependências indiretas (15), comportamento no aparelho (19).
- **Método:** revisão estática; verificações locais curtas e sem efeito colateral (análise do `package-lock.json` com Python isolado, `cargo metadata --locked --offline`, ancestralidade das tags com `git merge-base`). Evidências de testes: `docs/auditoria/rodada-202611/evidencias/`.
- **Dados usados:** nenhum conteúdo de terceiros.

## Resumo executivo

- **Veredito:** Aceite com condições (para pré-lançamentos de teste fechado). Para um release **final** público: só depois de tratar CICD-001, CICD-002 e CICD-005, e de conferir os pontos "a verificar".
- **Achados P0:** 0 | **P1:** 0 | **P2:** 3 | **P3:** 9
- **Riscos não verificados:** 4 (seção "Riscos a verificar")
- **Bloqueadores de publicação, se houver:** nenhum P0/P1 de CI. O que a persona recomenda antes da tag final: Environment protegido para a chave (CICD-002), assinatura fora do processo de build (CICD-001) e fechar o `workflow_dispatch` em tag (CICD-005).

**O que está bem feito (sem achado):**
- `release.yml` com actions fixadas por SHA (`release.yml:39,60,63,163,179,203,212`), `persist-credentials: false` (`:41`), sem cache do npm no fluxo que assina (`:62`), permissões mínimas por job (`:18-19`, `contents: write` só no `publicar`, `:176-177`).
- Conferência da versão nos três arquivos e da tag (`release.yml:43-58`), valor restrito a `X.Y.Z` antes de ir para nomes de arquivo (`:51`).
- Lista fechada de permissões do APK (`release.yml:149-160`), `apksigner verify` (`:143`) e `SHA256SUMS` publicado (`:161`, `:191`).
- Gradle falha com assinatura pela metade, em vez de sair `unsigned` em silêncio (`app/build.gradle.kts:31-38`); `debug` e `release` separados, cleartext só no debug (`:44`, `:63`).
- Segredos fora do Git: `.gitignore:23-26` (`*.jks`, `*.keystore`, `keystore.properties`, `*.idsig`), `src-tauri/gen/android/.gitignore` e o `.example` sem valores.
- **Conteúdo de terceiros:** o `BM_PACOTE` só é lido em `src-tauri/build.rs:9` e não aparece em nenhum workflow; `content/` só tem `.gitkeep`; `static/` só tem ícones. Nenhum caminho de contaminação do CI encontrado.
- Lockfiles: `package-lock.json` v3, 126 pacotes, todos de `registry.npmjs.org` e todos com `integrity`; o único com script de instalação é `fsevents` (dev, macOS). `src-tauri/Cargo.lock` tem 527 crates, todos do crates.io com `checksum`. `cargo metadata --locked --offline` passou nos dois `Cargo.lock` (coerentes com os `Cargo.toml`). O `npm ci` é usado em todos os jobs.
- `ci.yml` com `permissions: contents: read` e sem segredos; `claude-resolve-threads.yml` separa bem o agente (token só de leitura, `:53`) dos passos determinísticos com o token do app (`:33`, `:84`), filtra PR do próprio repositório (`:7`) e só aceita IDs da lista (`:91`).
- Todas as tags `v*` apontam para commits da `main` (conferido com `git merge-base --is-ancestor`); a `v0.3.6-rc7` é o `315cbb9`, "chore(release): versão 0.3.6".

## Achados

### [P2] A chave de envio e as senhas ficam ao alcance de todo o código de terceiros que roda no build da tag

- **ID:** CICD-001
- **Status:** Confirmado (o desenho; não há indício de exploração)
- **Confiança:** Alta — está no workflow e no Gradle.
- **Evidência:** `release.yml:97,104` grava o `.jks` em `$RUNNER_TEMP`, legível pelos passos seguintes; `release.yml:113-118` e `:121-126` põem `BM_KEYSTORE_PASSWORD`, `BM_KEY_ALIAS` e `BM_KEY_PASSWORD` no ambiente de `npm run tauri -- android build`, que executa o `beforeBuildCommand` (`tauri.conf.json:8`, Vite e plugins), os `build.rs` dos 527 crates e os plugins do Gradle (`src-tauri/gen/android/build.gradle.kts:7-8`). A assinatura acontece dentro do Gradle (`app/build.gradle.kts:51-59`).
- **Pré-condições:** uma dependência (npm, crate ou plugin Gradle) comprometida numa atualização.
- **Passos:** 1. Ler `release.yml:87-126`. 2. Notar que o mesmo processo que compila código de terceiros recebe o arquivo da chave e as senhas.
- **Esperado:** a chave só existir num passo que roda ferramentas confiáveis (`apksigner`/`jarsigner` do SDK), depois do build e sem código de dependências.
- **Observado:** a chave e as senhas estão disponíveis durante toda a compilação. O comentário de `release.yml:89-91` limita a exposição entre passos, mas não dentro do passo de build.
- **Impacto:** quem rouba a chave de envio assina APKs que atualizam por cima dos instalados por fora da loja (os do GitHub Release). A Play App Signing permite trocar a chave de envio na loja (`docs/release-e-apk-no-github.md:48`), mas não protege quem instalou o APK do GitHub.
- **Recomendação:** compilar sem assinatura e assinar num job separado, que só baixa o APK/AAB não assinado como artefato, decodifica a chave e roda `apksigner sign` e `jarsigner`, sem `npm ci`, sem cargo e sem Gradle.
- **Regressão sugerida:** no job de assinatura, um passo que falha se `node_modules`, `src-tauri/target` ou `~/.gradle` existirem; `apksigner verify` com o certificado esperado (ver CICD-006).
- **Responsável sugerido:** responsável do repositório; apoio 14.

### [P2] Os segredos de assinatura valem para qualquer workflow do repositório: falta um Environment protegido

- **ID:** CICD-002
- **Status:** Provável (a proteção de tags e a lista de colaboradores não puderam ser vistas)
- **Confiança:** Média — o workflow não declara `environment:` e o documento cadastra os segredos no nível do repositório.
- **Evidência:** `release.yml:30-38` (job `android` sem `environment:`); `release.yml:93-95` (o filtro `github.ref_type == 'tag'` é a única barreira); `docs/release-e-apk-no-github.md:34-37` (`gh secret set ... --repo`, segredo de repositório); `docs/release-e-apk-no-github.md:24` ("vale restringir quem pode criar `v*`": recomendação, sem confirmação de que foi feita); `docs/roadmap-pendencias.md:16` cita a proteção da `main`, mas não a das tags.
- **Pré-condições:** alguém com permissão de escrita (ou um token com escrita vazado).
- **Passos:** 1. Conferir em Settings → Secrets se os quatro `ANDROID_*` estão em "Repository secrets". 2. Conferir em Settings → Rules se há ruleset para `refs/tags/v*`.
- **Esperado:** segredos de assinatura num Environment (`release`) restrito a tags `v*` e com aprovação obrigatória do responsável.
- **Observado:** o filtro por tag está só dentro do `release.yml`; um segredo de repositório é entregue a qualquer workflow que o referencie, em qualquer branch empurrado por quem tem escrita, e uma tag empurrada aponta para um `release.yml` que pode ter sido alterado naquele commit.
- **Impacto:** a barreira real é "quem tem escrita", e não "quem pode criar tag". Com um só mantenedor o risco é baixo hoje; cresce com o primeiro colaborador ou com um token vazado.
- **Recomendação:** mover os segredos `ANDROID_*` e `PLAY_SERVICE_ACCOUNT_JSON` para um Environment `release` com regra de implantação "só tags `v*`" e revisor obrigatório, e declarar `environment: release` nos jobs `android` e `play`.
- **Regressão sugerida:** um `workflow_dispatch` num branch qualquer, com um passo que imprime se `secrets.ANDROID_KEYSTORE_BASE64` está vazio, tem de sair vazio.
- **Responsável sugerido:** responsável do repositório; apoio 14.

### [P2] O código Android (Kotlin, Gradle, manifesto) não é compilado no CI das PRs

- **ID:** CICD-003
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `ci.yml:19-115` (jobs `web`, `conversor`, `leitor` com `cargo test --lib`, `e2e`: nenhum roda Gradle); `docs/release-e-apk-no-github.md:67` ("As dependências do Android (Gradle, Kotlin, androidx) **não são compiladas pelo CI normal**"); `.github/dependabot.yml:39-46` (PR semanal de Gradle); código nativo em `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/{MainActivity,PonteCompartilhar,PonteServico,ServicoAudio}.kt`.
- **Pré-condições:** PR que muda Kotlin, `build.gradle.kts`, o manifesto ou uma dependência Gradle.
- **Passos:** 1. Abrir uma PR que quebra a compilação do Kotlin. 2. As 4 verificações exigidas na `main` passam. 3. A quebra só aparece na tag.
- **Esperado:** um job de PR que monte ao menos o APK de release sem assinatura (ou `./gradlew assembleRelease` depois do build do Rust) para arm64.
- **Observado:** a camada Android só é compilada no `release.yml`; o Dependabot de Gradle entra com o CI verde sem ter sido testado (a doc pede rodar o release à mão, o que depende de lembrar).
- **Impacto:** o único artefato distribuído é o APK; uma quebra dele só aparece no dia da tag, e a lista de permissões (`release.yml:152`) também só é conferida nessa hora.
- **Recomendação:** acrescentar ao `ci.yml` um job "Android (sem assinatura)" disparado quando a PR muda `src-tauri/**` ou o Dependabot de Gradle, que compila o APK arm64 e roda a mesma conferência de permissões do release.
- **Regressão sugerida:** PR de teste com erro de Kotlin deve deixar o novo job vermelho.
- **Responsável sugerido:** responsável do repositório; apoio 19.

### [P3] O release não confere que a tag está na `main` com o CI verde, e o portão dele é parcial

- **ID:** CICD-004
- **Status:** Confirmado (o workflow não confere); mitigado na prática
- **Confiança:** Alta
- **Evidência:** `release.yml:82-85` (portão só `npm run check` e `npm test`); não roda e2e, `cargo test`, `clippy`, `cargo audit`, `npm audit` nem os verificadores em Python que o `ci.yml:31-47,58-60,96-100,115` roda. Nenhum passo compara o commit da tag com a `main`. `docs/release-e-apk-no-github.md:16` deixa o e2e como passo manual.
- **Pré-condições:** tag criada num commit fora da `main` ou num commit cujo CI falhou.
- **Passos:** 1. Ler `release.yml:43-85`.
- **Esperado:** o release recusar commit que não está na `main` ou cujo `ci` não passou.
- **Observado:** a única defesa é a disciplina; hoje todas as tags estão na `main` (conferido), e a `main` exige as 4 verificações (`roadmap-pendencias.md:16`).
- **Impacto:** um APK assinado pode sair de um commit não revisado ou com testes vermelhos.
- **Recomendação:** no início do job `android`, buscar a `main` e falhar se o commit da tag não for ancestral dela (`git merge-base --is-ancestor`), e conferir pela API que o `ci` daquele SHA terminou com sucesso.
- **Regressão sugerida:** tag de teste num branch fora da `main` deve falhar no primeiro passo.
- **Responsável sugerido:** responsável do repositório.

### [P3] `workflow_dispatch` numa tag recebe a chave e substitui os arquivos de um release já publicado

- **ID:** CICD-005
- **Status:** Confirmado (leitura estática; não executado)
- **Confiança:** Alta — no disparo manual o GitHub deixa escolher uma tag como ref, e aí `github.ref_type` é `tag`.
- **Evidência:** `release.yml:16` (`workflow_dispatch` sem restrição); `release.yml:93-95,98` (filtro por `ref_type == 'tag'`); `release.yml:172` (`publicar` só exige `ref_type == 'tag'`); `release.yml:191-192` (`gh release create ... || gh release upload ... --clobber`); o comentário em `release.yml:89-90` e `docs/release-e-apk-no-github.md:9` afirmam que a execução sob demanda "nunca vê a chave de envio".
- **Pré-condições:** permissão de escrita; uma tag com release já publicado.
- **Passos:** 1. Actions → release → Run workflow, escolhendo uma tag existente. 2. O job assina com a chave real e o `publicar` cai no `upload --clobber`.
- **Esperado:** o disparo manual nunca usar a chave e nunca tocar num release existente; um release publicado ser imutável.
- **Observado:** o build não é reprodutível (CICD-008), então o APK, o AAB e o `SHA256SUMS` de um release já baixado por testadores podem mudar sem aviso; o `--clobber` também roda se o `create` falhar por qualquer outro motivo.
- **Impacto:** quem conferiu o SHA-256 antes passa a ver outro valor; a rastreabilidade do release se perde. Exige escrita, por isso P3.
- **Recomendação:** trocar o filtro por `github.event_name == 'push' && github.ref_type == 'tag'` nos passos com segredo e no job `publicar`, e trocar o `--clobber` por uma recusa explícita quando o release já tem arquivos.
- **Regressão sugerida:** disparo manual numa tag deve gerar artefato `-teste` e não tocar no release.
- **Responsável sugerido:** responsável do repositório.

### [P3] A conferência da assinatura não fixa o certificado e não cobre o AAB

- **ID:** CICD-006
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `release.yml:143` (`apksigner verify --verbose --print-certs` só no APK, sem comparar a impressão digital); nenhum `jarsigner -verify` para o `.aab` (`release.yml:138-142`).
- **Pré-condições:** segredo trocado por engano (outra chave, chave de teste) ou AAB sem assinatura.
- **Passos:** 1. Ler `release.yml:128-161`.
- **Esperado:** o job falhar se o SHA-256 do certificado do APK e do AAB não for o da chave de envio registrada (valor público, pode ficar numa variável do repositório).
- **Observado:** qualquer assinatura válida passa; o AAB segue para o release e para a Play sem conferência.
- **Impacto:** um APK com outra chave não atualiza por cima dos instalados (`docs/release-e-apk-no-github.md:58`), e o problema só aparece no aparelho.
- **Recomendação:** guardar a impressão digital SHA-256 do certificado de envio numa variável do repositório e comparar com a saída de `apksigner verify --print-certs` e de `keytool -printcert -jarfile` no AAB.
- **Regressão sugerida:** disparo com chave descartável e a conferência ligada deve falhar.
- **Responsável sugerido:** responsável do repositório.

### [P3] Rastreabilidade incompleta: sem atestado de proveniência, sem SBOM, e o commit dentro do APK nunca foi conferido

- **ID:** CICD-007
- **Status:** Confirmado (ausência); o rótulo de commit no APK do CI fica a verificar
- **Confiança:** Média
- **Evidência:** `release.yml:161` (o `SHA256SUMS` é gerado no mesmo job que compila e não é assinado); nenhum `actions/attest-build-provenance` nem geração de SBOM; o release usa só `--generate-notes` (`release.yml:191`), sem o SHA do commit escrito no corpo; `vite.config.js:20-28` grava `__APP_COMMIT__` com "+" se a árvore estiver suja; `docs/roadmap-pendencias.md:35` ("Conferir que versão e commit ... aparecem certos no APK do CI", ainda aberto).
- **Pré-condições:** —
- **Passos:** 1. Instalar o APK do release. 2. Ver o fim da tela Ajustes.
- **Esperado:** APK → tag → commit → execução do CI comprovável por um terceiro (atestado assinado pelo GitHub) e um inventário das dependências embarcadas.
- **Observado:** a ligação APK → tag existe (o release está preso à tag, e a tag ao commit); a ligação com os testes do `ci` e o rótulo dentro do app não foram conferidos.
- **Impacto:** responde só em parte à pergunta "um APK público seria rastreável ao commit e aos testes?" (ver Veredito).
- **Recomendação:** acrescentar `actions/attest-build-provenance` (fixado por SHA, com `attestations: write` e `id-token: write` só nesse job) sobre os arquivos de `saida/`, e escrever o SHA do commit nas notas do release.
- **Regressão sugerida:** `gh attestation verify bibliotecamusical-X.Y.Z.apk --repo <dono>/<repo>` passa; o rótulo de Ajustes mostra o commit da tag, sem "+".
- **Responsável sugerido:** responsável do repositório; apoio 15 (SBOM e licenças).

### [P3] Toolchain e Gradle sem fixação nem verificação: o build não é reprodutível

- **ID:** CICD-008
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `release.yml:70-71` (`rustup toolchain install stable`, sem versão); `ci.yml:49-60,62-100` usam o Rust que vier na imagem (sem `rust-toolchain.toml` no repositório); `src-tauri/gen/android/gradle/wrapper/gradle-wrapper.properties:3` sem `distributionSha256Sum`; nenhum `gradle/actions/wrapper-validation` para o `gradle-wrapper.jar` versionado; sem `gradle/verification-metadata.xml` nem lockfile do Gradle; o build do cargo não usa `--locked`; `ci.yml:46` instala `pillow` sem versão.
- **Pré-condições:** —
- **Passos:** 1. Rodar o release duas vezes em dias diferentes na mesma tag e comparar os SHA-256.
- **Esperado:** mesmas entradas, mesmas versões de compilador e ferramentas; wrapper e distribuição do Gradle conferidos por hash.
- **Observado:** o compilador Rust muda com o "stable" do dia; a distribuição do Gradle e o `gradle-wrapper.jar` não são conferidos; as dependências Maven não têm verificação.
- **Impacto:** binários diferentes para o mesmo commit (agrava CICD-005), e um vetor de fornecimento a mais no job que assina.
- **Recomendação:** criar `rust-toolchain.toml` com a versão exata e usá-lo no CI e no release, e acrescentar `distributionSha256Sum` ao `gradle-wrapper.properties` com a validação do wrapper no CI.
- **Regressão sugerida:** a validação do wrapper falha se o `.jar` for trocado.
- **Responsável sugerido:** responsável do repositório.

### [P3] Workflows do Claude: actions por tag móvel recebendo segredos e token do app sem escopo entregue ao agente

- **ID:** CICD-009
- **Status:** Confirmado (fixação e permissões); o alcance do token do app fica a verificar
- **Confiança:** Média
- **Evidência:** `claude-code-review.yml:22,28,47` e `claude-resolve-threads.yml:22,47,64` usam `actions/create-github-app-token@v3` (recebe a chave privada do app, `:25-26`) e `anthropics/claude-code-action@v1` (recebe os tokens OAuth) por tag móvel; `claude-code-review.yml:37,55` entrega ao agente o token do app gerado sem `permission-*` (vale tudo o que a instalação do app tem); `claude-code-review.yml:38,56` carrega plugins de um repositório remoto sem versão fixa; `id-token: write` (`claude-code-review.yml:17`, `claude-resolve-threads.yml:17`) sem uso aparente, já que `github_token` é passado; `ci.yml:25-26,55` também por tag (inclusive `Swatinem/rust-cache@v2`, de terceiro), ao contrário do `release.yml`. A revisão roda em `pull_request` sem filtro de fork (`claude-code-review.yml:3-4`), então PR de fork falha por falta de segredo (ruído, não vazamento).
- **Pré-condições:** compromisso de uma das actions ou do repositório de plugins; ou texto de PR que tente induzir o agente.
- **Passos:** 1. Ler os dois workflows. 2. Conferir as permissões da instalação do app vandame.
- **Esperado:** actions que recebem segredos fixadas por SHA; token do app restrito a `pull-requests: write`; sem `id-token` se não for usado.
- **Observado:** como acima. O `claude-resolve-threads.yml` já faz o certo ao entregar ao agente só o `github.token` de leitura.
- **Impacto:** baixo hoje (só quem tem escrita dispara com segredo), mas uma tag móvel comprometida leva a chave privada do app e os tokens OAuth.
- **Recomendação:** fixar por SHA todas as actions do `ci.yml` e dos dois workflows do Claude (o Dependabot de `github-actions` já mantém os SHAs) e passar `permission-pull-requests: write` ao `create-github-app-token` da revisão.
- **Regressão sugerida:** um verificador no CI que falha se uma linha `uses:` não tiver SHA de 40 caracteres.
- **Responsável sugerido:** responsável do repositório; apoio 14.

### [P3] O teste do gerador do manifesto do hinário não roda no CI

- **ID:** CICD-010
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `tools/test_montar_manifesto_hinario.py:5` (usa `pytest`, sem `__main__`); `ci.yml:38-47` roda os outros `test_*.py` como script e não instala `pytest`; o arquivo existe desde `e2781c4` (#163), depois da última mudança do `ci.yml` (`add3ea6`, #162). Localmente passa (`evidencias/pytest-tools.txt`: 132 passaram).
- **Pré-condições:** mudança em `tools/montar-manifesto-hinario.py`, que gera o SHA-256 e o tamanho que o app confere no download.
- **Passos:** 1. Quebrar o gerador. 2. O CI continua verde.
- **Esperado:** todos os testes de `tools/` no CI.
- **Observado:** este fica de fora.
- **Impacto:** um erro no manifesto de integridade passa pela PR; o app recusaria o pacote, mas só no aparelho.
- **Recomendação:** no passo de Python do `ci.yml`, instalar `pytest` no mesmo ambiente virtual e trocar as chamadas soltas por `pytest tools/`.
- **Regressão sugerida:** o CI conta 132 testes de `tools/` (o mesmo número da evidência local).
- **Responsável sugerido:** responsável do repositório; apoio 12.

### [P3] A auditoria de dependências deixa de fora as de build e não roda no release

- **ID:** CICD-011
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `ci.yml:36` (`npm audit --omit=dev`: ignora `vite`, `@tauri-apps/cli`, `svelte`, que rodam no build com a chave, ver CICD-001); `ci.yml:97` (`cargo audit` só em `src-tauri`, não em `tools/mscx2json`); `release.yml` não roda nenhuma auditoria; `docs/roadmap-pendencias.md:17` ("Falta ligar os alertas de segurança do Dependabot").
- **Pré-condições:** vulnerabilidade publicada depois do último CI verde da `main`, ou numa dependência de build.
- **Passos:** 1. Ler os passos citados.
- **Esperado:** o release conferir as dependências do commit no dia da tag, incluindo as de build.
- **Observado:** a tag pode sair dias depois do último `audit`, e as dependências de build nunca são auditadas.
- **Impacto:** uma dependência de build vulnerável roda no job que assina.
- **Recomendação:** acrescentar ao portão do `release.yml` `npm audit --audit-level=high` (sem `--omit=dev`) e `cargo audit` no `src-tauri/Cargo.lock`.
- **Regressão sugerida:** —
- **Responsável sugerido:** responsável do repositório.

### [P3] Documentação de release diverge do que existe

- **ID:** CICD-012
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `docs/roadmap-pendencias.md:32-33` diz que o release "não rodou no GitHub ainda" e deixa "Ligar o release" aberto, enquanto `docs/release-e-apk-no-github.md:3,84-87` registra que rodou da `v0.3.0-rc1` à `v0.3.6-rc7`; `docs/release-e-apk-no-github.md:67` e `roadmap-pendencias.md:17` dizem que o Dependabot ignora as majors de SvelteKit e adapter-static, mas `.github/dependabot.yml:7-10` só ignora o TypeScript (o próprio comentário de `:8` diz que já foram migrados); `docs/release-e-apk-no-github.md:17` manda `git tag -a`, mas `v0.3.5-rc6` e `v0.3.6-rc7` são tags leves; `docs/release-e-apk-no-github.md:9` e `release.yml:89-90` (ver CICD-005); a tag `teste-add3ea6` continua no repositório, embora o release dela tenha sido removido (`docs/apk-de-teste.md:89`).
- **Pré-condições:** —
- **Passos:** 1. Comparar os trechos citados.
- **Esperado:** um só estado do release, igual ao real.
- **Observado:** como acima.
- **Impacto:** quem segue o roadmap acha que o release não está ligado, e quem segue a doc acha que as majors estão travadas.
- **Recomendação:** atualizar a seção 2 de `docs/roadmap-pendencias.md` e a seção Dependabot de `docs/release-e-apk-no-github.md` para o estado de `2260eac`.
- **Regressão sugerida:** —
- **Responsável sugerido:** responsável do repositório.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Origem e `integrity` de todos os pacotes do `package-lock.json`; scripts de instalação | Python `-I`, local | Passou (126 pacotes, só npmjs, todos com integrity; só `fsevents` com script) | este relatório |
| T-02 | `cargo metadata --locked --offline` nos dois `Cargo.lock` | local, sem rede | Passou (lock coerente) | este relatório |
| T-03 | Fonte e checksum dos crates do `src-tauri/Cargo.lock` | `grep` | Passou (527 do crates.io, 527 checksums) | este relatório |
| T-04 | Tags `v*` são ancestrais da `main` | `git merge-base` | Passou (8 tags) | este relatório |
| T-05 | Busca de `BM_PACOTE` em workflows e scripts | `grep` | Passou (só `build.rs`, docs e testes ignorados) | este relatório |
| T-06 | Versões do Tauri entre `package-lock.json` e `Cargo.lock` | leitura | Passou (2.12.x nos dois; plugins iguais) | este relatório |
| T-07 | `npm run check`, `vitest`, `cargo test`, pytest de `tools/` | rodados uma vez pelo coordenador | Passou | `evidencias/check.txt`, `vitest.txt` (550), `cargo-app.txt` (106), `pytest-tools.txt` (132) |

## Testes não executados e limitações

- **Execução do `release.yml`** (tag ou disparo manual): não autorizado (rede e segredos). CICD-005 é leitura estática.
- **Conferência dos artefatos publicados** (`sha256sum -c`, `apksigner verify`, `aapt dump badging` do `v0.3.6-rc7`): exige baixar do GitHub.
- **Configurações do repositório:** rulesets de tag, Environments, escopo dos segredos, "exigir aprovação para colaboradores de primeira vez", alertas do Dependabot, permissões da instalação do app vandame. Sem acesso.
- **`npm audit` e `cargo audit`:** exigem rede.
- **Instalação do APK do release no aparelho** e leitura do rótulo de versão e commit em Ajustes: sem aparelho (persona 19).
- **Reprodutibilidade:** comparar dois builds da mesma tag exige rodar o build.

## Riscos a verificar

- **Proteção das tags `v*`:** sem acesso ao ruleset — conferir em Settings → Rules — responsável / 21.
- **Escopo do token do app vandame** entregue ao agente da revisão (CICD-009) — conferir as permissões da instalação — responsável / 14.
- **Rótulo de commit no APK do CI** (`__APP_COMMIT__` com ou sem "+") — instalar o `v0.3.6-rc7` e ver Ajustes — 19.
- **Alinhamento de 16 KB:** `release.yml:145` só avisa; não vi o log do rc7 — conferir o log antes do primeiro envio à Play — 21.

## Plano de regressão

1. Disparo manual numa tag existente: sai só artefato `-teste`, o release não muda (CICD-005).
2. Workflow num branch que lê `secrets.ANDROID_KEYSTORE_BASE64`: recebe vazio (CICD-002).
3. PR com erro de Kotlin: o job Android do CI fica vermelho (CICD-003).
4. Tag num commit fora da `main`: o release falha no primeiro passo (CICD-004).
5. Release com chave diferente da registrada: a conferência do certificado falha (CICD-006).
6. `gh attestation verify` no APK do próximo rc (CICD-007).
7. Em Android real: instalar o APK do release por cima do anterior e conferir versão e commit em Ajustes.

## Veredito da persona

**Um APK público seria rastreável ao commit e aos testes?** Ao commit, sim: o release está preso à tag, a tag ao commit (todas na `main`), e o `SHA256SUMS` sai junto. Aos testes, só em parte: o release roda tipos e Vitest, mas não confere que o `ci` completo daquele commit passou (CICD-004), não há atestado assinado (CICD-007), e o mesmo release pode ser recompilado e sobrescrito (CICD-005).

**Existe caminho de vazamento de conteúdo ou de credenciais no build?** De conteúdo de terceiros, não encontrei: o `BM_PACOTE` não entra no CI e o repositório não tem hinos. De credenciais, sim, como risco de cadeia de fornecimento: a chave de envio fica disponível para todo o código de dependências durante o build (CICD-001), e os segredos valem para qualquer workflow de quem tem escrita (CICD-002).

**Checklist go/no-go para a tag final pública:**

| Item | Estado | Bloqueia a final? |
|---|---|---|
| Versão × tag conferidas | Feito (`release.yml:43-58`) | — |
| Conteúdo de terceiros fora do CI | Feito | — |
| Permissões do APK em lista fechada | Feito | — |
| Chave em Environment protegido e tags protegidas | Falta (CICD-002) | Sim (recomendação da persona) |
| Assinatura fora do processo de build | Falta (CICD-001) | Sim (recomendação da persona) |
| Release imutável (sem dispatch em tag, sem `--clobber`) | Falta (CICD-005) | Sim |
| Certificado esperado conferido no APK e no AAB | Falta (CICD-006) | Não |
| Atestado de proveniência | Falta (CICD-007) | Não |
| Sem P0/P1 abertos nas outras personas | Depende do coordenador | Sim |
| Autorização das partituras e do hinário | Depende do responsável (persona 15) | Sim, para o conteúdo baixado |
| APK do release testado em aparelho real | Falta (`release-e-apk-no-github.md:86`) | Sim |
| Aprovação do responsável | Depende do responsável | Sim |

## Encaminhamentos e decisão

- **Outras personas a envolver:** 14 (CICD-001, 002, 009), 15 (SBOM e autorização do conteúdo, CICD-007), 19 (APK no aparelho, rótulo de commit), 12 (manifesto do hinário, CICD-010).
- **Pendências do responsável:** conferir ruleset de tags, escopo dos segredos e permissões do app vandame; ligar os alertas do Dependabot; instalar o APK do release no aparelho.
- **Recomendação de aceite:** aceite com condições para pré-lançamentos de teste fechado; tag final pública só depois de CICD-001, CICD-002 e CICD-005.

## Testes não executados

- Execução do `release.yml` (tag e disparo manual), download e conferência dos artefatos do `v0.3.6-rc7`, `npm audit` e `cargo audit` (rede), leitura das configurações do repositório no GitHub, instalação do APK em aparelho, comparação de dois builds da mesma tag. Motivo: sem autorização para rede, segredos e build, e sem aparelho.

## Para o coordenador (00)

**As 5 coisas mais importantes:**
1. CICD-001 (P2): a chave de envio e as senhas estão no ambiente do build, ao alcance de npm, crates e plugins Gradle.
2. CICD-002 (P2): os segredos de assinatura são de repositório, sem Environment; o filtro por tag está só dentro do `release.yml`.
3. CICD-003 (P2): o Kotlin, o Gradle e o manifesto do Android não são compilados nas PRs; o Dependabot de Gradle entra sem build.
4. CICD-005 (P3): o disparo manual numa tag assina com a chave real e sobrescreve os arquivos e o `SHA256SUMS` de um release publicado; o comentário do workflow diz o contrário.
5. Conteúdo de terceiros: nenhum caminho para o CI ou o release (o `BM_PACOTE` não aparece em workflow nenhum).

**Possível duplicação:** CICD-001, 002 e 009 com a persona 14 (segurança); CICD-007 (SBOM) com a 15; o rótulo de commit no APK com a 19; CICD-010 com a 12. Não reescrevi achados de CSP (`tauri.conf.json:24`, `csp: null`) nem do download dos pacotes: são da 14 e da 12.

**O que tratar primeiro:** CICD-005 (mudança pequena no `release.yml`, que fecha o único caminho para alterar um release publicado), depois CICD-002 (configuração do GitHub, sem código) e CICD-001 (separar o job de assinatura) antes da primeira tag final.
