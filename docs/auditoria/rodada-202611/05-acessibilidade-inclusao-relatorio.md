# Relatório 05: Acessibilidade e inclusão

## Identificação

- **Persona / auditor:** 05, acessibilidade e inclusão
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `2260eac` (app 0.3.6), worktree `/home/eduardo/Development/BibliotecaMusical-auditoria`
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código (Svelte, CSS); nenhum Android nem TalkBack
- **Artefatos analisados:** `src/lib/*.svelte`, `src/routes/**/+page.svelte`, `src/routes/+layout.svelte`, `src/lib/movimento.css`, `src/lib/tema.css`, `src/lib/i18n/pt.ts` e `en.ts`, `tools/contraste.py`, `tools/verificar-movimento.py`, `evidencias/`
- **Ambiente e pré-requisitos:** Linux, só leitura. Rodei `python3 -I tools/contraste.py` (só lê `tema.css`) porque `evidencias/py-contraste.txt` guarda só as 6 últimas linhas da saída. O resultado é o mesmo: "Tudo dentro da meta".

**Sobre a PR #198:** o pedido dizia que o commit auditado é anterior à PR #198. Não é. `git merge-base --is-ancestor bc87d29 HEAD` confirma que a #198 (`bc87d29`, "pílulas e steppers padrão") está **dentro** de `2260eac`. `Segmentado.svelte` e `Passo.svelte` existem e estão em uso, e foram auditados como estão.

**Caminhos do perfil:** todos existem: `docs/design-tokens.md`, `docs/teste-de-uso.md`, `Abas`, `Busca`, `Player`, `Partitura`, `Miniplayer`, `movimento.css` e os dois verificadores. `Busca.svelte` é a barra de progresso (o seek), e não a busca de hinos, que fica em `src/routes/+page.svelte`.

## Escopo e método

- **Dentro do escopo:** nomes acessíveis, papéis e estados ARIA, ordem e perda de foco, anúncios (`role=status`, `aria-live`), alvos de toque, contraste dos tokens, movimento reduzido, escala com a fonte do sistema (`rem`), alternativas textuais. Também os controles novos `Segmentado.svelte` e `Passo.svelte`, e o painel dos filtros das gravações (`Gravador.svelte:683-753`).
- **Fora do escopo:** correção do som e do karaokê (07 e 09), textos e traduções (16), desenho visual (22).
- **Método:** revisão estática, com `arquivo:linha`. Usei as saídas de `evidencias/` (contraste, movimento, vitest, check e e2e). O que só o TalkBack prova ficou como `Risco a verificar`.
- **Dados usados:** nenhum dado de conteúdo; só o código e as chaves de tradução.

## Resumo executivo

- **Veredito:** Aceite com condições. A base é boa: botões de rádio de verdade, `role=switch` nas vozes, `aria-valuetext` nos sliders, foco devolvido depois de apagar e renomear, anúncios com atraso, interface toda em `rem`, contraste dentro da meta nos 3 estilos, nos 2 modos e no alto contraste, e movimento centralizado. Não achei operação bloqueada. A falha mais séria: o botão principal de tocar não diz ao leitor de tela se o hino está tocando ou pausado.
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 10
- **Riscos não verificados:** 7 (seção "Riscos a verificar")
- **Bloqueadores de publicação:** nenhum.

### Respostas às perguntas do perfil

- **Há operação bloqueada por leitor de tela?** Nenhuma confirmada. Tudo tem um controle de toque simples:
  - o seek é um `<input type=range>` nativo (`Busca.svelte:45-59`);
  - a partitura rola numa região que recebe foco (`Partitura.svelte:432`);
  - restaurar o andamento tem botão no Player (`Player.svelte:274`);
  - o filtro escondido é avisado no nome do botão (`Gravador.svelte:708`).

  O ajuste do seek pelo TalkBack fica como risco (R-01).
