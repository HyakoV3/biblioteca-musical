# Pendências fora do produto

O que falta além das funções do app: publicação, automação (CI/CD), revisão de código e testes, e (seção 12) o que ficou aberto das fases 1 e 2 do produto. As fases 1 e 2 estão arquivadas em [`archive/roadmap-fase-2.md`](archive/roadmap-fase-2.md) e [`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md); as ideias abertas, em [`roadmap-ideas.md`](roadmap-ideas.md); as já implementadas, no sumário
[`roadmap-implementadas.md`](roadmap-implementadas.md).

Legenda: `[ ]` a fazer · **(depende de ...)** o que bloqueia o item. Aqui ficam **só os itens abertos**: o que é feito vai para [`implementadas/`](implementadas/) (ver o índice `roadmap-implementadas.md`). · **(depende de ...)** o que bloqueia o item.

---

## 1. Publicação no GitHub

- [ ] Imagem de pré-visualização do repositório (*social preview*): `usesCustomOpenGraphImage` segue `false` (conferido em 2026-12-06). **(depende do responsável)**: o envio da imagem só se faz pela página de configurações do repositório.

## 2. CI/CD (GitHub Actions)

- [ ] Se o teste de ponta a ponta ficar lento ou instável, restringi-lo à `main` e ao disparo manual.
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

- [ ] O pedido do fluxo (`PROMPT_REVIEW` em `.github/workflows/claude-code-review.yml`) já é rigoroso (erros, recursos, corridas, segredos), mas ainda genérico. Pontos que a revisão deve cobrir neste projeto: segurança (rede só para o servidor de sons, conferência de
      SHA-256), acessibilidade (alvos de pelo menos 44 px, contraste, movimento reduzido) e dados de terceiros fora do Git.
      O pedido padrão do fluxo é genérico; dá para acrescentar esses pontos ao texto dele.

## 4. Testes automatizados

- [ ] Testes de **componentes** Svelte (montar e interagir com os `.svelte`): ficam de fora por enquanto, nenhum teste monta componente (a lógica pura já está coberta). O store `reproducao.svelte.ts` já é testado (o Vitest compila as runes; ver `implementadas/operacao.md`).

## 5. Ambiente de teste (emulador)

- [ ] O emulador mostra diálogos de "não está respondendo". Investigação de 2026-11-14 (só leitura): o log do sistema
      **não tem nenhum ANR do nosso app**; o DropBox do Android tem só 8 quedas nativas desde as 16h, **todas da
      pilha de Bluetooth do emulador**; o app instalado ali é uma compilação de **depuração x86_64 de 201 MB** (a do
      `tauri android dev`), bem mais pesada que o APK de teste de ~10 MB; a imagem é Android 17 com 4 GB de RAM.
      Para melhorar: testar com uma compilação de release para x86_64, aumentar a memória do emulador, e preferir uma
      imagem sem Play Store. Falta o texto exato do diálogo e de qual app ele vem. **(depende do responsável)**

## 6. Produto (resumo)

Sem item aberto aqui: karaokê (fases A e B, I-12 e I-26), timbres sintetizados (I-15), sons gravados (GeneralUser GS), créditos e licenças, 4 vozes no celular e partitura (I-08) estão feitos (ver [`implementadas/ideias.md`](implementadas/ideias.md)). O que continua aberto está na seção 12 abaixo e em [`roadmap-ideas.md`](roadmap-ideas.md).

## 7. Pendências vindas das ideias já implementadas

O que ficou em aberto **dentro** de ideias concluídas (a ideia em si está em [`implementadas/ideias.md`](implementadas/ideias.md)).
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
- [ ] **I-07 (sons gravados):** **flugelhorn e bombardino gravados** (nenhum banco livre tem os dois: hoje só sintetizados);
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
- [ ] **I-08 (partitura):** a autorização do Enéias para publicar os pacotes **já foi dada** (2026-11-26, ver `licencas-de-terceiros.md`); a marca de andamento do autor sai do SVG no pacote 006; coros 1 a 6 não convertidos. **(depende do responsável)**
- [ ] **I-12 (fase B) e I-26 (karaokê por nota):** nenhum teste automático muda o **zoom** com a curva da ligadura acesa (o código refaz a folga; só o celular conferiu); o e2e do **Gravador** falha com frequência no CI (ver I-03).
- [ ] **I-13 (afinador):** a **etapa 2 (ouvir e medir)** é a I-32 em [`roadmap-ideas.md`](roadmap-ideas.md); o Rust do app (`src-tauri`) ainda não lê `armadura` nem `modo` (o conversor já os grava no JSON).
- [ ] **I-19 (letra):** o **negrito** do coro e do final (I-33); os hinos **61, 162, 185 e 238** sem o bloco "Final"; o **283** (versos colados) precisa da foto; vetar os **45 hífens de pronome** dos hinos 1 a 30; letras pendentes do 61, 62, 185, 189, 198, 238 e 475. **(depende do responsável)**
- [ ] **I-22 (tela bloqueada):** o teste longo e o "hino todo" com as pausas de 2 s não foram registrados. O emulador não imita as economias de bateria dos fabricantes.
- [ ] **I-24 (Ajustes em cartões):** nada de função.
- [ ] **I-28 (abas da tela inicial):** a rolagem de cada aba não tem teste de ponta a ponta; confirmar a ordem das abas (Hinos primeiro).

- [ ] **Envio da gravação em Ogg (PR #133; funcionou nos dois destinos testados pelo responsável, o WhatsApp e mais um, em 2026-11-22/23; ver [`archive/ideia-enviar-audio-por-app.md`](archive/ideia-enviar-audio-por-app.md)):** testar o `.ogg` em Telegram (deve virar
      nota de voz), Signal, Messages e WhatsApp Business, e com gravações longas (10, 30 e 60 min; acima de ~34 min o arquivo passa de 16 MB).
      Opcional: **`.m4a`/AAC com `MediaCodec`** ("enviar como MP4"), só se algum destino recusar Ogg. **(depende do responsável)**
- [ ] **I-17 (último hino):** a posição (retomar de onde estava tocando) não foi feita (exigiria guardar a parte e o ponto e começar o hino pausado ali); guardar andamento, tom e instrumentos; ver no celular o anel da lista e o atalho **Continuar de onde parou**.
- [ ] **I-33 (negrito):** ver no celular o contraste do negrito no coro e no final (Alto contraste) e se atrapalha o destaque da sílaba.
- [ ] **I-51 (intensidade dos filtros de ruído):** suavizar o Médio e o Alto com uma escala interna de 1 a 12, ajuste de compilação, sem mudar a tela; ver a **I-51** em [`roadmap-ideas.md`](roadmap-ideas.md) (rascunho revisado; falta decidir se a escala vale em dB).
- [ ] **I-03 (Gravador):** renomear a gravação e ligá-la a um hino; o fone Bluetooth (atraso); confirmar no aparelho a gravação em segundo plano e com o hino no fone.
- [ ] **I-20 (Metrônomo), como futuro:** o gauge de ponteiro e os compassos irregulares 5 e 7, com agrupamentos.
- [ ] **I-29 (Reduzir ruído), o que sobrou:** o Médio e o Alto abafam notas longas de instrumento (ver a **I-51**); o custo de CPU e de bateria não foi medido.
- [ ] **I-31 e I-34 (distribuição pelo GitHub), o que sobrou:** `tools/publicar-pacote.sh`; a tag final sem `-rc` (o envio automático à Play nunca rodou); decidir se o nome do APK segue sem o commit; publicar o release `indice` (I-25, abaixo); uma cópia dos pacotes fora desta máquina; o iOS além do simulador (conta Apple ou PWA).
- [ ] **I-32 e I-35 (afinador que ouve):** o metrônomo continua tocando quando "Ouvir" liga (parar sem fone, função pura testável) e falta um e2e que toque em "Ouvir"; calibrar com gravações reais; decidir "ouvir com o tom soando, de fone" (o app já sabe se há fone).
- [ ] **I-39 (organizar gravações):** medir no Redmi 12C com 1000 e 5000 registros (cenário G de [`medicoes-redmi-12c.md`](medicoes-redmi-12c.md): leitura < 200 ms e < 1 s, filtro < 30 ms, memória); testar no aparelho o modo "Selecionar", o "Liberar espaço" e o TalkBack nos diálogos; o que ficou fora: a **nota** por gravação, o **desfazer** de uma exclusão avulsa, o **backup** (exportar tudo, zip) e o botão "Voltar" do Android para sair da seleção (hoje só o Esc e o botão "Sair da seleção"; o "Liberar espaço" fica em Ajustes → Gravação).
- [ ] **I-40 (player das gravações):** no aparelho: a gravação seguir tocando com a tela bloqueada e o app em segundo plano (serviço de reprodução), o comportamento no Android 17, o seek na barra em WebM longo (mais de 30 min; sem Cues pode ser lento ou impreciso) e a notificação com Parar e Tocar/Pausar. Gravações com mais de 1 h perdem a CPU com a tela apagada (limite do wake lock do serviço, só ilimitado para gravação e metrônomo): decidir se muda o nativo. Depois do teste: **velocidade** (0,75× a 1,5×, só no item, com `preservesPitch`), pular 5 s e 15 s, repetir trecho (A-B), lembrar o ponto, `MediaSession` na tela de bloqueio (trabalho nativo) e o toque no título levar ao item (hoje leva só à aba). O cartão "Sua gravação" (não guardada) mantém o `<audio controls>` nativo.
- [ ] **I-37, I-38 e I-41:** testar no aparelho com o hinário completo (busca), saber qual canal o professor vê em cada app de mensagem (contexto) e ajustar os números do suavizador no trompete.
- [ ] **I-49 (troca rápida):** o arrasto por toque só se prova no celular; a colisão com a faixa "Gravando" não é tratada.
- [ ] **I-53 e I-54 (partituras por tom):** o aviso de atualização só aparece com uma versão nova do app (o índice remoto da **I-25** já existe; falta publicar o release `indice`).
- [ ] **Perguntas e itens que ficaram nos documentos arquivados (movidos para `archive/` em 2026-12-05).** O texto de cada um está no arquivo; aqui ficam
      só os que seguem sem resposta registrada. **Conferir antes de fechar**: parte pode ter sido decidida na implementação sem anotação, e então basta marcar como feita.
      - **I-32 e I-35** ([`archive/ideia-detectar-nota-tocada.md`](archive/ideia-detectar-nota-tocada.md), seções "O que falta para fechar a I-35" e "Perguntas ao responsável"): o Dó central é Dó3 ou Dó4;
        quais instrumentos que transpõem a orquestra usa; o nome grande congela quando o som para; a tuba na v1; com instrumento fixado, o nome grande passa para a nota escrita;
        a bola some sem som; confirmar que `--use-file-for-fake-audio-capture` funciona no Chrome do CI (e2e com 440 Hz); `docs/teste-de-uso.md` com o Afinador que usa o microfone (o `SECURITY.md` já diz); teste no aparelho (`getSettings()`, tuba, Bluetooth, sala de ensaio).
      - **I-37, busca** ([`archive/ideia-busca-inteligente.md`](archive/ideia-busca-inteligente.md)): se o músico busca por verso e com que termos; Enter abre o exato; busca por tom segue a notação escolhida (letras ou sílabas);
        medir a busca no celular real (só medida no computador); ñ e acentos com `normalize("NFD")`; stemming ("pecado" x "pecados"); ordem alfabética como opção quando houver mais de um acervo; "último aberto" por acervo.
      - **I-38, contexto** ([`archive/ideia-gravacao-com-contexto.md`](archive/ideia-gravacao-com-contexto.md)): padrão do interruptor "Anexar o que eu ouvia"; o professor precisa de instrumento e volume ou só das vozes; linha do tempo (v2);
        bpm por clique ou por tempo no compasso composto; nome do arquivo informativo; o tom de referência do Afinador entra; gravar sem fone com o hino aberto como contexto; se WhatsApp e Telegram mostram `EXTRA_TEXT`, o nome ou o `COMMENT` do áudio.
      - **I-41, suavizador** ([`archive/ideia-suavizar-afinador.md`](archive/ideia-suavizar-afinador.md)): o que mais incomoda (tremor, número piscando ou pulo na troca); o leitor de tela recebe o valor calmo; a primeira nota depois do silêncio sem suavizar; a zona morta de 1,5 cent; um valor fixo por APK (as constantes não vêm de fonte nenhuma, só do trompete do responsável).
      - **I-53, partituras por tom** ([`archive/ideia-partituras-por-instrumento.md`](archive/ideia-partituras-por-instrumento.md)): rótulo da tonalidade na lista e no cabeçalho (a do Dó ou a escrita do instrumento); atalho para trocar de tom na aba Partitura; Ré e Sol (a autorização do Enéias precisa valer para cada tom); coros 1 a 6 ignorados pelo conversor em todos os tons.
- [ ] **O que falta nas ideias parciais de `roadmap-ideas.md` (conferido em 2026-12-05; o texto de cada uma segue lá):** **I-30** coros 1 a 6 e as letras pendentes; **I-52** o Python de `tools/` está com 0 FAIL, mas restam WARN (ver o item do Tezcat) (a pasta `content/hinario-480/pipeline/` já saiu da varredura, por `skip_files` no `tezcat.toml`); **I-62** LEVE-04, 01b, 06, 08, 09, 10, 11 e 12 (dependem de medir no Redmi 12C);
- [ ] **I-56 (rolagem da partitura):** ver no aparelho a suavidade no WebView, a barra de gestos, o arrasto e inércia do dedo, o TalkBack e a rotação.
- [ ] **I-57 (diagnóstico de som, etapa da música):** rodar a etapa nos dois aparelhos (Motorola e Redmi) com o rc30 e calibrar os limiares; o laço de gravação da I-58 (próximo item) cobre o som gravado.
- [ ] **I-27 (Versão e estado):** ver no aparelho o cartão Versão e estado em Ajustes, o botão Copiar o estado (colar num relato) e a leitura com o TalkBack.
- [ ] **I-58 (diagnóstico de som, fase 2: gravar e detectar):** rodar o laço (notas Lá3, Lá4, Lá5 e Lá6 gravadas pelo Gravador e lidas pelo detector do Afinador; o primeiro resultado no Redmi 12C está em [`implementadas/ideias.md`](implementadas/ideias.md) (I-58): Lá3 e Lá4 saem fracos da caixinha e só avisam; falta o Motorola e a caixinha tampada, o volume em 0, 30 e 100%, o fone e o iPhone) no Motorola e no Redmi e calibrar `TOLERANCIA_CENTS`, `LEITURAS_CORRETAS_MIN`, `FRACAO_CORRETA_MIN` e `GRAVADO_MUDO_PICO_DBFS`; ver a caixinha tampada, o volume em 0, 30 e 100%, o fone ligado e o iPhone (`audioSession` e MP4/AAC); guardar o áudio gravado para ouvir e compartilhar (opcional da ideia, só a pedido da pessoa) não foi feito.
- [ ] **Hino 453 (relato de 2026-12-04):** ao ouvir "Tocar o hino todo", a pessoa notou que várias vozes param e uma continua tocando, e que na partitura o destaque some mas o som toca de novo ("algum tempo perdido"). Conferido: as quatro vozes do 453 têm as mesmas 85 notas e terminam juntas em 96 batidas, os compassos batem com a partitura (21) e com o arquivo-fonte do MuseScore, e o plano toca a introdução, uma pausa de 2 s e três vezes de 96 batidas (estrofe e coro em cada vez). **Faltam:** em qual parte e tempo acontece, em qual modo (tudo, uma vez, introdução), com que instrumento (sintetizado ou gravado) e em qual versão (rc31 ou rc32: pode ser efeito da cauda da amostra nas notas longas de 5 batidas, do LEVE-01a ou do LEVE-03).
- [ ] **Hinos 205 e 348:** as vozes terminam em instantes diferentes (205: soprano e contralto em 72,5, tenor e baixo em 72,0; 348: 51,667 contra 52,0). Pode ser legítimo; conferir no papel.
- [ ] **I-58, nível do laço:** no Redmi 12C o nível do laço quase não mudou entre o volume da mídia 2/15 e 9/15 (−24,3 e −24,1 dBFS), enquanto os bipes mudaram uns 21 dB. Sem explicação ainda.
- [ ] **Anel da lista (corrigido, #482):** o rc32 tinha o anel dourado do último hino e o anel de foco do teclado cortados na lista; a correção está no app desde a rc37. Falta só ver no aparelho.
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

## 9. Pacote de exemplo (5 hinos de domínio público) e a rodada de 2026-11-27

O que ficou em aberto depois da #225 e do `v0.3.9-rc10`. O guia do pacote é [`pacote-de-exemplo.md`](pacote-de-exemplo.md); a procedência, [`licencas-de-terceiros.md`](licencas-de-terceiros.md).

- [ ] **Ver e ouvir os 5 hinos no celular** (aba Partitura em retrato e paisagem, o compasso e as notas acendendo com o karaokê, as ligaduras, a letra no idioma original). Só o hino 2 e a lista foram vistos, no emulador. **(depende do responsável)**
- [ ] **Comparar a partitura desenhada com o PDF do Mutopia.** As notas foram conferidas contra o `.mid`; o desenho, só a olho em dois hinos.
- [ ] **Harmonizadores sem crédito.** As páginas do Mutopia não dizem quem harmonizou cada edição (a fonte citada é o cyberhymnal.org, não conferido). O CPDL não abriu (desafio anti-robô do Cloudflare); as edições dele ficam como alternativa, com a licença conferida.
- [ ] **Andamentos lentos** nos hinos 2 e 4 (50, os do `.mid` do Mutopia): decidir se o exemplo adota um andamento mais usual. **(depende do responsável)**
- [ ] **Isolar o peso do exemplo no APK** (o `main` puro contra o `main` com o exemplo) e decidir a ideia **I-45**. As letras em português são a **I-44**; os créditos no app (I-46) estão feitos.
- [ ] **Tezcat (2026-12-06, depois da rc38):** a catraca passa com **0 FAIL**, e o relatório completo (`tzt . --profile strict --no-baseline --dup --dup-include-tests`) também: **0 FAIL e 470 avisos (WARN)** (eram 23 FAIL e 838 WARN antes das PRs #527 a #550; a duplicação, que a catraca não mede, caiu de 7,1% para 3,5% em Rust). Faltam: **encolher o `tezcat-baseline.json`** com o que sumiu; e os WARN que pedem redesenho e os agentes pularam de propósito (Params em API pública com muitos chamadores: 223; SRP de classes coesas: 44; Tamanho: 38; OCP: 49; Nesting de callbacks: 54; DRY: 26; DIP: 7). Antes de mexer neles, decidir caso a caso se o redesenho vale; o baseline só deve encolher.
- [ ] **`achar_musescore` (hoje em `tools/partituras/musescore.py`) aceitar uma lista** em vez de uma string (comentário do Vandame na #225: caminho com espaço e Windows). A função já **devolve** uma lista, mas `--musescore` e `BM_MUSESCORE` entram como texto e passam por `shlex.split`, que cobre o Linux (caminho com espaço só entre aspas); `tools/gerar-exemplo.py` monta o comando do copiador com `shlex.join`.
- [ ] **e2e do Ajustes:** na rodada da #225 houve uma falha "depois de confirmar a remoção o foco não se perde no `<body>`" que não se repetiu; acompanhar se volta (junto do e2e do Gravador, que já oscila).
- [ ] **Release final:** as tags seguem de pré-lançamento (hoje até a `v0.3.39-rc39`; `git tag` não tem nenhuma sem `-rc`); falta a tag sem sufixo e, se for o caso, `ENVIAR_PLAY_STORE=true` (ver [`release-e-apk-no-github.md`](release-e-apk-no-github.md)). A automação de bump e RC é a **I-42** (`tools/release.py`; ver a pendência abaixo).
- [ ] **Imagem de pré-visualização do repositório** (seção 1) e o que continuar da seção 7.

## 10. Google Play: o que falta para fechar o app (2026-11-30)

O app já foi criado na Play Console e um primeiro AAB foi enviado (com o ID antigo `br.pro.bibliotecamusical`; o app atual da Play Console usa `app.bibliotecamusical`, ver a I-53 e o ID em [`implementadas/operacao.md`](implementadas/operacao.md)). Respostas já dadas: sem anúncios, sem login, classificação de conteúdo "Todos os outros tipos de aplicações" com tudo "Não" (esperado: Livre), público-alvo **13 a 15, 16 a 17 e 18+** (nenhuma faixa até 12 anos, para não cair na política Famílias), sem recursos financeiros.

- [ ] **Segurança dos dados.** Marcar "Não" para coleta e compartilhamento de dados obrigatórios (conferido: sem Firebase, analytics nem crash reporting; a rede do app é restrita ao servidor dos sons em `capabilities/default.json`). **(depende do responsável)**
- [ ] **Apps governamentais e Saúde:** marcar "não se aplica". **(depende do responsável)**
- [ ] **Categoria na Play Console:** "Música e áudio"; não dá para conferir pelo repositório. **(depende do responsável)** O e-mail público de contato já existe e está no site e no app (`contato@bibliotecamusical.app`, conferido na página em 2026-12-06).
- [ ] **Página "Detalhes do app":** nome, descrição curta (até 80 caracteres), descrição completa, ícone de 512 px, imagem de destaque de 1024×500 e pelo menos 2 capturas de tela. **A descrição não pode dizer que "nada é enviado a servidores"**: citar o download opcional dos sons. **(depende do responsável)**
- [ ] **Envio automático à Play Store:** o `release.yml` só envia em tag final e exige o segredo `PLAY_SERVICE_ACCOUNT_JSON` e a variável `ENVIAR_PLAY_STORE=true`; em 2026-12-06 `gh secret list` e `gh variable list` continuam sem nenhum dos dois (só há os segredos da assinatura do APK e os do Vandame).
- [ ] **Teste fechado:** conta pessoal nova exige 12 testadores por 14 dias antes de produção. O AAB do rc23 (versionCode 3023) foi o primeiro enviado ao app `app.bibliotecamusical` em teste fechado, e a rc37 está ao vivo na Play. **A aprovação e a contagem dos 12 testadores por 14 dias não estão registradas aqui: conferir na Play Console.** **(depende do responsável)** `ENVIAR_PLAY_STORE=true` só nas tags finais.

## 11. Combinado na conversa de 2026-11-30 e ainda sem lugar nos outros roadmaps

- [ ] **Barras do Android seguindo o tema (#322): não testado no aparelho.** Conferir os ícones claros e escuros da barra de cima e da de baixo conforme o tema, e a navegação de 3 botões sem a película cinza. **(depende do responsável)**
- [ ] **Afinador com o Lá e a nota escolhida lado a lado (#334, #337): ver no aparelho** se resolve a confusão de um testador que só apertava o Lá fixo. A contagem agora é "Parar · 8 s"; a 320 px o texto pode quebrar. Se ainda confundir ou quebrar, rever a proporção (hoje 34/66; 40/60 foi considerado e deixado de lado) e o layout. **(depende do responsável)**
- [ ] **Botão de troca rápida no Metrônomo (#333): ver no aparelho.** Sem fone, o toque no círculo de gravar desligado faz o botão piscar e ele leva ao Gravador. **(depende do responsável)**
- [ ] **Numeração das oitavas.** O app usa a notação científica (Dó central = Dó4, Lá 440 Hz = Lá4); o responsável e o irmão dele, trompetistas em Si♭, dizem Lá3. Decidido manter Lá4 por coerência com as notas recentes e o seletor de oitava. Fica a ideia de um ajuste "numeração das oitavas" em Ajustes (Lá3 ou Lá4). **(depende do responsável)**
- [ ] **Ícone da notificação (#323): melhorias sugeridas e não registradas.** A silhueta pequena precisa ser monocromática (o sistema a tinge); a imagem grande pode ser colorida. Rever o desenho em tamanhos pequenos e em temas diferentes.
- [ ] **CHANGELOG da 0.3.10 e anteriores sem a lista de commits.** O responsável disse "antes disso não precisa"; fica registrado como escolha, e `python3 tools/mudancas.py --historico` preenche se mudar de ideia.
- [ ] **Arquivos do ícone de launcher do template do Android sem uso.** O ícone de verdade é colorido, adaptativo, com camada monocromática; os arquivos do template são sobras. O responsável pediu para não mexer; só registrar que existem.
- [ ] **I-53, o que sobra:** a pasta `partituras/<tom>.novo` órfã (app morto no meio da primeira instalação de um tom: só some ao reinstalar ou remover o tom, por `remover_partituras` em `src-tauri/src/pacote/disco.rs`; falta varrer em `carregar_instalado` segurando a trava do conteúdo) e **conferir a autorização do Enéias para os tons novos** (nota "Pendente" em `licencas-de-terceiros.md`). **(depende do responsável)**

## 12. O que ficou aberto das fases 1 e 2 (consolidado em 2026-12-02)

Os roadmaps das fases 1 e 2 foram arquivados ([`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md), [`archive/roadmap-fase-2.md`](archive/roadmap-fase-2.md)); o que já foi feito está em [`roadmap-implementadas.md`](roadmap-implementadas.md). Aqui só entra o que continua aberto, sem repetir o que as seções acima já cobrem. Itens que os textos antigos davam como abertos mas **já estão feitos** (autorização do transcritor, chave de assinatura própria, hospedagem dos sons e do pacote no repositório público `biblioteca-musical-pacotes`, ícone adaptativo com camada monocromática, "ver o ícone no emulador") ficaram de fora.

