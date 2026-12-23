# Implementado (índice)

O que já foi **entregue** fica dividido em quatro arquivos em [`implementadas/`](implementadas/), para nenhum ficar gigante:

| Arquivo | O que tem |
|---|---|
| [`implementadas/ideias.md`](implementadas/ideias.md) | O sumário das ideias `I-NN` concluídas (o que cada uma virou e onde está no código, nos testes e nas PRs) e as pendências delas que já foram resolvidas. O texto original completo está em [`archive/ideias-implementadas.md`](archive/ideias-implementadas.md). |
| [`implementadas/operacao.md`](implementadas/operacao.md) | Publicação no GitHub, CI/CD, revisão de código, testes, rotina de operação e Google Play/site. |
| [`implementadas/releases.md`](implementadas/releases.md) | O histórico de bump e tag de cada pré-lançamento (`-rcN`). |
| [`implementadas/hinario.md`](implementadas/hinario.md) | Correções de conteúdo já aplicadas (português, coros, numeração dos compassos) e decisões fechadas do hinário e das partituras. |

**Onde cada coisa entra** (ver também `CONTRIBUTING.md`):
- Ideia concluída: sai de [`roadmap-ideas.md`](roadmap-ideas.md), ganha um bloco em `implementadas/ideias.md` e o texto completo vai para `archive/ideias-implementadas.md`.
- Item feito de [`roadmap-pendencias.md`](roadmap-pendencias.md): sai de lá e vai para o arquivo certo acima. Em `roadmap-pendencias.md` ficam só os `[ ]`.
- O que ficou pendente dentro de uma ideia (ver no aparelho, decisão do responsável) vai para a seção 7 de `roadmap-pendencias.md`.

## Resumo com datas

**Tudo o que foi feito entra aqui, em uma linha, com a data** (AAAA-MM-DD: a data em que foi mesclado ou concluído, tirada da PR, do commit ou da tag; se não der para saber, escreva `sem data registrada`). O detalhe de cada item está no arquivo de `implementadas/` ao qual a linha aponta. Dentro de cada tabela, as linhas ficam em ordem de data.