- **Há informação transmitida só por cor?** Nenhuma confirmada:
  - a parte que toca tem anel e ícone "música" (`Player.svelte:79-80`, `:405`);
  - a voz silenciada tem a borda tracejada, o nome riscado e o texto "silenciada" (`Player.svelte:417-419`, `:298`);
  - as opções escolhidas ficam em negrito, com anel ou ✓ (`Segmentado.svelte:34`, `Afinador.svelte:199`);
  - os avisos têm ícone (`Aviso.svelte:314`);
  - o karaokê sublinha a sílaba (`hino/[numero]/+page.svelte:364-367`).

  A linha acesa no alto contraste já foi tratada pela 09 (`--suave` = `--texto`) e não repito aqui.

## Achados

### [P2] O botão principal de tocar não informa ao leitor de tela se o hino está tocando ou pausado

- **ID:** A11Y-001
- **Status:** Confirmado
- **Confiança:** Alta. O nome e o estado saem direto do código.
- **Evidência:**
  - `src/lib/Player.svelte:171-179`: o nome do botão é só `rotuloTudo` mais a duração; o ícone play/pause é `aria-hidden` (`Icone.svelte:205`).
  - `Player.svelte:82`: `rotuloTudo` é "Tocar o hino todo" ou "Tocar" e não muda com o estado.
  - `Player.svelte:173`: `aria-pressed` só existe quando `comPartes`; num hino de uma parte só, sem introdução, o botão não tem estado nenhum.
  - `reproducao.svelte.ts:299-304`: `alternar` pausa quando já está tocando.
  - Os botões das partes fazem certo: `dicaDaParte` muda para "Pausar: …" e "Continuar: …" (`Player.svelte:84-89`). Faltou o mesmo no botão principal.
- **Pré-condições:** hino com som, aba Ouvir, TalkBack ligado.
- **Passos:** 1. Tocar o botão principal. 2. Voltar o foco a ele. 3. Ouvir o anúncio.
- **Esperado:** "Pausar o hino todo" enquanto toca e "Continuar" quando está pausado (ou um estado equivalente).
- **Observado:** a voz diz "Tocar, 3:24" (hino de uma parte) ou "Tocar o hino todo, ativado" nos dois estados, tocando e pausado. Quem não vê não sabe que o toque vai **pausar**.
- **Impacto:** o controle central do app fica ambíguo para quem usa leitor de tela (WCAG 4.1.2). Há contorno: ouvir o som, ou o botão Parar.
- **Recomendação:** dar ao botão principal o mesmo rótulo dinâmico das partes (Tocar / Pausar / Continuar) e tirar o `aria-pressed`.
- **Regressão sugerida:** teste de componente: com o estado "tocando", o nome acessível do botão começa por "Pausar".
- **Responsável sugerido:** 05 (apoio 07, 04).

### [P3] Botões liga/desliga que, ao mesmo tempo, têm `aria-pressed` e trocam o rótulo

- **ID:** A11Y-002
- **Status:** Confirmado no código; o anúncio exato fica a verificar no TalkBack.
- **Confiança:** Média. O padrão está no código; o efeito depende do leitor.
- **Evidência:**
  - `Gravador.svelte:621-631`: `aria-pressed={gravando}`, e o texto muda de "Gravar" para "Parar".
  - `Metronomo.svelte:79-86`: "Iniciar" e "Parar".
  - `Afinador.svelte:178-180` e `:218-229`: "Tocar Lá…" ou "Tocar {nota}" e "Parar".
  - `QualNota.svelte:170-173`: "Ouvir" e "Parar".
- **Passos:** 1. Ligar o metrônomo. 2. Pôr o foco no botão.
- **Esperado:** ou o rótulo fixo com o estado, ou o rótulo que muda sem estado (padrão do APG para botão de alternância).
- **Observado:** a voz diz "Parar, ativado". O estado e o rótulo dizem a mesma coisa duas vezes, e a combinação confunde.
- **Impacto:** ruído e ambiguidade nos 4 botões principais das ferramentas.
- **Recomendação:** tirar o `aria-pressed` onde o rótulo já muda; o `role=status` de cada tela já anuncia a mudança.
- **Regressão sugerida:** teste que confere que nenhum botão com `aria-pressed` muda o nome acessível.
- **Responsável sugerido:** 05.