**Testes com pessoas e no aparelho**
- [ ] **Aplicar o roteiro de teste de uso** (`docs/teste-de-uso.md`) com 3 a 5 músicos, com o APK de teste, e corrigir o que dois ou mais repetirem (bloqueios primeiro). **(depende do responsável)** Os testadores do teste fechado do Play e o do Redmi 12C são o começo disso.
- [ ] **Auditoria no aparelho:** o que a auditoria só pôde provar com Android (serviço, WebView, CSP) está nos itens "MANUAL" de `docs/auditoria/rodada-202611/00-plano-de-ajustes.md`; o roteiro V1 a V16 deve passar num aparelho real.
- [ ] **Áudio com a tela apagada:** validar num aparelho antes de prometer **(depende do responsável)** (a seção 7 tem o teste longo do I-22).
- [ ] **Acessibilidade:** teste com TalkBack (a árvore lida por `uiautomator` sem TalkBack não serve para auditar) e **fonte ampliada** (Configurações → Acessibilidade → Tamanho da fonte) sem cortes ou sobreposições.
- [ ] **Idiomas da direita para a esquerda (RTL):** não tratado. Ao incluir um, trocar margens e alinhamentos fixos por propriedades lógicas e testar o espelhamento.
- [ ] **Diagnóstico de som:** calibrar os limiares num aparelho real (volume 0, 30% e 100%, caixinha tampada, com fone). O primeiro teste (Motorola edge 30 pro) já achou um erro, corrigido na 0.3.28.

