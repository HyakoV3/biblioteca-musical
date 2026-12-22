# Abide With Me (Eventide): ficha de procedência e risco

Hino número 2 do pacote "Hinos tradicionais" (id provisório `tradicionais`), em **inglês**. Pasta própria para poder remover ou separar a obra depois. Pesquisa de 2026-12-22. Não é parecer jurídico.

**RISCO: B (aceito pelo usuário em 2026-12-22).** Autores mortos há mais de 70 anos e música e letra publicadas antes de 1931, mas a harmonização em quatro vozes do `.ly` não tem autor creditado e só foi conferida com a edição datada de forma parcial (ver "Edição datada").

## Arquivos

| Arquivo | O que é | SHA-256 |
|---|---|---|
| `eventide.ly` | Música (SATB, sem letra), do Mutopia Project, **sem alteração** | `afaf42fad2e4ffdfd28ad1c2d26b59434b2a1b0bbfd7a1189cccabb602fd12da` |
| (não copiado aqui) `Abide_With_Me-Eventide.abc` | Letra e conferência da música, do Open Hymnal | `283bad234d488c437f76748881efaf5a1ba9ff9f38a3e5a3b61c13777db0467a` |
| `letras.json` | Fragmento no formato de `tools/gerar-exemplo.py` (hino `numero` 2; `hinario.id` provisório `tradicionais`) | |

## Autores

| Parte | Autor | Nascimento / óbito | Fonte 1 | Fonte 2 |
|---|---|---|---|---|
| Letra (1847) | Henry Francis Lyte | 01/06/1793 / 20/11/1847 | Hymnary <https://hymnary.org/person/Lyte_HF> | Wikidata Q1606761 <https://www.wikidata.org/wiki/Q1606761> (cita BnF, SNAC, The Peerage) |
| Música "Eventide" (1861) | William Henry Monk | 16/03/1823 / 1889 | Hymnary <https://hymnary.org/person/Monk_WH> (1823-1889) | Mutopia, cabeçalho de `eventide.ly` ("William H. Monk (1823-1889), 1861"). O Wikidata Q5991718 diz óbito em 1899, sem fonte própria: parece erro de digitação, contrário às outras duas fontes |

Brasil: vida + 70 anos (Lei 9.610/98, art. 41): Lyte (1847) e Monk (1889) já estão livres. EUA: publicado até 1930 é livre. Quem harmonizou as quatro vozes não está creditado nas fontes abertas; o Open Hymnal escreve "Setting: William H. Monk, 1861" (declaração do mantenedor, não prova).

## Edição datada (conferência feita em 2026-12-22)

*Hymns Ancient and Modern for use in the services of the Church, with accompanying tunes*, ed. William Henry Monk, Londres, Novello, **1861** (exemplar da Universidade de Toronto, Biblioteca de Música): <https://archive.org/details/hymnsancientmode00unse>. Hino 14 ("Evening"), música na imagem da folha n39 e letra na n40 (`https://archive.org/download/hymnsancientmode00unse/page/n39_w1600.jpg` e `.../n40_w1600.jpg`). O Open Hymnal cita a edição de 1869, hino 14; a de 1869 **não foi aberta**, só a de 1861.

Resultado da comparação (leitura visual da imagem; as imagens baixadas ficaram fora do repositório):
- **Mesma harmonização, mesma estrutura.** O hino da edição de 1861 tem 4 frases, os mesmos compassos (notas por compasso do soprano: 3, 2, 4, 1 / 3, 2, 4, 1 / 3, 2, 4, 1 / 3, 4, 2, 1), os mesmos acidentes (o bequadro de `=A`/`=E`, no `.ly` e no ABC) e o mesmo "Amen".
- Soprano e contralto da primeira linha conferidos nota a nota (alturas e durações); nas demais linhas e no tenor e baixo, conferidos o ritmo, os acidentes e o contorno, não cada altura.
- **Conferência automática do `.ly` com o ABC do Open Hymnal** (em ré maior depois de baixar um semitom; **a independência das duas digitações não está provada**: ambas podem derivar do Cyber Hymnal): soprano, contralto e baixo coincidem em **início e altura de todas as notas** (40, 40 e 41 notas); o tenor coincide, **exceto uma nota**.
- **Diferença achada no `.ly` do Mutopia (não é questão de direitos):** no tenor do **3º compasso da 3ª frase** (compasso 11, o de `B A A G` no soprano) o `.ly` escreve `c'4. c'8 c'4 bes` (semínima pontuada e colcheia), enquanto a edição de 1861 e o ABC trazem **quatro semínimas** iguais (a figura pontuada é a do baixo, que o `.ly` acertou). O ritmo pontuado já está no ABC do Cyber Hymnal que o Mutopia cita como fonte e embute no fim do próprio `eventide.ly` (voz 3, `C3C1C2B,2`); portanto a variante vem da **fonte do Mutopia**, não de um erro de digitação do `.ly`. A edição de 1861 e o Open Hymnal trazem quatro semínimas iguais nesse tenor. O `.ly` não foi alterado: o tenor desse compasso toca a 2ª nota meio tempo depois do que a edição datada mostra. Decisão pendente do responsável: manter, ou corrigir numa etapa à parte (por exemplo, trocar por um `.ly` derivado, registrado como tal).
- Faltou a conferência nota a nota de todas as vozes contra a edição datada, e a edição de 1869.

