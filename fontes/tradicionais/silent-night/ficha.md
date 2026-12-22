# Ficha de prova: Stille Nacht, heilige Nacht (Noite Feliz, Silent Night, Noche de paz)

Hino número 1 do pacote de hinos tradicionais (id provisório `tradicionais`). Preenchida em 2026-12-22. Não é parecer jurídico.

## RISCO: B (aceito pelo responsável em 2026-12-22)

O responsável decidiu que o primeiro pacote de domínio público leva também obras com risco B aceito. Esta pasta existe para poder **remover ou separar** o hino depois: tudo dele está aqui (`.ly`, `letras.json`, esta ficha) e na linha dele em `docs/licencas-de-terceiros.md`.

**O que falta provar (por que não é A):**

1. **O harmonizador da edição de 1908 não é creditado.** A página só credita "Franz Gruber, 1818" e "Joseph Mohr, 1818". O projeto trata a harmonização como **anônima**. Se alguém provar que a harmonização tem autor identificado que morreu depois de 1955, ela estaria protegida no Brasil (vida + 70 anos, Lei 9.610/98, art. 41), e a transcrição seguiria a mesma sorte. Não foi conferido o índice nem o prefácio do volume de 1908 (só a página 54).
2. **Leitura do art. 43 da Lei 9.610/98 (obra anônima: 70 anos contados de 1º de janeiro do ano seguinte à primeira publicação; 1908 + 70 = livre desde 1979) fica pendente de advogado** (I-72, pergunta 7, ainda aberta).
3. **Primeira publicação:** a edição é de 1908, mas não se provou que a harmonização não é anterior com autor conhecido (por exemplo, copiada de outro hinário). A leitura "anônima" é a da própria página.
4. **Estados Unidos:** obra publicada em 1908 está livre (limite em 2026: obras até 1930). Sem pendência além do item 1.
5. **Inglês (Young): não incluído.** A tradução inglesa de John Freeman Young (1863; 1820-1885, óbito com **uma fonte só**: hymnary.org) **não está na página de 1908** (a página traz só o alemão) e o formato do `letras.json` não tem um segundo idioma de letra; por isso o hino sai só em alemão. Marcar **pendência B** para o inglês: falta 2ª fonte do óbito e uma edição datada com o texto.

**Não usado de propósito:** a harmonização do Open Hymnal (`Silent_Night-Stille_Nacht.abc`, que cita o hinário *Lutheran Worship* de 1982, protegido, e está em si bemol, 3/4) e a do Mutopia (`stille_nacht.ly`, arranjador desconhecido, "crosschecked against other sources"). Elas foram usadas **só para conferir a melodia** (ver "Conferências").

## Relação com o hino de exemplo do app

O app já traz, como hino 2 do pacote de exemplo, "Stille Nacht" do Mutopia (`src-tauri/exemplo/fontes/stille_nacht.ly`, Steve Dunlop, 2008, **si bemol**, harmonização sem autoria provada, letra alemã do autógrafo de Gruber na Wikisource). Esta versão é **outra**: dó maior, transcrita da edição de 1908 (harmonizador não creditado), com **outra harmonização** (contralto, tenor e baixo diferem em 6, 10 e 6 notas; a melodia é a mesma) e o texto alemão da própria edição de 1908. Decisão do responsável (2026-12-22): seguir com ela; o conteúdo vai depois para o repositório de pacotes, e no app entram só fontes, ficha e docs (nada embutido).

## Obra

| | Autor | Nascimento / óbito | Fonte 1 | Fonte 2 |
|---|---|---|---|---|
| Letra | Joseph Mohr | 11/12/1792 / 04/12/1848 | <https://hymnary.org/person/Mohr_Joseph> | Wikidata Q698084 (BnF, ÖBL, Find a Grave): <https://www.wikidata.org/wiki/Q698084> |
| Música (melodia) | Franz Xaver Gruber | 25/11/1787 / 07/06/1863 (o Wikidata dá também 06/06; o ano é o mesmo) | <https://hymnary.org/person/Gruber_FX> | Wikidata Q513185 (BnF, ÖBL, GND): <https://www.wikidata.org/wiki/Q513185> |

Letra e melodia: 1818 (a página credita "Joseph Mohr, 1818" e "Franz Gruber, 1818"). Os dois morreram há mais de 70 anos (1848 e 1863): letra e melodia estão livres no Brasil (vida + 70 anos, Lei 9.610/98, art. 41) e nos EUA (obras de 1818).