### Ideias ([`implementadas/ideias.md`](implementadas/ideias.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-14 | I-01: tocar o hino com a passada do final | commit `380f5dc` (`src/lib/vezes.ts`) |
| 2026-11-14 | I-05: arquivo de correções para a letra | commit `012553d` e [`correcoes-da-letra.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/correcoes-da-letra.md) |
| 2026-11-14 | I-06: modo de baixa visão (preto sobre amarelo bem claro) | commit `aed267d` (`tools/contraste.py`) |
| 2026-11-14 | I-09: mostrar em que parte do hino se está | commit `4ac549c` (`src/lib/Player.svelte`) |
| 2026-11-14 | I-10: trocar instrumento, andamento e tom na pausa | commit `f4aaf89` (`src/lib/reproducao.svelte.ts`) |
| 2026-11-14 | I-11: ícones em SVG local | commit `08e719a` (`src/lib/Icone.svelte`) |
| 2026-11-14 | I-12 (fase A): karaokê na letra | commit `43b97d0` (`src/lib/karaoke.ts`) |
| 2026-11-15 | I-02 e I-14: estilos de cor Pergaminho e Marinho e ouro | PR #4 |
| 2026-11-15 | I-07: sons de instrumentos mais realistas (pacote opcional) | PRs #10, #11 e #16 |
| 2026-11-15 | I-15: timbres sintetizados mais parecidos | PRs #2, #6 e #7 |
| 2026-11-16 | I-04: tamanho e alinhamento da letra | PR #18 |
| 2026-11-16 | I-08: partitura no hino (aba Partitura e pacotes de partituras) | commit `18a0f05` (`tools/gerar-partituras.py`) |
| 2026-11-16 | I-21: slider do miniplayer em cima | PR #27 |
| 2026-11-17 | I-12 (fase B): karaokê na partitura, o compasso que toca | PRs #52 e #54 |
| 2026-11-17 | I-13: Afinador, etapa 1 (dar o tom) | PRs #66 e #67 |
| 2026-11-17 | I-22: continuar tocando com a tela bloqueada | PR #68 |
| 2026-11-17 | I-24: ajustes em cartões, com o cartão Conteúdo | commit `5d7e1c6` (`src/lib/Cartao.svelte`) |
| 2026-11-17 | I-28: abas na tela inicial (Hinos, Afinador, Gravador) | commit `630d23a` (`src/lib/Abas.svelte`) |
| 2026-11-19 | I-03: gravador de áudio para estudo e envio | PR #77 e seguintes |
| 2026-11-19 | I-26: karaokê na partitura por nota | PRs #82, #86 e #88 a #95 |
| 2026-11-20 | I-19: organizar como os hinos aparecem na letra | PRs #92 e #96 |
| 2026-11-20 | I-20: metrônomo embutido | PRs #103 a #112 |
| 2026-11-22 | Envio da gravação em Ogg/Opus | PR #133 |
| 2026-11-22 | Saída de áudio e buffer (Ajustes) | PRs #127 e #139 |
| 2026-11-22 | Pacotes com o SHA-256 no nome e barra única | PRs #135 e #137 |
| 2026-11-22 | Tela ligada no hino e aviso "Concordo" | PRs #129 e #131 |
| 2026-11-22 | I-34: distribuição pelo GitHub (release por tag e pacotes em Releases) | PRs #135, #156, #158 e #163 |
| 2026-11-24 | I-07: sons gravados hospedados num GitHub Release (antes, só o servidor do responsável) | [I-07](implementadas/ideias.md), PR #156 |
| 2026-11-24 | I-17: lembrar o último hino e marcá-lo na lista | commit `4f90588` (`src/lib/ultimoHino.svelte.ts`) |
| 2026-11-24 | I-31: servir hinário e partituras pelo GitHub | PRs #156, #158 e #163 |
| 2026-11-24 | I-33: negrito para o coro e o final | commit `4f90588` |
| 2026-11-25 | I-32 e I-35: Afinador que ouve e diz a nota | PRs #172, #180 e #188 |
| 2026-11-25 | I-37: busca inteligente | PR #177 |
| 2026-11-25 | I-38: gravar com contexto | PRs #180 e #233 |
| 2026-11-25 | I-39: organizar muitas gravações | PRs #184 e #186 (e a do lote) |
| 2026-11-25 | I-41: suavizar o "Qual nota é essa?" | PR #186 |
| 2026-11-26 | I-29: filtro de ruído no Gravador | PRs #189 e #193 |
| 2026-11-28 | I-47: controles de mídia na notificação (etapa 1) | PR #300 |
| 2026-11-28 | I-49: troca rápida entre o hino e o Gravador | PRs #304, #305, #307 e #308 |
| 2026-11-29 | I-22: `MediaSession` (controles de mídia fora do app) já no código; primeiro commit com `MediaSessionCompat` (ícone da notificação, #323); depois #517 (I-47) | [I-22](implementadas/ideias.md) |
| 2026-12-01 | I-53 e I-54: partituras por instrumento, escolha múltipla e aviso de atualização | PRs #341 e #344 |
| 2026-12-01 | I-55: site em bibliotecamusical.app | PR #366 (Sobre) e repositório `biblioteca-musical-landingpage` |
| 2026-12-03 | I-48: registrar o filtro de ruído que valeu na gravação | PR #465 |
| 2026-12-03 | I-56: rolagem proativa da partitura no karaokê | PRs #401 e #426 |
| 2026-12-03 | I-57: diagnóstico de som, segunda etapa com um trecho do soprano | PR #406 |
| 2026-12-03 | I-58: diagnóstico de som, fase 2 (o app grava a si mesmo) | PR #460 |
| 2026-12-06 | I-25: verificar atualização dos pacotes ao abrir o app | PR #519 |
| 2026-12-06 | I-27: tela de versão com o estado do APK instalado | PR #516 |
| 2026-12-06 | I-40: player próprio para as gravações no miniplayer | PR #521 |
| 2026-12-06 | I-42: `tools/release.py` (bump e RC por linha de comando) | PR #518 |
| 2026-12-06 | I-43: explicações atrás do ⓘ no Gravador e no Afinador | PR #526 |
| 2026-12-06 | I-46: créditos do pacote de exemplo em Ajustes | PR #525 |
| 2026-12-06 | I-50: faixa "afinado" maior e com cor por proximidade | PR #524 |
| 2026-12-07 | I-18: pular uma parte inteira no miniplayer e no player (conferida no aparelho em 2026-12-08) | [I-18](implementadas/ideias.md), PR #619 |
| 2026-12-07 | I-16: repetir um trecho em laço, motor e tela (conferida no aparelho em 2026-12-08) | [I-16](implementadas/ideias.md), PRs #618, #620 e #623 |
| 2026-12-07 | I-45: partituras do exemplo comprimidas no binário (APK universal ~1,3 MiB menor) | [I-45](implementadas/ideias.md), PR #625 |
| 2026-12-07 | I-51: intensidade interna dos filtros de ruído, escala 1 a 12 na compilação (conferida no aparelho em 2026-12-08) | [I-51](implementadas/ideias.md), PR #626 |
| 2026-12-07 | I-65: Ajustes com um assunto por cartão (11 cartões; conferida no aparelho em 2026-12-08) | [I-65](implementadas/ideias.md), PR #627 |
| 2026-12-08 | I-52: Python de `tools/` revisado com o Tezcat (0 FAIL e 0 WARN no strict, duplicação de ~425 para ~197 linhas) | [I-52](implementadas/ideias.md), PRs #615 a #635 |
| 2026-12-08 | I-67: "Só a minha voz", atalho no player para destacar uma voz (as outras a 25%) ou tirá-la, lembrado por hino (até 200) | [I-67](implementadas/ideias.md), PR #637 |
| 2026-12-17 | I-69: qualidade do som em 4 níveis (16, 24, 32 kHz e a taxa do aparelho), com Leve como padrão; botões só com a taxa e ajuda atrás do ⓘ (o padrão ainda sem medição no aparelho) | [I-69](implementadas/ideias.md), PRs #656 e #659 |
| 2026-12-17 | I-70: CI/CD mais rápido (`setup-node` sem cache do npm: App 10,2 para 3,4 min, Leitor 10,8 para 5,5, Karaokê 12,4 para 6,9), iOS hospedado só com `IOS_HOSPEDADO` nas PRs, portas livres no e2e (em parte; o resto em `roadmap-pendencias.md`) | [I-70](implementadas/ideias.md), PRs #663, #665, #670, #671 e #672 |
| 2026-12-17 | I-66: laço com velocidade progressiva ("Acelerar") | [I-66](implementadas/ideias.md), PR #673 |
| 2026-12-17 | I-61: afinador com o instrumento em qualquer das 12 tonalidades | [I-61](implementadas/ideias.md), PR #674 |

### Operação e infraestrutura ([`implementadas/operacao.md`](implementadas/operacao.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-14 | Repositório público criado no GitHub | https://github.com/HyakoV3/biblioteca-musical |
| 2026-11-15 | Limpeza do Rust (`cargo fmt`, clippy) e verificações no CI | [operacao.md](implementadas/operacao.md#cicd-github-actions) |
| 2026-11-23 | Proteções da `main`, secret scanning, `CONTRIBUTING.md` e `SECURITY.md` | [operacao.md](implementadas/operacao.md#publicação-no-github) |
| 2026-11-24 | Dependabot (npm, cargo, Actions e Gradle) e workflow de release escrito (tag `v*` gera APK, AAB e GitHub Release) | [operacao.md](implementadas/operacao.md#cicd-github-actions) |
| 2026-11-26 | Store de reprodução testado no Vitest (runes compiladas pelo plugin do Svelte) | [operacao.md](implementadas/operacao.md), PR #202 |
| 2026-11-26 | Android nas PRs (`android-pr.yml`) | [operacao.md](implementadas/operacao.md#cicd-github-actions) |
| 2026-11-27 | Modelos de issue e PR e `CODEOWNERS` (PR #228); configurações do repositório ligadas por `gh`; release ligado até a `v0.3.9-rc10`; testes do app no repositório (690 testes na época) | PR #228 e [operacao.md](implementadas/operacao.md) |
| 2026-11-30 | Domínio `bibliotecamusical.app` decidido | [operacao.md](implementadas/operacao.md#google-play-domínio-e-site) |
| 2026-12-01 | ID do app trocado para `app.bibliotecamusical` | PR #360 e [operacao.md](implementadas/operacao.md#google-play-domínio-e-site) |
| 2026-12-02 | Página de download do APK no site (seção "Baixar" e `/baixar/github`; I-55) | [operacao.md](implementadas/operacao.md) |
| 2026-12-02 | Landing page e política de privacidade no ar em `bibliotecamusical.app`; conferência dos segredos e da revisão de código (vandame-bot) | [operacao.md](implementadas/operacao.md#google-play-domínio-e-site) |
| 2026-12-03 | iOS: `.ipa` de aparelho sem assinatura no CI e no release (antes, 2026-12-02, build no simulador e, 2026-12-03, projeto Xcode versionado) | [operacao.md](implementadas/operacao.md) (PRs #385, #404, #457, #458) |
| 2026-12-04 | README e descrição do repositório de pacotes corrigidos (sem o servidor próprio; I-31/I-34) | [operacao.md](implementadas/operacao.md) |
| 2026-12-04 | Anel do último hino e anel de foco da lista deixam de ser cortados (#482, no app desde o rc33) | [operacao.md](implementadas/operacao.md) |
| 2026-12-06 | Snap do Android Studio removido (o Toolbox ficou só com a instalação própria) | [operacao.md](implementadas/operacao.md) |
| 2026-12-06 | Worktrees e branches dos agentes removidos (47 worktrees, 4,6 GB; 102 branches); repositório só com a `main` | [operacao.md](implementadas/operacao.md) |
| 2026-12-06 | Pedido do vandame com os pontos do projeto (rede e integridade, acessibilidade, `rem` e 3 línguas, dados de terceiros, refatoração) | [operacao.md](implementadas/operacao.md), PR #584 |
| 2026-12-06 | Guarda de tamanho do zip nos manifestos (`LIMITE_ZIP`) e `achar_musescore` com lista e Windows | [operacao.md](implementadas/operacao.md), PR #577 |
| 2026-12-07 | Tezcat: `tezcat-baseline.json` vazio (0 avisos; a catraca exige zero) depois das rodadas #579 a #611 | [operacao.md](implementadas/operacao.md), PR #613 |
| 2026-12-07 | Duplicações tiradas em 5 lotes (~425 para ~197 linhas no strict): `armazenamento.ts` e `preferenciaLembrada.svelte.ts`, `aCadaQuadro.ts`, `consultaDeMidia.svelte.ts`, `opcoesSegmentadas.ts`, `tools/apoio_testes.py` | [operacao.md](implementadas/operacao.md), PRs #630 a #634 |
| sem data registrada | App novo criado na Play Console com `app.bibliotecamusical` (rc23 em teste fechado; rc37 ao vivo) | [operacao.md](implementadas/operacao.md) |

### Releases ([`implementadas/releases.md`](implementadas/releases.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-30 | Tag `v0.3.17-rc18` | [releases.md](implementadas/releases.md) |
| 2026-12-01 | Tag `v0.3.18-rc19` (fix da contagem do Afinador, #337) | [releases.md](implementadas/releases.md) |
| 2026-12-02 | Tag `v0.3.29-rc29` | [releases.md](implementadas/releases.md) |
| 2026-12-04 | Tag `v0.3.33-rc33` (PR #489; linha em `apk-de-teste.md` no #490) | [releases.md](implementadas/releases.md) |
| 2026-12-05 | Tags `v0.3.35-rc35` e `v0.3.36-rc36` (hinário `309ef6c5`) | [releases.md](implementadas/releases.md) |
| 2026-12-06 | Tags `v0.3.37-rc37` (hinário `24d768fa`, primeira via `tools/release.py`), `v0.3.38-rc38` (bump #551) e `v0.3.39-rc39` (bump #569) | [releases.md](implementadas/releases.md) |
| 2026-12-07 | Tags `v0.3.40-rc40` (bump #612), `v0.3.41-rc41` (bump #622) e `v0.3.42-rc42` (bump #635), sem hinário novo | [releases.md](implementadas/releases.md) |

### Hinário e partituras ([`implementadas/hinario.md`](implementadas/hinario.md))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-20 | Os 480 hinos do Dó convertidos, com o pacote de partituras 004 | [hinario.md](implementadas/hinario.md) (PR #86) |
| 2026-12-01 | Partituras por instrumento (I-53): app com 7 pacotes e escolha do tom (pacotes publicados em `biblioteca-musical-pacotes`) | PR #341 e [hinario.md](implementadas/hinario.md) |
| 2026-12-05 | Português dos títulos 28 e 34 e "cêu" (hinário `b9921ba9`) | PR #496 |
| 2026-12-05 | Numeração dos compassos: anacruse vira o compasso 0 e os 7 pacotes foram regerados | PR #498 |
| 2026-12-05 | Coros de 4 linhas para 2 linhas (hinário `216d175c`); decisão: o coro do 445 fica como está | PR #500 |
| 2026-12-05 | Português, grupo B (palavras coladas ou partidas) | PR #502 |
| 2026-12-05 | Português, grupo C (16 palavras quebradas ou erradas) | PR #505 |
| 2026-12-05 | Português, grupo D e grafia "bem-aventurado" (hinário `309ef6c5`) | PR #509 |
| 2026-12-05 | Decisão: as partituras NÃO mostram o "1" no primeiro compasso | [hinario.md](implementadas/hinario.md) |
| 2026-12-06 | Coros dos hinos 145, 17, 175 e 263 em menos linhas (hinário `24d768fa`) | PR #514 |

### Documentos arquivados ([`archive/`](archive/))

| Data | O que foi feito | Onde |
|---|---|---|
| 2026-11-16 | Texto completo das ideias I-NN concluídas (movido sem alterações do roadmap de ideias) | [archive/ideias-implementadas.md](archive/ideias-implementadas.md) |
| 2026-11-21 | Roadmap do e2e do karaokê (levantamento das falhas do CI) arquivado: histórico de 21/11, os itens 1 a 3 já aplicados; a oscilação do e2e do Gravador segue em Pendências | [archive/roadmap-e2e-karaoke.md](archive/roadmap-e2e-karaoke.md) |
| 2026-11-29 | Ideia dos textos do Tocar/Gravar e do círculo de gravar no Metrônomo arquivada: feita nas PRs #315 e #316, decisões fechadas | [archive/ideia-tocar-e-gravar.md](archive/ideia-tocar-e-gravar.md) |
| 2026-12-02 | Handoff do release no GitHub arquivado: o workflow de release já roda aqui (I-34 dada por implementada) | [archive/handoff-release-github.md](archive/handoff-release-github.md) |
| 2026-12-02 | Roadmaps das fases 1 e 2 arquivados (PR #388); o que seguia aberto foi para a seção 12 de Pendências | [archive/roadmap-uxui-inicial.md](archive/roadmap-uxui-inicial.md) e [archive/roadmap-fase-2.md](archive/roadmap-fase-2.md) |
| 2026-12-03 | Catálogo de violações do Tezcat arquivado: o próprio texto o marca como histórico (0 FAIL desde 2026-12-03) | [archive/tezcat-violacoes.md](archive/tezcat-violacoes.md) |
| 2026-12-05 | Ideia I-39 (organizar muitas gravações) arquivada: implementada nas PRs 1 a 3 (#520 fechou a 3) | [archive/ideia-organizar-gravacoes.md](archive/ideia-organizar-gravacoes.md) |
| 2026-12-05 | Ideia I-40 (player próprio das gravações) arquivada: implementada na v1 (PR #521) | [archive/ideia-player-das-gravacoes.md](archive/ideia-player-das-gravacoes.md) |
| 2026-12-06 | Ideias I-37 (busca inteligente), I-38 (gravar com contexto), I-41 (suavizar o afinador), I-32/I-35 (detectar a nota tocada), I-53 (partituras por instrumento) e o envio em Ogg/Opus arquivadas (PR #515) | [archive/](archive/) (`ideia-busca-inteligente.md`, `ideia-gravacao-com-contexto.md`, `ideia-suavizar-afinador.md`, `ideia-detectar-nota-tocada.md`, `ideia-partituras-por-instrumento.md`, `ideia-enviar-audio-por-app.md`) |