## Licenças

- **Música (`eventide.ly`)**: Mutopia Project, "Eventide (hymntune)", digitação de Steve Dunlop (2008, fonte declarada www.cyberhymnal.org), página da peça <https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1241>, arquivo <https://www.mutopiaproject.org/ftp/MonkWH/eventide/eventide.ly>. Licença: "Public Domain" (`copyright = "Public Domain"`; rodapé "placed in the public domain by the typesetter", <http://creativecommons.org/licenses/publicdomain>); regras do Mutopia em <https://www.mutopiaproject.org/legal.html>. A dedicação cobre a **digitação**; não prova sozinha quem fez a harmonização.
- **Letra (`.abc` do Open Hymnal)**: <https://github.com/mzealey/openhymnal/blob/master/Complete/Abide_With_Me/Abide_With_Me-Eventide.abc> (espelho; último commit 2017-01-21, `d35811b2d5c9b0bbc5887d60a2936454815416e8`). Cabeçalho: "copyright: public domain"; fonte da música "Hymns Ancient and Modern, 1869 hymn 14 (ed. William Henry Monk)". Termos do projeto: <https://openhymnal.org/copying.html>. O repositório espelho não tem arquivo de licença; o domínio público é declaração do mantenedor, sem garantia. O texto de Lyte em si está livre pelo óbito (1847).

## Escolhas editoriais

- **Estrofes: 5** (as da edição de 1861, que corta o poema de Lyte, de 8 estrofes). No ABC são as de número 1, 2, 6, 7 e 8; as estrofes 3, 4 e 5 do ABC ("Not a brief glance", "Come not in terrors", "Thou on my head") ficaram de fora. A letra é a do ABC, conferida com a página de 1861 (diferenças só de pontuação: o ABC escreve "Who, like Thyself", "Where is death's sting? Where, grave, thy victory?"; 1861 escreve "Who like Thyself" e "where is death's sting, where, grave, thy victory?"). A 1ª estrofe e a 2ª vêm alinhadas no ABC; as estrofes 6, 7 e 8 não têm alinhamento no ABC e foram divididas em sílabas segundo o mesmo ritmo (10 sílabas por verso, uma por nota).
- **Alinhamento:** 40 notas do soprano, todas com sílaba (sem melismas nem ligaduras); 4 versos de 10 marcas por estrofe. O gerador conferiu a conta (40 marcas por estrofe).
- **"Heaven's"** conta uma sílaba (10 no verso); "ev- ery" e "tempt- er's" duas.
- **Tom:** o `.ly` escreve em mi bemol e manda tocar em **ré maior** (`\transpose ees d`); o hinário sai em ré maior (armadura de 2 sustenidos). O app transpõe para os 7 tons.
- **Andamento:** 56 semínimas por minuto, o do MIDI do Mutopia (o ABC marca 100).
- **Títulos:** original "Abide With Me"; `titulos` pt "Fica comigo" e es "Quédate conmigo" são tradução descritiva do título feita para este pacote, não de edição datada. Nenhuma tradução da letra foi usada (a letra fica em inglês).
- **Ferramenta:** o gerador não lia `\transpose` no meio da voz (o `.ly` abre com `\time 4/4 \transpose ees d { ... }`); `tools/exemplo/transposicao.py` (chamado por `ler_voz`, em `tools/exemplo/lilypond.py`) passou a reescrever esse trecho (notas e tom), com teste (`tools/test_transposicao.py`).