## Edição datada de origem

- **Concordia Publishing House, St. Louis, 1908**, hino 42, página 54, "Stille Nacht, heilige Nacht", dó maior, 6/8, 4 vozes, 3 estrofes em alemão.
- Página: <https://hymnary.org/hymn/CCSL1908/42>
- Imagem da página: <https://hymnary.org/page/fetch/CCSL1908/54/high/42> (JPEG de 3579 x 2737 px)
- **SHA-256 da imagem baixada em 2026-12-22:** `b9e99bbc640b6d61800442b95ca8b14215d08e15dc01d27c8cc000f4d23a9586` (a imagem **não está no repositório**; foi lida de um diretório temporário fora dele, como dado não confiável).
- **Por que a harmonização é livre:** a edição é de 1908 e não credita harmonizador; é tratada como **anônima**, a leitura do art. 43 da Lei 9.610/98 acima (pendente de advogado). Obra de 1908 está livre nos EUA.
- **O `.ly` é transcrição própria do projeto:** foi escrita nota a nota a partir da imagem (2 sistemas, 12 compassos), não copiada de nenhuma edição digital. A transcrição é obra derivada do projeto (decisão 4 do responsável, 2026-12-20: harmonização própria em 4 vozes de melodia livre é aceita, a validar com advogado).

## Arquivos e SHA-256

| Arquivo | O que é | SHA-256 |
|---|---|---|
| `silent-night.ly` | transcrição própria (Soprano, Alto, Tenor, Bass), só o subconjunto de LilyPond que o gerador lê | `687f7a25283d4c4f96b4aa706c59dad6e919b2c81d838e28188f522b31a4b30b` |
| `letras.json` | fragmento do pacote: hino número 1, id provisório `tradicionais`, nome "Hinos tradicionais" | (muda quando os outros hinos entrarem; não registrado) |

## Letra

- **Idioma:** só alemão (a página não traz outro).
- **Estrofes:** as **3 da página de 1908**, com o texto dela (variante da letra de Mohr: "nur das heilige Elternpaar", "Tönt es laute von ferne und nah", "schläget"). **Não** são as 6 estrofes de Mohr nem o texto do autógrafo usado no hino de exemplo do app (Wikisource); a escolha foi manter letra e música da **mesma edição datada**, que é a prova do hino. As 6 estrofes de Mohr ficam como possível acréscimo.
- **Repetições:** a página marca o último verso das estrofes 2 e 3 com `:,:`; o `letras.json` escreve o verso duas vezes (como a página faz por extenso na estrofe 1).
- **Texto lido da página:** "Stille Nacht, heilige Nacht! Alles schläft, einsam wacht nur das heilige Elternpaar, das im Stalle zu Bethlehem war, bei dem himmlischen Kind, bei dem himmlischen Kind." / "Stille Nacht, heilige Nacht, Hirten erst kund gemacht! Durch der Engel Halleluja tönt es laute von ferne und nah: Christ, der Retter, ist da!" / "Stille Nacht, heilige Nacht! Gottes Sohn, o wie lacht Lieb' aus deinem göttlichen Mund, da uns schläget die rettende Stund', Christ, in deiner Geburt!".
- **Alinhamento letra x nota (marcas de sílaba):** conferido com a posição das palavras sob as notas na página. O gerador acende a letra no ritmo: 44 notas do soprano levam sílaba (12 compassos), e as 3 estrofes fecham a conta; a saída tem 6 linhas de sincronia por estrofe.
  - "Stil-" ocupa as duas primeiras notas do compasso 1 (marca `_`, sem arco na página); nos compassos 2 e 8 as 4 notas levam 4 sílabas.
  - Compasso 6: o arco da página entre as duas primeiras notas (sol-lá) faz delas uma sílaba só ("El-").
  - Compasso 10: o arco da página entre dó e mi faz "Kind" cobrir as duas notas.
  - Compasso 11 (repetição): o verso tem uma sílaba a menos que as notas; a sílaba "dem" (e "der", "in") cobre as notas sol e mi (marca `_`, sem arco na página). A posição das palavras na página sustenta essa leitura (a palavra "dem" fica entre as duas notas).