### [P3] No temporizador do Afinador, o nome acessível não contém o texto visível ("Desligado" vira "Até parar")

- **ID:** A11Y-003
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:**
  - `Segmentado.svelte:22`: `aria-label={o.aria}` substitui o texto visível.
  - `Afinador.svelte:238`: o rótulo visível é `afinador.desligado` e o aria é `afinador.ate_parar`.
  - `i18n/pt.ts:210-211`: "Até parar" e "Desligado"; `en.ts:210-211`: "Until stopped" e "Off".
- **Passos:** com o acesso por voz do Android, dizer "tocar Desligado".
- **Esperado:** o nome acessível contém a palavra que se vê (WCAG 2.5.3, Rótulo no nome).
- **Observado:** o nome é "Até parar". O comando de voz não encontra o controle, e o TalkBack lê uma palavra que não está na tela.
- **Impacto:** localizado, mas o mecanismo (`aria` livre no `Segmentado`) deixa o erro se repetir em usos novos.
- **Recomendação:** o `aria` do `Segmentado` deve **acrescentar** ao rótulo visível e não trocá-lo (por exemplo, "Desligado, até parar"), ou usar `aria-describedby`.
- **Regressão sugerida:** teste unitário: para cada `opcoes`, `aria` (se houver) contém `rotulo`.
- **Responsável sugerido:** 05 (apoio 16).

### [P3] Alvos de toque de 44 px, abaixo dos 48 px que o README promete; a barra do miniplayer tem 20 px de altura

- **ID:** A11Y-004
- **Status:** Confirmado
- **Confiança:** Alta. É medida de CSS em `rem` (1rem = 16 px na fonte padrão).
- **Evidência:**
  - `README.md:44` ("alvos de toque de 48 px").
  - Com `min-height: 2.75rem` (44 px):
    - `Segmentado.svelte:33`, ou seja, todas as pílulas: filtro de ruído, filtros das gravações, compasso, temporizador e instrumento;
    - `Player.svelte:400` (botões das partes) e `:435` (Sintetizado/Gravado);
    - `ItemGravacao.svelte:313`, `:316`, `:322`, `:323` e `:330` (ações, estrela, renomear, contexto, diálogo);
    - `ajustes/+page.svelte:443`.
  - `Busca.svelte:66`: o slider do miniplayer tem 1,25rem de altura.
  - O `Passo` respeita os 3rem (`Passo.svelte:81`).
- **Esperado:** 48 px em todos os controles reais, como documentado.
- **Observado:** 44 px nesses controles. O WCAG 2.2 AA (2.5.8, 24 px) é cumprido: o slider fino tem largura total e há um controle equivalente no Player. O critério do próprio projeto não é.
- **Impacto:** pessoas com tremor ou baixa precisão erram mais o toque, sobretudo nas pílulas de 4 opções em tela estreita.
- **Recomendação:** subir o `min-height` do `Segmentado`, de `.vez`, de `.alt` e das ações do item para 3rem, ou corrigir o README para "44 px".
- **Regressão sugerida:** um verificador em Python (como os outros) que acuse `min-height` abaixo de 3rem em controles.
- **Responsável sugerido:** 05 (apoio 22).

### [P3] O `Passo` restaura o valor só com duplo clique num `<output>` sem foco, e a dica é exposta ao leitor de tela

- **ID:** A11Y-005
- **Status:** Confirmado para teclado; para o TalkBack, a verificar.
- **Confiança:** Média.
- **Evidência:**
  - `Passo.svelte:74`: `<output … title={dica} ondblclick={aoRestaurar}>`, sem `tabindex`, sem papel de botão e sem tecla.
  - A dica "Dois cliques no valor restauram o padrão" (`pt.ts:440`) vira a descrição acessível pelo `title`.
  - O toque duplo do TalkBack ativa um clique, e não `dblclick`.
