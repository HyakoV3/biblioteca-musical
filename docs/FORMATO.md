# Formato de dados

O app lê um pacote de conteúdo local (pasta `content/`, não versionada). Exemplo com
dados **fictícios**, só para mostrar a estrutura (o pacote de exemplo embutido no app, `src-tauri/exemplo/hinario.json`, é outra coisa: 5 hinos reais de domínio público, gerados por `tools/gerar-exemplo.py` do [repositório de pacotes](https://github.com/HyakoV3/biblioteca-musical-pacotes), onde moram o gerador, as fontes e o conversor `mscx2json`):

```json
{
  "versao": 1,
  "hinario": { "id": "exemplo", "nome": "Hinário de exemplo" },
  "hinos": [
    {
      "numero": 1,
      "titulo": "Título de exemplo",
      "titulos": { "en": "Example title" },
      "tonalidade": "Dó maior",
      "andamento": 90,
      "letra": ["Linha 1 fictícia", "Linha 2 fictícia"],
      "partitura": "partituras/hino-1.svg",
      "vozes": [
        { "nome": "Soprano", "notas": [[0, 1, 72], [1, 1, 74]] },
        { "nome": "Baixo",   "notas": [[0, 2, 48]] }
      ]
    }
  ]
}
```

O app **lê**: `numero`, `titulo`, `tonalidade`, `andamento`, `letra`, `partitura`, `vozes` e os opcionais `final`, `introducao`, `sincronia`, `compassos` e `formula`
(descritos abaixo), e os de procedência `creditos` (hino), `hinario.faixa` e `hinario.licenca` (ver "Pacotes extras de hinos"). O conversor `mscx2json` também **gera** `armadura` e `modo`, que o app **não lê**: não precisam estar num pacote escrito à mão.

## Passadas e final

> **Vocabulário.** Na **interface**, cada vez que o hino é tocado do começo ao fim se chama **vez** ("3 vezes",
> "Terminar com o final"); é o termo natural em português. Nestes documentos e no **código**, usamos **passada** como
> nome interno **no conversor e no Rust** (`passada_final`), porque "vez" é genérico demais para código de dados. No
> front-end o módulo se chama `vezes.ts`. Em teoria musical, **volta** é o final alternativo (a "casa de 1ª ou 2ª vez"),
> e por isso **não** a usamos para outro sentido. A palavra "passada" não é termo musical padrão: é só o nome que
> demos internamente.

`vozes` traz as notas de **uma passada normal** do hino. Alguns hinos terminam de forma diferente na última
passada (o **final**). Para esses, o hino ganha um campo opcional `final` com as notas da **última passada
inteira**, com as mesmas vozes, **na mesma ordem e com os mesmos nomes** de `vozes`:

```json
{
  "numero": 457,
  "vozes": [{ "nome": "Soprano", "notas": [[0, 1, 64]] }],
  "final": { "vozes": [{ "nome": "Soprano", "notas": [[0, 1, 64], [1, 2, 62]] }] }
}
```

O tempo de cada versão começa em 0, em batidas. Todo hino tem uma **vez por estrofe da letra**
(no máximo 8; sem letra ou com uma estrofe, uma só). Num hino **com final**, a **última vez** usa `final` (e há no
mínimo 2 vezes); as anteriores, e todas as vezes de um hino sem final, usam `vozes`. A interface oferece **"Tocar o
hino todo"** (a introdução e todas as vezes em sequência, com 2 s de pausa entre as partes) e um botão para **cada
vez**, que toca só aquela, direto (por exemplo, "3ª ⚑" toca o final sem passar pelas outras). Enquanto o hino todo
toca, o botão da parte que está soando fica em destaque. Com uma só vez e sem introdução há um só botão de tocar.
Um arquivo cujo `final` tenha vozes diferentes das de `vozes` é recusado na importação, com uma mensagem que diz o hino
e as vozes.

### Introdução

Opcionalmente o hino ganha `introducao`: as notas do **começo da partitura até o fim da nota marcada com `*`**, com as mesmas
vozes, na mesma ordem e com os mesmos nomes de `vozes`, e o tempo começando em 0. A interface oferece um botão
**Intro** que a toca sozinha e, em **"Tocar o hino todo"**, toca a introdução antes da 1ª vez. Entre as partes (a
introdução e cada vez) há uma **pausa de 2 segundos**. Um arquivo cuja `introducao` tenha vozes diferentes das de
`vozes` é recusado na importação. Sem `introducao`, o botão não aparece.

**Onde a introdução termina.** O autor escreve o `*` sobre a **última nota da introdução** (e a fecha com a respiração): em 413 dos 480 hinos do Dó a sequência no
arquivo é `*`, acorde, respiração. Por isso a introdução vai até o **fim** dessa nota (que coincide com a respiração), e não até o começo dela. Se o `*` vem logo
antes de uma pausa, vai até o fim da pausa; se vem logo antes da respiração sem nota no meio, até onde a respiração está. (Até 2026-11-20 o conversor parava no começo
da nota marcada e cortava a última nota da introdução em 477 dos 480 hinos.)

```json
{ "numero": 457, "vozes": [{ "nome": "Soprano", "notas": [[0, 1, 64]] }],
  "introducao": { "vozes": [{ "nome": "Soprano", "notas": [[0, 1, 64]] }] } }
```

O conversor `mscx2json` gera `final` ao reconhecer, no MuseScore, o padrão: início de repetição, fim de
repetição junto da 1ª casa de volta, 2ª casa de volta logo depois e um trecho final até o fim. A passada
normal vai do começo ao fim da 1ª casa; a passada do final vai do começo até antes da 1ª casa, depois a 2ª
casa e o resto. Outras estruturas de repetição **não** são interpretadas: o conversor avisa e lê a partitura
uma vez, em ordem.

## Campos de identificação

- No cabeçalho `hinario`: `idioma` (opcional) é o **idioma do conteúdo** (título e letra), em código BCP 47
  (`"pt-BR"`, `"es"`, `"en"`). Ele é independente do idioma da interface. Com ele, a tela marca o título e a
  letra no idioma certo, e o leitor de tela pronuncia corretamente mesmo com a interface em outra língua.
  Sem ele, o app não marca o idioma do texto dos hinos.
- Em cada hino: `titulos` (opcional) é o **nome do hino por idioma da interface**: `{ "pt": "...", "en": "...", "es": "..." }`, cada chave opcional. `titulo` continua obrigatório e é o
  **padrão e a reserva** (em geral o título original, na língua da letra). O app mostra `titulos[idioma da interface]` e, se a chave falta, `titulo`: por isso, quando a interface está na
  língua original do hino, `titulos` não precisa repetir o título (a chave daquele idioma simplesmente falta). Hinário sem o campo funciona como sempre. É um extra: o Rust descarta idiomas
  desconhecidos e textos vazios, sem recusar o hino (um valor que não é texto recusa o hinário, como qualquer erro de tipo). Vale na lista, no cabeçalho do hino, no miniplayer, na notificação, no
  contexto das gravações e na busca, que acha o hino pelo título em qualquer dos idiomas (com a regra de acentos de sempre). O conversor `mscx2json` não gera `titulos` (o `.mscx` só tem um título).
- Em cada hino: `autoria` (opcional) é o crédito como aparece na partitura, por exemplo
  `"Fulana de Tal"`. Aparece sob o título do hino e na lista. O conversor monta esse campo a partir dos
  textos de moldura com estilo `Lyricist` e `Composer` do MuseScore (letrista primeiro, sem repetir).
  O `titulo` vem do texto com estilo `Title`.

## Áudio por síntese

Não há arquivos de áudio. O som é gerado por um sintetizador dentro do app a partir das
notas de cada voz. Cada nota é `[inicio, duracao, midi]`:

- `inicio` e `duracao` em **batidas** (o `andamento` em bpm converte para segundos);
- `midi` é o número da nota MIDI (60 = Dó central, 69 = Lá 440 Hz).
- **Faixa válida:** `inicio` finito e ≥ 0, `duracao` finita e > 0, `midi` de 0 a 127 e `andamento` de 20 a 300. O conversor falha, citando o arquivo, com qualquer valor fora disso, e o app **recusa o hinário inteiro** (erros `nota_invalida` e `andamento_invalido`).

O player permite silenciar vozes, mudar o andamento e transpor em semitons.
`letra` é uma lista de linhas. Uma linha vazia (`""`) separa as estrofes, e a primeira linha
de cada estrofe pode começar com o número ("1. ..."). O app mostra as linhas como estão.

**Como o conversor decide as quebras de linha.** A linha da letra acompanha o **verso** do poema, como no hinário impresso, mas a
partitura marca a respiração também **no meio do verso** (entre duas frases musicais). Por isso o `mscx2json` não quebra mais
em toda respiração: quebra só naquelas em que a **próxima palavra começa em maiúscula**, que é como o autor escreve o começo
de um verso (a continuação vem em minúscula). Duas ressalvas:
- Nome reverencial ("Jesus", "Senhor", "Te"...) é maiúsculo em qualquer lugar; ele só começa verso se o trecho anterior
  terminou em pontuação (`. ; ! ? : ,`). A lista fica em `REVERENCIAIS`, em `tools/mscx2json/src/main.rs` do repositório de pacotes.
- A regra só vale numa estrofe com **pelo menos duas respirações seguidas de maiúscula**. Se o autor escreveu tudo em
  minúscula, não há pista, e vale a quebra a cada respiração (o comportamento antigo).

**Erros de digitação que o conversor conserta sozinho**, sílaba a sílaba e antes de montar as linhas (`corrigir_silabas`, para
as marcas do karaokê já nascerem do texto certo):
- pronome colado ao verbo que termina em vogal acentuada, sem hífen (-lo, -la, -los, -las, -lhe, -lhes): ganha o hífen. Nesse caso
  um "I" maiúsculo no começo do pronome só pode ser um "l" digitado errado e também é consertado ("cantáIo" vira "cantá-lo");
- "~" literal vira espaço (como a elisão do MuseScore).

**O que o conversor NÃO adivinha:** qualquer erro com mais de uma leitura possível. Uma regra "esperta" que trocava "ãc" por "ãe"
errou: o autor tinha escrito "mãc" para **"mão"**. Um "I" no meio de uma palavra, fora do pronome, também não se mexe (poderia ser "l"
ou "i"). Esses casos são decisão do responsável, no arquivo de correções.

O que a regra não resolve: verso que o autor escreveu **sem respiração** na partitura (dois versos colados na mesma linha) e
**erros de digitação** que não seguem um padrão seguro. Esses casos se conseguem com o **arquivo de correções** da letra (opção
`--correcoes` do conversor): trocas explícitas, escritas pelo responsável e mantidas fora do Git; ver
[`correcoes-da-letra.md`](https://github.com/HyakoV3/biblioteca-musical-pacotes/blob/main/docs/correcoes-da-letra.md) (repositório de pacotes).

### Sincronia da letra (karaokê)

Opcionalmente o hino ganha `sincronia`: o **instante em que cada sílaba é cantada**, para a aba Letra acender a
estrofe, a linha e a sílaba que está soando. O conversor `mscx2json` gera o campo sozinho quando a partitura tem letra.

```json
"sincronia": {
  "normal": [ { "estrofe": 1, "linhas": [ [ [0, 0, 2], [1, 2, 4] ], [ [2, 0, 2] ] ] } ],
  "final":  [ { "estrofe": 1, "linhas": [ [ [0, 0, 2] ] ] } ]
}
```

- `normal` vale para as vezes normais e `final` (opcional, só em hino com final) para a última vez. O **tempo de cada
  trecho está na régua das notas daquela passada** (batidas, começando em 0, como `vozes` e `final.vozes`): o conversor
  já tira da passada do final o que ela não toca (a 1ª casa) e cola o resto sem buracos.
- `estrofe` é o número como aparece na letra ("1." é 1; 0 é o coro ou o final, abaixo). A vez N acende a estrofe N. Num hino com final, o texto do
  trecho final (cantado só na última vez) costuma estar escrito pelo autor sob a estrofe 1. O conversor o separa no bloco **Final** (abaixo), depois da
  última estrofe, como no hinário impresso (só quando esse texto está todo sob uma única estrofe; com mais de uma, ele fica como o autor escreveu). O que a
  2ª casa traz do fim da própria última estrofe (a última palavra, por exemplo) fica nela. Depois da última sílaba da estrofe da vez, o destaque passa para
  o texto que continua em outro lugar da letra.
- **Coro (refrão).** Um parágrafo da `letra` que começa com `Coro. ` (no lugar do "N. ") é o coro: o app o mostra como um bloco à parte, com o
  subtítulo "Coro", e ele **não conta como uma vez a mais** (as vezes continuam uma por estrofe). Na sincronia ele é a **estrofe 0**. Como o
  coro vem depois da música das estrofes, ele acende **depois de cada estrofe**, em toda vez (a regra de "outras estrofes só depois da última da vez").
  O conversor o separa sozinho: o que é cantado depois do último instante em que mais de uma estrofe canta junto (com pelo menos 6 sílabas) é o coro, e
  a letra o põe logo depois da estrofe 1, como no hinário impresso.
- **Final.** Num hino com final, o texto cantado só na última vez é o parágrafo `Final. ...`, logo depois da última estrofe (o app mostra o subtítulo "Final"). Na
  sincronia é também a **estrofe 0** (um hino não tem coro e final juntos: o app **desliga o karaokê** se a letra tiver os dois), e só a passada `final` tem trechos nele:
  nas vezes normais ele não acende. Não conta como uma vez a mais. O conversor faz isso com o texto escrito sob uma estrofe que não é a última (`separar_o_final`,
  com o aviso "final separado"); o que o autor escreveu colado ao fim da última estrofe fica como está.
- `linhas[i]` é a i-ésima linha da estrofe na `letra` (sem o "N. " nem o "Coro. " do começo). Cada trecho é
  `[inicio_em_batidas, de, ate]`: o pedaço `de..ate` da linha começa a ser cantado em `inicio`. As posições contam
  **unidades UTF-16**, como o JavaScript indexa o texto. Uma linha sem trecho naquela passada é uma lista vazia, para o
  índice continuar o da letra.
- O app **confere a sincronia com a letra** (posições dentro da linha, estrofes existentes). A conferência pega a **letra encurtada ou com estrofes a
  menos**: se alguma posição passa do fim da linha ou a estrofe não existe mais, o karaokê fica desligado para aquele hino e a letra aparece
  normalmente. Uma letra trocada por outra **do mesmo tamanho** não é detectada. Na leitura, uma estrutura malformada **de valores** (tempo negativo,
  `de >= ate`) é descartada **sem recusar o hino**; a estrofe 0 é válida (o coro e o final). Já um erro de **tipo** (um texto onde devia haver número, por
  exemplo) **recusa o hinário inteiro**, como nos `compassos`.
- Sem `sincronia`, o hino funciona como sempre e o botão "Karaokê" não aparece.

### Compassos (destaque na partitura)

Opcionalmente o hino ganha `compassos`: **em que instante cada compasso da partitura começa a tocar**, para a aba Partitura destacar o compasso
que soa (I-12, fase B). O conversor `mscx2json` gera o campo sozinho.

```json
"compassos": {
  "normal":     [ [0, 0], [4, 1], [8, 2] ],
  "final":      [ [0, 0], [4, 1], [8, 3], [12, 4], [16, 5] ],
  "introducao": [ [0, 0], [4, 1] ]
}
```

- Cada item é `[inicio_em_batidas, indice_do_compasso]`. O **índice conta os compassos escritos** da partitura, a partir de 0, na ordem em que aparecem,
  que é também a **ordem dos `g.measure` do SVG** da partitura (conferido nos hinos de amostra, comparando com os ids que o Verovio atribui). Um compasso
  que se repete na execução (as repetições e as casas de volta) aparece nas listas com o mesmo índice, em instantes diferentes.
- O **tempo está na régua do próprio fluxo**, a mesma das notas (`vozes`, `final.vozes`, `introducao.vozes`): `normal` vale para as vezes normais, `final`
  (só em hino com final) para a última vez, e `introducao` para a introdução (os compassos que começam antes do fim da nota marcada com `*`; o que contém o `*` entra).
  O conversor usa a mesma conta que já monta cada passada, então o instante de um compasso é exatamente onde as notas dele caem.
- **Por que não o `timemap` do Verovio:** ele expande as repetições com ids de compasso que **não existem no SVG** (no hino 457, 56 compassos únicos contra
  38 desenhados). O conversor, que lê o `.mscx` e conhece as repetições de cada passada, é quem sabe qual compasso escrito toca em cada instante.
- **Como o app usa (I-12, fase B):** com o hino tocando e o karaokê ligado (o **mesmo** botão da letra, que aparece também na aba Partitura), o compasso que toca fica
  **destacado** na partitura: um retângulo dourado translúcido **atrás** do compasso (o N-ésimo `g.measure` do SVG), com contorno de 2 px, que vale em qualquer tema
  (no alto contraste, amarelo sobre preto). A posição vem do mesmo relógio do áudio que a letra usa, já na batida local da parte (introdução, vez normal ou final).
  Na pausa entre as partes o último compasso continua aceso; pausado, o destaque congela e acompanha o slider; parado, some. A partitura **rola** até o compasso
  só quando ele sai da vista (a rolagem é suave só se a pessoa não pediu menos movimento). **As partituras já instaladas servem** (a limpeza do SVG preserva o
  `class="measure"`, e o retrato e a paisagem de cada hino têm o mesmo número de compassos): o que muda é só o `hinario.json`, que traz o `compassos`.
- Cada lista tem de ter ao menos um item, com tempos finitos, não negativos e **estritamente crescentes**. Se **alguma** lista estiver malformada (inclusive
  `final` ou `introducao`, que são opcionais), o campo `compassos` **inteiro** é descartado na leitura, **sem recusar o hino**: uma lista ruim derruba também a
  `normal` válida, e as notas e a letra seguem como sempre. O conversor não gera esse caso; só um JSON editado à mão. Sem `compassos`, o hino e a partitura
  funcionam como sempre, só sem o destaque.

### Fórmula de compasso (`formula`, opcional)

O hino pode trazer `"formula": [numerador, denominador]`, por exemplo `[6, 8]`: a **1ª fórmula de compasso escrita** na partitura (o conversor a lê do `TimeSig`).
O app só a usa para o **clique durante o hino** e a **contagem de entrada** (I-68): se é composta (denominador `>= 8`, numerador
múltiplo de 3 e `>= 6`: 6/8, 9/8, 12/8), o tempo é a semínima pontuada (1,5 batida, já que as batidas do hinário são semínimas) e a contagem tem n/3 cliques
(6/8 → 2, 9/8 → 3, 12/8 → 4). **Sem `formula`**, o tempo é a semínima (1 batida) e tudo funciona como antes. Valores inválidos (zero, denominador que não é
potência de 2 ou maior que 16, numerador maior que 32) descartam só o campo, **sem recusar o hino**; um erro de tipo recusa o hinário, como nos demais campos.

### Notas na partitura (karaokê por nota)

Cada nota e cada pausa do SVG da partitura (`<g class="note">` e `<g class="rest">`) pode trazer o instante em que soa **dentro do compasso**, em
batidas (semínimas, as mesmas do hinário), em dois atributos: `data-t` (começo) e `data-f` (fim). O gerador (`tools/gerar-partituras.py`, no repositório de pacotes) os escreve a
partir do `timemap` do Verovio; o app os soma ao início do compasso que toca (a lista `compassos` acima) e acende a nota que soa (I-26).

```xml
<g id="k1sawo0h" class="note" data-t="1.5" data-f="2">...</g>
```

- **Números simples:** dígitos com no máximo um ponto decimal, até 12 caracteres, até 4 casas (`0`, `1.5`, `0.3333`). O Rust **recusa** o SVG com outro valor
  nesses dois atributos, e com qualquer outro `data-*`.
- **Marca de andamento do autor:** o `.mscx` traz um texto de andamento (`♩ = 112 - 144`) que o Verovio desenha como `g.tempo`. A partir do **pacote 006** o gerador a **tira do MusicXML** (a partitura sai sem o texto, e o Verovio diagrama sem o espaço dele; sobra só um grupo vazio e invisível); nos pacotes até o 005 o app a **esconde** (CSS). O andamento que vale é o do hinário, mostrado no botão do topo das abas Letra e Partitura e na aba Ouvir.
- **Todas as vozes** que soam ao mesmo tempo levam o seu tempo; a **pausa** também. A **nota de enfeite** (sem duração) **não** leva.
- **Ligadura (pacote 005 em diante):** cada nota leva o **seu** tempo, inclusive a segunda; a curva (`<g class="tie">`) leva `data-t`/`data-f` iguais aos da
  nota que a abre (se o fim da linha parte a curva em duas, o tempo se divide em partes iguais, na ordem). O app mostra o halo na 1ª nota, uma cópia dourada da curva que
  **cresce da esquerda para a direita** enquanto ela soa, e o halo na 2ª nota quando ela começa (com "reduzir movimento", a curva aparece inteira). Pacotes até o 004 não têm
  isso: lá a **segunda** nota não leva tempo e a **primeira** tem o fim somado (`data-f` pode passar do fim do compasso, e o app mantém a nota acesa no compasso seguinte);
  o app lê os dois jeitos.
- **Ligadura de expressão (pacote 007 em diante):** a curva **inclinada** que une notas de alturas diferentes (`<g class="slur">`) também leva `data-t`/`data-f`, do começo da nota onde
  ela **abre** até o começo da nota onde ela **fecha** (e não até o fim da primeira: ela pode cobrir várias notas). O app a anima como a de prolongamento: a luz cresce da esquerda para
  a direita e o ponto brilhante sobe e desce **junto do desenho inclinado**. A curva de prolongamento e a de expressão sobre as mesmas duas notas são curvas diferentes, cada uma com o tempo inteiro;
  só os pedaços da **mesma espécie** partidos pelo fim da linha dividem o tempo, e pedaço é um **desenho diferente** (um no fim da linha e outro no começo da seguinte): duas curvas com o **mesmo desenho** sobre as mesmas notas
  (o MuseScore guarda duplicatas) levam, cada uma, o tempo inteiro (pacote 008 em diante; nos pacotes 005 a 007 a duplicata dividia o tempo e a luz repetia). Nos pacotes até o 006 só a de prolongamento tinha tempo (a de expressão ficava parada), e o app lê os dois jeitos.
- **Repetições:** o instante dentro do compasso é o mesmo em todas as passadas, então vale um só por elemento; quem decide a passada é a lista `compassos`.
- **Como aparece:** o halo dourado atrás da nota (a nota fica na cor do tema); o compasso que toca ganha só um **contorno fino** e uma **barra dourada à esquerda** (como a barra da estrofe da vez na letra), **sem o fundo amarelo**, que apagava o halo.
- **Sem os atributos** (um pacote de partituras antigo), o app destaca só o compasso, como antes. As partituras novas precisam de um **pacote novo**.

`partitura` é opcional e vale `"partituras/hino-N.svg"` quando o pacote traz a partitura do hino. Ele só **informa**: o app lê a
partitura pelo **número do hino**, nunca pelo caminho que o JSON traz (assim um JSON malicioso não aponta para um arquivo
qualquer). Todos os campos além de `numero` e `titulo` são opcionais.

## Importar

**Hinário.** Não há importação manual: o hinário é um **pacote baixado** (`hinario-<sha8>.json`), como as partituras e os sons. Em **Ajustes → Conteúdo → Hinário completo**
há **Baixar (tamanho)**, progresso e **Remover** (o primeiro acesso, com só o pacote de exemplo, oferece o mesmo download). O app confere o **tamanho e o SHA-256 contra o manifesto**
(`src/lib/hinario/manifesto.json`, gerado por `tools/montar-manifesto-hinario.py` do repositório de pacotes) e o UTF-8, e só então o Rust valida (versão, ao menos um hino, números de hino sem repetição,
limite de 20 MB) e grava em `content/hinario.json`, de forma atômica: um arquivo inválido nunca substitui o conteúdo atual. As partituras já instaladas só ficam se o novo JSON
for do mesmo hinário (mesmo `hinario.id`); com outro `id`, são apagadas, porque os números não combinariam. **Remover** apaga o `hinario.json` **e as partituras** e volta ao pacote de
exemplo (as gravações do Gravador ficam). O processo de publicar está em [`pacotes.md`](pacotes.md).

**Partituras (I-08, I-53).** Têm o **card próprio "Partituras"** em Ajustes, no molde dos sons gravados, com **uma linha por instrumento (tom)**: estado
("Instalada" ou "Não instalada"), **Baixar (tamanho)**, progresso, **Remover** (só as partituras daquele tom; o hinário e os outros tons ficam). Pode-se baixar vários
tons; com mais de um instalado, "Mostrar partitura em" escolhe o da aba Partitura. Não há importação manual. O app baixa o pacote do tom
do servidor, confere o **tamanho e o SHA-256 contra o manifesto** (`src/lib/partituras/manifesto.json`, versão 2, `pacotes: [{tom, url, arquivo, bytes, sha256}]`, gerado por
`tools/montar-manifesto-partituras.py --tom <tom>`, do repositório de pacotes; um tom fora do manifesto não aparece) e só então o entrega ao Rust. Os tons são `do`, `re`, `mib-2s`, `fa`, `sol`, `la` e `sib`;
o Rust guarda cada um em `partituras/<tom>/` e devolve `Pacote.partituras` como um mapa `tom → números dos hinos`.
O processo de publicar está em [`pacotes.md`](pacotes.md).

O pacote é um `.zip` com **só** estes nomes (nada de `hinario.json`: as partituras valem para o hinário já instalado, de onde vêm os números
de hino aceitos):

```
partituras/hino-<número>.svg           a partitura do hino para a tela em pé (retrato), uma página: obrigatória
partituras/hino-<número>-paisagem.svg  a mesma partitura desenhada mais larga, para a tela deitada: opcional
```

**Duas versões, porque o SVG é pré-desenhado:** as quebras de linha são fixas, então virar o celular só redimensiona o desenho (compassos
miúdos demais, ou cortados). O retrato (largura 700 do Verovio) tem ~1,6 compasso por linha; a paisagem (1200), ~3. O app escolhe pela
largura da janela (`min-width: 36rem`; em `rem`, para acompanhar a fonte do sistema) e **segue a tela ao girar**; a versão já lida fica na
memória, então girar de volta não lê de novo. Na aba Partitura, a coluna deixa de ser limitada a 40rem (vai a 64rem) para a paisagem usar a
largura. **A paisagem só vale com o retrato do mesmo hino** (sem ele é recusada, com o motivo `(paisagem) falta a versão de retrato…`), e
**sem a paisagem o retrato serve nas duas telas**. "Partitura instalada" é o hino que tem o retrato; só a paisagem solta no disco não conta.

O app manda o zip ao Rust como **texto base64** (`invoke("importar_partituras", { zip, tom })`; o `tom` é um dos acima, senão o erro `tom_invalido`), e não como corpo binário: **no Android o Tauri
não entrega corpo binário** (só o `postMessage`, que é texto). O tamanho do texto é conferido antes de decodificar. Num pacote de 15 MB
isso são ~20 MB de texto na chamada. `tools/montar-pacote.py pasta-dos-svg pacote.zip --aplicar` (do repositório de pacotes) monta o zip; os SVG vêm de `tools/gerar-partituras.py`.
O Rust confere tudo antes de gravar:

- **Hinário instalado.** Sem hinário importado, a instalação é recusada (`partituras_sem_hinario`); um zip sem nenhum SVG também
  (`partituras_nenhuma`). O SVG de um hino que o hinário não tem é recusado.
- **Nomes exatos.** Qualquer outro nome (`hinario.json`, `..`, caminho absoluto, subpasta, maiúscula, zero à esquerda, `\`, nome repetido)
  **recusa o pacote inteiro**, sem tocar no conteúdo atual. Nenhum nome do zip vira caminho no disco: o app grava sempre
  `partituras/hino-<número>.svg` ou `partituras/hino-<número>-paisagem.svg`, montado por ele.
- **Limites.** 150 MB de zip, 2000 arquivos, 300 MB descompactados, 8 MB por SVG. Valem também quando o cabeçalho do zip declara um tamanho
  errado (a leitura é cortada no limite).
- **O SVG é limpo, não copiado.** O app lê o SVG com um parser XML, confere cada elemento, atributo e valor contra uma **lista de
  permitidos** e o **reescreve**; é essa versão que fica no disco e que a tela mostra, embutida na página. Ficam de fora `script`,
  `foreignObject`, `image`, `a`, animações, `url(...)` em qualquer valor, `@import`, escapes de CSS (`\`), atributos `on*`,
  `style`, `href` que não seja `#id`, `xlink:href`, DOCTYPE, comentários e instruções. O que não passa é **recusado e informado**
  (hino e motivo, no card), e o resto do pacote entra.
- **Nenhum CSS do pacote entra.** Um `<style>` dentro de um SVG embutido na página vale para o **documento inteiro**, não só para
  o SVG: um pacote malicioso poderia esconder ou falsificar botões do app (`.botao{position:fixed;inset:0}`). Por isso o `<style>`
  do Verovio é **descartado** (com o que tiver dentro) e o atributo `style` é recusado. O que o `<style>` do Verovio fazia é
  pouco, e quem embute o SVG traz no CSS do app, escopado à partitura (por exemplo, dentro de `.partitura`):
  ```css
  .partitura svg path, .partitura svg ellipse, .partitura svg polygon, .partitura svg polyline, .partitura svg rect { stroke: currentColor; }
  .partitura svg g.ending, .partitura svg g.fing, .partitura svg g.reh, .partitura svg g.tempo { font-weight: bold; }
  .partitura svg g.dir, .partitura svg g.dynam, .partitura svg g.mNum { font-style: italic; }
  .partitura svg g.label { font-weight: normal; }
  .partitura svg g.placeholder { visibility: hidden; }
  ```
  Conferido no Chrome nos 5 hinos de amostra: com esse CSS o desenho é o mesmo do SVG com o `<style>` original (4 hinos idênticos
  byte a byte e 1 com um pixel de diferença de 2/255, ruído de antialiasing); sem ele, difere (o `stroke` some). A cor segue o
  tema com `color` e `fill: currentColor` no `svg`.
- **O SVG não alcança a página.** Os `id` (e os `href="#..."`) ganham o prefixo `bm-p-`, então um `id` igual ao de um elemento
  do app não o confunde. O `<svg>` raiz, que é o que o layout da página enxerga, não pode ter `class` (puxaria uma regra do app,
  como `position:fixed`) nem `transform`, e sai sempre com `overflow="hidden"` (o desenho não passa por cima da interface). Quem
  embute o SVG também deve recortá-lo (`overflow: hidden` no contêiner).
- **Tudo ou nada.** Os SVG são gravados numa pasta de preparo, e só quando tudo está pronto ela troca a `partituras/` anterior; o
  `hinario.json` nunca é tocado. Se **nenhuma** partitura do zip for aceita (todas recusadas), as que já estavam instaladas ficam.
- **Fonte.** O SVG sai **sem** a fonte Leipzig (o `tools/gerar-partituras.py` do repositório de pacotes desliga a que o Verovio embute, 58 KB por hino, em
  `url(data:...)`, que a limpeza recusaria). O texto do SVG usa `font-family="Leipzig"`, então o **app a traz uma vez só**
  (`src/lib/fonts/Leipzig.woff2`, carregada por `src/lib/partitura.css`; licença OFL 1.1, nos créditos de Ajustes).
- **Na tela (aba Partitura).** O SVG é embutido na página (`{@html}`, já limpo) dentro de `.folha`, com o CSS acima e `color` do
  tema; o zoom (50% a 400%, 9 passos, com o 100% no meio como padrão; lembrado no aparelho) muda a largura da folha: abaixo de 100% ela fica mais estreita e
  centralizada, acima rola para os lados. A aba
  Partitura aparece nos hinos que têm partitura; enquanto **nenhum** hino tem partitura instalada, aparece em todos, com um aviso e
  um botão para Ajustes (o card Partituras); num pacote que tem partituras, não aparece nos hinos que não têm.

As partituras ficam em `content/partituras/`, com a marca `.hinario` (o `id` do hinário a que pertencem). Sem partituras instaladas,
`partituras` na resposta do app é vazio. Cada partitura é lida pelo número do hino e **limpa de novo** na leitura.

## Onde o app lê

O app procura `hinario.json` em `<pasta de dados do app>/content/` (no Linux:
`~/.local/share/app.bibliotecamusical/content/`). Se o arquivo não existir,
mostra o pacote de exemplo embutido (`src-tauri/exemplo/hinario.json`: 5 hinos de domínio público, SATB, com letra e sincronia). As partituras SVG desses 5 hinos (`src-tauri/exemplo/partituras/`, retrato e paisagem) também vão **embutidas no binário** (`src-tauri/src/exemplo.rs`) e só valem enquanto não há hinário instalado: o Rust as lista em `partituras` do pacote de exemplo e as entrega por `ler_partitura`, com a mesma limpeza de SVG das instaladas. Com um hinário instalado, só as partituras do disco valem.
Se o arquivo existir mas estiver inválido, o app mostra o erro em vez de esconder com o exemplo.
Apenas `versao: 1` é suportada.

## Pacotes extras de hinos (I-72, opção B)

Além do hinário principal e dos 5 hinos de exemplo, o app aceita **pacotes extras de hinos** baixáveis (o primeiro previsto: `tradicionais`, "Hinos tradicionais", de domínio público). Eles **somam** ao conteúdo: instalar, atualizar ou remover um deles nunca toca o hinário principal, as partituras por tom dele, as gravações nem os outros pacotes extras. Este capítulo é o desenho e o contrato, e o fim dele diz onde o app o implementa.

### Identidade do pacote

- `id` do pacote: texto `^[a-z0-9][a-z0-9-]{1,31}$` (`tradicionais`, `ocasiao`). Os valores `exemplo` e `principal` são reservados. O `id` é o **mesmo** em três lugares, e a instalação recusa se divergirem: o item do índice remoto (`pacotes[].id`), o `hinario.id` do `hinario.json` do pacote e a pasta no disco (`content/pacotes/<id>/`).
- Um pacote extra é um `hinario.json` **igual ao do hinário principal** (mesmo `versao: 1`, mesmos campos de hino), com um campo a mais no cabeçalho: `hinario.faixa: [inicio, fim]`, **obrigatório** num pacote extra e ignorado no hinário principal (veja a chave do hino).
- No disco, cada pacote extra é uma **pasta autônoma**, com a mesma estrutura do conteúdo principal: `content/pacotes/<id>/hinario.json` e `content/pacotes/<id>/partituras/` (com a marca `.hinario` = `id`). O conteúdo principal (`content/hinario.json`, `content/partituras/`) não muda de lugar nem de formato: quem já tem o hinário `0b228d0e` instalado mantém dados, partituras e gravações.

### Chave do hino: faixa de números reservada (escolha e motivo)

Duas opções: (a) chave composta `(idDoPacote, numero)` em tudo; (b) **faixa de números reservada por pacote**. O desenho adota a **(b)**.

- O hinário principal usa os números de 1 a 999 (o atual vai até 486). Cada pacote extra recebe um **bloco de 999 números**: `[k*1000 + 1, k*1000 + 999]` com `k ≥ 1`; o primeiro, `tradicionais`, é `[1001, 1999]`. O bloco de cada `id` é registrado no repositório de pacotes e **nunca é reaproveitado** por outro `id`.
- O `numero` de cada hino do pacote cai **dentro** da faixa do próprio pacote (o Rust recusa o pacote se algum hino ficar fora: erro `fora_da_faixa`). Ao instalar, o Rust recusa também uma faixa que se sobreponha à de outro pacote já instalado (`faixa_ocupada`).
- **Por que a faixa e não a chave composta:** `numero` já é a chave de tudo o que existe (gravações, posição do hino, recentes, favoritos, busca, nome do arquivo `hino-<n>.svg`, memória do "Só a minha voz" `idDoHinario#numero`). Com a faixa, **nada disso muda de formato nem precisa de migração**: o que o app antigo e o novo gravaram continua valendo, e nenhum número de pacote extra colide com um do hinário. A chave composta exigiria migrar cada um desses armazenamentos (risco de perder dados de quem já usa) e mudaria o nome das partituras. O custo da faixa é só que o número exibido de um hino extra é grande (1001...); a interface mostra o **rótulo do pacote** junto, e pode mostrar o número dentro do bloco (`numero - inicio + 1`) como número "no pacote".
- Consequência: o hinário principal **não pode** ter hino com número ≥ 1000 (reservado). Hoje nenhum tem.

### Índice remoto: `pacotes[]` (opcional, `versao` continua 1)

O `indice.json` ganha o campo **opcional** `pacotes`. A `versao` do índice **nunca** sobe por isso: um app antigo que visse outra versão descartaria o índice inteiro (inclusive as atualizações do hinário principal). Um app antigo simplesmente **ignora** o campo desconhecido, e um índice sem `pacotes` continua válido.

```json
{
  "versao": 1,
  "hinario": { "pacote": { "url": "...", "arquivo": "hinario-0b228d0e.json", "bytes": 1234, "sha256": "..." } },
  "partituras": { "pacotes": [] },
  "sons": { "pacotes": [] },
  "pacotes": [
    {
      "id": "tradicionais",
      "nome": "Hinos tradicionais",
      "faixa": [1001, 1999],
      "hinos": 4,
      "licenca": "Domínio público (ver os créditos de cada obra)",
      "appMinimo": "1.4.0",
      "hinario": { "url": "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/tradicionais-1a2b3c4d/hinario-tradicionais-1a2b3c4d.json", "arquivo": "hinario-tradicionais-1a2b3c4d.json", "bytes": 12345, "sha256": "..." },
      "partituras": { "url": "...", "arquivo": "partituras-tradicionais-1a2b3c4d.zip", "bytes": 456789, "sha256": "..." }
    }
  ]
}
```

- `id`, `nome` (texto não vazio, até 60 caracteres), `faixa` (`[inicio, fim]` inteiros **dentro de um bloco**: `inicio = k*1000 + 1` e `inicio ≤ fim ≤ k*1000 + 999`, com `k ≥ 1`; o bloco do `id` é fixo, o `fim` pode ser menor que o do bloco, e uma faixa que cruza blocos ou começa em outro ponto é descartada) e `hinario` (o mesmo objeto `{url, arquivo, bytes, sha256}` do hinário principal, com as mesmas regras de URL, nome e teto de 100 MiB) são obrigatórios; `partituras` (mesmo objeto e mesmas regras de URL, nome e teto; um `.zip` com `partituras/hino-<n>.svg`, instalado como o tom `do`. Valem **todas** as defesas do zip de partituras do hinário principal: nomes exatos e caminhos validados, limites do zip e do que se extrai (`LIMITE_ZIP`), limpeza de cada SVG pela lista de permitidos (um `<script>` é recusado) e só os endereços permitidos por `capabilities/default.json`; e, a mais, **cada `n` precisa estar dentro da `faixa` do pacote**: um SVG fora dela recusa o zip inteiro (`fora_da_faixa`), para que um pacote extra jamais sobrescreva a partitura de um hino do hinário principal ou de outro pacote), `hinos` (quantidade, só para mostrar na lista antes de baixar), `licenca` (texto de até 300 caracteres) e `appMinimo` são opcionais.
- **Item ruim é descartado sozinho** (como as partes do índice): um pacote com `id` repetido, faixa inválida, faixa sobreposta à de outro item ou `appMinimo` acima do app não aparece; os outros e o resto do índice valem.
- **Não há manifesto embutido para pacotes extras**: sem o índice (sem internet ou índice inválido), nenhum pacote extra é oferecido; os já instalados continuam funcionando.
- O `licenca` do índice é só uma prévia. O que vale e é mostrado depois de instalado é o `hinario.licenca` do próprio `hinario.json` (e os créditos por hino).

### Instalar, atualizar e remover (sem efeito colateral)

- **Instalar/atualizar** um pacote: baixar o `hinario` (e as `partituras`, se houver), conferir tamanho e SHA-256 do item do índice, e só então gravar em `content/pacotes/<id>/` com a mesma gravação atômica do hinário principal. **Atualizar** = o SHA-256 do índice difere do instalado (guardado no aparelho **por id**); as partituras do pacote só ficam se o `hinario.id` for o mesmo (a marca é do próprio pacote). O `alinhar` roda **por pacote**, dentro da pasta dele: nunca olha o hinário principal nem outro pacote.
- **Remover** um pacote apaga só `content/pacotes/<id>/`. Gravações, posição e favoritos de hinos dele **ficam** (a faixa é estável): se o pacote voltar, tudo reaparece; enquanto isso, a gravação mostra o número sem título.
- Remover o hinário principal (Ajustes > Conteúdo) **não** remove os pacotes extras, e instalar outro hinário principal não apaga as partituras de pacote extra.

### Compatibilidade com o app antigo

O app antigo ignora `pacotes[]` no índice e nunca lê `content/pacotes/`; se a pessoa voltar a um app antigo, os pacotes extras instalados ficam no disco sem uso, e o hinário principal continua como estava. Os campos novos do `hinario.json` (`hinario.faixa`, `hinario.licenca`, `hinario.numerado`, `creditos` do hino) são opcionais e descartados por quem não os conhece.

### Número na tela: `hinario.numerado` (opcional)

- `hinario.numerado` (boolean; **ausente = `true`**): diz se os hinos do pacote têm número **na tela**. Num pacote com `numerado: false` (os extras de hinos tradicionais e de Natal) a lista, a busca, o cabeçalho do hino, o miniplayer, os recentes, os favoritos, os nomes de gravação, o "Só a minha voz" e os créditos mostram só o título, e a lista os ordena pelo título. O hinário principal é numerado.
- O `numero` de cada hino **continua obrigatório** e é a chave técnica de sempre (faixa reservada, gravações, posição, recentes, favoritos): `numerado` só decide o que se **mostra**, e nada é migrado.
- Leitura tolerante, como `faixa` e `licenca`: um valor que não é boolean (texto, número, `null`, lista) é descartado e vale o padrão (`true`); o hinário nunca é recusado por isso. O app antigo ignora o campo e continua mostrando o número.
- Os 5 hinos de exemplo embutidos são tratados **em código** como não numerados (o `exemplo.json` não muda).

### Crédito, licença e risco por obra (opcionais)

- `hinario.licenca` (texto de até 300 caracteres): a licença do pacote em uma ou duas frases, mostrada na tela de créditos.
- Em cada hino, `creditos` (objeto, tudo opcional): `letra`, `musica`, `traducao` e `edicao` (textos curtos de até 200 caracteres, a atribuição como deve aparecer, por exemplo `"Letra: Fulano (1800-1870), tradução de 1908"`), `licenca` (até 80 caracteres, por exemplo `"Domínio público"`) e `risco` (`"baixo"`, `"medio"` ou `"alto"`: a avaliação de direitos da obra). Diferente de `autoria` (o crédito como na partitura), `creditos` é o registro de procedência. Um campo malformado (tipo errado, texto vazio ou longo demais, `risco` desconhecido) é **descartado** sem recusar o hino; um `creditos` que não é objeto também.
- A aba Ouvir da ficha do hino mostra esses textos num cartão **fechado** (título e licença curta no cabeçalho), do mesmo acordeão do Ajustes, Vozes e Instrumentos (abrir um fecha os outros); em Ajustes > Créditos, cada obra é um item recolhido e só um fica aberto por vez. **O risco NÃO é exibido na tela** (`risco` segue válido no formato, no leitor e no `hinario.json`, e fica nas docs e nas fichas do pacote). **Exceção de segurança:** um hino com risco `alto` leva um aviso visível (`creditos.risco_alto_aviso`), mesmo com o cartão fechado e em qualquer aba (`AvisoDeRisco.svelte`); um hino sem áudio (sem aba Ouvir) mostra o cartão sob as abas. Um `creditos` só com `risco` (sem texto) não gera cartão.

### Como o app implementa

- **Disco e Rust:** `src-tauri/src/hinario/pacotes_extras.rs` (instalar, atualizar e remover por `id`) e `pacotes_instalados.rs` (ler e listar); os comandos (`listar_pacotes_extras`, `importar_pacote_extra`, `remover_pacote_extra`) ficam em `src-tauri/src/extras.rs`. As partituras de um pacote usam os pedidos `importar_partituras` e `ler_partitura` com o campo opcional `pacote` (vão para a pasta do pacote, tom Dó).
- **Teste do pacote gerado:** `src-tauri/src/hinario/testes_pacote_extra_gerado.rs` instala, com o leitor real, a fixture `src-tauri/tests/fixtures/pacote-extra-gerado.json` (saída de `tools/gerar-pacote-extra.py` do repositório de pacotes) e confere faixa, licença e créditos; para conferir um pacote antes de publicar: `BM_AMOSTRA_EXTRA=<hinario.json> cargo test --manifest-path src-tauri/Cargo.toml -- --ignored pacote_extra_real_e_aceito`.
- **Índice:** `src/lib/indice/indice-extras.ts` valida `pacotes[]`; `Indice.pacotes` só existe se algum item for íntegro.
- **Estado:** `src/lib/hinario/extras.svelte.ts` (baixar, atualizar e remover um pacote por vez, com a versão instalada por `id` em `extras-versao.svelte.ts`) e `extras-instalados.svelte.ts` (o que está instalado e a busca de um hino por número).
- **Telas:** Ajustes > Conteúdo > "Pacotes extras de hinos" (um cartão por pacote); a lista de hinos mostra o rótulo do pacote; a ficha do hino e Ajustes > Créditos mostram `creditos`, sem a linha de risco (`CreditosDoHino.svelte`).
- **O que usa o número como chave** (gravações, posição, recentes, favoritos, busca) segue como estava: o número é da faixa do pacote. A memória do "Só a minha voz" usa `idDoPacote#numero` nos hinos de pacote extra e `idDoHinário#numero` nos demais.
- **Fora do app (repositório de pacotes):** gerar o `hinario.json` do pacote com `hinario.id`, `hinario.faixa`, `hinario.licenca` e `creditos` por hino; publicar o release `<id>-<sha8>`; e acrescentar o item em `pacotes[]` do `indice.json`, com `appMinimo` igual à primeira versão do app que traz esta função.

## Contrato: o que o app lê (e como é conferido)

Este arquivo é o contrato entre o app e quem gera pacotes (o repositório de pacotes, <https://github.com/HyakoV3/biblioteca-musical-pacotes>). O app **só lê** o que está descrito aqui; o gerador pode escrever campos a mais (`armadura`, `modo`), que são ignorados.
O contrato fica congelado em dois testes, que têm de continuar verdes quando o formato mudar (e a mudança tem de ser feita nos dois repositórios):

- `tests/formato-contrato.test.ts` (vitest) confere o pacote de exemplo embutido (`src-tauri/exemplo/hinario.json`) e a saída congelada do conversor contra as regras deste arquivo: versão, números de hino sem repetição, `andamento` (opcional, de 20 a 300), notas `[início, duração, midi]`, vozes iguais na introdução e no final, compassos estritamente crescentes, `formula` e `sincronia` (passadas normal e final; estrofe 0 é o coro; cada trecho com `início < fim`).
- `saida_do_conversor_mscx2json_e_aceita` (Rust, `src-tauri/src/hinario/testes_leitura.rs`) faz o leitor real aceitar `src-tauri/tests/fixtures/hinario-conversor.json`, uma cópia da saída do conversor `mscx2json` para partituras fictícias. O conversor mora no repositório de pacotes, cujo CI exige que `tools/mscx2json/tests/fixtures/hinario.json` seja igual a essa cópia (o teste do conversor a regenera com `BM_REGERAR_FIXTURE=1`): ao mudar o formato, atualize a fixture nos dois lados.