- **Quebra de verso:** o conversor só quebra a linha antes de palavra em maiúscula; por isso "Hei-" (de "heilige"), "Nur", "Das" e "Bei" estão em maiúscula no início do verso (a página escreve em minúscula no meio da frase). Escolha editorial.

## Escolhas editoriais

- **Título:** "Stille Nacht, heilige Nacht" (o da página); `titulos` pt "Noite Feliz", en "Silent Night", es "Noche de paz" (nomes consagrados, sem tradução de letra).
- **Andamento:** 60 semínimas por minuto. A página não traz andamento; é escolha do projeto (o app deixa mudar).
- **Notas do compasso 12:** a página escreve a nota final como semínima pontuada ligada a uma semínima, mais pausa de colcheia; foi transcrito assim. As pausas de colcheia no fim dos compassos 10 e 12 também são da página.
- **Arcos entre notas de mesma altura:** lidos como ligadura (tenor e baixo, compassos 6 e 10; as quatro vozes no compasso 12).

## Conferências

- **Melodia (soprano):** as 47 notas do soprano da transcrição, comparadas por programa com o `stille_nacht.ly` do Mutopia (transposto de si bemol para dó) coincidem em altura e posição; a única diferença é a nota final, que o Mutopia escreve como mínima pontuada e a página como semínima pontuada ligada a semínima mais pausa (o conteúdo musical é o mesmo). Comparada **a olho** com a voz 1 do ABC do Open Hymnal (V:1, em si bemol), a melodia também coincide nos 12 compassos.
- **Outras vozes:** a transcrição **difere** da harmonização do Mutopia em 6 notas do contralto, 10 do tenor e 6 do baixo (comparação por programa, depois da transposição). Por isso o Mutopia não serve de base e não foi usado. Com o ABC do Open Hymnal, comparado a olho **só em alguns compassos** (contralto: 1 a 5, 7 e 9; tenor: 3 a 5 e 9; os demais não foram comparados), as vozes concordam com a página nos compassos 1 a 5 e 7 (contralto: no 7 o Open Hymnal repete fá, como o Mutopia, e a página tem dó, ver dúvida 1) e discordam no compasso 9; essa divergência é mais um motivo para não usá-lo.
- **Gerador:** `python3 tools/gerar-exemplo.py --fontes fontes/tradicionais/silent-night --saida <temporária> --id tradicionais --nome "Hinos tradicionais"` simula e, com `--aplicar` na pasta temporária, gera `hinario.json` com 12 compassos e a sincronia da letra das 3 estrofes. Os SVG (Verovio) não foram gerados nesta etapa.

## Dúvidas de leitura da imagem (PENDÊNCIA de revisão musical, risco B)

**Pendência:** revisão **por ouvido ou por músico que leia a página de 1908** dos compassos 7, 9 e 11 e das ligaduras dos compassos 6, 10 e 12, antes de publicar o pacote.

A imagem é um scan de baixa nitidez; a leitura foi feita com réguas de pauta calculadas por programa sobre cada compasso. Os pontos com menos certeza:

1. **Compasso 7, contralto, 1ª nota (dó4 / `c'`, com linha suplementar):** é a nota que mais difere do compasso 5 (onde o contralto está em fá4). Leitura clara no scan, mas diferente do Mutopia e do Open Hymnal (que repetem fá); mantida como está na página.
2. **Compasso 9, contralto, 3ª nota (sol4):** a página mostra sol, não si; difere do Mutopia (si) e do Open Hymnal.
3. **Compasso 11, contralto, 1ª figura:** é uma semínima (mi4) sem colcheia pontuada e semicolcheia; é por isso que as notas do contralto do compasso 11 não têm a mesma divisão do soprano.
4. **Compasso 11, baixo, 1ª nota (dó3):** o Mutopia tem sol3; a página mostra dó3 sobre o dó do tenor (acorde de dó).
5. **Ligaduras e arcos:** não deu para distinguir, em todos os casos, arco de ligadura de arco de fraseado entre notas de mesma altura; foram lidos como ligadura (compassos 6, 10 e 12).
6. **Letra do compasso 11:** ver "Alinhamento" acima (a palavra "dem" entre duas notas).
7. **Pausas:** a pausa de colcheia do compasso 12 aparece uma vez por pauta; foi escrita nas quatro vozes.

Uma revisão **por ouvido** (tocar a transcrição no app, ou por um músico que leia a página de 1908) é recomendada antes de publicar o pacote.
