# Pendências fora do produto

O que falta além das funções do app: publicação, automação (CI/CD), revisão de código e testes, e (seção 12) o que ficou aberto das fases 1 e 2 do produto. As fases 1 e 2 estão arquivadas em [`archive/roadmap-fase-2.md`](archive/roadmap-fase-2.md) e [`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md); as ideias abertas, em [`roadmap-ideas.md`](roadmap-ideas.md); as já implementadas, no sumário
[`roadmap-implementadas.md`](roadmap-implementadas.md).

Legenda: `[x]` feito · `[ ]` a fazer · **(depende de ...)** o que bloqueia o item.

---

## 1. Publicação no GitHub

- [x] Repositório **público** criado em 2026-11-14: <https://github.com/HyakoV3/biblioteca-musical>. Um só e-mail de autor (o `noreply` do GitHub) e sem co-autoria.
- [x] Proteções da `main` (sem exclusão nem *force-push*, PR obrigatória, 4 verificações do CI), *secret scanning* e *push protection* ativos (conferido em 2026-11-23).
- [x] Dependabot (npm, cargo, GitHub Actions e Gradle): `.github/dependabot.yml` com um PR por ecossistema e as majors problemáticas ignoradas (2026-11-24). Alertas e correções automáticas de segurança do Dependabot ligados (conferido em 2026-11-27).
- [x] Arquivos da comunidade: `CONTRIBUTING.md` e `SECURITY.md` (2026-11-23).
- [x] Modelos de *issue* (defeito, melhoria e dúvida) e de *pull request*, e `CODEOWNERS` (`.github/`, PR #228, 2026-11-27).
- [x] **Configurações ligadas por `gh` em 2026-11-27:** só *squash* no merge, apagar a branch depois do merge, exigir conversas resolvidas na `main`, wiki desligada e o ruleset "Proteger tags de versão" (`v*`: sem apagar, atualizar nem mover). Conferido de novo em 2026-12-02 com `gh repo view` e `gh api` (squash único, `deleteBranchOnMerge`, wiki desligada, conversas resolvidas exigidas, ruleset presente); a descrição e os 8 tópicos também existem.
- [ ] Imagem de pré-visualização do repositório (*social preview*): `usesCustomOpenGraphImage` segue `false` (conferido em 2026-12-02).
- [x] **Regra de ouro:** nada sensível no Git. Conteúdo de hinários e notas locais ficam fora do Git (`content/` e `docs/privado/`, no `.gitignore`). Conferido em 2026-12-02: `/content/*`, `/docs/privado/`, chaves de assinatura e `.env` estão no `.gitignore`. Segue valendo a cada PR.

## 2. CI/CD (GitHub Actions)

- [x] **CI** (`.github/workflows/ci.yml`), a cada *pull request*, a cada *push* na `main` e sob demanda, com cache de npm e
      de cargo. Quatro tarefas: **App** (`npm run check`, `npm test`, os verificadores de tradução, movimento e
      contraste e `pytest tools`); **Conversor** (`cargo test` em `tools/mscx2json`); **Leitor** (`cargo test --lib` em `src-tauri`, com as
      bibliotecas do Tauri instaladas no Ubuntu 24.04); **Karaokê num Chrome de verdade** (`npm run test:e2e`).
- [x] **Limpeza do Rust e verificações no CI** (2026-11-15). O conversor e o `src-tauri` foram formatados (`cargo fmt`), as
      duas sugestões do clippy sobre `if` juntáveis foram aplicadas, e o CI agora roda `cargo fmt --check` e
      `cargo clippy --all-targets -- -D warnings` nos dois. Se uma versão nova do Rust trouxer um aviso novo do clippy, o CI
      vermelho é esperado: corrija o aviso (ou, se for falso positivo, silencie-o no ponto exato com `#[allow(...)]`).
- [x] **Android nas PRs (2026-11-26):** `android-pr.yml` compila o APK arm64 (chave descartável) quando a PR muda `src-tauri/**`, e confere as permissões com `tools/conferir-permissoes-apk.sh`, o mesmo script do release.
- [ ] Se o teste de ponta a ponta ficar lento ou instável, restringi-lo à `main` e ao disparo manual.
- [x] **Workflow de release escrito (2026-11-24)**, em [`release-e-apk-no-github.md`](release-e-apk-no-github.md): tag `v*` gera APK e AAB assinados, `SHA256SUMS` e o GitHub Release (sufixo `-rc1` vira pré-lançamento); sob demanda gera um APK de teste. Assinatura condicional no Gradle (sem chave, o release sai `unsigned` e o fluxo manual dos APKs de teste não muda), conferência de permissões e de tag, `dependabot.yml` agrupado. Testado **localmente**; **não rodou no GitHub ainda**.
- [x] **Release ligado:** a chave de envio e os segredos foram cadastrados, e o release já gerou os pré-lançamentos até a `v0.3.9-rc10` (2026-11-27, APK de 11,4 MiB). O que se fazia: gerar a chave de envio (`keytool`, fora do repositório, com cópia e senha num cofre) e cadastrar `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` **num terminal normal** (comandos em `release-e-apk-no-github.md`); depois rodar o release sob demanda e a tag `v0.3.1-rc1`. Falta só a tag final (sem sufixo) e, se for o caso, o envio à Play Store.
- [x] **Sem conteúdo embutido além do exemplo** (conferido em 2026-12-02: o cabeçalho de `release.yml` declara que o `BM_PACOTE` nunca entra no CI, e `/content/*` está no `.gitignore`). O `BM_PACOTE` (hinos de terceiros) nunca entra no CI nem em *release* público; o que vai em todo APK é o pacote de exemplo de 5 hinos de domínio público ([`pacote-de-exemplo.md`](pacote-de-exemplo.md)). Só o APK de teste fechado, gerado na máquina do responsável, leva conteúdo (`apk-de-teste.md`).
- [ ] Conferir que versão e commit (`__APP_VERSAO__`, `__APP_COMMIT__`) aparecem certos no APK do CI.
- [ ] **iOS (Fase A mesclada em 2026-12-02, PR #385):** o `.github/workflows/ios-pr.yml` já **compila o app para o simulador do iPhone, sem assinatura e sem segredo**, nas PRs que mexem em `src-tauri/**`, `package.json`, `package-lock.json`, `rust-toolchain.toml` ou no próprio fluxo, e sob demanda. Falta tudo o que exige a conta Apple (build assinado, TestFlight, App Store) e a decisão iOS ou PWA. O GitHub tem máquinas macOS (de graça em repositório público), então o CI consegue **compilar** o app
      iOS sem Mac. Mas **instalar** em iPhone, usar o TestFlight ou publicar na App Store exige uma conta do
      **Apple Developer Program** (cerca de US$ 99 por ano), com certificado e perfil de provisionamento guardados como
      segredos. Sem a conta, só sai build de simulador. Decidir entre iOS e uma versão web instalável (PWA); com PWA, a
      página sai pelo GitHub Pages. Se virar PWA, sincronizar o **modo e o estilo de cor entre abas** (evento `storage`):
      no app Tauri, de janela única, isso não se aplica (revisão do vandame no PR dos estilos, a reavaliar nessa hora). **(depende do responsável)**

## 3. Revisão de código

O **vandame** é um aplicativo do GitHub (`vandame-bot`) que posta as revisões, junto com o `claude-code-action`. É o
mesmo conjunto de fluxos que o responsável já usa em outros projetos.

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
- [ ] Pontos que a revisão deve cobrir neste projeto: segurança (rede só para o servidor de sons, conferência de
      SHA-256), acessibilidade (alvos de pelo menos 44 px, contraste, movimento reduzido) e dados de terceiros fora do Git.
      O pedido padrão do fluxo é genérico; dá para acrescentar esses pontos ao texto dele.

## 4. Testes automatizados

- [x] **Testes do app no repositório** (`tests/`, executor Vitest): `npm test`. **690 testes em 53 arquivos** (2026-11-27), só com dados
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
      (`cargo test --lib` em `src-tauri`: 120, mais 4 que só rodam sob pedido, com conteúdo real). As ferramentas em Python têm os seus (`pytest tools`: 165).
- [x] Tudo isso roda no **CI** (seção 2), inclusive o teste de ponta a ponta.
- [ ] Testes de componentes Svelte e do store (`reproducao.svelte.ts`), que dependem do compilador do Svelte no
      Vitest: ficam de fora por enquanto (a lógica pura já está coberta).

## 5. Ambiente de teste (emulador)

- [ ] O emulador mostra diálogos de "não está respondendo". Investigação de 2026-11-14 (só leitura): o log do sistema
      **não tem nenhum ANR do nosso app**; o DropBox do Android tem só 8 quedas nativas desde as 16h, **todas da
      pilha de Bluetooth do emulador**; o app instalado ali é uma compilação de **depuração x86_64 de 201 MB** (a do
      `tauri android dev`), bem mais pesada que o APK de teste de ~10 MB; a imagem é Android 17 com 4 GB de RAM.
      Para melhorar: testar com uma compilação de release para x86_64, aumentar a memória do emulador, e preferir uma
      imagem sem Play Store. Falta o texto exato do diálogo e de qual app ele vem. **(depende do responsável)**

## 6. Produto (resumo)

Feito: **karaokê, fase A** (a letra acompanhando a música), os **timbres sintetizados** (I-15), a **troca dos sons
gravados para o GeneralUser GS**, os **créditos e licenças** em Ajustes e o teste das 4 vozes gravadas no celular. Depois:
partitura (I-08) e, por último, o conteúdo completo. Detalhes
em [`roadmap-implementadas.md`](roadmap-implementadas.md) (seção "Fases 1 e 2") e, para o que continua aberto, na seção 12 abaixo.

## 7. Pendências vindas das ideias já implementadas

O que ficou em aberto **dentro** de ideias concluídas (a ideia em si está em [`roadmap-implementadas.md`](roadmap-implementadas.md)).
Quase tudo é **ver no celular** ou depende de uma resposta do responsável.

- [ ] **I-01 (passada do final):** ouvir o hino 457 (final e introdução) e conferir. Outras estruturas (três casas de volta, D.C.,
      coda) caem em "estrutura não reconhecida" e **precisam de amostra real**. A ligadura que atravessa o corte entre
      passadas não é tratada. Confirmar o que o `*` marca no hinário impresso. **(depende do responsável)**
- [ ] **I-02 e I-14 (estilos de cor):** ver no celular; o quanto o pergaminho é amarelado e os nomes nos três idiomas.
- [ ] **I-04 (letra):** ver no celular; o **justificado com hinos reais** (abre espaços largos nos versos que quebram); alinhamento
      à direita para idiomas da direita para a esquerda (hoje não tratado). Ver também a I-19 (organização da letra), em
      [`roadmap-ideas.md`](roadmap-ideas.md).
- [ ] **I-05 (correções da letra):** escrever o `correcoes.json` dos hinos reais conforme os defeitos aparecem (o documento
      [`correcoes-da-letra.md`](correcoes-da-letra.md) explica); o **hino 283** (versos colados) precisa da **foto do impresso**
      para saber onde quebrar; decidir se vale uma ferramenta que liste os suspeitos (hoje: `aspell -l pt_BR list` e a comparação
      com o impresso). **(depende do responsável)**
- [ ] **I-06 (alto contraste):** ver no celular (Ajustes → Aparência → Alto contraste, com a fonte do sistema grande); **revisão por
      uma pessoa com baixa visão** antes de dar como pronto (cor, espessuras, o grupo Estilo desativado); decidir a **segunda etapa**:
      o Automático seguir `prefers-contrast: more` (depende de a WebView repassar a preferência) e a versão invertida (amarelo sobre preto).
      **(depende do responsável)**
- [ ] **I-07 (sons gravados):** hospedar também no **GitHub Releases** (hoje o pacote está no File Browser do responsável, com
      limite de banda de ~500 KB/s); **flugelhorn e bombardino gravados** (nenhum banco livre tem os dois: hoje só sintetizados);
      registrar o teste de baixar, instalar e remover o pacote (o uso nos zips 004 a 012 é a evidência, sem roteiro).
- [ ] **I-09 e I-10 (partes e pausa):** ver no aparelho; trocar o **instrumento com a música tocando** (hoje os controles ficam
      travados): decisão do responsável.
- [ ] **I-12 (karaokê, fase A):** ver no aparelho; **mudar o andamento na pausa** mantendo o lugar do destaque não tem teste
      automatizado. A fase B (partitura) está feita (ver I-12 fase B e I-26 abaixo).
- [ ] **I-15 (timbres):** ouvir os sintéticos novos de **flauta transversal e flauta doce (as duas, desde 2026-11-25), violino, clarinete, viola, violoncelo, contrabaixo e trompa** e
      dizer se algum ficou fraco; o teste cego com o gravado (critério de aceitação) não foi feito; **4 vozes de metal ao mesmo
      tempo no celular** (custo de um filtro a mais por nota).
- [ ] **I-21 (slider do miniplayer em cima):** ver no celular: se o **polegar cobre o tempo** ("0:42 / 3:10", que fica na linha de
      baixo) durante o arrasto; se **rolar a página perto do miniplayer** não dispara a busca sem querer; e se o slider ficou
      **bem distinto das abas** (o objetivo do pedido). **Decisão a confirmar:** vale em toda tela (feito assim).
- [ ] **Recentes, no celular:** a interface em `rem` com a **fonte do sistema maior**; toque e arraste no slider de avançar e
      retroceder (faixa de toque do miniplayer e do ponto); o botão de tamanho e alinhamento da letra.
- [x] ~~**I-07:** testar as 4 vozes gravadas ao mesmo tempo no celular~~ e ~~aceitar o tamanho do pacote (36 MB)~~: feitos e aprovados
      pelo responsável em 2026-11-15.
- [ ] **I-08 (partitura):** a autorização do Enéias para publicar os pacotes **já foi dada** (2026-11-26, ver `licencas-de-terceiros.md`); a marca de andamento do autor sai do SVG no pacote 006; coros 1 a 6 não convertidos. **(depende do responsável)**
- [ ] **I-12 (fase B) e I-26 (karaokê por nota):** nenhum teste automático muda o **zoom** com a curva da ligadura acesa (o código refaz a folga; só o celular conferiu); o e2e do **Gravador** falha com frequência no CI (ver I-03).
- [ ] **I-13 (afinador):** a **etapa 2 (ouvir e medir)** é a I-32 em [`roadmap-ideas.md`](roadmap-ideas.md); o Rust não declara `armadura` nem `modo`.
- [ ] **I-19 (letra):** o **negrito** do coro e do final (I-33); os hinos **61, 162, 185 e 238** sem o bloco "Final"; o **283** (versos colados) precisa da foto; vetar os **45 hífens de pronome** dos hinos 1 a 30; letras pendentes do 61, 62, 185, 189, 198, 238 e 475. **(depende do responsável)**
- [ ] **I-22 (tela bloqueada):** MediaSession (controles na tela de bloqueio); o teste longo e o "hino todo" com as pausas de 2 s não foram registrados.
- [ ] **I-24 (Ajustes em cartões):** nada de função.
- [ ] **I-28 (abas da tela inicial):** a rolagem de cada aba não tem teste de ponta a ponta; confirmar a ordem das abas (Hinos primeiro).

- [ ] **Envio da gravação em Ogg (PR #133; funcionou nos dois destinos testados pelo responsável, o WhatsApp e mais um, em 2026-11-22/23; ver [`archive/ideia-enviar-audio-por-app.md`](archive/ideia-enviar-audio-por-app.md)):** testar o `.ogg` em Telegram (deve virar
      nota de voz), Signal, Messages e WhatsApp Business, e com gravações longas (10, 30 e 60 min; acima de ~34 min o arquivo passa de 16 MB).
      Opcional: **`.m4a`/AAC com `MediaCodec`** ("enviar como MP4"), só se algum destino recusar Ogg. **(depende do responsável)**
- [ ] **I-17 (último hino):** a posição (retomar de onde estava tocando) não foi feita; guardar andamento, tom e instrumentos; ver no celular o anel da lista e o atalho **Continuar de onde parou**.
- [ ] **I-33 (negrito):** ver no celular o contraste do negrito no coro e no final (Alto contraste) e se atrapalha o destaque da sílaba.
- [x] **I-29 (Reduzir ruído):** testado no aparelho em 2026-11-27: o AudioWorklet roda, a gravação não sai muda, o Alto filtra mais forte que o Médio, e o Médio e o Alto cortam notas longas (o Baixo, levemente); CPU e bateria **não foram medidos** (sem problema percebido).
- [ ] **I-51 (intensidade dos filtros de ruído):** suavizar o Médio e o Alto com uma escala interna de 1 a 12, ajuste de compilação, sem mudar a tela; ver a **I-51** em [`roadmap-ideas.md`](roadmap-ideas.md) (rascunho revisado; falta decidir se a escala vale em dB).
- [ ] **I-03 (Gravador):** renomear a gravação e ligá-la a um hino; o fone Bluetooth (atraso); confirmar no aparelho a gravação em segundo plano e com o hino no fone.
- [ ] **I-20 (Metrônomo), como futuro:** o gauge de ponteiro e os compassos irregulares 5 e 7, com agrupamentos.
- [ ] **I-29 (Reduzir ruído), o que sobrou:** o Médio e o Alto abafam notas longas de instrumento (ver a **I-51**); o custo de CPU e de bateria não foi medido.
- [ ] **I-31 e I-34 (distribuição pelo GitHub), o que sobrou:** `tools/publicar-pacote.sh`; a tag final sem `-rc` (o envio automático à Play nunca rodou); decidir se o nome do APK segue sem o commit; corrigir o README e a descrição do repositório de pacotes (dizem que hinário e partituras estão num servidor próprio, falso desde 2026-11-24); uma cópia dos pacotes fora desta máquina; o iOS além do simulador (conta Apple ou PWA).
- [ ] **I-32 e I-35 (afinador que ouve):** o metrônomo continua tocando quando "Ouvir" liga (parar sem fone, função pura testável) e falta um e2e que toque em "Ouvir"; calibrar com gravações reais; decidir "ouvir com o tom soando, de fone" (o app já sabe se há fone).
- [ ] **I-39 (organizar gravações):** medir no Redmi 12C com 1000 e 5000 registros (cenário G de [`medicoes-redmi-12c.md`](medicoes-redmi-12c.md): leitura < 200 ms e < 1 s, filtro < 30 ms, memória); testar no aparelho o modo "Selecionar", o "Liberar espaço" e o TalkBack nos diálogos; o que ficou fora: a **nota** por gravação, o **desfazer** de uma exclusão avulsa, o **backup** (exportar tudo, zip) e o botão "Voltar" do Android para sair da seleção (hoje só o Esc e o botão "Sair da seleção").
- [ ] **I-40 (player das gravações):** no aparelho: a gravação seguir tocando com a tela bloqueada e o app em segundo plano (serviço de reprodução), o comportamento no Android 17, o seek na barra em WebM longo (mais de 30 min; sem Cues pode ser lento ou impreciso) e a notificação com Parar e Tocar/Pausar. Gravações com mais de 1 h perdem a CPU com a tela apagada (limite do wake lock do serviço, só ilimitado para gravação e metrônomo): decidir se muda o nativo. Depois do teste: **velocidade** (0,75× a 1,5×, só no item, com `preservesPitch`), pular 5 s e 15 s, repetir trecho (A-B), lembrar o ponto, `MediaSession` na tela de bloqueio (trabalho nativo) e o toque no título levar ao item (hoje leva só à aba). O cartão "Sua gravação" (não guardada) mantém o `<audio controls>` nativo.
- [ ] **I-37, I-38 e I-41:** testar no aparelho com o hinário completo (busca), saber qual canal o professor vê em cada app de mensagem (contexto) e ajustar os números do suavizador no trompete.
- [ ] **I-49 (troca rápida):** o arrasto por toque só se prova no celular; a colisão com a faixa "Gravando" não é tratada.
- [ ] **I-53 e I-54 (partituras por tom):** o aviso de atualização só aparece com uma versão nova do app (o índice remoto da **I-25** já existe; falta publicar o release `indice`).
- [ ] **Perguntas e itens que ficaram nos documentos arquivados (movidos para `archive/` em 2026-12-05).** O texto de cada um está no arquivo; aqui ficam
      só os que seguem sem resposta registrada. **Conferir antes de fechar**: parte pode ter sido decidida na implementação sem anotação, e então basta marcar como feita.
      - **I-32 e I-35** ([`archive/ideia-detectar-nota-tocada.md`](archive/ideia-detectar-nota-tocada.md), seções "O que falta para fechar a I-35" e "Perguntas ao responsável"): o Dó central é Dó3 ou Dó4;
        quais instrumentos que transpõem a orquestra usa; o nome grande congela quando o som para; a tuba na v1; com instrumento fixado, o nome grande passa para a nota escrita;
        a bola some sem som; confirmar que `--use-file-for-fake-audio-capture` funciona no Chrome do CI (e2e com 440 Hz); `SECURITY.md` e `docs/teste-de-uso.md` com o Afinador que usa o microfone; teste no aparelho (`getSettings()`, tuba, Bluetooth, sala de ensaio).
      - **I-37, busca** ([`archive/ideia-busca-inteligente.md`](archive/ideia-busca-inteligente.md)): se o músico busca por verso e com que termos; Enter abre o exato; busca por tom segue a notação escolhida (letras ou sílabas);
        medir a busca no celular real (só medida no computador); ñ e acentos com `normalize("NFD")`; stemming ("pecado" x "pecados"); ordem alfabética como opção quando houver mais de um acervo; "último aberto" por acervo.
      - **I-38, contexto** ([`archive/ideia-gravacao-com-contexto.md`](archive/ideia-gravacao-com-contexto.md)): padrão do interruptor "Anexar o que eu ouvia"; o professor precisa de instrumento e volume ou só das vozes; linha do tempo (v2);
        bpm por clique ou por tempo no compasso composto; nome do arquivo informativo; o tom de referência do Afinador entra; gravar sem fone com o hino aberto como contexto; se WhatsApp e Telegram mostram `EXTRA_TEXT`, o nome ou o `COMMENT` do áudio.
      - **I-41, suavizador** ([`archive/ideia-suavizar-afinador.md`](archive/ideia-suavizar-afinador.md)): o que mais incomoda (tremor, número piscando ou pulo na troca); o leitor de tela recebe o valor calmo; a primeira nota depois do silêncio sem suavizar; a zona morta de 1,5 cent; um valor fixo por APK (as constantes não vêm de fonte nenhuma, só do trompete do responsável).
      - **I-53, partituras por tom** ([`archive/ideia-partituras-por-instrumento.md`](archive/ideia-partituras-por-instrumento.md)): rótulo da tonalidade na lista e no cabeçalho (a do Dó ou a escrita do instrumento); atalho para trocar de tom na aba Partitura; Ré e Sol (a autorização do Enéias precisa valer para cada tom); coros 1 a 6 ignorados pelo conversor em todos os tons.
- [ ] **O que falta nas ideias parciais de `roadmap-ideas.md` (conferido em 2026-12-05; o texto de cada uma segue lá):** **I-30** coros 1 a 6 e as letras pendentes;
- [ ] **I-55 (site):** a página de download do APK no site, se for desejada.
- [ ] **I-56 (rolagem da partitura):** ver no aparelho a suavidade no WebView, a barra de gestos, o arrasto e inércia do dedo, o TalkBack e a rotação.
- [ ] **I-57 (diagnóstico de som, etapa da música):** rodar a etapa nos dois aparelhos (Motorola e Redmi) com o rc30 e calibrar os limiares; o laço de gravação da I-58 (próximo item) cobre o som gravado.
- [ ] **I-27 (Versão e estado):** ver no aparelho o cartão Versão e estado em Ajustes, o botão Copiar o estado (colar num relato) e a leitura com o TalkBack.
- [ ] **I-58 (diagnóstico de som, fase 2: gravar e detectar):** rodar o laço (notas Lá3, Lá4, Lá5 e Lá6 gravadas pelo Gravador e lidas pelo detector do Afinador; o primeiro resultado no Redmi 12C está em `roadmap-implementadas.md` (I-58): Lá3 e Lá4 saem fracos da caixinha e só avisam; falta o Motorola e a caixinha tampada, o volume em 0, 30 e 100%, o fone e o iPhone) no Motorola e no Redmi e calibrar `TOLERANCIA_CENTS`, `LEITURAS_CORRETAS_MIN`, `FRACAO_CORRETA_MIN` e `GRAVADO_MUDO_PICO_DBFS`; ver a caixinha tampada, o volume em 0, 30 e 100%, o fone ligado e o iPhone (`audioSession` e MP4/AAC); guardar o áudio gravado para ouvir e compartilhar (opcional da ideia, só a pedido da pessoa) não foi feito.
- [ ] **Hino 453 (relato de 2026-12-04):** ao ouvir "Tocar o hino todo", a pessoa notou que várias vozes param e uma continua tocando, e que na partitura o destaque some mas o som toca de novo ("algum tempo perdido"). Conferido: as quatro vozes do 453 têm as mesmas 85 notas e terminam juntas em 96 batidas, os compassos batem com a partitura (21) e com o arquivo-fonte do MuseScore, e o plano toca a introdução, uma pausa de 2 s e três vezes de 96 batidas (estrofe e coro em cada vez). **Faltam:** em qual parte e tempo acontece, em qual modo (tudo, uma vez, introdução), com que instrumento (sintetizado ou gravado) e em qual versão (rc31 ou rc32: pode ser efeito da cauda da amostra nas notas longas de 5 batidas, do LEVE-01a ou do LEVE-03).
- [ ] **Hinos 205 e 348:** as vozes terminam em instantes diferentes (205: soprano e contralto em 72,5, tenor e baixo em 72,0; 348: 51,667 contra 52,0). Pode ser legítimo; conferir no papel.
- [ ] **I-58, nível do laço:** no Redmi 12C o nível do laço quase não mudou entre o volume da mídia 2/15 e 9/15 (−24,3 e −24,1 dBFS), enquanto os bipes mudaram uns 21 dB. Sem explicação ainda.
- [ ] **Anel da lista (corrigido na `main`, #482):** o rc32 tem o anel dourado do último hino e o anel de foco do teclado cortados na lista; a correção só chega com o próximo bump.
- [x] **I-42 (bump e RC por linha de comando):** primeiro uso real na rc37 (`preparar --aplicar` abriu a #522, `tag --aplicar` depois do CI da `main`, `conferir` bateu as somas). Falta só conferir o certificado com `apksigner` instalado (o `release.yml` já roda o `apksigner verify`).
- [ ] **I-47 (controles de mídia na notificação), a conferir no aparelho:** com a tela bloqueada, a notificação do hino mostra título, anterior, play/pausa, seguinte, parar e a barra (arrasta e leva som e letra ao ponto); o primeiro hino da lista não tem "anterior" e o último não tem "seguinte"; o player nas Configurações rápidas (Android 11 em diante); o botão do fone (play/pausa) e o duplo toque (próximo); o metrônomo mostra "bpm · compasso" e play/pausa; a gravação mostra só "Parar"; pausar pela notificação e voltar pelo app (e o contrário) sem divergir; textos em pt, en e es. **Fora do escopo, a decidir:** mais e menos 1 bpm do metrônomo e o tempo gravado na notificação.
- [ ] **I-43 (explicações atrás do ⓘ), a conferir no aparelho:** com o TalkBack, os três ⓘ novos (Gravador, Reduzir ruído; Afinador, "Parar sozinho depois de:" e "Som real (concerto)") são lidos com o rótulo "Mostrar ou esconder a explicação: ...", anunciam expandido/recolhido, e ao abrir o texto é lido; o ⓘ do Reduzir ruído segue tocável durante a gravação e o alvo de toque não quebra a linha a 320 px.
- [ ] **I-25 (índice remoto dos pacotes), o que depende do responsável:** **publicar o release `indice`** em `HyakoV3/biblioteca-musical-pacotes` com o `indice.json` (rodar `python3 tools/montar-indice.py --aplicar` e subir o arquivo; passo a passo em [`pacote-do-hinario.md`](pacote-do-hinario.md)); sem ele o app segue com o manifesto embutido. Depois, ver no aparelho (com internet e em modo avião) o aviso e o botão Atualizar do hinário e dos sons. Fora desta primeira versão: assinar o índice, um interruptor em Ajustes para desligar a consulta, e a troca atômica dos sons (um erro de gravação no meio da atualização pode apagar o pacote antigo; o download e a conferência acontecem antes e não mexem no antigo).
- [ ] **I-46 (créditos do exemplo), a conferir no aparelho:** em Ajustes, Créditos e licenças, ver as entradas "Mutopia Project" e "Wikisource" (links das 5 peças, rótulo "Domínio público", texto de direitos) em pt, en e es; é cortesia, não obrigação.
- [ ] **I-50 (cor por zona da faixa "afinado"), a conferir no aparelho:** com o trompete e vibrato, ver se a cor da faixa não pisca (histerese de 1 cent entre perto e longe) e se o joelho da escala (bola 2x mais rápida dentro da faixa) incomoda; ver se o limite de "perto" em 15 cents (`PERTO_CENTS`) é bom; ver as cores nas seis paletas e o alto contraste (sem tinta, só borda grossa); conferir que sem leitura a faixa fica sem tinta.
- [ ] **Outras ideias soltas:** o estalo ao bloquear a tela e o hino 86 estão na seção 8.

## 8. Operação: servidor dos pacotes, entrega do APK e testes no aparelho

Itens de rotina que não são ideias de produto e que só a conversa tinha (conferidos em 2026-11-23).

- [ ] **Limite de 100 MiB do link das partituras (frágil).** O link público entrega a **pasta inteira em zip** e o app recusa zip acima de 100 MiB
      (`LIMITE_ZIP` em `src/lib/sons/extrair.ts`, aplicado em `src/lib/sons/baixar.ts`, que também baixa o hinário; 100 MiB = 104.857.600 bytes). Cada pacote novo de partituras (~19 MB) aproxima do teto, e a falha só aparece no aparelho: em
      2026-11-22 a pasta chegou a 117 MB (112 MiB) e o download quebrou. Hoje ela tem ~39 MB (os antigos estão em `BibliotecaMusicalPartituras-archive/`).
      **Regra até haver guarda:** antes de copiar um arquivo para uma pasta de link, somar os arquivos da pasta (`du -sb` no servidor) e conferir
      também `curl -sI <link>`, se o servidor mandar `Content-Length` (a pasta tem de ficar abaixo de ~80 MiB, com folga). Possível guarda: um passo em `tools/montar-manifesto-*.py` que avise quando o zip da pasta passar de 80% do teto.
- [ ] **Barra de instalação das partituras no Android (PR #144):** o andamento real vem por um canal do Tauri, nunca testado no aparelho. Confirmar
      que a barra sobe de ~94% a 100% e que o botão Baixar volta ao normal; anotar quanto tempo leva a instalação. Hinário e sons gravados seguem
      **sem andamento real** (a barra fica em ~94% nessa fase).
- [ ] **Estalo ao bloquear e desbloquear a tela (PR #142):** sem o religamento da WebView o estalo diminuiu; falta conferir que o hino, o metrônomo e a
      gravação seguem por vários minutos com a tela bloqueada (se o som cair, o religamento volta só quando a janela perde o foco).
- [ ] **Hino 86:** o destaque da partitura segue notas sem som depois da introdução; falta o responsável dizer em qual compasso começa.
- [x] **Branches locais sem dono (conferido em 2026-11-24; em 2026-12-05 nenhuma delas existe mais no clone local, só as das PRs recentes):** `apk-070` e `apk-071-som` só têm um commit de *merge* (nenhum conteúdo próprio);
      `som-sem-religar-webview` só difere da `main` em comentários (o código entrou pela PR #142); `conversor-refrao` (4 *patches*),
      `worktree-card-i30-eneas` (2, os mesmos do `conversor-refrao`) e `docs-auditoria-perfis` (1) têm conteúdo próprio. O responsável decide quais apagar.

## 9. Pacote de exemplo (5 hinos de domínio público) e a rodada de 2026-11-27

O que ficou em aberto depois da #225 e do `v0.3.9-rc10`. O guia do pacote é [`pacote-de-exemplo.md`](pacote-de-exemplo.md); a procedência, [`licencas-de-terceiros.md`](licencas-de-terceiros.md).

- [ ] **Ver e ouvir os 5 hinos no celular** (aba Partitura em retrato e paisagem, o compasso e as notas acendendo com o karaokê, as ligaduras, a letra no idioma original). Só o hino 2 e a lista foram vistos, no emulador. **(depende do responsável)**
- [ ] **Comparar a partitura desenhada com o PDF do Mutopia.** As notas foram conferidas contra o `.mid`; o desenho, só a olho em dois hinos.
- [ ] **Harmonizadores sem crédito.** As páginas do Mutopia não dizem quem harmonizou cada edição (a fonte citada é o cyberhymnal.org, não conferido). O CPDL não abriu (desafio anti-robô do Cloudflare); as edições dele ficam como alternativa, com a licença conferida.
- [ ] **Andamentos lentos** nos hinos 2 e 4 (50, os do `.mid` do Mutopia): decidir se o exemplo adota um andamento mais usual. **(depende do responsável)**
- [ ] **Isolar o peso do exemplo no APK** (o `main` puro contra o `main` com o exemplo) e decidir a ideia **I-45**. As letras em português são a **I-44**; os créditos no app (I-46) estão feitos.
- [ ] **Tezcat (2026-12-06, depois da rc37):** a catraca passa com **0 FAIL**. Uma rodada de 8 agentes pagou os 23 FAIL que as entregas da rc37 trouxeram (PRs #527 a #534) e esta PR zerou os dois que sobraram (`release.py`, `release_versao.py`); o baseline encolheu de 792 para 754 entradas. **Sobram 83 avisos (WARN) novos** fora do baseline, quase todos de redesenho que os agentes pularam de propósito (SRP de `Sintetizador`, `GravacaoEmCurso`, `PonteServico`, `indice.ts`, `Player.svelte`; Nesting de callbacks de IndexedDB e de promise; Params em API pública com muitos chamadores; o `gravacaoEmCursoDeps.ts` com 197 linhas). Antes de mexer neles, decidir caso a caso se o redesenho vale; o baseline só deve encolher.
- [ ] **`gerar-partituras.py`: `achar_musescore` aceitar uma lista** em vez de uma string (comentário do Vandame na #225: caminho com espaço e Windows com `shlex`). Hoje o gerador do exemplo monta o comando com `shlex.join`, o que cobre o Linux.
- [ ] **e2e do Ajustes:** na rodada da #225 houve uma falha "depois de confirmar a remoção o foco não se perde no `<body>`" que não se repetiu; acompanhar se volta (junto do e2e do Gravador, que já oscila).
- [ ] **Release final:** as tags seguem de pré-lançamento (hoje até a `v0.3.37-rc37`; `git tag` não tem nenhuma sem `-rc`); falta a tag sem sufixo e, se for o caso, `ENVIAR_PLAY_STORE=true` (ver [`release-e-apk-no-github.md`](release-e-apk-no-github.md)). A automação de bump e RC é a **I-42** (`tools/release.py`; ver a pendência abaixo).
- [ ] **Imagem de pré-visualização do repositório** (seção 1) e o que continuar da seção 7.

## 10. Google Play: o que falta para fechar o app (2026-11-30)

O app já foi criado na Play Console e um primeiro AAB foi enviado (por isso o ID `br.pro.bibliotecamusical` ficou preso a ele; ver o último item). Respostas já dadas: sem anúncios, sem login, classificação de conteúdo "Todos os outros tipos de aplicações" com tudo "Não" (esperado: Livre), público-alvo **13 a 15, 16 a 17 e 18+** (nenhuma faixa até 12 anos, para não cair na política Famílias), sem recursos financeiros.

- [x] **Política de privacidade (URL pública)** (no ar em 2026-12-02: `https://bibliotecamusical.app/privacidade/` responde 200; versões em en e es; o endereço também aparece em Ajustes → Sobre desde o rc24). Texto que ela precisava dizer: Precisa dizer: o app não coleta dados pessoais; as gravações e o áudio do microfone ficam só no aparelho; o **único acesso à internet é o download opcional dos pacotes de som** (release do GitHub `biblioteca-musical-pacotes`), que não envia dado do usuário (o servidor vê o IP, como em qualquer download); sem analytics, anúncios nem SDK de coleta; o compartilhar de gravação passa pelo menu do Android.
- [ ] **Segurança dos dados.** Marcar "Não" para coleta e compartilhamento de dados obrigatórios (conferido: sem Firebase, analytics nem crash reporting; a rede do app é restrita ao servidor dos sons em `capabilities/default.json`).
- [ ] **Apps governamentais e Saúde:** marcar "não se aplica".
- [ ] **Categoria e contato:** "Música e áudio" e um e-mail público de contato. O contato público já existe e está no site e no app (`contato@bibliotecamusical.app`, conferido na página em 2026-12-02); a categoria na Play Console não dá para conferir pelo repositório.
- [ ] **Página "Detalhes do app":** nome, descrição curta (até 80 caracteres), descrição completa, ícone de 512 px, imagem de destaque de 1024×500 e pelo menos 2 capturas de tela. **A descrição não pode dizer que "nada é enviado a servidores"**: citar o download opcional dos sons.
- [ ] **Envio automático à Play Store:** o `release.yml` só envia em tag final e exige o segredo `PLAY_SERVICE_ACCOUNT_JSON` e a variável `ENVIAR_PLAY_STORE=true`; em 2026-12-02 `gh secret list` e `gh variable list` mostram que **nenhum dos dois existe**.
- [ ] **App novo na Play Console com `app.bibliotecamusical`** (consequência 2 do item do ID, abaixo): não dá para conferir pelo repositório.
- [ ] **Teste fechado:** conta pessoal nova exige 12 testadores por 14 dias antes de produção; o app `app.bibliotecamusical` já foi enviado ao Play Console em teste fechado (AAB do rc23, versionCode 3023); **a aprovação e a contagem dos 12 testadores por 14 dias não estão registradas aqui: conferir na Play Console.** `ENVIAR_PLAY_STORE=true` só nas tags finais.
- [x] **Landing page** (no ar em 2026-12-02 em `https://bibliotecamusical.app`, HTTPS e resposta 200; repositório `HyakoV3/biblioteca-musical-landingpage`; o plano antigo de usar um subdomínio do `driit.co` foi trocado pelo domínio próprio). Serve de URL da política de privacidade e de página de download do APK.
- [x] **DECIDIDO (2026-11-30) e feito (conferido em 2026-12-02: o domínio resolve e serve a landing por HTTPS; ver a I-55 em [`roadmap-ideas.md`](roadmap-ideas.md)): o domínio será `bibliotecamusical.app`**, o mais em conta que não seja `.com.br`. **Comprar no Cloudflare Registrar** (a preço de custo): 1º ano cerca de US$ 8,20 e renovação cerca de US$ 14,20, ou seja, **cerca de US$ 36,60 em 3 anos (uns R$ 200)**, contra cerca de US$ 43 a 54 no Namecheap (renovação de US$ 17,98 ou US$ 23,18, a conferir no carrinho). O DNS fica na infra própria do responsável (os servidores de nomes se apontam normalmente). Notas: (1) o `.xyz` no Cloudflare sairia uns US$ 2 mais barato (cerca de US$ 34,70 em 3 anos), mas foi preterido pela reputação ruim em filtros de e-mail e de segurança; (2) o `.com.br` ficaria dentro da meta de uns R$ 100 (cerca de R$ 110 a 120 no Registro.br), mas o responsável preferiu o `.app`; (3) o `.io` foi descartado (cerca de US$ 150 em 3 anos e a continuidade da extensão é incerta); (4) o `.app` obriga HTTPS, então o site e a política de privacidade precisam de certificado; (5) no Cloudflare a renovação é automática e sem reembolso. **A fazer:** conferir que `bibliotecamusical.app` está livre e o preço de 3 anos no checkout do Cloudflare; comprar; apontar o DNS; subir a landing page e a política de privacidade nele. O ID do app (item abaixo) seguiria o domínio ao contrário: `app.bibliotecamusical`.
- [x] **Domínio (superado, o `.app` foi escolhido e está em uso): preços vistos no Namecheap em 2026-11-30** (só pesquisa, nada comprado). Meta do responsável: **cerca de R$ 100 por 3 anos (uns US$ 18 no total)**. Os preços da busca são de **promoção do primeiro ano**: `.xyz` US$ 1,50 (cheio US$ 21,48), `.online` US$ 0,98, `.one` US$ 1,98, `.ink` US$ 2,98, `.fit` US$ 2,98, `.app` US$ 7,48 (cheio US$ 17,98), `.org` US$ 8,48, `.io` US$ 29,98. **A renovação é bem mais cara** (fonte de terceiros, a conferir no carrinho: `.xyz` cerca de US$ 21,68 por ano no Namecheap e cerca de US$ 11,20 no Cloudflare Registrar, a preço de custo; `.online` cerca de US$ 35,88). Conta aproximada para 3 anos: `.xyz` ou `.app` no Namecheap passam de US$ 40, **acima da meta**; o `.com.br` do Registro.br (cerca de R$ 40 por ano, sujeito a conferir) fica perto de R$ 120 e não tem pegadinha de promoção. **Antes de comprar:** conferir o preço de 3 anos e o de renovação no carrinho e comparar com o Cloudflare Registrar. `.com.br` não é vendido no Namecheap.
- [x] **Escolher o domínio (superado: `bibliotecamusical.app`)** (para não depender do `driit.co`). Ainda sem disponibilidade verificada. Considerados: `bibliotecamusical.com.br` (cerca de R$ 40 por ano, passa confiança ao público brasileiro), `bibliotecamusical.app` (preço cheio de US$ 17,98 por ano no Namecheap, HTTPS obrigatório), `.mus.br` (extensão dos músicos; o Registro.br pode pedir comprovação), `.pro.br` (bate com o ID atual, mas só para profissões listadas), `.io` (caro, e a continuidade da extensão é incerta: descartado) e **`.xyz`** (a opção barata só no primeiro ano: promoção de US$ 1,50, mas a renovação sai por cerca de US$ 21,68 no Namecheap e cerca de US$ 11,20 no Cloudflare; ver o item de preços logo acima; reputação ruim em filtros de e-mail, então não usar e-mail do domínio como contato da Play). **Enquanto não houver domínio**, a política de privacidade pode ficar em `hyakov3.github.io/biblioteca-musical` (GitHub Pages, de graça; a Play aceita). O domínio decide também o ID do app (item abaixo).
- [x] **ID do app decidido (2026-12-01): `app.bibliotecamusical`** (o domínio `bibliotecamusical.app` ao contrário), no lugar de `br.pro.bibliotecamusical`. Trocado em `tauri.conf.json`, `build.gradle.kts` (namespace e applicationId), pacotes Kotlin (`java/app/bibliotecamusical/`), `release.yml` e `tools/conferir-permissoes-apk.sh`. **Consequências:** (1) o APK novo é **outro app** para o Android: não atualiza por cima dos rc anteriores (instala ao lado, sem os dados deles); (2) o app da Play Console foi criado com o ID antigo, então **é preciso criar um app novo na Play Console com `app.bibliotecamusical`** (e refazer as fichas) antes do primeiro AAB; (3) no desktop a pasta de dados passa a ser `app.bibliotecamusical` (a antiga `br.pro.bibliotecamusical` fica órfã); (4) a variável `ANDROID_APPLICATION_ID`, se existir no repositório, precisa ser atualizada.

## 11. Combinado na conversa de 2026-11-30 e ainda sem lugar nos outros roadmaps

- [ ] **Barras do Android seguindo o tema (#322): não testado no aparelho.** Conferir os ícones claros e escuros da barra de cima e da de baixo conforme o tema, e a navegação de 3 botões sem a película cinza.
- [ ] **Afinador com o Lá e a nota escolhida lado a lado (#334, #337): ver no aparelho** se resolve a confusão de um testador que só apertava o Lá fixo. A contagem agora é "Parar · 8 s"; a 320 px o texto pode quebrar. Se ainda confundir ou quebrar, rever a proporção (hoje 34/66; 40/60 foi considerado e deixado de lado) e o layout.
- [ ] **Botão de troca rápida no Metrônomo (#333): ver no aparelho.** Sem fone, o toque no círculo de gravar desligado faz o botão piscar e ele leva ao Gravador.
- [ ] **Numeração das oitavas.** O app usa a notação científica (Dó central = Dó4, Lá 440 Hz = Lá4); o responsável e o irmão dele, trompetistas em Si♭, dizem Lá3. Decidido manter Lá4 por coerência com as notas recentes e o seletor de oitava. Fica a ideia de um ajuste "numeração das oitavas" em Ajustes (Lá3 ou Lá4).
- [x] **Mensagens removidas da tela e mantidas para leitor de tela** (#327, #328): decidido na I-43 (2026-12-06) que nenhuma volta atrás de um ⓘ; seguem só para o leitor de tela.
- [ ] **Ícone da notificação (#323): melhorias sugeridas e não registradas.** A silhueta pequena precisa ser monocromática (o sistema a tinge); a imagem grande pode ser colorida. Rever o desenho em tamanhos pequenos e em temas diferentes.
- [ ] **CHANGELOG da 0.3.10 e anteriores sem a lista de commits.** O responsável disse "antes disso não precisa"; fica registrado como escolha, e `python3 tools/mudancas.py --historico` preenche se mudar de ideia.
- [ ] **Arquivos do ícone de launcher do template do Android sem uso.** O ícone de verdade é colorido, adaptativo, com camada monocromática; os arquivos do template são sobras. O responsável pediu para não mexer; só registrar que existem.
- [x] **Release 0.3.17-rc18 no ar.** O `v0.3.18-rc19` saiu em 2026-12-01 (`gh api` em `releases/tags/v0.3.18-rc19`), e hoje o último é o `v0.3.29-rc29`. Eram a falta do `v0.3.18-rc19` com o fix da contagem do Afinador (#337) e o que vier junto.
- [x] **Partituras por instrumento (I-53), pacotes e app** (conferido em 2026-12-02: `gh release list` em `biblioteca-musical-pacotes` mostra as 6 tags `partituras-*` abaixo, e o app com manifesto de 7 pacotes e escolha do tom saiu no rc19, PR #341, segundo `apk-de-teste.md`). Os pacotes de Si♭, Lá, Mi♭ (2s) e Fá estão **publicados** em `biblioteca-musical-pacotes` (tags `partituras-sib-b31cec3e`, `partituras-la-e462f089`, `partituras-mib-2s-8e129ea7` e `partituras-fa-295e1430`); **Ré** (`partituras-re-fefb918c`) e **Sol** (`partituras-sol-c2fe6100`) também. O app (manifesto com 7 pacotes, Rust por tom, lista em Ajustes e escolha do tom) vem na PR da branch `feat/partituras-por-tom`. Ver [`archive/ideia-partituras-por-instrumento.md`](archive/ideia-partituras-por-instrumento.md). Sobra a limpar: a pasta `partituras/<tom>.novo` órfã (app morto no meio da primeira instalação de um tom) só some ao reinstalar/remover o tom; varrer em `carregar_instalado` segurando a trava do conteúdo. 
- [ ] **I-53, o que sobra:** a pasta `partituras/<tom>.novo` órfã (ver acima) e **conferir a autorização do Enéias para os tons novos** (nota "Pendente" em `licencas-de-terceiros.md`). **(depende do responsável)**

## 12. O que ficou aberto das fases 1 e 2 (consolidado em 2026-12-02)

Os roadmaps das fases 1 e 2 foram arquivados ([`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md), [`archive/roadmap-fase-2.md`](archive/roadmap-fase-2.md)); o que já foi feito está em [`roadmap-implementadas.md`](roadmap-implementadas.md). Aqui só entra o que continua aberto, sem repetir o que as seções acima já cobrem. Itens que os textos antigos davam como abertos mas **já estão feitos** (autorização do transcritor, chave de assinatura própria, hospedagem dos sons e do pacote no repositório público `biblioteca-musical-pacotes`, ícone adaptativo com camada monocromática, "ver o ícone no emulador") ficaram de fora.

**Testes com pessoas e no aparelho**
- [ ] **Aplicar o roteiro de teste de uso** (`docs/teste-de-uso.md`) com 3 a 5 músicos, com o APK de teste, e corrigir o que dois ou mais repetirem (bloqueios primeiro). **(depende do responsável)** Os testadores do teste fechado do Play e o do Redmi 12C são o começo disso.
- [ ] **Auditoria no aparelho:** o que a auditoria só pôde provar com Android (serviço, WebView, CSP) está nos itens "MANUAL" de `docs/auditoria/rodada-202611/00-plano-de-ajustes.md`; o roteiro V1 a V16 deve passar num aparelho real.
- [ ] **Áudio com a tela apagada:** validar num aparelho antes de prometer (a seção 7 tem o teste longo do I-22).
- [ ] **Acessibilidade:** teste com TalkBack (a árvore lida por `uiautomator` sem TalkBack não serve para auditar) e **fonte ampliada** (Configurações → Acessibilidade → Tamanho da fonte) sem cortes ou sobreposições.
- [ ] **Idiomas da direita para a esquerda (RTL):** não tratado. Ao incluir um, trocar margens e alinhamentos fixos por propriedades lógicas e testar o espelhamento.
- [ ] **Diagnóstico de som:** calibrar os limiares num aparelho real (volume 0, 30% e 100%, caixinha tampada, com fone). O primeiro teste (Motorola edge 30 pro) já achou um erro, corrigido na 0.3.28.

**Som**
- [ ] **Flugelhorn e bombardino gravados:** nenhum banco livre os tem (General MIDI não inclui os dois); hoje são só sintetizados, por mistura de instrumentos medidos, aprovada de ouvido pelo responsável.
- [ ] Conferir **na documentação oficial** do Android o que o sistema oferece de MIDI (a pesquisa da I-07 usou só buscas e código-fonte do AOSP).
- [ ] Os timbres sintetizados de metais e palhetas (I-15) **ainda precisam ser ouvidos** pelo responsável (prévias em `tools/previas-timbres.mjs`).

**Conteúdo e direitos**
- [ ] Converter os 480 hinos (e decidir sobre os coros 1 a 6, hoje ignorados pelo conversor); Hinários 1 a 4: nenhuma fonte encontrada.
- [ ] Revisar com arquivo real o que só foi testado com partituras fictícias: ligaduras, repetições, quiálteras, finais diferentes do hino 457.
- [ ] Letras com erros da partitura: o arquivo de correções existe (I-05, [`correcoes-da-letra.md`](correcoes-da-letra.md)); falta escrevê-lo para os hinos reais, conforme os defeitos aparecem.
- [ ] **Direitos das letras, das músicas e da edição do hinário:** a autorização do transcritor está registrada, mas faltam os dos titulares das letras e músicas e da edição, antes de uma distribuição aberta. O pacote de exemplo (domínio público) não tem esse problema. Também pesa na decisão do iOS (ver abaixo).

**Plataformas**
- [ ] **iOS ou PWA:** decisão em andamento. A primeira etapa (Fase A: compilar no simulador do CI sem assinatura, `.github/workflows/ios-pr.yml`) está **mesclada** (PR #385, 2026-12-02); o projeto Xcode gerado agora é **versionado em `src-tauri/gen/apple`** (`project.yml`, `Info.plist`, entitlements, `Sources/`, `Assets.xcassets`, `Podfile`, o `.xcodeproj` e `ExportOptions.plist`; o `.gitignore` da pasta deixa de fora `build/`, `Externals/` com a `libapp.a` de ~450 MB, `Pods/`, `assets/`, `xcuserdata/` e chaves de assinatura) e o `tauri ios init` só roda se a pasta faltar. A versão (`CFBundleShortVersionString` e `CFBundleVersion`) fica no `project.yml` e no `Info.plist` gerados e é subida pelo `tools/bump.py`; o `ios-pr.yml` avisa se o build reescrever algum arquivo versionado. Falta o build assinado (TestFlight); o plano completo e a revisão ainda estão fora do repositório. Instalar em iPhone, TestFlight e App Store exigem a conta Apple Developer (~US$ 99/ano). Perguntas abertas: conta Apple, iPhone para testar e autorização de direitos.

**Ideias deixadas de fora (sem prazo)**
- [ ] Favoritos e histórico (D4, opcional, conforme o retorno dos testes).
- [ ] Editar notas dentro do app (hoje: editar o `hinario.json` e importar de novo).
- [ ] Decisão visual: ver o dourado da identidade no emulador e no aparelho.


## 13. Em andamento ao fim da sessão de 2026-12-04 (fila combinada)

Ordem combinada com o responsável; **bump, PR, mescla e tag do rc33 estão liberados para depois dos itens 1 e 2** (tratamento padrão em tudo; versão por `tools/bump.py 0.3.33 --aplicar`).

- [x] **1. Afinador com a numeração Yamaha** (**feito**, #488, no rc33): o texto "Tocando Lá…" (só para leitor de tela) tinha o `4` fixo; passa a usar `nomeLa`, que segue a numeração escolhida. O e2e novo (`tests/e2e/karaoke.mjs`) confere o texto de estado do Lá com a numeração Yamaha.
- [x] **2. Caixinha do meio do medidor (extensão da I-50)** (**feito**; o responsável confirmou os **1,8 rem** em 2026-12-05): a faixa "afinado" ocupa 20% da trilha (±5 cents em ±0,2) com 1,8 rem de altura (120% da bola de 1,5 rem) e há uma linha central na altura da trilha (2,5 rem); `posicaoNaTrilha` ficou linear por partes (`FAIXA_VISUAL`) e `tests/afinador.test.ts` foi ajustado. As cores e zonas da I-50 seguem em PR separado. **Conferir no celular com o instrumento** (a escala dobra o movimento da bola dentro da faixa; ver a pergunta do joelho com vibrato na I-50).
- [x] **3. LEVE-05b** (smplr e fflate sob demanda): **feito** (#493), foi no rc34 (ver I-62 em `roadmap-ideas.md`).
- [x] **4. rc33** (**feito**: #489, tag `v0.3.33-rc33`, release conferido, linha em `apk-de-teste.md` no #490): bump, PR, CI verde nos 4 checks, tag anotada `v0.3.33-rc33`, conferir o release baixando (SHA256SUMS, versionName, apksigner) e linha em `apk-de-teste.md`.
- [ ] Hino 453 ("depois voltamos nesse caso"): aguarda parte, modo, instrumento e versão.

## 14. Pendências ao fim da sessão de 2026-12-05

- [x] **Gravador na aba Ouvir** (**feito**, #495): sem a faixa "Gravando · Parar" na aba Ouvir do hino (ela segue nas abas Letra e Partitura); o Parar do hino passa a parar música e gravação juntas (`emCurso.pararPorFora`, com a trava do Gravar e o cancelamento do pedido de microfone que esperava); o botão de gravar para só a gravação.
- [x] **Português dos títulos 28/34 e "cêu"** (**feito**, #496, hinário `b9921ba9` no manifesto): "ceú"/"ceús" nos títulos 28 e 34, "cêu" nos hinos 394, 400, 465 e 467, "Invencivel" (31) e "Benaventurança" (26). Só chega ao aparelho no próximo APK.
- [x] **Português, grupo B** (**feito**, hinário `64bef9b8` no manifesto): palavras coladas ou partidas dos hinos 31, 37, 43, 44, 45, 46, 59, 86, 90, 98, 107, 116, 237, 251, 313, 372, 433, 440 e 441, com as respostas do responsável (inclusive as estrofes completas dos hinos 372, 440, 237 e 46, conferidas palavra por palavra). No 372 a estrofe 1 ficou "Fundamento É Jesus, / Alicerce sem par;" e "para a vida"; no 440 a correção é só na estrofe 2. Em 237 "Porque" virou "Por que". Não aplicado (pontuação e maiúsculas): 237 estrofe 2 "é esse amor" → "É esse amor" e 46 estrofe 1 "É Deus, que tudo criou" → "É Deus que tudo criou". As outras diferenças das estrofes que ele colou estão no item seguinte.
- [ ] **Diferenças das estrofes coladas, ainda NÃO aplicadas (o responsável confirma; "nos favor" → "nos lavou" no 37 e "mino vança" → "reino avança" no 44 já foram corrigidos no `80e07f26`):** 313 coro "Arrebatado aos céus" → "Arrebatados aos céus"; 31 estrofe 1 "nós temos," → "nós temos." e estrofe 2 "Rei da glória," → "Rei da glória;" e estrofe 3 "palavra" → "Palavra", "por nos exaltada" → "por nós exaltada", "Pois é nosso reino" → "Pois é nosso o reino"; 37 estrofe 2 "N'Ele confiemos esperemos" → "confiemos e esperemos", estrofe 3 "libertou," → "libertou;", "Sobre -a cruz" → "Sobre a cruz"; 86 estrofe 1 "assim sempre serás" → "assim, sempre serás"; 116 estrofe 3 "dar Te" → "dar-Te" e "provêm?!" → "provém?!", estrofe 4 "No me" → "Nome".
- [x] **Português, grupo C** (**feito**, hinário `957980c0` no manifesto): 16 palavras quebradas ou erradas dos hinos 17, 36, 62, 74, 151, 154, 187, 192, 202, 311, 325, 333, 341, 399, 411 e 473 corrigidas com as estrofes que o responsável mandou (conferidas palavra por palavra). O 429 já estava certo.
- [ ] **Diferenças que sobraram entre as estrofes do grupo C e o hinário, NÃO aplicadas (o responsável confirma; só sobrou maiúscula de começo de linha, pontuação e "a fim"/"afim"; as palavras faltando ou partidas dos hinos 36, 74, 311 e 411 foram corrigidas no hinário `80e07f26`):** 192 [1] "Seus." → "Seus" | [Coro] "Rei" → "Rei." | [3] "a fim" → "afim"; 74 [1] "ensinou" → "Ensinou"; "a" → "A"; "consumiram" → "Consumiram"; "portanto," → "Portanto," | [2] "mas" → "Mas"; "veio" → "Veio"; "sufocada," → "Sufocada,"; "portanto," → "Portanto," | [3] "outra" → "Outra"; "cem" → "Cem"; "que" → "Que"; "que" → "Que"; 151 [1] "não" → "Não"; "invocares," → "invocares" | [2] "em" → "Em"; "andarás" → "Andarás" | [3] "invocares" → "Invocares"; 341 [1] "eterno," → "eterno"; 333 [1] "seu." → "Seu." | [2] "Ele" → "Ele,"; 325 [Coro] "findará." → "findará" | [3] "Deus que" → "Deus, Que"; 154 [Coro] "nas" → "Nas"; 17 [Coro] "Vem," → "Vem"; "com" → "Com" | [2] "Forte" → "forte"; 62 [1] "imenso" → "Imenso"; "a fim" → "Afim" | [2] "me" → "Me"; "oh! vem" → "Oh! Vem" | [3] "do" → "Do"; "atende" → "Atende" | [4] "espero" → "Espero"; "amor," → "amor;"; 411 [3] "eu" → "Eu"; 187 [Coro] "não" → "Não" | [3] "fala," → "fala"; 311 [3] +"é".
- [x] **Português, grupo D** (feito no hinário `309ef6c5`, 2026-12-05): sílabas soltas (49, 103, 321, 38, 53, 56, 251, 248) e grafia **"bem-aventurado"** (com hífen, decisão do responsável) em todo o hinário. Não aplicado: "Cheguemo" do 164 (é "Cheguemo-nos", ficou como está) e o apóstrofo curvo do 251 (o hinário todo usa o reto). Diferenças de pontuação e maiúscula das estrofes coladas (49, 103, 38, 53, 56, 251, 248) seguem fora, como combinado.
- [x] **Coros de 4 linhas para 2 linhas (feito, hinário `216d175c` no manifesto; confirmado pelo responsável):** hinos 4, 68, 134, 178, 264, 265, 317, 322, 383, 386, 404, 426, 427 e 479. Os de 1, 3 e 5 linhas (17, 145, 175, 263) foram resolvidos depois (ver "Coros que sobraram" abaixo). **Decisão fechada (2026-12-05, do responsável): o coro do 445 fica como está; não perguntar de novo nem listar como pendência.** Chega ao usuário no próximo APK.
- [x] **Numeração dos compassos na partitura** (**feito**, #498 e pacotes dos 7 tons no manifesto): em 290 hinos a anacruse saía como compasso 1 e todo número impresso ficava +1 (Si♭ 333: 3, 5, 8 em vez de 2, 4, 7). A anacruse agora é o compasso 0 e os 7 pacotes foram regerados e publicados (ver `pacote-de-partituras.md`). Vai ao usuário no próximo APK.
- [ ] **Nota extra do Tenor no som (hino 453, a revisar; o responsável não tem certeza do problema):** a partitura e a letra estão certas, só o som toca uma nota a mais no Tenor. Dados: Tenor e Baixo têm o mesmo ritmo (85 notas cada); o Tenor reataca a mesma nota onde o Baixo muda, e no `.mscx` só há ligadura (`Tie`) nos compassos 6, 11 e 21. Hipótese: na partitura impressa há ligadura nesses pontos e o conversor não a conhece. Há uma lista de 85 hinos suspeitos (Tenor é a única voz que repete a nota; falsos alarmes prováveis), por exemplo 333, 127, 84, 85, 429, 324, 340. Conserto provável: emenda explícita por hino, citando compasso e tempo pela numeração da partitura (por isso a numeração vem antes). Rever o problema com o responsável antes de mexer.
- [x] **Bump e tag do rc35, rc36 e rc37** (feitos; a rc37 com o hinário `24d768fa`, pela primeira vez via `tools/release.py`; rc36 com o hinário `309ef6c5`, o `.ipa` anexado à mão depois de uma falha de rede no job do iOS).
- [ ] **LEVE-04/01b/06/09/11/12** dependem de medição no Redmi 12C ([`medicoes-redmi-12c.md`](medicoes-redmi-12c.md)); **LEVE-08: decidido em 2026-12-05, só sugerir** (a pessoa liga se quiser; ver a linha do LEVE-08 na I-62 em `roadmap-ideas.md`); falta implementar, depois de medir no Redmi 12C.
- [x] **Decidido (2026-12-05): as partituras NÃO mostram o "1"** na linha do primeiro compasso (o Verovio não imprime o "1" e o responsável não precisa dele): fica como está.
- [ ] **Pontuação e maiúscula das estrofes coladas (grupos B, C e D): aplicar na rc38** (não entrou na rc37) (decidido pelo responsável em 2026-12-05; só pontuação, maiúscula de começo de linha e aspas, não troca de palavra nem o apóstrofo reto de "minh'alma", nem o "as" a mais do bloco do 56).
- [x] **Coros que sobraram:** 145, 17, 175 e 263 aplicados como o responsável aprovou (hinário `24d768fa`, publicado na rc37); o 445 fica como estava (decidido em 2026-12-05).