- **Pré-condições:** andamento ou transposição alterados, no Player ou no painel do topo.
- **Passos:** 1. Pelo teclado ou pelo TalkBack, chegar ao valor. 2. Tentar restaurar.
- **Esperado:** a ação está disponível por teclado e leitor de tela, ou não é anunciada.
- **Observado:** não há como acionar sem mouse ou toque duplo real. No painel do topo (`AndamentoDoTopo.svelte:273-277`) não há outro botão de restaurar. No Player há "Restaurar padrão" (`Player.svelte:274`), que restaura tudo.
- **Impacto:** baixo, há contorno (os botões ±). A dica, porém, promete algo que o TalkBack não faz.
- **Recomendação:** trocar o duplo clique por um botão "Restaurar" pequeno ao lado do valor, focável e com nome.
- **Regressão sugerida:** teste de componente: o `Passo` com `aoRestaurar` tem um controle focável que restaura.
- **Responsável sugerido:** 05.

### [P3] O botão que fica desabilitado no limite perde o foco

- **ID:** A11Y-006
- **Status:** Provável
- **Confiança:** Média. É o comportamento conhecido do Chromium: um elemento focado que fica `disabled` perde o foco. Falta conferir na WebView.
- **Evidência:**
  - `ControleAndamento.svelte:239-244`: `desabilitado: … cfg.andamento >= max`.
  - `Passo.svelte:67`: `disabled={b.desabilitado}`.
  - O mesmo vale para a transposição (`Player.svelte:266-267`), o `ControleDeTamanho` (`:321-327`) e a oitava do afinador (`Afinador.svelte:206`, `:210`).
- **Passos:** 1. Pelo teclado, apertar "+5" até o máximo (240 bpm no metrônomo). 2. Apertar Tab.
- **Esperado:** o foco continua no grupo.
- **Observado (provável):** o foco cai no `body` e o Tab recomeça do topo; o TalkBack pode perder o ponto de leitura.
- **Impacto:** desorientação para quem usa teclado ou leitor de tela.
- **Recomendação:** usar `aria-disabled="true"`, que mantém o foco e ignora o clique, no lugar de `disabled` nesses botões.
- **Regressão sugerida:** e2e: chegar ao limite pelo teclado e conferir `document.activeElement`.
- **Responsável sugerido:** 05 (apoio 04).

### [P3] Mudar a oitava no Afinador não é anunciado

- **ID:** A11Y-007
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:**
  - `Afinador.svelte:205-213`: o valor `<strong>{oitava}</strong>` e a frequência ficam fora de qualquer região viva.
  - O `role=status` (`:259-261`) só fala do que está tocando.
  - Compare com o `Passo`, que usa `<output aria-live="polite">` (`Passo.svelte:74`).
- **Passos:** abrir "Outra nota" e tocar "Oitava acima".
- **Esperado:** ouvir "Oitava 5, Lá, 880 Hz".
- **Observado:** nada é anunciado. A pessoa precisa procurar o valor.
- **Impacto:** baixo.
- **Recomendação:** usar o próprio `Passo` na oitava (o mesmo padrão do app), que já anuncia o valor.
- **Regressão sugerida:** teste de componente: a oitava fica numa região viva.
- **Responsável sugerido:** 05.

### [P3] O Play da pílula "Outra nota" aparece no topo do cartão, mas vem por último na ordem de foco

- **ID:** A11Y-008
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:** `Afinador.svelte:186-230`. O `<button class="tocar-pilula">` vem no DOM **depois** do `Cartao` (12 notas, oitava, frequência) e é posto por CSS no canto de cima (`:290`, `position: absolute; inset: 0 0 auto auto`).
- **Passos:** com o cartão aberto, navegar com Tab ou com o deslizar do TalkBack a partir do título "Outra nota".
- **Esperado:** a ordem de foco segue a visual (WCAG 2.4.3): título, Play, notas…
- **Observado:** passa pelas 12 notas e pela oitava antes de chegar ao Play, que fica visualmente ao lado do título.
- **Impacto:** baixo; o caminho fica mais longo e a posição, inesperada.
- **Recomendação:** pôr o botão no DOM logo depois do `<summary>` (por exemplo, como trecho do `Cartao`), mantendo o desenho.
- **Regressão sugerida:** e2e de ordem de Tab no Afinador.
- **Responsável sugerido:** 05 (apoio 22).

### [P3] A partitura não tem alternativa textual além do nome

