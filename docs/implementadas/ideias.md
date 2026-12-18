# Ideias implementadas (sumário)

Um dos quatro arquivos de [`../roadmap-implementadas.md`](../roadmap-implementadas.md) (o índice).

Este arquivo é um **sumário**: diz o que cada ideia concluída virou e **aponta para os arquivos onde o implementado está
descrito** (documentos, código, testes e PRs). Ele não repete esses detalhes.

- O **texto original** de cada ideia (pedido, perguntas, decisões, o que se descobriu) está em
  [`ideias-implementadas.md`](../archive/ideias-implementadas.md), movido sem alterações em 2026-11-16.
- O que **ficou pendente** dentro de cada ideia (ver no celular, perguntas que dependem do responsável) está na seção 7 de
  [`../roadmap-pendencias.md`](../roadmap-pendencias.md).
- As ideias **ainda abertas** estão em [`../roadmap-ideas.md`](../roadmap-ideas.md).
- Os números dos PRs são os de `HyakoV3/biblioteca-musical`. Onde não há PR numerado, a ideia veio antes dos PRs ou dentro do
  trabalho de outra.

| Ideia | O que é | Situação | Onde está o implementado |
|---|---|---|---|
| **I-01** | Tocar o hino com a passada do final | feita, a ouvir com o hino 457 | [`../FORMATO.md`](../FORMATO.md) (passadas e final), `tools/mscx2json`, `src/lib/vezes.ts` |
| **I-02** | Estilo de cor Pergaminho | feita, a ver no celular | [`../design-tokens.md`](../design-tokens.md), `src/lib/tema.css`, PR #4 |
| **I-04** | Tamanho e alinhamento da letra | feita, a ver no celular | `src/lib/leitura.ts`, aba Letra, PR #18 |
| **I-05** | Arquivo de correções para a letra | feita, a usar nos hinos reais | [`../correcoes-da-letra.md`](../correcoes-da-letra.md), `tools/mscx2json/src/correcoes.rs`, `tools/mscx2json/README.md` |
| **I-06** | Modo de baixa visão (preto sobre amarelo bem claro) | feita, a ver no celular e com quem tem baixa visão | [`../design-tokens.md`](../design-tokens.md), `src/lib/tema.css`, `tools/contraste.py`, `tests/estilos.test.ts` |
| **I-07** | Sons de instrumentos mais realistas | feita (pacote opcional) | [`../pacote-de-sons.md`](../pacote-de-sons.md), [`../licencas-de-terceiros.md`](../licencas-de-terceiros.md), PRs #10, #11, #16 |
| **I-09** | Mostrar em que parte do hino se está | feita, a ver no aparelho | `src/lib/Player.svelte`, `src/lib/vezes.ts` |
| **I-10** | Trocar instrumento, andamento e tom na pausa | feita, a ver no aparelho | `src/lib/reproducao.svelte.ts`, `src/lib/sintetizador.ts` |
| **I-11** | Ícones em SVG local | feita | `src/lib/Icone.svelte`, `src/lib/icones.json`, `tools/gerar-icones.mjs` |
| **I-12 (fase A)** | Karaokê na letra | feita, a ver no aparelho | [`../FORMATO.md`](../FORMATO.md) (`sincronia`), `src/lib/karaoke.ts`, `tests/e2e/karaoke.mjs` |
| **I-14** | Estilo de cor Marinho e ouro | feita, a ver no celular | [`../design-tokens.md`](../design-tokens.md), `src/lib/tema.css`, PR #4 |
| **I-15** | Timbres sintetizados mais parecidos | feita, aprovada de ouvido em parte | `src/lib/timbres.ts`, `tools/analisar-timbres.py`, PRs #2, #6, #7 |
| **I-21** | Slider do miniplayer em cima (embaixo, confundia com as abas) | feita, a ver no celular | `src/lib/Miniplayer.svelte`, `tests/e2e/karaoke.mjs`, PR #27 |
| **I-08** | Partitura no hino (aba Partitura, pacotes de partituras) | feita e testada no celular (pacotes 003 a 005) | [`../pacote-de-partituras.md`](../pacote-de-partituras.md), [`../FORMATO.md`](../FORMATO.md), `tools/gerar-partituras.py`, `tools/montar-pacote.py`, `src-tauri/src/svg.rs`, `src/lib/Partitura.svelte` |
| **I-12 (fase B)** | Karaokê na partitura: o compasso que toca | feita e testada no celular | [`../FORMATO.md`](../FORMATO.md) (`compassos`), `src/lib/compassos.ts`, `src/lib/Partitura.svelte`, PRs #52 e #54 |
| **I-13** | Afinador, etapa 1 (dar o tom) | feita; **a etapa 2 (ouvir e medir) segue aberta na I-32** | `src/lib/Afinador.svelte`, `src/lib/afinador.ts`, `src/lib/contagem.ts`, [`../FORMATO.md`](../FORMATO.md) (tonalidade), PRs #66 e #67 |
| **I-19** | Organizar como os hinos aparecem na letra | feita; faltam o negrito (I-33) e 4 hinos | [`../FORMATO.md`](../FORMATO.md), `tools/mscx2json/README.md`, `src/lib/letra.ts`, PRs #92 e #96 |
| **I-22** | Continuar tocando com a tela bloqueada | feita e confirmada no celular (APK 030) | `ServicoAudio.kt`, `PonteServico.kt`, `src/lib/servico.ts`, PR #68 |
| **I-24** | Ajustes em cartões, com o cartão Conteúdo | feita | `src/lib/Cartao.svelte`, `src/lib/LinhaPacote.svelte`, `src/routes/ajustes/+page.svelte` |
| **I-26** | Karaokê na partitura por nota | feita e testada no celular (APK 044 e 045) | [`../FORMATO.md`](../FORMATO.md) ("Notas na partitura"), `src/lib/notas.ts`, `src/lib/Partitura.svelte`, `tools/gerar-partituras.py`, `tests/e2e/karaoke.mjs`, PRs #82, #86, #88 a #95 |
| **I-28** | Abas na tela inicial (Hinos, Afinador, Gravador) | feita | `src/lib/Abas.svelte`, `src/routes/+page.svelte` |
| **I-29** | Filtro de ruído no Gravador | feita e testada no aparelho; a intensidade foi feita na I-51 | `src/lib/RuidoGravador.svelte`, `src/lib/filtroDeRuido.ts`, `src/lib/filtroNeuralNoGravador.ts`, PRs #189 e #193 |
| **I-31** | Servir hinário e partituras pelo GitHub | feita dentro da I-34; o nginx de reserva não foi feito | [`../pacote-do-hinario.md`](../pacote-do-hinario.md), `src-tauri/capabilities/default.json`, PRs #156, #158 e #163 |
| **I-32 e I-35** | Afinador que ouve e diz a nota | feita; calibrar no aparelho | [`archive/ideia-detectar-nota-tocada.md`](../archive/ideia-detectar-nota-tocada.md), `src/lib/QualNota.svelte`, `src/lib/detector.ts`, PRs #172, #180 e #188 |
| **I-37** | Busca inteligente | feita, a testar no aparelho | [`archive/ideia-busca-inteligente.md`](../archive/ideia-busca-inteligente.md), `src/lib/busca-*.ts`, PR #177 |
| **I-38** | Gravar com contexto | feita | [`archive/ideia-gravacao-com-contexto.md`](../archive/ideia-gravacao-com-contexto.md), `src/lib/contexto.ts`, PRs #180 e #233 |
| **I-39** | Organizar muitas gravações | feita (PR 1, 2 e 3); medir no aparelho | [`archive/ideia-organizar-gravacoes.md`](../archive/ideia-organizar-gravacoes.md), `src/lib/organizar.ts`, `src/lib/gravadorLista.svelte.ts`, `src/lib/gravadorLote.svelte.ts`, `src/lib/FiltrosGravacoes.svelte`, `src/lib/BarraDeLote.svelte`, `src/lib/LiberarEspaco.svelte`, `src/lib/persistencia.ts`, PRs #184, #186 e a do lote |
| **I-41** | Suavizar o "Qual nota é essa?" | feita; ajustar os números no aparelho | [`archive/ideia-suavizar-afinador.md`](../archive/ideia-suavizar-afinador.md), `src/lib/suavizador.ts`, PR #186 |
| **I-42** | Comando de linha de comando para o bump e o RC | feita (`tools/release.py`: `preparar`, `tag`, `conferir`; simulação por padrão; primeiro uso real na rc37) | `tools/release.py`, `tools/bump.py`, `tools/test_release.py`, [`release-e-apk-no-github.md`](../release-e-apk-no-github.md) |
| **I-43** | Explicações atrás do ⓘ no Gravador e no Afinador | feita; a ver no aparelho (TalkBack nos ⓘ) | [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md), `src/lib/BotaoInfo.svelte`, `src/lib/RuidoGravador.svelte`, `src/lib/Afinador.svelte`, `tests/botaoInfo.test.ts` |
| **I-47** | Controles de mídia na notificação (miniplayer fora do app) | feita (anterior/seguinte, metrônomo e fone na PR desta etapa); a ver no aparelho | [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md), `src/lib/midiaVizinhos.ts`, `src/lib/alternarMidia.ts`, `src-tauri/gen/android/.../NotificacaoServico.kt`, `SessaoDeMidia.kt`, `EstadoDaMidia.kt` |
| **I-48** | Registrar o filtro de ruído que valeu na gravação | feita (PR #465) | `src/lib/gravacoes-registros.ts` (`MetaGravacao.filtro`, `SessaoAberta.filtro`), `src/lib/gravacaoEmCurso.svelte.ts`, `src/lib/contexto-texto.ts` (`linhaDoFiltro`, `textoDoEnvio`), `src/lib/ItemGravacao.svelte`, `tests/contexto.test.ts`, `tests/gravacaoEmCurso.test.ts` |
| **I-49** | Troca rápida entre o hino e o Gravador | feita (fases B e D, botão flutuante arrastável) | `src/lib/BotaoTroca.svelte`, `src/lib/lugarDoHino.svelte.ts`, `src/lib/GravarComHino.svelte`, PRs #304, #305, #307 e #308 |
| **I-53 e I-54** | Partituras por instrumento, escolha múltipla e aviso de atualização | feita (rc19 a rc23) | [`archive/ideia-partituras-por-instrumento.md`](../archive/ideia-partituras-por-instrumento.md), [`../pacote-de-partituras.md`](../pacote-de-partituras.md), `src/lib/partituras/`, PRs #341 e #344 |
| **I-55** | Site em bibliotecamusical.app | feita e no ar | repositório `HyakoV3/biblioteca-musical-landingpage`, PR #366 (Sobre) |
| **I-34** | Distribuição pelo GitHub: release do app por tag e pacotes em Releases | feita (o responsável deu por implementada em 2026-12-02); o que sobrou está em Pendente | [`release-e-apk-no-github.md`](../release-e-apk-no-github.md), [`pacote-do-hinario.md`](../pacote-do-hinario.md), [`pacote-de-partituras.md`](../pacote-de-partituras.md), [`pacote-de-sons.md`](../pacote-de-sons.md), `.github/workflows/release.yml`, `src-tauri/capabilities/default.json`, PRs #135, #156, #158, #163 |
| **I-56** | Rolagem proativa da partitura no karaokê (linha tocada no topo) | feita (PR #426); a ver no aparelho | `src/lib/rolagemPartitura.ts`, `src/lib/rolagemManual.ts`, `src/lib/Partitura.svelte`, `src/lib/partituraDestaque.ts`, `tests/rolagemPartitura.test.ts`, PRs #401 e #426 |
| **I-57** | Diagnóstico de som: segunda etapa com um trecho do soprano captado pelo microfone | feita (PR #406); a calibrar e ver no aparelho | `src/lib/diagnosticoSom.ts`, `src/lib/diagnosticoSomTeste.ts`, `src/lib/diagnosticoRelatorio.ts`, `src/lib/DiagnosticoSom.svelte`, `src/lib/sintetizador.ts` (`fechar()` e `origens()`), PR #406 |
| **I-58** | Diagnóstico de som, fase 2: o app grava a si mesmo e confere se o detector do Afinador reconhece a nota | feita (PR #460; várias notas: Lá3, Lá4, Lá5 e Lá6); a calibrar e ver no aparelho | `src/lib/diagnosticoLaco*.ts`, `src/lib/diagnosticoSomLaco.ts`, `src/lib/diagnosticoRelatorioLaco.ts`, `src/lib/sessaoDeAudio.ts`, `src/lib/DiagnosticoSom.svelte`, `tests/diagnosticoLaco.test.ts`, PR #460 |
| **I-50** | Faixa "afinado" maior e com cor por proximidade, no "Qual nota é essa?" | feita, a conferir no aparelho (vibrato e o limite de 15 cents) | `src/lib/afinador.ts` (`zonaDeAfinacao`, `PERTO_CENTS`, `ZONA_FOLGA_CENTS`, `posicaoNaTrilha`), `src/lib/QualNota.svelte` (`data-zona`), `src/lib/tema.css` (`--aviso`), `src/lib/movimento.css`, [`../design-tokens.md`](../design-tokens.md), `tests/afinador.test.ts` |
| **I-27** | Mostrar na tela de versão qual APK está instalado e em que estado | feita; a ver no aparelho | `src/lib/EstadoDoApp.svelte`, `src/lib/estadoDoApp.ts`, `src/routes/ajustes/+page.svelte`, `src/lib/i18n/{pt,en,es}.ts`, `tests/estadoDoApp.test.ts` |
| **I-46** | Créditos do pacote de exemplo em Ajustes (Mutopia e letras), como cortesia | feita, a ver no aparelho | `src/lib/licencas.ts`, `src/lib/CartoesSobre.svelte`, `tests/licencas.test.ts`, [`licencas-de-terceiros.md`](../licencas-de-terceiros.md) |
| **I-18** | Pular uma parte inteira (anterior e próxima) no miniplayer e no player | feita; conferida no aparelho em 2026-12-08 | `src/lib/PularParte.svelte`, `src/lib/puloDeParte.ts`, `src/lib/reproducaoPulo.svelte.ts`, `src/lib/Miniplayer.svelte`, `src/lib/Player.svelte`, `tests/puloDeParte.test.ts`, `tests/reproducaoPulo.test.ts`, `tests/e2e/karaoke.mjs` |
| **I-16** | Repetir um trecho em laço (marcar início e fim no player) | feita (motor na PR #618, tela na #620); conferida no aparelho em 2026-12-08 | `src/lib/reproducaoLaco.ts`, `src/lib/reproducaoLacoComandos.svelte.ts`, `src/lib/lacoMarcar.ts`, `src/lib/lacoMarcacao.svelte.ts`, `src/lib/LacoDoTrecho.svelte`, `src/lib/Busca.svelte`, `src/lib/Miniplayer.svelte`, `tests/reproducao-laco.test.ts`, `tests/lacoMarcar.test.ts`, `tests/lacoMarcacao.test.ts`, `tests/e2e/karaoke.mjs` |
| **I-65** | Ajustes: separar ou juntar cartões (um assunto por cartão) | feita; conferida no aparelho em 2026-12-08 | `src/lib/CartaoNotas.svelte`, `src/lib/CartaoIdioma.svelte`, `src/lib/SecaoTroca.svelte`, `src/lib/CartaoSaida.svelte`, `src/routes/ajustes/+page.svelte`, `src/lib/i18n/{pt,en,es}.ts`, `tests/e2e/karaoke.mjs`, [`ideia-ajustes-estrutura.md`](../ideia-ajustes-estrutura.md) |
| **I-51** | Intensidade interna dos filtros de ruído (escala 1 a 12, só na compilação) | feita (o mecanismo); conferida no aparelho em 2026-12-08 (escala atual de 1,8 dB por nível mantida) | `src/lib/filtroDeRuido.ts` (`misturaDoFiltro`, `lerNivel`, `ATRASO_DO_FILTRO`), `src/lib/misturaDoFiltroNoGravador.ts`, `src/lib/filtroNeuralNoGravador.ts`, `vite.config.js`, `tests/filtroDeRuido.test.ts`, `tests/misturaDoFiltroNoGravador.test.ts`, `tests/gravadorFiltro.test.ts`; texto original em [`archive/ideia-intensidade-dos-filtros-de-ruido.md`](../archive/ideia-intensidade-dos-filtros-de-ruido.md) |
| **I-45** | Partituras do exemplo fora do texto da biblioteca nativa (APK menor) | feita (medida antes e depois; APK universal -1,3 MiB) | [`../pacote-de-exemplo.md`](../pacote-de-exemplo.md) ("Tamanho"), `src-tauri/build.rs`, `src-tauri/src/exemplo.rs` |
| **I-52** | Revisar todo o Python (`tools/`) com o Tezcat | feita (0 FAIL e 0 WARN no strict, 2026-12-08) | `tools/`, `tools/tezcat.sh`, `tezcat.toml`, PRs #615 a #635; texto original em [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md) |
| **I-67** | "Só a minha voz": atalho no player para destacar uma voz ou tirá-la, lembrado por hino | feita; a ver no aparelho (de ouvido, a 320 px e com o TalkBack) | `src/lib/soloPorHino.ts`, `src/lib/reproducaoSolo.ts`, `src/lib/SoMinhaVoz.svelte`, `src/lib/reproducaoPlano.ts` (`efetivo`, `mudaOuvida`), `tests/soloPorHino.test.ts`, `tests/reproducao-solo.test.ts`, PR #637; texto original em [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md) |
| **I-61** | Afinador: instrumento em qualquer das 12 tonalidades (não só os 4 fixos) | feita (PR #674); a ver no aparelho | `src/lib/afinadorTransposicao.ts`, `src/lib/afinadorInstrumento.ts`, `src/lib/afinadorPrefs.ts`, `src/lib/TonalidadeDoInstrumento.svelte`, `src/lib/QualNota.svelte`, `tests/afinador.test.ts`, `tests/instrumento.test.ts`; texto original em [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md) |
| **I-66** | Laço com velocidade progressiva ("Subir aos poucos") | feita (PR #673); a ver no aparelho (tela apagada por 5 min; o gravado em 50%) | `src/lib/reproducaoLacoSubida.ts`, `src/lib/reproducaoRampa.ts`, `src/lib/reproducaoLaco.ts`, `src/lib/LacoDoTrecho.svelte`, `tests/reproducao-laco-subida.test.ts`; texto original em [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md) |
| **I-69** | Qualidade do som em 4 níveis (16, 24, 32 kHz e a taxa do aparelho), com Leve como padrão | feita (PRs #656 e #659); o padrão Leve a medir no Redmi 12C e no iOS e a ouvir | `src/lib/modoLeve.ts`, `src/lib/nivelDeSom.ts`, `src/lib/qualidadeSom.svelte.ts`, `src/lib/CartaoModoLeve.svelte`, `tests/modoLeve.test.ts`, [`../medicoes-redmi-12c.md`](../medicoes-redmi-12c.md); texto original em [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md) |
| **I-70** | CI/CD mais rápido e mais enxuto | feita em parte (PRs #663, #665, #670, #671 e #672); o resto está em `roadmap-pendencias.md`, seção 2 | `.github/workflows/ci.yml`, `.github/workflows/ios-pr.yml`, `.github/workflows/release.yml`, `tests/e2e/karaoke.mjs`; texto original em [`archive/ideias-implementadas.md`](../archive/ideias-implementadas.md) |

---

## I-01 — Tocar o hino com a passada do final
- **O que virou:** o conversor reconhece o padrão do hino 457 (duas casas de volta e um trecho "Final") e gera `vozes`, `final` e
  `introducao`. O player tem "Tocar o hino todo" (com pausa de 2 s entre as partes) e botões Intro, 1ª, 2ª e a última com
  bandeira de final.
- **Onde:** [`../FORMATO.md`](../FORMATO.md) (seção "Passadas e final"), `tools/mscx2json/src/main.rs` (`introducao` e o aviso
  "estrutura não reconhecida"), `src-tauri/src/hinario.rs`, `src/lib/vezes.ts`, `src/lib/rotulo-vez.ts`, `src/lib/Player.svelte`,
  `tests/vezes.test.ts`.
- **Pendente:** ouvir o 457; outras estruturas (três casas, D.C., coda) precisam de amostra real; ligadura que atravessa o corte.
  Ver [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7.

## I-02 e I-14 — Estilos de cor (Pergaminho, Marinho e ouro)
- **O que virou:** em Ajustes, Aparência, há **Modo** (Automático, Claro, Escuro) e **Estilo** (Normal, Pergaminho, Marinho e
  ouro): seis paletas, aplicadas ao app inteiro e antes da primeira pintura.
- **Onde:** `src/lib/estilos.ts`, `src/lib/tema.css`, `src/lib/tema.svelte.ts`, `src/app.html`, `src/routes/ajustes/+page.svelte`,
  `tools/contraste.py` (confere o contraste de cada par de cores nos seis temas), `tests/estilos.test.ts`,
  [`../design-tokens.md`](../design-tokens.md), prévias em `design/identidade/`. **PR #4.**
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-02 e I-14).

## I-04 — Tamanho e alinhamento da letra
- **O que virou:** barra no topo da aba Letra com `A−`, `A` (restaurar) e `A+` (6 passos, de 85% a 160%, somando com a fonte do
  sistema) e alinhar à esquerda, à direita ou justificar. A escolha vale para todos os hinos e fica no aparelho.
- **Onde:** `src/lib/leitura.ts` (regras puras), `src/lib/preferencias.ts` (`prefs.letra`), `src/routes/hino/[numero]/+page.svelte`,
  ícones de alinhamento em `tools/gerar-icones.mjs`, `tests/leitura.test.ts` e o e2e do karaokê. **PR #18.**
- **Pendente:** ver no celular; o justificado abre espaços largos nos versos que quebram (ver com hinos reais); alinhamento à
  direita para idiomas da direita para a esquerda.

## I-07 — Sons de instrumentos mais realistas
- **O que virou:** a síntese continua o som padrão, e os sons **gravados** são um pacote **opcional** baixado em Ajustes, com
  conferência de SHA-256, armazenamento no aparelho (uso offline) e alternador Sintetizado | Gravado por voz. **O banco foi
  trocado depois do texto original:** de FluidR3_GM para **GeneralUser GS** (PR #11), com o ganho de cada instrumento
  recalculado para o mesmo nível médio no ouvido.
- **Onde:** [`../pacote-de-sons.md`](../pacote-de-sons.md) (divisão, hospedagem, troca do banco, como gerar),
  [`../licencas-de-terceiros.md`](../licencas-de-terceiros.md), `src/lib/sons/`, `src/lib/realista.ts` (`ganho`),
  `tools/preparar-sons.py`, `tools/renderizar-banco.mjs`, `tools/montar-manifesto-sons.py`, `tools/analisar-timbres.py`
  (`--calibrar`), `tests/realista.test.ts`, `tests/sons-extrair.test.ts`. **PRs #9, #10, #11, #16.**
- **Depois (2026-11-24, PR #156):** os sons gravados passaram a ser hospedados num GitHub Release (ver [`../pacote-de-sons.md`](../pacote-de-sons.md)). **Pendente:** flugelhorn e bombardino gravados (nenhum banco livre os tem); registrar o teste de
  baixar, instalar e remover.

## I-09 — Mostrar em que parte do hino se está
- **O que virou:** o botão da parte que soa (Intro, 1ª, 2ª...) fica em destaque dourado e **enche de dourado com o tempo**, também
  no "hino todo" e com um ícone de nota (a informação não depende só da cor); o miniplayer diz a parte que soa.
- **Onde:** `src/lib/Player.svelte`, `src/lib/Miniplayer.svelte`, `src/lib/vezes.ts`, `src/lib/reproducao.svelte.ts`
  (`parteTocando`), `tests/vezes.test.ts`.
- **Pendente:** ver no aparelho.

## I-10 — Trocar instrumento, andamento e tom na pausa
- **O que virou:** com a música pausada, o instrumento, o andamento e o tom podem mudar, e ao continuar o som é reagendado a
  partir da batida em que parou. Tocando, esses controles ficam travados.
- **Onde:** `src/lib/reproducao.svelte.ts` (`continuar` e `reagendar`), `src/lib/sintetizador.ts` (`notasAPartirDe`),
  `src/lib/Player.svelte`, `tests/sintetizador.test.ts`. (O mesmo `reagendar` serve ao slider de avançar e retroceder, PR #17.)
- **Pendente:** ver no aparelho; a pergunta de trocar o instrumento **tocando**.

## I-11 — Ícones em SVG local
- **O que virou:** nenhum emoji ou símbolo de ícone na interface: um conjunto local do Google Material Icons (Apache 2.0), hoje com
  **20 ícones (4,4 KB)**, gerado por script, sem usar rede em tempo de uso. Os tamanhos são em `rem`.
- **Onde:** `src/lib/Icone.svelte`, `src/lib/icones.ts`, `src/lib/icones.json`, `tools/gerar-icones.mjs`,
  [`../licencas-de-terceiros.md`](../licencas-de-terceiros.md), prévia em `design/icones/`.
- **Pendente:** nada de função.

## I-12 (fase A) — Karaokê na letra
- **O que virou:** na aba Letra, de hinos que trazem a sincronia, a estrofe, a linha e a sílaba que soa acendem e a tela rola até
  a linha; botão de microfone no cabeçalho (ligado por padrão, lembrado). A pausa congela o destaque. A **fase B** (partitura) está
  mais abaixo, junto da I-26.
- **Onde:** [`../FORMATO.md`](../FORMATO.md) (campo `sincronia`), `tools/mscx2json/src/main.rs`, `src/lib/karaoke.ts`,
  `src/routes/hino/[numero]/+page.svelte`, `src/lib/sintetizador.ts` (`audivel`, que compensa a latência da saída),
  `tests/karaoke.test.ts` e `tests/e2e/karaoke.mjs` (o teste de ponta a ponta no Chrome; PRs #3 e #14).
- **Pendente:** ver no aparelho; mudar o andamento na pausa e manter o lugar do karaokê não tem teste automatizado.

## I-15 — Timbres sintetizados mais parecidos
- **O que virou:** os **14 instrumentos que têm gravado de referência** têm o timbre medido por altura nas amostras (tabela de
  harmônicos, filtro de brilho nos metais), e o flugelhorn e o bombardino, sem gravado, são **misturas 50/50 de instrumentos
  medidos**. O volume de cada nota foi corrigido para o mesmo volume eficaz de antes. A distância espectral à gravação caiu, em
  média, de 9,3 para 1,6 dB. (O `timbres.json` tem hoje **56 KB**, não os 28 KB do texto original.)
- **Onde:** `src/lib/timbres.ts`, `src/lib/timbres.json`, `src/lib/sintetizador.ts` (`agendarNota`), `tools/analisar-timbres.py`,
  `tools/previas-timbres.mjs` (prévias em MP3), `tests/timbres.test.ts`. **PRs #2, #6, #7.**
- **Pendente:** ouvir os sintéticos novos de flauta doce, violino, clarinete, viola, violoncelo, contrabaixo e trompa; o teste
  cego com o gravado; 4 vozes de metal no celular (custo do filtro por nota).

## I-08 — Partitura no hino
- **O que virou:** uma aba **Partitura** nos hinos que têm partitura, com zoom, nos três temas, em duas versões do mesmo desenho (retrato e paisagem, que segue a tela). As partituras
  vêm num **pacote `.zip` à parte** (`partituras-NNN.zip`), baixado em Ajustes; o Rust confere e **limpa cada SVG** antes de mostrar. O gerador usa o MuseScore (`.mscx` para MusicXML) e o
  Verovio (MusicXML para SVG). Pacotes: 003 (5 hinos), 004 e 005 (os 480).
- **Onde:** [`../pacote-de-partituras.md`](../pacote-de-partituras.md), [`../FORMATO.md`](../FORMATO.md), `tools/gerar-partituras.py`, `tools/montar-pacote.py`, `tools/montar-manifesto-partituras.py`, `src-tauri/src/svg.rs`,
  `src/lib/Partitura.svelte`, `src/lib/partitura.ts`.
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-08).

## I-12 (fase B) e I-26 — Karaokê na partitura
- **O que virou:** com o karaokê ligado (o mesmo botão da letra) o **compasso que toca** fica com a barra dourada à esquerda e a partitura rola até ele; cada **nota e pausa que soa** ganha um halo
  dourado atrás (todas as vozes, a pausa também, o enfeite não); a **ligadura** leva uma faixa dourada de 0,6 rem atrás da curva, o traço fino por cima e um ponto brilhante que correm da esquerda
  para a direita enquanto a 1ª nota soa, e a 2ª nota acende no tempo dela. O tempo vai **dentro do SVG** (`data-t` e `data-f` em cada nota, pausa e curva), sem arquivo novo. Sem esses atributos
  (pacote antigo) o app cai no destaque por compasso. Nesse caminho saíram também a **introdução até o fim da última nota** (PR #89), o **coro** e o **final** em blocos próprios (I-19) e a correção
  da **ligadura no som** (PR #93: o fim da ligadura do MuseScore 2 não era reconhecido).
- **Onde:** [`../FORMATO.md`](../FORMATO.md) (`compassos`, "Notas na partitura"), `src/lib/compassos.ts`, `src/lib/notas.ts`, `src/lib/Partitura.svelte`, `tools/gerar-partituras.py`, `tools/mscx2json/src/main.rs`,
  `src-tauri/src/svg.rs`, `tests/notas.test.ts`, `tests/e2e/karaoke.mjs`. **PRs #52, #54, #82, #86 e #88 a #95.**
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-12 (fase B) e I-26).

## I-13 — Afinador, etapa 1 (dar o tom)
- **O que virou:** a aba **Afinador** na tela inicial: o **Lá 440 Hz** num botão largo e **outra nota** (12 notas, oitava), com **temporizador** (até parar, 10, 20 ou 30 s); o tom é sustentado, só um som de
  cada vez, sem volume na tela. O conversor passou a gravar `armadura`, `modo` e `tonalidade`, que aparecem na lista e no cabeçalho do hino. O **"Tom de um hino" foi descartado** pelo responsável.
- **Onde:** `src/lib/Afinador.svelte`, `src/lib/afinador.ts`, `src/lib/contagem.ts`, [`../FORMATO.md`](../FORMATO.md) (tonalidade), `tests/afinador.test.ts`, `tests/contagem.test.ts`. **PRs #66 e #67.**
- **Pendente:** a **etapa 2 (ouvir e medir)**, agora a **I-32** em [`../roadmap-ideas.md`](../roadmap-ideas.md); o Rust ainda não declara `armadura` nem `modo`.

## I-19 — Organizar como os hinos aparecem na letra
- **O que virou:** o conversor quebra a linha só onde começa um verso (regra da maiúscula), conserta sozinho o hífen de pronome e o "~", e separa o **coro** (parágrafo `Coro. ...`, estrofe 0 na sincronia, depois
  da estrofe 1, aceso depois de cada estrofe; 309 hinos) e o **final** (parágrafo `Final. ...` depois da última estrofe, aceso só na última vez; 33 dos 37 hinos com final). O app mostra o subtítulo de cada bloco
  e não os conta como uma vez a mais. Em 2026-11-19 e 20 entrou ainda a regra do refrão com a estrofe trocada.
- **Onde:** [`../FORMATO.md`](../FORMATO.md) ("Como o conversor decide as quebras", "Coro", "Final"), `tools/mscx2json/README.md`, `tools/mscx2json/src/main.rs`, `src/lib/letra.ts`, `src/lib/karaoke.ts`, `tests/letra.test.ts`. **PRs #92 e #96.**
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-19).

## I-22 — Continuar tocando com a tela bloqueada
- **O que virou:** um **serviço em primeiro plano** de mídia (`ServicoAudio.kt`, com notificação que mostra o hino e tem o botão "Parar") e `WAKE_LOCK` parcial, ligados e desligados pelo estado da reprodução. **Confirmado
  no celular do responsável (2026-11-19):** o hino segue tocando com a tela bloqueada.
- **Onde:** `src-tauri/gen/android/` (`ServicoAudio.kt`, `PonteServico.kt`), `src/lib/servico.ts`, `src/routes/+layout.svelte`. **PR #68.**
- **Depois:** a `MediaSession` (controles na tela de bloqueio além do "Parar") entrou com a notificação de mídia (`SessaoDeMidia.kt`; ver I-47). **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-22).

## I-24 — Ajustes em cartões, com o cartão Conteúdo
- **O que virou:** Ajustes em **cartões** recolhíveis (Aparência, Idioma, Conteúdo, Sobre, Créditos), com o estado numa linha de cima; o cartão **Conteúdo** reúne hinário, partituras e sons; os cartões abertos são
  lembrados; "Abrir Ajustes" na aba Partitura leva direto ao Conteúdo.
- **Onde:** `src/lib/Cartao.svelte`, `src/lib/LinhaPacote.svelte`, `src/routes/ajustes/+page.svelte`, `tests/e2e/karaoke.mjs`.
- **Pendente:** nada de função.

## I-28 — Abas na tela inicial
- **O que virou:** a barra **Hinos | Afinador | Gravador** na tela inicial (o mesmo `Abas.svelte` do hino), painéis montados, busca preservada ao trocar de aba e aba reaberta ao voltar de um hino.
- **Onde:** `src/lib/Abas.svelte`, `src/routes/+page.svelte`, `tests/e2e/karaoke.mjs`.
- **Pendente:** a rolagem de cada aba é guardada mas sem teste de ponta a ponta; a ordem das abas (Hinos primeiro) espera a confirmação do responsável.

## Envio da gravação em Ogg/Opus
- **O que virou:** ao enviar, a gravação em WebM/Opus é convertida (sem recodificar) para **Ogg/Opus** (`.ogg`, tipo `audio/ogg`), que o WhatsApp e o Telegram aceitam como áudio; o interruptor `.webm | .weba` saiu. **Funcionou no aparelho do responsável (2026-11-22).**
- **Onde:** [`archive/ideia-enviar-audio-por-app.md`](../archive/ideia-enviar-audio-por-app.md), `src/lib/webm.ts`, `src/lib/ogg.ts`, `src/lib/compartilhar.ts`, `tests/ogg.test.ts`. **PR #133.**
- **Pendente:** Signal, Messages e WhatsApp Business; gravações longas (10, 30 e 60 min). Ver [`../roadmap-pendencias.md`](../roadmap-pendencias.md).

## Saída de áudio e buffer
- **O que virou:** **Ajustes → Saída de áudio**: a saída em uso e quatro modos (Automático, **Buffer alto, médio e baixo**), guardados por saída, com as medidas do contexto de áudio. O médio (`latencyHint: "balanced"`) entrou em 2026-11-22 depois de o alto e o baixo terem melhorado o estalo no fone USB-C.
- **Onde:** [`../saida-de-audio.md`](../saida-de-audio.md), `src/lib/saidaAudio.ts`, `tests/saidaAudio.test.ts`. **PRs #127 e #139.**
- **Pendente:** o estalo ao bloquear e desbloquear a tela (APK de diagnóstico `2952dc6`); testar o médio no aparelho.

## Pacotes: nome por SHA-256 e barra única
- **O que virou:** os pacotes baixáveis levam os 8 primeiros caracteres do **SHA-256** no nome (`hinario-eca41c3f.json`, `partituras-fcb6ca0f.zip`) e os zips de APK, o **commit**; a barra de hinário, partituras e sons é uma só (90% o download, o resto conferir e instalar). Os pacotes antigos ficam em pastas `*-archive/` do servidor, fora do link (o link entrega a pasta inteira em zip e o app recusa acima de 100 MiB).
- **Onde:** [`../pacote-do-hinario.md`](../pacote-do-hinario.md), [`../pacote-de-partituras.md`](../pacote-de-partituras.md), [`../apk-de-teste.md`](../apk-de-teste.md), `src/lib/pacote.ts`, `src/lib/LinhaPacote.svelte`. **PRs #135 e #137.**
- **Pendente:** progresso real da instalação (hoje são marcos fixos de 93% e 96%).

## Tela ligada no hino e aviso "Concordo"
- **O que virou:** o botão do olho na tela do hino mantém a tela acesa (`prefs.manter-tela`); o aviso "app independente e não oficial" em Ajustes tem o botão **Concordo** dentro da caixa e some depois (`prefs.aviso-independente`); o modal de baixar o hinário tem margem lateral.
- **Onde:** `src/lib/telaLigada.svelte.ts`, `src/lib/AvisoHinario.svelte`, `src/lib/Aviso.svelte`, `src/routes/ajustes/+page.svelte`. **PRs #129 e #131.**

## I-03 — Gravador de áudio para estudo e envio
- **O que virou:** a aba **Gravador** (microfone; Opus a 64 kbps; permissão só ao gravar; medidor e aviso de "sem som"; gravações guardadas sem limite, em lista paginada, com Ouvir, Enviar, Apagar e Apagar todas); **gravar com a tela bloqueada** (serviço em primeiro plano com o tipo microfone) e **com o hino no fone**; **envio pela folha do sistema**, hoje como **Ogg/Opus** (ver "Envio da gravação em Ogg/Opus" acima). Testado no aparelho do responsável (gravação, medidor, envio no WhatsApp e em mais um destino).
- **Onde:** `src/lib/Gravador.svelte`, `src/lib/gravador.ts`, `src/lib/gravacoes.ts`, `src/lib/compartilhar.ts`, `ServicoAudio.kt`, `PonteCompartilhar.kt`. **PRs #77 e seguintes.** Texto original em [`ideias-implementadas.md`](../archive/ideias-implementadas.md).
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-03).

## I-20 — Metrônomo embutido
- **O que virou:** aba própria, serviço Kotlin que segue com a tela bloqueada, Gravador em segundo plano, pêndulo que vai e volta, compassos simples (2, 3, 4) e compostos (6, 9, 12) e a lista dos últimos usados. Implementada em 2026-11-21.
- **Onde:** `src/lib/metronomo.ts`, `src/lib/metronomo.svelte.ts`, `src/lib/PainelMetronomo.svelte`, `tests/metronomo.test.ts`. **PRs #103 a #112.** Texto original em [`ideias-implementadas.md`](../archive/ideias-implementadas.md).
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-20, como futuro).

## I-17 — Lembrar o último hino e marcá-lo na lista
- **O que virou (2026-11-24):** o app guarda o **número do último hino aberto** (`prefs.ultimo-hino`, só no aparelho). Na lista de hinos esse hino leva um **anel dourado de 2 px** (o formato diz "este", e não só a cor), `aria-current` e o texto "Último hino aberto" para o leitor de tela; e, acima da lista, o atalho **Continuar de onde parou** (número e título), que só abre o hino (**nunca toca sozinho**). Atende também ao pedido do responsável: voltar da tela do hino 10 e ver o hino 10 marcado. Quando o hino toca ou está pausado, mandam a borda e o ícone de som ou pausa que já existiam.
- **Onde:** `src/lib/ultimoHino.svelte.ts`, `src/lib/preferencias.ts`, `src/routes/+page.svelte`, `src/routes/hino/[numero]/+page.svelte`, `tests/preferencias.test.ts`, `tests/e2e/karaoke.mjs`. Texto original em [`ideias-implementadas.md`](../archive/ideias-implementadas.md).
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-17).

## I-33 — Negrito para o coro e o final
- **O que virou (2026-11-24):** os blocos **Coro** e **Final** da aba Letra aparecem em **negrito**, como no hinário impresso. Só o app (CSS `.estrofe.coro-final p`); o hinário e os pacotes não mudaram. O negrito vale antes de a sílaba acender, então o karaokê não muda a largura do texto.
- **Onde:** `src/routes/hino/[numero]/+page.svelte`. Texto original em [`ideias-implementadas.md`](../archive/ideias-implementadas.md).
- **Pendente:** ver no celular o contraste nos temas (Alto contraste) e se o negrito atrapalha o destaque da sílaba que soa.

## I-29 — Filtro de ruído no Gravador
- **O que virou:** a escolha **Reduzir ruído** do Gravador é uma pílula só, com **Desligado · Baixo · Médio · Alto** e o nome técnico numa linha
  miúda (Baixo = filtro do Android, Médio = RNNoise, Alto = GTCRN, os dois últimos por AudioWorklet + WebAssembly, empacotados, sem rede).
  Desligado por padrão e lembrado em `prefs.reduzir-ruido`. Se o filtro falha, grava sem ele e avisa. Testado no aparelho (2026-11-27):
  roda, não sai mudo, e o Alto filtra mais que o Médio. Na #683, o ⓘ da explicação virou uma "abinha" (aba pequena, só o "i", sem o círculo) colada na borda de cima da pílula, na linha da legenda, à direita (opção `abinha` do `BotaoInfo`).
- **Onde:** `src/lib/RuidoGravador.svelte`, `src/lib/filtroDeRuido.ts`, `src/lib/filtroNeuralNoGravador.ts`, `src/lib/gravador.ts`,
  `tests/filtroDeRuido.test.ts`, `tests/gravadorFiltro.test.ts`. **PRs #189 e #193** (a opção 1 entrou antes, no `4f90588`).
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-29).

## I-31 — Servir hinário e partituras pelo GitHub
- **O que virou:** consolidada na I-34. Hinário, partituras e sons saem de Releases do repositório público
  `HyakoV3/biblioteca-musical-pacotes`, com URL por arquivo; o app só libera esse caminho e deixou de usar o File Browser.
- **Onde:** [`../pacote-do-hinario.md`](../pacote-do-hinario.md), [`../pacote-de-partituras.md`](../pacote-de-partituras.md),
  [`../pacote-de-sons.md`](../pacote-de-sons.md), `src-tauri/capabilities/default.json`, `src/lib/*/manifesto.json`. **PRs #156, #158 e #163.**
- **Pendente:** o nginx no Vidar (`bm.driit.co`) como reserva não foi feito (opcional); a cópia dos pacotes fora do GitHub.

## I-32 e I-35 — Afinador: ouvir e dizer a nota
- **O que virou:** o card **"Qual nota é essa?"** no Afinador ouve o microfone e mostra a nota no centro de um pêndulo de vizinhas
  (a nota de baixo e a de cima), com os cents na bola. Detector `pitchy` com mediana, regra de oitava e histerese; instrumentos que
  transpõem (Si♭, Mi♭, Fá) já na primeira versão. Dar o tom continua funcionando sem a permissão. Fecha a etapa 2 da I-13.
- **Onde:** [`archive/ideia-detectar-nota-tocada.md`](../archive/ideia-detectar-nota-tocada.md), `src/lib/QualNota.svelte`, `src/lib/detector.ts`,
  `src/lib/escuta.ts`, `src/lib/afinador.ts`, `tests/detector.test.ts`, `tests/escuta.test.ts`. **PRs #172, #180 (v0.3.3-rc4) e #188.**
- **Pendente:** calibrar com gravações reais do responsável; fone Bluetooth; comparar com a nota da partitura (a futura I-36). Achados da revisão de 2026-12-02: o **metrônomo continua tocando quando "Ouvir" liga** (`QualNota.svelte` para o hino e o tom, não o metrônomo; sem fone vira nota falsa no medidor [I]) e não há e2e que toque em "Ouvir"; a histerese da palavra "afinado" fica para a I-50; o app já sabe se há fone (`foneConectado()`), o que reabre "ouvir com o tom soando, de fone" (decisão do responsável).

## I-37 — Busca inteligente
- **O que virou:** a busca acha por número (o exato fica no topo, o prefixo vem limitado), título, autoria, palavras da letra e tom (por
  botões), com o índice guardado; o número deixa de ser a chave única antes de entrar um segundo acervo.
- **Onde:** [`archive/ideia-busca-inteligente.md`](../archive/ideia-busca-inteligente.md), `src/lib/busca-hinos.ts`, `src/lib/busca-texto.ts`,
  `src/lib/busca-tom.ts`, `src/lib/busca-normalizar.ts`, `tests/busca-hinos.test.ts`. **PR #177** (índice guardado na #211).
- **Pendente:** testar no aparelho com o hinário completo.

## I-38 — Gravar com contexto
- **O que virou:** cada gravação guarda um `contexto` versionado do que tocava no fone ao começar (metrônomo ou hino, com vozes,
  andamento e tom); o card mostra (desde a #682, o resumo como "hino 12 - 58bpm" fica à direita, na mesma linha de tempo, tamanho e codec, sem o rótulo "Contexto:"; nome acessível "Gravação com contexto: ...") e o envio leva um texto curto em pt, en ou es (texto do envio, nome do arquivo e área de transferência).
- **Onde:** [`archive/ideia-gravacao-com-contexto.md`](../archive/ideia-gravacao-com-contexto.md), `src/lib/contexto.ts`, `src/lib/contexto-texto.ts`,
  `tests/contexto.test.ts`. **PRs #180 e #233.**
- **Pendente:** qual canal o professor de fato vê em cada app de mensagem.

## I-39 — Organizar muitas gravações
- **O que virou:** a lista lê todos os metadados de uma vez (o áudio fica fora), com busca, filtros (Todas, Favoritas, Com hino, Com metrônomo), grupos por dia, "Mostrar mais (20)" com o total e a mesclagem que resolve a corrida entre a leitura e salvar ou apagar (PR 1); renomear, favoritas e o nome padrão com hino ou metrônomo (PR 2); e, na PR 3, **selecionar várias** (apagar e favoritar numa transação só, "Selecionar as filtradas", Esc para sair), **"Liberar espaço"** (apagar as com mais de 30, 90 ou 180 dias, com as favoritas poupadas por padrão, num diálogo que mostra a quantidade e o espaço antes de apagar, e o espaço que o app usa pelo `navigator.storage.estimate()`) e o **`navigator.storage.persist()`** ao guardar uma gravação.
- **Decisões da PR 3 (perguntas abertas do rascunho):** pedir `persist()` a cada gravação guardada, sem repetir se já concedido (4); lote **sem desfazer**, com confirmação num diálogo que começa em "Cancelar" (5); o lote vale só para o que o filtro mostra (a marcada que um filtro escondeu não entra); título e nota **não** entram no texto enviado e **a nota não foi feita** (6); filtros e busca **limpos** ao sair (7); sem pastas nem etiquetas; backup (exportar tudo) segue como ideia à parte.
- **Onde:** [`archive/ideia-organizar-gravacoes.md`](../archive/ideia-organizar-gravacoes.md), `src/lib/organizar.ts` (`maisAntigasQue`), `src/lib/gravadorLote.svelte.ts`, `src/lib/BarraDeLote.svelte`, `src/lib/DialogoApagarLote.svelte`, `src/lib/LiberarEspaco.svelte`, `src/lib/persistencia.ts`, `src/lib/gravacoes.ts` (`apagarVarias`, `atualizarVarias`), `tests/gravador-lote.test.ts`, `tests/gravacoes-lote.test.ts`, `tests/persistencia.test.ts`, `tests/organizar.test.ts`.
- **Pendente:** medir no Redmi 12C (cenário G de [`medicoes-redmi-12c.md`](../medicoes-redmi-12c.md): 1000 e 5000 gravações); a nota por gravação, o desfazer de uma exclusão e o backup (exportar tudo), na seção 7 de [`roadmap-pendencias.md`](../roadmap-pendencias.md).

## I-40 — Player próprio para as gravações, no miniplayer do app
- **O que virou:** um único `<audio>` global (`ReproducaoDeGravacao`, instância `gravacaoTocando`) no lugar do `<audio controls>` de cada item. O item da
  lista tem o botão Ouvir/Pausar (o mesmo elemento) e, só na gravação que toca, a barra de tempo com o nome acessível "Posição: nome"; o miniplayer
  mostra a gravação como mostra o hino (botão, barra fina, título ao vivo, tempo, parar), e o toque no título leva à aba Gravador. A gravação segue ao
  trocar de aba e ao filtrar a lista; apagar a que toca (uma ou todas) a para; no fim o miniplayer some. Um som de cada vez em todos os pontos: tocar
  uma gravação cala o hino, o metrônomo e a gravação em curso; o hino, o metrônomo, o tom de referência e o "Qual nota é essa?" calam a gravação. O
  serviço de reprodução do Android (notificação com Parar e Tocar/Pausar) e o "manter a tela ligada" valem também para a gravação (opção B, só JavaScript).
  A duração do WebM sem duração vem de `meta.segundos` enquanto o motor não a descobre (o truque do `1e101` com a bandeira "corrigindo").
- **Onde:** [`archive/ideia-player-das-gravacoes.md`](../archive/ideia-player-das-gravacoes.md) (decisões), `src/lib/gravacaoReproducao.svelte.ts`,
  `src/lib/gravacaoTocando.svelte.ts`, `src/lib/Miniplayer.svelte`, `src/lib/ItemGravacao.svelte`, `src/routes/+layout.svelte`,
  `tests/gravacao-reproducao.test.ts`, `tests/e2e/karaoke.mjs`. **PR #521.**
- **Pendente:** ver o roadmap de pendências (seção 7): segundo plano com a tela bloqueada, Android 17, seek em WebM longo, velocidade, pular, A-B.

## I-41 — Suavizar o movimento do "Qual nota é essa?"
- **O que virou:** um suavizador puro (média exponencial dos cents, `τ` = 150 ms, salta na troca de nota e na volta do silêncio), uma
  transição de ~60 ms só na bola, o número com zona morta de 1,5 cent e o leitor de tela com o mesmo valor calmo.
- **Onde:** [`archive/ideia-suavizar-afinador.md`](../archive/ideia-suavizar-afinador.md), `src/lib/suavizador.ts`, `src/lib/QualNota.svelte`,
  `tests/suavizador.test.ts`. **PR #186.**
- **Pendente:** ajustar os números no aparelho (trompete); a mediana maior e a histerese da palavra, só se o responsável pedir.

## I-49 — Troca rápida entre o hino e o Gravador
- **O que virou:** um **botão flutuante de troca rápida** (⇄) leva do hino ao Gravador e volta ao mesmo hino, na mesma aba e rolagem (fase B);
  no painel Ouvir, o círculo da pílula **[ Tocar hino | ● ]** toca e grava num toque, com o contexto garantido e o retorno "Guardada · Ver no
  Gravador" (fase D). O botão arrasta por toque longo e encaixa em 6 posições, com a escolha também em Ajustes (cartão próprio); aparece
  também no Metrônomo.
- **Onde:** `src/lib/BotaoTroca.svelte`, `src/lib/trocaRapida.ts`, `src/lib/posicaoTroca.ts`, `src/lib/arrastoTroca.ts`, `src/lib/espacoLivre.ts`,
  `src/lib/lugarDoHino.svelte.ts`, `src/lib/GravarComHino.svelte`, `src/lib/gravarComOHino.ts`, `src/lib/RetornoDaGravacao.svelte`,
  `tests/trocaRapida.test.ts`, `tests/posicaoTroca.test.ts`, `tests/lugarDoHino.test.ts`, `tests/gravarComOHino.test.ts`.
  **PRs #304, #305, #307, #308, #312, #319, #333 e #376.**
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-49).

## I-53 e I-54 — Partituras por instrumento, escolha múltipla e aviso de atualização
- **O que virou:** um pacote de partituras por tom (Dó, Ré, Mi♭ 2s, Fá, Sol, Lá e Si♭, os 480 hinos em cada um), publicados no
  `biblioteca-musical-pacotes`. Em Ajustes, um resumo com chevron abre a lista com interruptores e um botão único que baixa e atualiza.
  Na aba Partitura, botões trocam o instrumento sem sair do hino. O app guarda o SHA-256 instalado de cada tom e avisa "Atualização
  disponível" quando o manifesto embutido traz outro.
- **Onde:** [`archive/ideia-partituras-por-instrumento.md`](../archive/ideia-partituras-por-instrumento.md), [`../pacote-de-partituras.md`](../pacote-de-partituras.md),
  `src/lib/partituras/` (`manifesto.json`, `versoes.svelte.ts`, `escolha.svelte.ts`, `armaduras.json`), `tests/partituras-atualizacao.test.ts`,
  `tests/escolha-do-tom.test.ts`. **PRs #341, #344, #347, #355, #358 e #362.**
- **Depois (PR #583, rc40):** a pasta de preparo órfã de um tom (`partituras/<tom>.novo`, sobra de uma instalação interrompida) é varrida ao carregar o hinário (`varrer_preparos` em `src-tauri/src/pacote/instalacao.rs`, só com a tranca do conteúdo livre).
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seções 7 e 11 (I-53 e I-54).

## I-55 — Site em bibliotecamusical.app
- **O que virou:** o domínio `bibliotecamusical.app` com certificado, `www` redirecionando para o raiz, a landing e a política de privacidade
  em pt, en e es (repositório `HyakoV3/biblioteca-musical-landingpage`); o app mostra o site e o contato no Sobre.
- **Onde:** repositório da landing; `src/routes/ajustes/+page.svelte` (seção Privacidade). **PR #366** (v0.3.24-rc24). A infraestrutura fica fora deste repositório.
- **Pendente:** o teste de envio e recebimento da caixa `contato@`.

## I-34 — Distribuição pelo GitHub: APK e pacotes
- **O que virou:** o app sai por **tag** `v*` (`release.yml`: APK e AAB assinados com a chave própria, `SHA256SUMS`, conferência de certificado, permissões, 16 KB, arm64 e armv7, pré-lançamento automático para `-rcN`; 29 pré-lançamentos, de `v0.3.0-rc1` a `v0.3.29-rc29`). Sons, hinário e as partituras dos 7 tons saem de Releases do repositório público `HyakoV3/biblioteca-musical-pacotes`, com URL por arquivo e nome pelo SHA-256; o app só libera esse caminho e deixou de usar o File Browser. O envio à Play Store está escrito no workflow (só em tag final). O iOS compila para o simulador no CI (fase A, #385).
- **Onde:** [`release-e-apk-no-github.md`](../release-e-apk-no-github.md), [`pacote-do-hinario.md`](../pacote-do-hinario.md), [`pacote-de-partituras.md`](../pacote-de-partituras.md), [`pacote-de-sons.md`](../pacote-de-sons.md), `.github/workflows/release.yml`, `.github/workflows/ios-pr.yml`, `src-tauri/capabilities/default.json`. **PRs #135, #156, #158, #163 e #385.**
- **Pendente:** o que falta está em [`../roadmap-pendencias.md`](../roadmap-pendencias.md), seção 7 (I-31 e I-34).


## I-25 — Verificar atualização dos pacotes ao abrir o app
- **O que virou:** o app lê, ao abrir (no máximo uma vez por dia, com 8 s de limite e em silêncio se falhar), o `indice.json` do release `indice` do repositório de pacotes. Ele traz o mesmo desenho dos três manifestos (hinário, partituras por tom, sons) e **vale no lugar do manifesto embutido**: um pacote novo chega **sem APK novo**. O embutido é o plano B (sem internet, sem índice ou índice inválido); o último índice bom fica guardado no aparelho. Cada parte é validada (endereço só do release de pacotes, tamanho, SHA-256, tom conhecido, sons só com os mesmos instrumentos; `appMinimo` faz um app antigo ignorar o índice) e a parte ruim é descartada sozinha. O hinário ganhou o aviso "Atualização disponível" e o botão **Atualizar** (também nos sons; nas partituras já havia, da I-54). Nada baixa sozinho; a consulta não leva identificador nem a versão do app; o texto de privacidade do Sobre diz isso.
- **Onde:** [`pacote-do-hinario.md`](../pacote-do-hinario.md) (seção "Índice remoto"), `src/lib/indice/` (`indice.ts`, `indice.svelte.ts`), `src/lib/hinario/versao.svelte.ts`, `src/lib/hinario/hinario.svelte.ts`, `src/lib/partituras/loja.svelte.ts`, `src/lib/sons/pacotes.svelte.ts`, `src/lib/LinhaPacote.svelte`, `tools/montar-indice.py`, `tests/indice.test.ts`, `tools/test_montar_indice.py`.
- **Decisões:** só HTTPS e SHA-256 (sem assinar o índice: ele mora no mesmo repositório dos pacotes e o app só aceita endereços desse repositório); sem aviso de dados móveis (o app mostra o tamanho no botão); sem interruptor para desligar a consulta (uma por dia, sem dado do usuário); o mesmo endereço do escopo de rede (`releases/download/*`), então `capabilities/default.json` não mudou.
- **Pendente:** ver a seção 7 de [`roadmap-pendencias.md`](../roadmap-pendencias.md) (publicar o release `indice`).

## I-56 — Rolagem proativa da partitura no karaokê
- **O que virou:** a aba Partitura rola **por linha de música** (`g.system`): ao entrar numa linha nova, a linha tocada vai para o topo da área útil (folga de 0,5 rem), e a linha 0 leva ao topo da página em qualquer troca de linha. Não rola se a linha atual e a seguinte cabem; respeita 4 s de pausa depois de rolagem manual (arrastar a barra de progresso não conta); salto alinha na hora; a horizontal continua por compasso; zoom realinha.
- **Onde:** `src/lib/rolagemPartitura.ts`, `src/lib/rolagemManual.ts`, `src/lib/Partitura.svelte`, `src/lib/partituraDestaque.ts`, `src/lib/trocaRapida.ts`, `tests/rolagemPartitura.test.ts`, `tests/rolagemManual.test.ts`, `tests/e2e/karaoke.mjs`. **PRs #401 e #426.**
- **Pendente:** só no aparelho: a suavidade no WebView, as alturas reais com recorte e barra de gestos, o arrasto e a inércia do dedo, o desempenho em aparelho fraco, o TalkBack e a rotação. A aba Letra não adotou "linha no topo" (fora do escopo).

## I-57 — Diagnóstico de som: segunda etapa com um trecho do soprano
- **O que virou:** depois dos 3 bipes detectados, o teste toca as 8 primeiras notas do soprano da Ode à Alegria (constante no código, uma oitava acima, no órgão sintetizado) por uma instância própria do sintetizador e mede no microfone, em até 3 harmônicos por nota, quantas chegam. Vereditos novos `musica_nao_chega`, `musica_parcial` e `inconclusivo_eco`; o relatório sobe para `bibliotecamusical-diagnostico/2`, com o campo `musica`.
- **Onde:** `src/lib/diagnosticoSom.ts`, `src/lib/diagnosticoSomTeste.ts`, `src/lib/diagnosticoRelatorio.ts`, `src/lib/DiagnosticoSom.svelte`, `src/lib/sintetizador.ts`, `src/lib/i18n/{pt,en,es}.ts`, `tests/diagnosticoSom*.test.ts`. **PR #406** (rc30).
- **Depois (PR #617, rc41, 2026-12-07): o piso de ruído alto só invalida resultado negativo.** Acima de `PISO_ALTO_DBFS` (−35 dBFS, `diagnosticoSom.ts`) o ambiente é barulhento demais para dizer que um tom **não** voltou, mas um tom que se destacou do piso vale: antes, o Motorola edge 30 pro numa sala com −33 dBFS tinha os 3 tons com 45 a 54 dB de SNR e saía "inconclusivo", pulando a música e o laço. Vale para os tons, as notas da música (`diagnosticoSomNotas.ts`) e o laço da I-58 (`diagnosticoLacoAnalise.ts`). O Diagnóstico também passou a medir a memória (LEVE-13, #616, e a queda da RAM livre, LEVE-13b, #624; ver a I-62 em [`../roadmap-ideas.md`](../roadmap-ideas.md)).
- **Pendente:** a calibração dos limiares só no aparelho (o Motorola edge 30 pro e o Redmi passaram os bipes com folga, mas ninguém rodou ainda a etapa da música); o tempo de partida do segundo `AudioContext`; o efeito do cancelamento de eco; uma chamada recebida no meio do teste. O som gravado ficou de fora da primeira versão.

## I-58 — Diagnóstico de som, fase 2: o app grava a si mesmo e confere se detecta
- **O que virou:** depois da música (e só com os bipes detectados e a caixinha como saída), o teste toca o **Lá5 (880 Hz)** por 1,5 s e **grava** o microfone pelo mesmo caminho do Gravador (a classe `Gravador`, sem filtro, no formato que `isTypeSupported` escolhe). Decodifica o arquivo e mede duas coisas em sequência: (1) o Goertzel em 880 Hz contra o piso do próprio arquivo (a nota gravada está lá?) e (2) o `Medidor` e o `Estabilizador` do Afinador (`detector.ts`) sobre o arquivo, de 50 em 50 ms, com tolerância de ±30 cents. O relatório sobe para `bibliotecamusical-diagnostico/3` (o `/2` segue legível) com o campo `laco`: `resultado` (`ok`, `nao_tocou`, `nao_gravou`, `gravou_mudo`, `gravou_sem_nota`, `detector_nao_reconheceu`, `inconclusivo`, `pulado` por `tons` ou `fone`, `erro`), o formato gravado, a sessão de áudio de antes e as medidas (nível, SNR, RMS, leituras do detector, certas, nota acusada, cents). O veredito principal (`tudo_ok` etc.) não muda: o laço aparece numa linha à parte no resultado, em pt, en e es.
- **Como funciona:** a análise é PURA (`diagnosticoLacoAnalise.ts` e `diagnosticoLacoDetector.ts`, testadas com sinais sintéticos); o executor (`diagnosticoSomLaco.ts`) orquestra o áudio com `Deps.captacao` injetada. No iOS a sessão de áudio vai para `play-and-record` antes de gravar e é restaurada depois (`sessaoDeAudio.ts`; achado da sonda, #455). Com fone ou Bluetooth o laço é pulado (a caixinha não toca). O áudio gravado fica só na memória e é descartado.
- **Limiares iniciais (a calibrar, constantes nomeadas em `diagnosticoLacoTipos.ts`):** tolerância 30 cents; pelo menos 3 leituras certas e 60% das leituras do detector; pico do arquivo abaixo de -85 dBFS é "mudo"; 600 ms de silêncio antes e 400 ms depois da nota; gravação com menos de 1 s não vale.
- **Onde:** `src/lib/diagnosticoLacoTipos.ts`, `diagnosticoLacoAnalise.ts`, `diagnosticoLacoDetector.ts`, `diagnosticoSomLaco.ts`, `diagnosticoRelatorioLaco.ts`, `sessaoDeAudio.ts`, `diagnosticoSomDeps.ts`, `DiagnosticoSom.svelte`, `src/lib/i18n/{pt,en,es}.ts`, `tests/diagnosticoLaco.test.ts`, `tests/sessaoDeAudio.test.ts`. **PR #460.**
- **Várias notas (extensão da fase 2):** o laço passou a tocar e gravar, numa gravação só, **Lá3 (220 Hz), Lá4 (440), Lá5 (880) e Lá6 (1760)**, cada uma com 1,5 s e 0,4 s de intervalo (~8,25 s no total). A análise confere cada nota na sua janela de tempo (com margem de 300 ms para a latência de partida do gravador). O Lá3 e o Lá4 são só informativos: se o detector não os reconhecer (ou faltarem), o veredito é `ok_sem_grave` (não reprova, porque a caixinha do celular reproduz fraco o grave e o médio). Medido no Redmi 12C (rc32, 2026-12-05): Lá3 a −57 dBFS e Lá4 a −38 dBFS, contra −24 dBFS do Lá5 e do Lá6; o detector (corte de volume `VOLUME_MIN` = 0.01 de RMS, −40 dBFS) só reconheceu os dois últimos, 17 de 17, 0 cents. A nota informativa que está no arquivo mas abaixo desse corte (mais 3 dB de folga, `NOTA_FRACA_MARGEM_DB`) vira `nota_fraca` no relatório. Só Lá5 e Lá6 reprovam (`gravou_sem_nota`, `detector_nao_reconheceu`). Falta de uma nota essencial dá `gravou_sem_nota`; o detector não reconhecer uma delas dá `detector_nao_reconheceu`. O relatório continua `/3` e ganha `laco.notas` (por nota: `midi`, `resultado`, nível, SNR, leituras, certas, cents), lido por lista branca. A tela mostra "Notas conferidas" com cada faixa (grave, média, aguda, muito aguda). Pt, en e es.
- **Pendente:** calibrar os limiares em pelo menos dois aparelhos (o Motorola e o Redmi); ver o que acontece com a caixinha tampada, com o volume em 0, 30 e 100% e com fone; testar no iPhone (a sessão `play-and-record` e o formato MP4/AAC decodificado); e o item opcional da ideia, **guardar o áudio gravado** para ouvir e compartilhar junto com o relatório (só a pedido da pessoa), que ficou de fora para não inflar o PR.

## I-27 — Mostrar na tela de versão qual APK está instalado e em que estado
- **O que virou:** o rodapé `Versão (commit)` de Ajustes virou o cartão recolhível **Versão e estado** (fechado, o último; a `Versão (commit)` fica no resumo ao lado do título). Aberto, lista: versão e commit, hinário instalado (nome, id e quantidade de hinos, ou "Pacote de exemplo"), o hinário que este APK sabe baixar (8 primeiros caracteres do SHA-256 do manifesto), as partituras por tom (quantidade, pacote instalado, "atualização disponível" ou "embutidas no app"), sons gravados (pacotes instalados), idioma e o erro de carga do conteúdo, se houver. O botão **Copiar o estado** põe o texto na área de transferência para colar num relato. Nada é enviado: só copia se a pessoa tocar. Texto nos 3 idiomas.
- **Onde:** `src/lib/EstadoDoApp.svelte`, `src/lib/estadoDoApp.ts` (montagem pura), `src/routes/ajustes/+page.svelte`, `src/lib/i18n/{pt,en,es}.ts`, `tests/estadoDoApp.test.ts`.
- **Pendente:** ver no aparelho (Android) o cartão, a cópia para a área de transferência e a leitura com o TalkBack. O "número do zip" (026) nunca entrou: o commit no nome do zip bastou (I-34).

## I-18 — Pular uma parte inteira no miniplayer e no player
- **O que virou:** botões **Parte anterior** (⏮) e **Próxima parte** (⏭). No miniplayer ficam ao redor do play (`[⏮ ▶ ⏭]`, alvos de 2.75rem) e o ■ continua; no player ficam na linha dos tempos, embaixo da barra (`[⏮] 0:12 … 1:40 [⏭]`, alvos de 3rem). **Só existem no hino todo com mais de uma parte**: em parte tocada sozinha, em hino de uma parte só e numa gravação não aparecem. Ficam desabilitados enquanto a duração não é conhecida, e a próxima também na última parte. A regra é a de um player de música: o anterior, passados mais de 2 s do início da parte atual, volta ao início dela; senão vai ao início da anterior (na primeira, ao 0). Na pausa de 2 s entre partes vale a que acabou de terminar. O pulo vai pelo mesmo caminho da barra (`irPara`): tocando segue tocando, pausado fica pausado (a letra e a partitura já mostram o ponto novo), e toques seguidos andam uma parte cada (a conta parte do ponto já pedido, não do som antigo). O nome acessível e a dica dizem o destino ("Próxima parte: Segunda vez"), em pt, en e es. O título do miniplayer passou a ter no máximo duas linhas (com reticências), para não crescer num celular de 360 px com os botões novos.
- **Onde:** `src/lib/puloDeParte.ts` (`alvoDoPulo`, a conta pura: marcos em batidas, convertidos pelo andamento de agora, com uma folga de 0,01 s para o ponto não cair um fio antes do marco), `src/lib/reproducaoPulo.svelte.ts` (`pulaPartes`, `destinoDoPulo`, `pularParte`, no objeto `reproducao`), `src/lib/PularParte.svelte`, `src/lib/Miniplayer.svelte`, `src/lib/Player.svelte`, ícones `anterior` e `proxima` (`outline-skip-previous` e `outline-skip-next`) em `tools/gerar-icones.mjs` e `src/lib/icones.json`, `src/lib/i18n/{pt,en,es}.ts` (`audio.parte_anterior*`, `audio.proxima_parte*`), `tests/puloDeParte.test.ts`, `tests/reproducaoPulo.test.ts`, `tests/e2e/karaoke.mjs`.
- **Pendente:** nada; conferida no aparelho em 2026-12-08.

## I-16 — Repetir um trecho em laço
- **O que virou:** no player, na linha dos tempos e entre os dois tempos (#684; antes ficava logo abaixo deles, com o texto no botão), um botão só com o ícone, de 3 estados: **Marcar início** (`[`) → **Marcar fim** (`]`) → **Desligar repetição** (repetir); o nome de cada estado fica no `aria-label` e no `title`. Marca no instante que se ouve (tocando ou pausado) e, quando a partitura tem compassos, ajusta cada ponta à divisa de compasso mais próxima (o início ao começo de um compasso, o fim ao fim de um; se as duas caem na mesma divisa, vale o compasso em que o início foi marcado); sem compassos, vale o instante exato. Fim antes do início (ou trecho com menos de meia batida) não liga: avisa por `role=status` e fica em "Marcar fim", com o início guardado. A barra de progresso desenha a faixa do trecho com uma moldura no `--texto` (não só cor) e o texto lido da barra ganha "repetindo de 0:41 a 0:58". No miniplayer, só um indicador: a faixa no fio da barra e o ícone de repetir antes do tempo. Uma busca ou um pulo de parte para fora do trecho desliga o laço e avisa (`role=status`, no player ou no miniplayer, o que estiver à vista); desligar à mão não avisa. O botão não existe durante uma gravação (e o laço que estava ligado é desligado ao começar a gravar com o hino). O laço some ao parar, ao trocar de hino ou de parte e ao ligar o metrônomo; fica na pausa; não é lembrado.
- **O motor (PR #618):** as voltas são agendadas à frente, no mesmo relógio do áudio (`vozesEmLaco`), em blocos de ~2 min acrescentados sem calar nada (`sint.acrescentar`); uma dobra só do tempo (`noHino`) alimenta a barra, o karaokê, a partitura e a pausa. Os detalhes estão nos comentários de `reproducaoLaco.ts`, `reproducaoEstado.svelte.ts` e `reproducaoLacoComandos.svelte.ts`.
- **Onde:** `src/lib/lacoMarcar.ts` (pura: `batidaNoHino`, `divisasDoHino`, `ajustarTrecho`, `trechoEmSegundos`), `src/lib/lacoMarcacao.svelte.ts` (`MarcacaoDoLaco`, o estado do botão, e `vigiarDesligamento`), `src/lib/LacoDoTrecho.svelte`, `src/lib/Busca.svelte` (prop `laco`), `src/lib/Player.svelte`, `src/lib/Miniplayer.svelte`, ícone `repetir` (`outline-repeat`) em `tools/gerar-icones.mjs` e `src/lib/icones.json`, `src/lib/i18n/{pt,en,es}.ts` (`audio.laco_*`), `tests/lacoMarcar.test.ts`, `tests/lacoMarcacao.test.ts`, `tests/e2e/karaoke.mjs`. **PR #620.**
- **Pendente:** nada; conferida no aparelho em 2026-12-08.

## I-65 — Ajustes: separar ou juntar cartões (um assunto por cartão)
- **O que virou:** a proposta do card ([`ideia-ajustes-estrutura.md`](../ideia-ajustes-estrutura.md)), aplicada sobre a ordem de hoje, que já tinha o **Modo leve** (LEVE-08) depois do Diagnóstico. São **11 cartões** (e não 10, como no card, escrito antes do Modo leve), um assunto por cartão: **Idioma** (só o seletor), **Notas e oitavas** (novo: os nomes das notas e a numeração das oitavas; o resumo fechado mostra a escrita em uso, "Dó, Ré, Mi · Dó4", e uma linha diz que o Automático segue o idioma), **Aparência** (modo e estilo e, sob o subtítulo "Botão de troca rápida", o mini-celular e o lado e a altura do botão), **Conteúdo**, **Saída de áudio** (com o atalho "Ainda com estalos? Diagnóstico de som" no fim, que abre o Diagnóstico, fecha a Saída e leva o foco ao título dele), **Diagnóstico de som**, **Modo leve**, **Gravação**, **Versão e estado**, **Sobre** e **Créditos e licenças** (o nome já era esse). O cartão `cartao-troca` deixou de existir; os ids usados por links e pelo e2e ficaram. O Notas e oitavas **não é lembrado** (sem chave nova em `prefs.ajustes`): abre fechado, como os outros cartões novos.
- **Onde:** `src/lib/CartaoNotas.svelte`, `src/lib/CartaoIdioma.svelte`, `src/lib/SecaoTroca.svelte` (era `CartaoTroca.svelte`), `src/lib/CartaoSaida.svelte` (`aoIrAoDiagnostico`), `src/routes/ajustes/+page.svelte` (`irAoDiagnostico`), `src/lib/i18n/{pt,en,es}.ts` (`ajustes.notas_oitavas`, `ajustes.notas_auto`, `saida.ainda_estalos`), `tests/e2e/karaoke.mjs` (a ordem dos cartões, a troca dentro da Aparência, o atalho e o resumo das notas).
- **Pendente:** nada; conferida no aparelho em 2026-12-08.

## I-51 — Intensidade interna dos filtros de ruído
- **O que virou (2026-12-07):** o Médio (RNNoise) e o Alto (GTCRN) deixaram de ser o filtrado puro: o som gravado é a **mistura** do filtrado com o
  **original atrasado** (`fonte → filtro → molhado → soma` e `fonte → atraso → seco → soma`; a soma vai ao gravador e ao medidor). A proporção sai de
  uma **escala interna de 1 a 12, escolhida na compilação** e que não aparece em lugar nenhum da tela: `RUIDO_NIVEL_RNNOISE` e `RUIDO_NIVEL_GTCRN`
  (inteiros de 1 a 12), lidas pelo `vite.config.js` e repassadas por `define`, como o commit. Ausente, fora de 1 a 12 ou não inteiro: vale o padrão.
  Não há ajuste em tempo de execução. O Desligado e o Baixo (filtro do Android) ficam como estavam. Os textos da tela não mudaram (o aviso "podem
  abafar notas longas" continua verdadeiro, só que menos).
- **O que o nível significa (decisão do responsável, 2026-12-07):** **atenuação máxima em dB**, não fração linear. O nível n tira **até n × 1,8 dB**
  (onde a rede zera o som, sobra o original no peso `1 − m`), e daí `m = 1 − 10^(−dB/20)`; o **12 é só filtrado** (o som de antes da I-51, sem o
  caminho do original). Padrões: **Médio 6** e **Alto 10** (antes, 8 e 11 por sensação de ouvido).

  | Nível | 1 | 2 | 3 | 4 | 5 | **6** | 7 | 8 | 9 | **10** | 11 | 12 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Corte máximo (dB) | 1,8 | 3,6 | 5,4 | 7,2 | 9,0 | **10,8** | 12,6 | 14,4 | 16,2 | **18,0** | 19,8 | só filtrado |
  | Parte filtrada `m` | 0,19 | 0,34 | 0,46 | 0,56 | 0,65 | **0,71** | 0,77 | 0,81 | 0,85 | **0,87** | 0,90 | 1 |

- **Atraso do original (medido, 2026-12-07):** por correlação cruzada com voz sintética (f0 deslizando, grave e aguda), num `OfflineAudioContext` do
  Chrome 158 com os worklets do pacote: **RNNoise 992 amostras (20,67 ms)** a 48 kHz (o anel de 512 do worklet mais o quadro de 480, como a revisão
  estimou) e **GTCRN 1530 amostras (31,875 ms)**. Pico nítido e igual nos dois sinais (correlação 0,89 a 0,998; os vizinhos de ±1 amostra já caem), bem
  dentro da tolerância de 1 ms (48 amostras). O clique puro não serve: as duas redes o apagam. Os atrasos são estruturais (o tamanho do quadro e do anel),
  então não devem mudar com o aparelho, mas falta conferir lá. Ficam em `ATRASO_DO_FILTRO`.
- **Corte medido do ruído (mesmo banco, ruído branco a −40 dBFS):** com o GTCRN a mistura bate com a escala (nível 6: 10,7 dB; 10: 17,8 dB; 11:
  19,5 dB; 12: ~35 dB). O RNNoise **quase não tira ruído branco sintético** (~1 a 2 dB mesmo no 12), então ali a escala é só o teto: o corte real
  depende do ruído (no aparelho, com ruído de verdade, ele cortava). Com o atraso certo a mistura segue o original (correlação 0,97 a 0,999 na voz).
- **Como gerar um APK com outros valores:** `RUIDO_NIVEL_RNNOISE=8 RUIDO_NIVEL_GTCRN=11 npm run tauri android build` (o Tauri roda o `npm run build`,
  que herda o ambiente). No `release.yml`, a variável teria de ficar no `env` do **job** (o APK e o AAB são dois builds); hoje o release não a passa, e
  sai com os padrões.
- **Conferida no aparelho em 2026-12-08:** a escala atual (1,8 dB por nível) fica. Seguem sem medição o CPU e a bateria com a mistura; ver a seção 7
  de [`../roadmap-pendencias.md`](../roadmap-pendencias.md) (I-51).

## I-67 — "Só a minha voz": atalho para destacar uma voz, com memória por hino
- **O que virou:** uma linha do player (entre "Andamento e Tom" e o cartão Vozes; só em hino com mais de uma voz), sem rótulo visível e sem cartão do acordeão: `[ Destacar | Desligado | Omitir ]  [ S › ]`, com a altura de um botão. Os três botões são o ESTADO: **Destacar** (a voz no volume dela e as outras a **25%**, `GANHO_DAS_OUTRAS`, baixas mas não mudas), **Omitir** (só ela muda) e **Desligado** (volta ao conjunto como estava e LEMBRA a última voz, então Destacar ou Omitir depois voltam a ela). O botão da direita mostra a INICIAL da voz lembrada (a do nome traduzido: S, C, T, B; em inglês, A de Alto) e a seta ›; sem voz lembrada, só a seta, realçado. Tocar nele abre uma MODAL (`<dialog>`, a mesma `caixa-modal` do envio com contexto) com o título "Só a minha voz", uma linha de ajuda, as vozes como botões de rádio de verdade e Fechar; tocar numa voz aplica e fecha (também na que já era a escolhida: não desmarca). Sem voz escolhida, Destacar ou Omitir abrem a mesma modal em vez de não fazer nada. A modal não pausa o som. "Só a minha voz" é só o nome acessível do grupo e o título da modal. Em 320 px os três botões encolhem um pouco (letra de 0.85rem e respiro menor) para o conjunto caber numa linha, com alvos de 2.75rem. Uma região `role="status"` só para leitor de tela diz o que vale ("Tenor à frente, as outras mais baixas."). Vale na hora, até tocando, no sintetizado e no gravado, e "Redefinir vozes" também desliga o atalho. O resumo S C T B e o contexto da gravação (I-38) mostram a voz como se ouve (anel dourado na voz à frente; "Tenor, à frente", "Soprano, mais baixa"). **Histórico:** a #637 trouxe um cartão do acordeão com um botão por voz (outro toque na mesma voz voltava ao conjunto); depois o cartão passou a ter o seletor sempre à vista (snippet `acao` do `Cartao`, removido); este desenho (linha + modal) o substituiu, e a chave `solo` de `prefs.cartoes` deixou de existir (o valor antigo é ignorado).
- **Memória por hino:** `Config.solo`, um estado à parte aplicado só em `efetivo()`, que nunca vai para `prefs.vozes`, então o solo não passa para outro hino. Fica lembrado em `prefs.solo-por-hino`: uma lista de até **200 hinos** (`LIMITE_DE_HINOS`; os mais antigos saem), com a chave do hinário e do número e com o nome da voz, para não valer se as vozes mudarem. Voltar ao conjunto apaga a entrada. Tudo validado ao ler; sem armazenamento, vale só nesta abertura. O modo leve não muda nada (só mexe no ganho).
- **Onde:** `src/lib/soloPorHino.ts` (pura e armazenamento: `ganhoComSolo`, `mudaComSolo`, `lerSolo`, `gravarSolo`, `normalizarSolos`), `src/lib/reproducaoSolo.ts` (`definirSolo`, no objeto `reproducao`), `src/lib/reproducaoEstado.svelte.ts` (`config` lê o solo lembrado), `src/lib/reproducaoPlano.ts` (`efetivo`, `mudaOuvida`), `src/lib/soloSeletor.ts` (as regras do seletor, da memória e da modal), `src/lib/SoMinhaVoz.svelte`, `src/lib/preferencias-paineis.ts`, `src/lib/VozesLetras.svelte` e `src/lib/vozesLetras.ts`, `src/lib/gravacaoContextoReal.ts`, `src/lib/i18n/{pt,en,es}.ts` (`solo.*`, `voz.frente`, `voz.baixa`), `tests/soloPorHino.test.ts`, `tests/soloSeletor.test.ts`, `tests/componentes/SoMinhaVoz.svelte.test.ts`, `tests/reproducao-solo.test.ts`, `tests/vozesLetras.test.ts`. **PRs #637, #661 e a da linha com modal.**
- **Pendente:** ouvir no aparelho se 25% é um bom nível com o compressor do fim da cadeia, e ver a linha e a modal a 320 px e com o TalkBack (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).

## I-45 — Partituras do exemplo fora do texto da biblioteca nativa (APK menor)
- **O problema:** os 10 SVG do pacote de exemplo (874.002 bytes) entravam por `include_str!` na biblioteca nativa, que o APK guarda **sem compressão** e **uma vez por arquitetura**.
- **Medido antes de decidir (pergunta 1, 2026-12-07):** APK universal (arm64 + x86_64) do `e203dc8`, contra o mesmo commit com os SVG comprimidos: a `.so` arm64 caiu de 10.227.736 para 9.541.672 bytes (-686.064), a x86_64 de 11.361.968 para 10.678.656 (-683.312), e o APK de 23.562.406 para 22.190.966 bytes (**-1.371.440, ~1,3 MiB**). Por arquitetura, ~0,65 MiB, cerca de 6,7% da `.so` arm64. O ganho é um pouco menor que a diferença entre o texto e o zip (722.865 bytes).
- **O que virou (perguntas 2 e 3):** nem asset do Tauri nem do Android: o próprio `build.rs` junta os SVG de `exemplo/partituras/` num **zip comprimido** (deflate nível 9, data fixa, 151.137 bytes) em `OUT_DIR`, e `exemplo.rs` o inclui com `include_bytes!` e descomprime o SVG pedido a cada leitura, que segue passando por `svg::limpar`. Uma implementação só (Android, iOS, desktop), sem dependência nova: o `zip` já era dependência do app e passou também a `build-dependencies`, na mesma versão do `Cargo.lock`. Os SVG continuam no Git como texto.
- **Onde:** `src-tauri/build.rs` (`gravar_partituras_do_exemplo`), `src-tauri/src/exemplo.rs` (`ZIP`, `NUMEROS`, `descomprimir`; o teste novo confere que o zip tem exatamente os SVG da pasta, byte a byte), `src-tauri/Cargo.toml`, [`../pacote-de-exemplo.md`](../pacote-de-exemplo.md). Conferido no emulador (x86_64): o app abre com os 5 hinos e a partitura do hino 1 aparece.
- **Pendente:** nada. O `hinario.json` do exemplo (32 KB) segue em texto: não compensa.

## I-52 — Revisar todo o Python (`tools/`) com o Tezcat
- **O que virou:** o Python de `tools/` passou pelo mesmo tratamento do app (funções curtas, `main` que só orquestra, testes antes de mexer) e as duplicações foram tiradas em 5 lotes. Medido com `tzt . --profile strict --no-baseline --dup --dup-include-tests` em 2026-12-08: **856 classes, 0 FAIL, 0 WARN**, um só `tezcat:ignore` e duplicação de ~197 linhas (eram ~425); a catraca `tools/tezcat.sh` passa (o `tezcat-baseline.json` está vazio desde a #613). O status antigo da ideia ("restam 212 WARN", de 2026-12-06) ficou superado.
- **Onde:** `tools/` (scripts e testes `tools/test_*.py`), `tools/tezcat.sh` (a catraca), `tezcat.toml` (`content/*` em `skip_files`, PR #447). PRs #615 a #634 e a rodada de duplicações #629 a #635 (lotes 1 a 5).
- **Pendente:** nada.

## I-61 — Afinador: instrumento em qualquer das 12 tonalidades
- **O que virou:** em "Meu instrumento", a tonalidade vai de 4 fixas (Dó, Si♭, Mi♭, Fá) para as 12, em botões de rádio, com uma linha "quando soa Dó4, ele lê …" (com a oitava). Só a linha do instrumento fixado aparece, e a gaita só lê a nota. `Transposicao` é o deslocamento em semitons (0 a 11); o valor antigo guardado é convertido ao ler.
- **Onde:** `src/lib/afinadorTransposicao.ts`, `src/lib/afinadorInstrumento.ts`, `src/lib/afinadorPrefs.ts`, `src/lib/afinador.ts`, `src/lib/TonalidadeDoInstrumento.svelte`, `src/lib/QualNota.svelte`, `src/lib/i18n/{pt,en,es}.ts`, `tests/afinador.test.ts`, `tests/instrumento.test.ts`, `tests/e2e/karaoke.mjs`. **PR #674.**
- **Pendente:** ver no aparelho (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).

## I-66 — Laço com velocidade progressiva
- **O que virou:** no laço (I-16), o interruptor "Subir aos poucos" começa o trecho mais devagar (50% a 90% do andamento escolhido, padrão 70%, nunca abaixo de 40 bpm) e sobe um degrau (5% ou 10%) a cada 1 a 8 voltas (padrão 2) até 100%, onde segue repetindo. Cada volta lenta é esticada dentro do bloco: o tom não muda, não há reagendamento por degrau e a emenda é exata. Os ajustes não são lembrados. Na PR #685, os três seletores nativos viraram os controles do app (`Segmentado` na partida e no degrau, `Passo` − [n] + nas voltas), dentro de uma modal aberta por um botão de resumo ("70% · 10% · 2×") ao lado do interruptor, que deixa o card com uma linha só.
- **Onde:** `src/lib/reproducaoLacoSubida.ts`, `src/lib/reproducaoRampa.ts`, `src/lib/reproducaoLaco.ts`, `src/lib/reproducaoLacoComandos.svelte.ts`, `src/lib/reproducaoEstado.svelte.ts`, `src/lib/reproducaoAgenda.svelte.ts`, `src/lib/LacoDoTrecho.svelte`, `tests/reproducao-laco-subida.test.ts`, `tests/e2e/karaoke.mjs`. **PR #673.**
- **Pendente:** no aparelho, a tela apagada por 5 min com os degraus subindo e ouvir o gravado em 50% (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).

## I-69 — Qualidade do som em 4 níveis, com Leve como padrão
- **O que virou:** o interruptor "modo leve" virou um seletor de 4 níveis do som do hino: Levíssimo (16 kHz, nenhuma voz gravada), **Leve (24 kHz, 2 vozes; o padrão)**, Médio (32 kHz, 3 vozes) e Alto (a taxa do aparelho, sem limite). Preferência `prefs.qualidade-som`, que migra a antiga `prefs.modo-leve`; o limite conta só as vozes audíveis; com até 2 GB de RAM, Ajustes sugere o Levíssimo. Na #659, os botões mostram só a taxa, o nome do nível fica na linha de cima e a ajuda atrás do ⓘ. O nível e a taxa pedida entram no relatório do Diagnóstico.
- **Onde:** `src/lib/modoLeve.ts` (`NIVEIS`, `NIVEL_PADRAO`), `src/lib/nivelDeSom.ts`, `src/lib/qualidadeSom.svelte.ts`, `src/lib/CartaoModoLeve.svelte`, `src/lib/i18n/{pt,en,es}.ts` (`leve.*`), `tests/modoLeve.test.ts`, `tests/qualidadeSom.svelte.test.ts`, `tests/componentes/CartaoModoLeve.svelte.test.ts`. **PRs #656 e #659.**
- **Pendente:** medir os 4 níveis e o padrão Leve no Redmi 12C e no iOS, e ouvir de ouvido (seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).

## I-70 — CI/CD mais rápido e mais enxuto
- **O que virou:** o `setup-node` sem cache do npm (era ~6 min por job, agora 0), a concorrência da `main` por commit, o iOS hospedado fora das PRs sem a variável `IOS_HOSPEDADO`, as portas livres no e2e do karaokê e a conferência da árvore limpa no release. Medido no run da PR #671 (duração do job): App 10,2 para 3,4 min, Leitor 10,8 para 5,5, Karaokê 12,4 para 6,9.
- **Onde:** `.github/workflows/ci.yml`, `.github/workflows/ios-pr.yml`, `.github/workflows/ios-sonda.yml`, `.github/workflows/ios-aparelho.yml`, `.github/workflows/release.yml`, `tests/e2e/karaoke.mjs`, `CONTRIBUTING.md`. **PRs #663, #665, #670, #671 e #672.**
- **Pendente:** pular Rust e Karaokê em PR só de documentação, o teste de timbres mais rápido, o `CARGO_TARGET_DIR` persistente, a fixação por SHA das actions, o Karaokê abaixo de 6 min e a fila de CI (seção 2 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md)).

---

## Fases 1 e 2 (arquivadas em 2026-12-02): o que foi entregue

Os dois roadmaps antigos, [`roadmap-uxui-inicial.md`](../archive/roadmap-uxui-inicial.md) (fase 1, fechada em 2026-11-14) e [`roadmap-fase-2.md`](../archive/roadmap-fase-2.md) (fase 2), ficam aqui como registro. O que continua aberto deles está na seção 12 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md).

**Fase 1: UX e UI (concluída)**
- Esqueleto Tauri 2 + SvelteKit + Svelte 5 (MIT), leitor do `hinario.json` em Rust, `tools/mscx2json`, lista com busca, player por síntese com 4 vozes e preferências por voz, letra por estrofe.
- Redesenho em 5 etapas: navegação e abas (Ouvir | Letra), miniplayer global, letra em estrofes, interface em português, espanhol e inglês (`docs/TRADUCOES.md`), idioma da interface separado do conteúdo, título e autoria lidos da partitura.
- Identidade visual (dourado para "onde se está na música", azul para ações), ícone do app, animações discretas só em `src/lib/movimento.css` (respeitam "reduzir movimento"), roteiro de teste de uso (`docs/teste-de-uso.md`).
- Android: app instalado e testado em emulador e em aparelho, APKs de teste (`docs/apk-de-teste.md`); código público no GitHub; níveis de volume entre instrumentos; sons gravados como pacote opcional.

**Fase 2: do protótipo ao uso real**
- **Etapa 1:** trocar instrumento, andamento e tom na pausa (I-10), andamento de 1 em 1 e de 5 em 5, barra de progresso que avança e retrocede, ícones em SVG local (I-11), tamanho e alinhamento da letra (I-04).
- **Etapa 2:** sons mais realistas (I-07): pacote de sons gravados baixado sob demanda, troca do banco para o GeneralUser GS, créditos e licenças em Ajustes, órgão de tirantes escolhido de ouvido, 4 vozes gravadas ao mesmo tempo no celular, timbres sintetizados de metais e palhetas (I-15).
- **Etapa 3:** partitura no hino (I-08), pacote de partituras, aba Partitura, karaokê na letra (I-12, fase A) e na partitura por nota (I-12, fase B e I-26).
- **Etapa 4:** código publicado no GitHub, chave de assinatura própria (a chave de envio do release), mensagens de erro da importação traduzidas.
- **Etapa 5:** autorização do transcritor (Enéias) registrada em 2026-11-26 (`../licencas-de-terceiros.md`).
- **Etapa 6:** gravador (I-03), afinador (I-13) e metrônomo (I-20), busca por número, título, autoria, verso ou tom, "Continuar de onde parou", saída de áudio com buffers por rota.
- **Depois da fase 2**, já entregue: Diagnóstico de som (0.3.27), barra de progresso arrastável na notificação, numeração das oitavas científica ou Yamaha, metrônomo por tempo nos compostos, controle segmentado nos Ajustes, cartão do botão de troca rápida, política de privacidade e site no ar (`bibliotecamusical.app`).

---

## Pendências já resolvidas de ideias concluídas

Itens que estavam na seção 7 de `roadmap-pendencias.md` (e melhorias do app registradas nas seções 11, 13 e 14) e já foram feitos; movidos em 2026-12-06.

- [x] ~~**I-07:** testar as 4 vozes gravadas ao mesmo tempo no celular~~ e ~~aceitar o tamanho do pacote (36 MB)~~: feitos e aprovados
      pelo responsável em 2026-11-15.
- [x] **I-29 (Reduzir ruído):** testado no aparelho em 2026-11-27: o AudioWorklet roda, a gravação não sai muda, o Alto filtra mais forte que o Médio, e o Médio e o Alto cortam notas longas (o Baixo, levemente); CPU e bateria **não foram medidos** (sem problema percebido).
- [x] **I-42 (bump e RC por linha de comando):** primeiro uso real na rc37 (`preparar --aplicar` abriu a #522, `tag --aplicar` depois do CI da `main`, `conferir` bateu as somas). Falta só conferir o certificado com `apksigner` instalado (o `release.yml` já roda o `apksigner verify`).
- [x] **Mensagens removidas da tela e mantidas para leitor de tela** (#327, #328): decidido na I-43 (2026-12-06) que nenhuma volta atrás de um ⓘ; seguem só para o leitor de tela.
- [x] **1. Afinador com a numeração Yamaha** (**feito**, #488, no rc33): o texto "Tocando Lá…" (só para leitor de tela) tinha o `4` fixo; passa a usar `nomeLa`, que segue a numeração escolhida. O e2e novo (`tests/e2e/karaoke.mjs`) confere o texto de estado do Lá com a numeração Yamaha.
- [x] **2. Caixinha do meio do medidor (extensão da I-50)** (**feito**; o responsável confirmou os **1,8 rem** em 2026-12-05): a faixa "afinado" ocupa 20% da trilha (±5 cents em ±0,2) com 1,8 rem de altura (120% da bola de 1,5 rem) e há uma linha central na altura da trilha (2,5 rem); `posicaoNaTrilha` ficou linear por partes (`FAIXA_VISUAL`) e `tests/afinador.test.ts` foi ajustado. As cores e zonas da I-50 seguem em PR separado. **Conferir no celular com o instrumento** (a escala dobra o movimento da bola dentro da faixa; ver a pergunta do joelho com vibrato na I-50).
- [x] **3. LEVE-05b** (smplr e fflate sob demanda): **feito** (#493), foi no rc34 (ver I-62 em `roadmap-ideas.md`).
- [x] **Gravador na aba Ouvir** (**feito**, #495): sem a faixa "Gravando · Parar" na aba Ouvir do hino (ela segue nas abas Letra e Partitura); o Parar do hino passa a parar música e gravação juntas (`emCurso.pararPorFora`, com a trava do Gravar e o cancelamento do pedido de microfone que esperava); o botão de gravar para só a gravação.
- [x] **I-18 (pular uma parte inteira):** conferida no aparelho em 2026-12-08. Era: no hino todo, os botões ⏮ e ⏭ do miniplayer (ao redor do play) e do player (na linha dos tempos); o título do miniplayer em no máximo duas linhas com a fonte do sistema grande; o TalkBack lendo o destino ("Próxima parte: Segunda vez"); tocando e pausado.
- [x] **I-16 (repetir um trecho em laço):** conferida no aparelho em 2026-12-08. Era: sem estalo nem silêncio na emenda (ao chegar em B e voltar a A) com sons **gravados** e **sintetizados**, tocando e depois de pausar e continuar; no **modo leve**; com a **tela apagada por 5 min** (o bloco seguinte tem de chegar a tempo, com a folga de 1 min); o ajuste ao compasso num hino real com anacruse; a faixa na barra nos temas (inclusive Alto contraste) e o TalkBack lendo os 3 estados e o aviso de laço desligado.
- [x] **I-65 (Ajustes, um assunto por cartão):** feita na #627 (a recomendação do UX1, que estava como "decidir para frente") e conferida no aparelho em 2026-12-08. Era: a 320 px, a Aparência com a seção "Botão de troca rápida" (o mini-celular e os dois grupos) e o cartão novo Notas e oitavas (o resumo "Dó, Ré, Mi · Dó4" ao lado do título); com o TalkBack, o subtítulo da troca e o atalho "Ainda com estalos? Diagnóstico de som" no fim da Saída de áudio (o foco vai ao título do Diagnóstico).
- [x] **I-51 (intensidade dos filtros de ruído), afinar de ouvido:** conferida no aparelho em 2026-12-08; a escala atual, de 1,8 dB por nível, fica. O que sobrou (CPU e bateria, entrada no `release.yml`) segue na seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md).
- [x] **Tezcat (os WARN que restavam, I-52):** `tzt . --profile strict --no-baseline --dup --dup-include-tests` em 2026-12-08: **856 classes, 0 FAIL, 0 WARN**, um só `tezcat:ignore` e duplicação de ~197 linhas (eram ~425); a catraca `tools/tezcat.sh` passa (o `tezcat-baseline.json` está vazio desde a #613). Feito nas PRs #615 a #634 e na rodada de duplicações #629 a #635.
- [x] **I-32 e I-35 (o metrônomo parava só com o hino):** feito na #669 (2026-12-17). Em "Ouvir", o metrônomo para quando não há fone (o clique entraria no microfone), com um aviso curto; com fone ele segue, e parar de ouvir não o religa. Fone desconhecido (fora do Android, ponte antiga ou falha) conta como sem fone. A decisão é a função pura `devePararMetronomoAoOuvir` (`src/lib/metronomoAoOuvir.ts`), aplicada em `EscutaDaNota.preparar()`; há teste de unidade e um bloco no e2e que toca em "Ouvir". Seguem na seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md): calibrar com gravações reais e decidir "ouvir com o tom soando, de fone".
- [x] **I-49 (troca rápida), colisão com a faixa "Gravando":** feito na #668 (2026-12-17). O botão mede a faixa `AvisoGravando` e desvia dela (desce para depois dela, ou sobe para antes se não couber embaixo); só a posição mostrada muda, a preferência guardada não é tocada, e o botão volta quando a faixa some. Regra pura em `src/lib/trocaFaixaGravando.ts`, medida em `src/lib/espacoLivre.ts`, teste em `tests/trocaFaixaGravando.test.ts` e um bloco no e2e (320, 360 e 412 px). O arrasto por toque e o desvio no aparelho seguem na seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md).