**Som**
- [ ] **Flugelhorn e bombardino gravados:** nenhum banco livre os tem (General MIDI não inclui os dois); hoje são só sintetizados, por mistura de instrumentos medidos, aprovada de ouvido pelo responsável.
- [ ] Conferir **na documentação oficial** do Android o que o sistema oferece de MIDI (a pesquisa da I-07 usou só buscas e código-fonte do AOSP).
- [ ] Os timbres sintetizados de metais e palhetas (I-15) **ainda precisam ser ouvidos** pelo responsável (prévias em `tools/previas-timbres.mjs`).

**Conteúdo e direitos**
- [ ] **Coros 1 a 6:** o conversor os ignora; o responsável decidiu em 2026-12-02 que serão convertidos. Hinários 1 a 4: nenhuma fonte encontrada. (Os 480 hinos do Dó já estão convertidos e publicados: ver [`implementadas/hinario.md`](implementadas/hinario.md).)
- [ ] Revisar com arquivo real o que o conversor ainda não viu: quiálteras, outras estruturas de repetição (três casas, D.C., coda), ligadura que atravessa o corte e finais diferentes do hino 457. (Os 480 hinos reais já passaram pelo conversor, e as ligaduras de prolongamento ganharam tempo no pacote 005 e as de expressão no 007, e o 008 corrigiu as curvas duplicadas; ver [`pacote-de-partituras.md`](pacote-de-partituras.md).)
- [ ] Letras com erros da partitura: o arquivo de correções existe (I-05, [`correcoes-da-letra.md`](correcoes-da-letra.md)); falta escrevê-lo para os hinos reais, conforme os defeitos aparecem.
- [ ] **Direitos das letras, das músicas e da edição do hinário:** a autorização do transcritor está registrada, mas faltam os dos titulares das letras e músicas e da edição, antes de uma distribuição aberta. O pacote de exemplo (domínio público) não tem esse problema. O responsável declarou em 2026-12-02 que os direitos estão resolvidos (ver a I-30 em [`roadmap-ideas.md`](roadmap-ideas.md)), mas isso ainda **não está registrado** em `licencas-de-terceiros.md`, que segue dizendo que esses direitos continuam sem registro. **(depende do responsável)** Também pesa na decisão do iOS (ver abaixo).