- **ID:** A11Y-009
- **Status:** Confirmado (limitação conhecida, não regressão)
- **Confiança:** Alta.
- **Evidência:**
  - `Partitura.svelte:433`: `role="img" aria-label="Partitura do hino {numero}"` (`pt.ts:38`).
  - O compasso aceso pelo karaokê é só visual (`:355-397`).
- **Esperado (item 8 do perfil):** um resumo musical: tom, compasso, andamento, vozes e número de compassos.
- **Observado:** só o nome. O tom e o andamento existem em outros lugares (a lista mostra a tonalidade, e o topo, o andamento), mas não junto da partitura.
- **Impacto:** quem não vê não tem nada na aba Partitura; a aba Ouvir é a alternativa.
- **Recomendação:** acrescentar ao `aria-label` (ou a um parágrafo `so-leitor`) a tonalidade, a fórmula de compasso e o andamento, que já estão no hinário.
- **Regressão sugerida:** teste do texto montado a partir de um hino fictício.
- **Responsável sugerido:** 05 (apoio 10).

### [P3] "Apagar" pede confirmação por 4 s, em silêncio para o leitor de tela

- **ID:** A11Y-010
- **Status:** Provável
- **Confiança:** Média. O código é claro; o anúncio depende do TalkBack.
- **Evidência:**
  - `ItemGravacao.svelte:172-182`: o primeiro toque vira "Apagar mesmo?" e volta sozinho em 4000 ms. `:286` só troca o `aria-label`, sem região viva.
  - O mesmo em "Apagar todas" (`Gravador.svelte:451-455`, `:746-748`).
- **Passos:** com TalkBack, tocar duas vezes em "Apagar: <nome>".
- **Esperado:** o pedido de confirmação é anunciado, e o tempo é suficiente ou ajustável (WCAG 2.2.1).
- **Observado (provável):** a mudança do nome num botão já focado muitas vezes não é lida. A pessoa não sabe que precisa confirmar, e a janela de 4 s é curta para quem navega devagar.
- **Impacto:** baixo; falhar só faz repetir, sem perder dados.
- **Recomendação:** anunciar "Toque de novo para apagar" na região viva que já existe (`Gravador.svelte:753`) e alongar a janela (ou não ter prazo enquanto o foco estiver no botão).
- **Regressão sugerida:** teste de componente: a confirmação gera texto numa região viva.
- **Responsável sugerido:** 05.

### [P3] O "reduzir movimento" do pêndulo é lido uma vez só, e o verificador não vê movimento feito por JavaScript

- **ID:** A11Y-011
- **Status:** Confirmado
- **Confiança:** Alta.
- **Evidência:**
  - `Metronomo.svelte:34`: `matchMedia("(prefers-reduced-motion: reduce)").matches` é lido ao montar, sem ouvir a mudança.
  - `tools/verificar-movimento.py:6-10` só confere CSS (`animation`, `transition`, `transform`).
  - Movimentos por `style:left` e quadro a quadro ficam fora da verificação: `Metronomo.svelte:116`, `QualNota.svelte:195`, `Gravador.svelte:624`.
  - `evidencias/py-verificar-movimento.txt`: "tudo que se move respeita" vale só para o CSS.
- **Passos:** 1. Abrir o Metrônomo e ligá-lo. 2. Ativar "remover animações" no sistema sem fechar o app.
- **Esperado:** o pêndulo passa a pular de ponta em ponta.
- **Observado:** ele continua deslizando até a tela ser recriada.
- **Impacto:** baixo. A tela é recriada ao trocar de aba, e o afinador e o medidor são informação essencial (a exceção do 2.3.3).
- **Recomendação:** ouvir o evento `change` da media query, como `Abas.svelte:20-25` já faz.
- **Regressão sugerida:** no verificador, listar os `style:left` e `style:width` em componentes e exigir comentário ou tratamento de movimento reduzido.
- **Responsável sugerido:** 05 (apoio 19).

## Controles novos e painel dos filtros (o que está bem)

- **`Segmentado.svelte`:** botões de rádio nativos, com setas, Tab e nome do grupo dados por quem usa (`<fieldset>`/`<legend>` no Gravador e no QualNota, `aria-labelledby` no Afinador e no Metrônomo). O foco visível vai no `span` (`:35`), a escolha tem forma e não só cor (`:34`), e o estado desabilitado vem do `fieldset disabled` enquanto grava (`Gravador.svelte:635`). Problemas: A11Y-003 e A11Y-004.
- **`Passo.svelte`:** `role=group` com nome, botões com `aria-label` completo ("Diminuir andamento em 5"), valor em `<output aria-live="polite">`, alvo de 3rem. Problemas: A11Y-005 e A11Y-006.
- **Painel dos filtros (`Gravador.svelte:683-753`):**
  - um só grupo de rádio com legenda;
  - o botão do chevron tem nome no conteúdo, `aria-expanded` e `aria-controls` só quando aberto;
  - o filtro ativo escondido é dito no nome do botão (`:708`) e marcado por borda e ponto, não só cor;
  - o foco vai à busca ao abrir (`:332-337`);
  - a busca tem rótulo visível (`:717-720`);
  - o número de resultados é anunciado uma vez, com 600 ms de atraso (`:367-378`);
  - "Mostrar mais" leva o foco ao primeiro item novo (`:358-363`);
  - apagar e desfavoritar devolvem o foco ao vizinho ou ao título (`:381-449`).

  Nenhum achado próprio.

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Contraste dos tokens (3 estilos × claro/escuro + alto contraste AAA) | Linux, `2260eac` | Passou (menor razão: `borda-controle`/`fundo` 3,56:1 no marinho claro, meta 3:1) | `evidencias/py-contraste.txt`; reexecução local, saída completa |
| T-02 | Movimento reduzido no CSS | Linux | Passou (só CSS; ver A11Y-011) | `evidencias/py-verificar-movimento.txt` |
| T-03 | `svelte-check` (avisos de a11y do compilador) | Linux | 0 erros, 0 avisos | `evidencias/check.txt` |
| T-04 | Vitest | Linux | 550 passaram; nenhum teste de semântica acessível | `evidencias/vitest.txt` |
| T-05 | Revisão de nomes e estados (play, parar, mudo, volume, andamento, transposição) | estática | vozes `role=switch` + `aria-checked` (`Player.svelte:285-288`); volume com `aria-valuetext` em % (`:305-306`); seek com "0:42 de 3:10" (`Busca.svelte:53-54`); falha A11Y-001 | código |
| T-06 | Escala com a fonte do sistema | estática | ícones, botões e textos em `rem` (`Icone.svelte:202-203`); `-webkit-text-size-adjust: 100%` (`+layout.svelte:63`); viewport sem bloquear zoom (`app.html:6`) | código |
| T-07 | Idioma do documento | estática | `lang` acompanha o idioma (`+layout.svelte:43`) | código |
| T-08 | TalkBack, fonte máxima, paisagem com miniplayer | Android | Não executado | — |

## Testes não executados e limitações

- **TalkBack em aparelho:** nenhum dos 3 cenários do perfil foi executado. O cenário 1 (silenciar o tenor) tem semântica correta no código (`Player.svelte:283-295`: interruptor "Voz Tenor" com `aria-checked`), mas o anúncio não foi ouvido. Ouvir só a própria voz exige vários toques: é o achado da 01 ("silenciar as outras uma a uma"), que não repito.
- **Fonte do sistema máxima e paisagem:** não testei. O código está em `rem`, e o arquivo registra capturas a 200% (`docs/archive/ideias-implementadas.md:1560`), mas `docs/roadmap-pendencias.md:136` ainda tem "ver no celular".
- **Acesso por voz, teclado físico e mouse no Android:** não testados.
- **e2e e build:** proibidos pelo briefing.

## Riscos a verificar