**Plataformas**
- [ ] **iOS ou PWA:** decisão em andamento. A primeira etapa (Fase A: compilar no simulador do CI sem assinatura, `.github/workflows/ios-pr.yml`) está **mesclada** (PR #385, 2026-12-02); o projeto Xcode gerado agora é **versionado em `src-tauri/gen/apple`** (`project.yml`, `Info.plist`, entitlements, `Sources/`, `Assets.xcassets`, `Podfile`, o `.xcodeproj` e `ExportOptions.plist`; o `.gitignore` da pasta deixa de fora `build/`, `Externals/` com a `libapp.a` de ~450 MB, `Pods/`, `assets/`, `xcuserdata/` e chaves de assinatura) e o `tauri ios init` só roda se a pasta faltar. A versão (`CFBundleShortVersionString` e `CFBundleVersion`) fica no `project.yml` e no `Info.plist` gerados e é subida pelo `tools/bump.py`; o `ios-pr.yml` avisa se o build reescrever algum arquivo versionado. Também está mesclado o `.ipa` de aparelho **sem assinatura** (`ios-aparelho.yml`, PR #457, 2026-12-03), que a tag anexa ao release (PR #458) para sideload com Apple ID gratuito ([`ios-instalar-no-iphone.md`](ios-instalar-no-iphone.md)). Falta o build assinado (TestFlight); o plano completo e a revisão ainda estão fora do repositório. TestFlight e App Store exigem a conta Apple Developer (~US$ 99/ano); sem ela, só o sideload com Apple ID gratuito (perfil de 7 dias). Perguntas abertas: conta Apple, iPhone para testar e autorização de direitos. **(depende do responsável)**

**Ideias deixadas de fora (sem prazo)**
- [ ] Favoritos e histórico **dos hinos** (D4, opcional, conforme o retorno dos testes). Não existem: a estrela de favorita é só das gravações (I-39) e a lista de recentes é só do metrônomo e do afinador.
- [ ] Editar notas dentro do app (hoje: editar o `hinario.json` e importar de novo).
- [ ] Decisão visual: ver o dourado da identidade no emulador e no aparelho. O dourado já está adotado e aplicado (decisão de 2026-11-14, em [`archive/roadmap-uxui-inicial.md`](archive/roadmap-uxui-inicial.md); uso descrito em [`design-tokens.md`](design-tokens.md)); falta só o responsável ver no aparelho. **(depende do responsável)**


## 13. Em andamento ao fim da sessão de 2026-12-04 (fila combinada)

Ordem combinada com o responsável; **bump, PR, mescla e tag do rc33 estão liberados para depois dos itens 1 e 2** (tratamento padrão em tudo; versão por `tools/bump.py 0.3.33 --aplicar`).

- [ ] Hino 453 ("depois voltamos nesse caso"): aguarda parte, modo, instrumento e versão.

## 14. Pendências ao fim da sessão de 2026-12-05

- [ ] **Diferenças das estrofes coladas, ainda NÃO aplicadas (o responsável confirma; "nos favor" → "nos lavou" no 37 e "mino vança" → "reino avança" no 44 já foram corrigidos no `80e07f26`):** 313 coro "Arrebatado aos céus" → "Arrebatados aos céus"; 31 estrofe 1 "nós temos," → "nós temos." e estrofe 2 "Rei da glória," → "Rei da glória;" e estrofe 3 "palavra" → "Palavra", "por nos exaltada" → "por nós exaltada", "Pois é nosso reino" → "Pois é nosso o reino"; 37 estrofe 2 "N'Ele confiemos esperemos" → "confiemos e esperemos", estrofe 3 "libertou," → "libertou;", "Sobre -a cruz" → "Sobre a cruz"; 86 estrofe 1 "assim sempre serás" → "assim, sempre serás"; 116 estrofe 3 "dar Te" → "dar-Te" e "provêm?!" → "provém?!", estrofe 4 "No me" → "Nome".
- [ ] **Diferenças que sobraram entre as estrofes do grupo C e o hinário, NÃO aplicadas (o responsável confirma; só sobrou maiúscula de começo de linha, pontuação e "a fim"/"afim"; as palavras faltando ou partidas dos hinos 36, 74, 311 e 411 foram corrigidas no hinário `80e07f26`):** 192 [1] "Seus." → "Seus" | [Coro] "Rei" → "Rei." | [3] "a fim" → "afim"; 74 [1] "ensinou" → "Ensinou"; "a" → "A"; "consumiram" → "Consumiram"; "portanto," → "Portanto," | [2] "mas" → "Mas"; "veio" → "Veio"; "sufocada," → "Sufocada,"; "portanto," → "Portanto," | [3] "outra" → "Outra"; "cem" → "Cem"; "que" → "Que"; "que" → "Que"; 151 [1] "não" → "Não"; "invocares," → "invocares" | [2] "em" → "Em"; "andarás" → "Andarás" | [3] "invocares" → "Invocares"; 341 [1] "eterno," → "eterno"; 333 [1] "seu." → "Seu." | [2] "Ele" → "Ele,"; 325 [Coro] "findará." → "findará" | [3] "Deus que" → "Deus, Que"; 154 [Coro] "nas" → "Nas"; 17 [Coro] "Vem," → "Vem"; "com" → "Com" | [2] "Forte" → "forte"; 62 [1] "imenso" → "Imenso"; "a fim" → "Afim" | [2] "me" → "Me"; "oh! vem" → "Oh! Vem" | [3] "do" → "Do"; "atende" → "Atende" | [4] "espero" → "Espero"; "amor," → "amor;"; 411 [3] "eu" → "Eu"; 187 [Coro] "não" → "Não" | [3] "fala," → "fala"; 311 [3] +"é".
- [ ] **Nota extra do Tenor no som (hino 453, a revisar; o responsável não tem certeza do problema):** a partitura e a letra estão certas, só o som toca uma nota a mais no Tenor. Dados: Tenor e Baixo têm o mesmo ritmo (85 notas cada); o Tenor reataca a mesma nota onde o Baixo muda, e no `.mscx` só há ligadura (`Tie`) nos compassos 6, 11 e 21. Hipótese: na partitura impressa há ligadura nesses pontos e o conversor não a conhece. Há uma lista de 85 hinos suspeitos (Tenor é a única voz que repete a nota; falsos alarmes prováveis), por exemplo 333, 127, 84, 85, 429, 324, 340. Conserto provável: emenda explícita por hino, citando compasso e tempo pela numeração da partitura (por isso a numeração vem antes). Rever o problema com o responsável antes de mexer.
- [ ] **LEVE-04/01b/06/09/11/12** dependem de medição no Redmi 12C ([`medicoes-redmi-12c.md`](medicoes-redmi-12c.md)); **LEVE-08: feito (#615), só sugere** (a pessoa liga se quiser; ver a linha do LEVE-08 na I-62 em `roadmap-ideas.md`); falta só conferir de ouvido e medir o ganho no Redmi 12C. **LEVE-13 (feito na PR #616): o Diagnóstico de som mede a memória** (RAM total, livre, usada pelo app e pressão durante a música), porque os estalos ficam mais evidentes em celulares de 4 GB; falta só conferir os números num aparelho de 3 a 4 GB (o PSS do app subconta: a WebView roda em outro processo); desenho em `roadmap-ideas.md`.
- [ ] **Pontuação e maiúscula das estrofes coladas (grupos B, C e D): aplicar na rc39** (não entrou na rc37 nem na rc38) (decidido pelo responsável em 2026-12-05; só pontuação, maiúscula de começo de linha e aspas, não troca de palavra nem o apóstrofo reto de "minh'alma", nem o "as" a mais do bloco do 56).

## 15. Pendências ao fim da sessão de 2026-12-06

- [ ] **Conferir no aparelho a rc39 (`v0.3.39-rc39`, versionCode 3039, já enviada à Play em 2026-12-06) e o que entrou depois, para a rc40** (o responsável já está testando). **rc39:** as letras **S, C, T e B** (S, A, T e B em inglês) no resumo do card Vozes (ligada x desligada sem depender só de cor; TalkBack lendo "Soprano, ligada"); "Copiar estado" e os botões do Diagnóstico de som em largura total e os dois ⓘ novos (Diagnóstico e numeração das oitavas); no Gravador, "Selecionar" e a barra da seleção na largura toda e "Sair da seleção" à direita; **"Liberar espaço" em Ajustes > Gravação**; a tela **sem recarregar nem esticar ao puxar** (Android 14); e, da rc38, a cor por zona da faixa "afinado", os três ⓘ do Gravador e do Afinador e as entradas novas de Créditos e licenças. **Já na `main`, ainda sem tag (rc40):** o "(Científica)" e o "(Yamaha)" como subtítulo menor sob a numeração das oitavas (#574; conferir a 320 px com fonte ampliada, as duas opções com duas linhas) e a nova **ordem dos cartões de Ajustes** (#575; conferir a 320 px, o "+" da aba Partitura abrindo o Conteúdo, que agora é o 3º, e os cartões lembrados). Os itens detalhados de cada ideia estão na seção 7.
- [ ] **Publicar o release `indice`** em `HyakoV3/biblioteca-musical-pacotes` (ver a I-25 na seção 7): sem ele o botão Atualizar não faz nada. **(depende do responsável)**
- [ ] **Avisos da Play Console sobre exibição de ponta a ponta (Android 15), a analisar com calma** (registrado em 2026-12-06; o responsável disse que os avisos já apareciam antes). Dois avisos: (1) "a exibição de ponta a ponta pode não estar disponível para todos os usuários" (apps com SDK 35 ou mais são mostrados de ponta a ponta por padrão; a Play sugere tratar os recuos ou chamar `enableEdgeToEdge()`); (2) "o app usa APIs ou parâmetros descontinuados para exibição de ponta a ponta e de janela" (descontinuados no Android 15). **O que já se sabe (conferido no código em 2026-12-06):** `MainActivity.onCreate` já chama `enableEdgeToEdge(...)` com barras transparentes (veio com a #322), `PonteTema` usa `WindowInsetsControllerCompat`, e o `targetSdk` é 37; o nosso código não chama `setStatusBarColor`, `setNavigationBarColor` nem `setDecorFitsSystemWindows`. **Hipóteses:** o aviso (1) pode ser de um envio anterior ao `enableEdgeToEdge` (a Play avalia o último envio); o aviso (2) pode vir de uma biblioteca (Material 1.14, AppCompat 1.8, `androidx.activity` 1.10.1 ou o Tauri/Wry). **Próximos passos:** o responsável abrir o "Ver detalhes" de cada aviso na Play Console (lista a classe e o método) depois do envio da rc39; e analisar o APK da rc39 (`dexdump` ou `apkanalyzer`) para ver quais classes chamam as APIs antigas e se atualizar a biblioteca resolve; depois testar a tela de ponta a ponta no Android 15 e 16 (recuos da barra de status, da navegação, do recorte da câmera e do teclado). **(depende do responsável para ler os detalhes na Play Console)**

- [ ] **rc40 (`v0.3.40-rc40`): segurada por enquanto** (o responsável pediu em 2026-12-06). Quando mandar: `python3 tools/release.py preparar --aplicar`, PR do bump, CI da `main` verde no commit do bump e `tag --aplicar`. Levaria o subtítulo das oitavas (#574) e a ordem nova dos Ajustes (#575) e, se já estiver pronta, a **pontuação e a maiúscula das estrofes coladas** (item da seção 14; decidida, ainda não aplicada). **(depende do responsável)**
- [ ] **I-65 (Ajustes: separar ou juntar cartões), decidir para frente:** a recomendação do UX1 está em [`ideia-ajustes-estrutura.md`](ideia-ajustes-estrutura.md) (separar "Notas e oitavas" do Idioma; levar a Troca rápida para dentro de Aparência; manter Saída de áudio e Diagnóstico separados, com um atalho de um para o outro; renomear Créditos para "Créditos e licenças"; extrair o `CartaoConteudo.svelte` no código sem mudar a tela). Nada implementado além da ordem (#575). **(depende do responsável)**
- [ ] **Decisões do responsável, deixadas para frente (2026-12-06):** (1) **o app já está público na Play?** O `android.md` assume só teste fechado e sem página pública (a URL pública deu 404 em 2026-12-06); se estiver, trocar a frase da loja nos três `android*.md`; (2) **a contradição dos direitos:** a declaração de 2026-12-02 (I-30 em `roadmap-ideas.md`) diz que estão resolvidos, mas `licencas-de-terceiros.md` ainda diz que não há registro: registrar o que vale; (3) **publicar o release `indice`** (item acima; é o que faz o botão Atualizar funcionar); (4) **encolher o `tezcat-baseline.json`** com as entradas que sumiram nas rodadas de 2026-12-06 (PR pequena; o arquivo só pode encolher, e os 470 avisos restantes não entram nele). **(depende do responsável)**
- [ ] **Retenção automática de gravações** (ideia a decidir, nascida de uma dúvida em 2026-12-06): hoje o "Liberar espaço" é manual (30, 90 ou 180 dias, escolhidos no diálogo; as favoritas ficam de fora, a não ser que a pessoa marque). Uma retenção de verdade (guardar o prazo e limpar sozinho ao abrir o app) não existe. Se for desejada, decidir antes: se as favoritas ficam de fora, se avisa antes de apagar e se pode ser desligada; e registrá-la como ideia `I-NN` em `roadmap-ideas.md`.

- [ ] **Moto G54 5G (celular da esposa do responsável; Android 15, WebView 158): estalos e falhas nos sons sintetizados** (registrado em 2026-12-06). **O que se sabe:** visualmente tudo funciona; o problema é só o estalar e o clique do som **sintetizado**; os **sons gravados não foram testados** (o pacote não está instalado: "0 de 1 pacotes"). **Evidência do aparelho** (Diagnóstico de som exportado às 19:09, app 0.3.38 `a19adc4`; o "Estado do app" colado no mesmo dia também diz 0.3.38, e o responsável disse ter atualizado para a 0.3.39: conferir em Ajustes > Versão e estado): modo **automático**, saída pelo alto-falante, `baseLatencyMs` **5,3** (o buffer mais curto possível, 256 amostras a 48 kHz), `razaoRelogio` 0,954, os três bipes detectados com folga (39 a 59 dB acima do ruído), mas o veredito ficou "inconclusivo" e as etapas da música e do laço foram puladas (motivo "tons"). **Gravação feita pelo Edge 30 Pro** (79 s: o hino nos primeiros ~38 s e depois os bipes) **com o filtro de ruído do Android ligado**, então **não vale como prova**: o filtro abaixa nota sustentada. Nela, só como indício: 14 cortes de som (o maior, de ~360 ms, aos 24 s) e 17 picos de agudo no trecho do hino. **Hipótese a testar:** o buffer do modo automático é curto demais para esse aparelho (hino com 4 vozes e muitas notas ao mesmo tempo; os bipes simples saem limpos). **Próximos passos:** (1) o responsável refaz a gravação **sem filtro** num ambiente silencioso (por exemplo com o Gravador do app, "Reduzir ruído" desligado, que grava sem cancelamento de eco, supressão de ruído nem ganho automático) e eu analiso os cortes e estalos; (2) comparar, com o mesmo trecho, **Automático x Estável** (e Médio) em Ajustes > Saída de áudio; (3) testar os **sons gravados**; (4) rodar de novo o Diagnóstico de som na 0.3.39; (5) se o **Estável** resolver, o modo automático passa a escolher um buffer maior em aparelho intermediário (decisão para uma próxima rc, ligada à I-62 e à Saída de áudio). **(depende do responsável, para refazer o teste)** Os arquivos do teste ficaram em `Downloads/` do responsável, fora do repositório.
- [ ] **Redmi 12C: nada medido ainda** (aparelho de referência do app leve: Helio G85, 3 a 4 GB; roteiro e linha de base, o APK da rc31, em [`medicoes-redmi-12c.md`](medicoes-redmi-12c.md)). Dependem dessas medições, e já estão listados acima: **LEVE-04, 01b, 06, 09, 11 e 12** e a medição do ganho do **LEVE-08** (I-62, seção 14; já implementado), o **cenário G da I-39** (1000 e 5000 gravações), a etapa da música do Diagnóstico (**I-57**) e o laço (**I-58**, inclusive o nível que não mudou com o volume). Precisa de um Redmi 12C em mãos para medir; a ordem sugerida é medir a linha de base e só depois cada LEVE. **(depende do responsável)**