- **R-01:** o seek pelo TalkBack. O `<input type=range>` só busca no `change` (`Busca.svelte:56`); se o gesto de ajuste do TalkBack gerar só `input`, a barra mostra a prévia e o som não muda. Verificar no aparelho. Persona 05, apoio 07.
- **R-02:** `role="meter"` do "Qual nota é essa?" (`QualNota.svelte:182`). O suporte do Chrome Android ao TalkBack é incerto; pode ser lido como nada ou como barra de progresso. Persona 05.
- **R-03:** o `<h2>` dentro do `<summary>` (`Cartao.svelte:207-208`). O comentário diz que foi conferido na árvore do Chrome de mesa; no TalkBack, o título pode sumir da navegação por títulos (filhos de botão são apresentacionais). Persona 05.
- **R-04:** avisos que entram já com o texto (`Aviso.svelte:315`, `Player.svelte:245-249`, `{#if}` com `role=status`). Uma região viva inserida com conteúdo pode não ser lida (mais com `status` do que com `alert`). Persona 05.
- **R-05:** o karaokê reescreve o parágrafo da linha a cada trecho (`hino/[numero]/+page.svelte:310-314`). O foco de leitura do TalkBack pode saltar ou se perder com o hino tocando. A rolagem automática que atrapalha a leitura é a KAR-002 da 09. Persona 05, apoio 09.
- **R-06:** o botão do andamento no topo usa `popovertarget` (`AndamentoDoTopo.svelte:270`) sem `aria-expanded` explícito; o estado aberto/fechado depende de a WebView o derivar do popover. O nome termina com "Toque para mudar" (`pt.ts:330`), uma instrução redundante. Persona 05.
- **R-07:** a fonte do sistema na WebView do Tauri. Não há `textZoom` no código Kotlin; o tamanho depende do padrão da WebView. Com a fonte máxima, conferir que a barra de abas lateral, o miniplayer e as pílulas de 4 opções não cortam texto. Personas 05 e 18.

## Plano de regressão

1. Botão principal anuncia "Pausar" tocando e "Continuar" pausado (A11Y-001).
2. Teste unitário do `Segmentado`: o `aria` contém o `rotulo` (A11Y-003).
3. Verificador de alvo mínimo de 3rem (A11Y-004).
4. e2e de foco: chegar ao limite do andamento pelo teclado e o foco continua no grupo (A11Y-006).
5. Em Android real, TalkBack: silenciar o tenor, seek na barra, confirmar "Apagar", Afinador com o temporizador.

## Encaminhamentos e decisão

- **Outras personas a envolver:** 07 (A11Y-001, R-01), 09 (R-05; a linha acesa no alto contraste é dela), 10 (A11Y-009), 16 (A11Y-003, texto do aria), 18 (R-07), 19 (A11Y-011, verificador), 22 (A11Y-004, README e design), 01 (solo de voz).
- **Pendências do responsável:** decidir entre 44 e 48 px (A11Y-004); rodada com TalkBack.
- **Recomendação de aceite:** aceite com condições (A11Y-001 corrigido e uma rodada de TalkBack).

## Para o coordenador (00)

**As 5 mais importantes:**

1. **A11Y-001 (P2):** o botão principal de tocar não diz ao leitor de tela se o toque vai pausar ou continuar.
2. **A11Y-004 (P3):** pílulas, partes e ações das gravações com 44 px, contra os 48 px do README; a barra do miniplayer tem 20 px de altura.
3. **A11Y-003 (P3):** o `Segmentado` deixa o `aria` trocar o texto visível; "Desligado" vira "Até parar".
4. **A11Y-006 e A11Y-005 (P3):** no `Passo`, o foco se perde no limite, e restaurar só funciona com duplo clique num elemento sem foco.
5. **R-01:** o seek pelo TalkBack pode não mover o som (só no aparelho).

**O que pode duplicar:** o A11Y-001 com a 07 ou a 04 (estado do player). O A11Y-004 com a 22 (README e tokens). O R-05 com a KAR-002 da 09. O cenário de solo de voz com o achado P3 da 01. O A11Y-011 com a 19 (cobertura do verificador).

**Tratar primeiro:** o A11Y-001 (troca de rótulo, mudança pequena), depois o A11Y-003 e o A11Y-006 (ajustes de componente que valem para todas as telas), e então uma rodada de TalkBack que feche os R-01 a R-07.
