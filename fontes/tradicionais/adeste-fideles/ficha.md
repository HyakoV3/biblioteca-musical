# Ficha de prova: Adeste Fideles / O Come, All Ye Faithful (hino 3 do pacote "Hinos tradicionais")

Pesquisa e conferência de 2026-12-22. Não é parecer jurídico. Esta pasta é **removível ou separável** do pacote: tudo o que é desta obra (música, `letras.json` e esta ficha) está aqui.

## RISCO: B, aceito pelo responsável em 2026-12-22

O responsável decidiu que o primeiro pacote novo de domínio público leva também obras com risco B, cada uma em pasta própria com ficha que marca o risco, para poder remover ou separar depois. As obras (melodia, letra latina, tradução inglesa) estão livres. **O que falta provar é só a harmonização em quatro vozes do arquivo do Mutopia:**

1. **Harmonizador desconhecido.** O `.ly` não credita arranjador (o campo `composer` traz só o autor da melodia); a fonte declarada é o Cyber Hymnal ("crosschecked against other sources"). Não há edição datada que prove de onde veio a harmonização.
2. **Não bate com a edição datada que consegui abrir.** *The Hymnal* (Igreja Episcopal dos EUA, 1916), hino 72, está em **lá maior (3 sustenidos), compasso 4/2** e, **a olho**, o coro "After each verse" não está em uníssono como no `.ly` (na primeira frase do coro do `.ly` o contralto dobra o soprano e o tenor e o baixo pausam; na página de 1916 a pauta de cima traz duas vozes e a de baixo, notas). Também vi uma nota de melisma a mais em "O come ye, O come ye to Bethlehem" na página de 1916 que não está no `.ly`. **Não foi conferência nota a nota** (não tenho OCR de música; leitura da imagem). Conclusão: a harmonização do `.ly` **não está provada** contra a edição de 1916 e parece diferente dela.
3. **O Open Hymnal discorda do `.ly`** (ver "Divergência" abaixo). Como a fonte do OH também é a edição de 1916 ("alt.", ou seja, alterada), nenhuma das duas digitações está provada.
4. **Nada indica proteção:** o Mutopia declara domínio público; o arranjo mais provável é do século XIX (o arranjo tradicional vem de hinários anteriores a 1916); a melodia e o texto são do século XVIII (Wade, óbito 1786) e de 1841 (Oakeley, óbito 1880). Mas "provável" não é prova.

**O que fechar para subir para A:** achar uma edição datada (anterior a 1931; por exemplo *Hymns Ancient and Modern*, 1861 ou 1868, ou o *Cantus Diversi* de 1751) com a harmonização e conferi-la nota a nota contra o `.ly`; ou transcrever a harmonização da página de 1916 (o `.ly` serviria só de apoio). Enquanto isso, a obra vale como B.

## Música

| Item | Dado |
|---|---|
| Melodia | "Adeste Fideles" (também "Portuguese Hymn"), atribuída a **John Francis Wade** (c. 1711 - 16/08/1786), c. 1743; publicada em *Cantus Diversi*, 1751. A autoria é debatida; **não afeta o prazo** (óbito de 1786 e obra publicada antes de 1931). |
| Nascimento e óbito de Wade (2 fontes) | Hymnary: <https://hymnary.org/person/Wade_JF> (1711-1786, Douai); Wikidata Q1335565 (<https://www.wikidata.org/wiki/Q1335565>; cita GND, SNAC e BnF). Nascimento incerto ("c. 1711"). |
| Arquivo usado | `adeste_fideles.ly`: Mutopia Project, "Adeste Fideles (hymntune)", digitador Steve Dunlop (2008/01/13, id Mutopia-2008/01/13-1220). Página: <https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1220>. Baixado de <https://www.mutopiaproject.org/ftp/WadeJF/adeste_fideles/adeste_fideles.ly>, **cópia sem alteração**. |
| SHA-256 do `.ly` | `75e2152e43828a22e02632d57c5bf9a8325734a5b6132264c4021a51cc20a644` (conferido de novo contra o servidor em 2026-12-22) |
| Licença do `.ly` | "Public Domain" (campo `copyright` do arquivo e da página); rodapé: "placed in the public domain by the typesetter", com link <http://creativecommons.org/licenses/publicdomain> (dedicação de 2008; página legal: <https://www.mutopiaproject.org/legal.html>). Cobre a **digitação**; não prova a harmonização (ver RISCO). |
| Outra edição do Mutopia (não usada) | id 367, Matt Corks, 2014, fonte *Cantus Diversi*, 1751 (<https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=367>). Não foi baixada nem comparada; é a primeira candidata para fechar o risco. |
| Open Hymnal (só comparação; **não é usado**) | `O_Come_All_Ye_Faithful-Adeste_Fideles-Portugese_Hymn.abc`, <https://openhymnal.org/>, espelho <https://github.com/mzealey/openhymnal> (commit de 2017-01-21). SHA-256 `ee5f1208ab18f2293711faeb15dfb0e080fcf132ebc96e902110eb0b7597398e`. Licença: declara `copyright: public domain` no cabeçalho; as regras do projeto estão em <https://openhymnal.org/copying.html> ("usa a lei de copyright dos EUA", sem garantias: <https://openhymnal.org/about.html>); o repositório espelho **não tem arquivo de licença**. Fonte declarada: "A Hymnal (Episcopal), 1916, hino 72, alt."; arranjador "unknown". |

### Divergência entre o `.ly` do Mutopia e o ABC do Open Hymnal

Um agente anterior viu, e confirmei na leitura do `.ly`, que os dois **divergem** na primeira frase do coro ("O come, let us adore Him") e nas vozes de baixo, embora a melodia (soprano) seja a mesma na maior parte. Comparação por programa (voz a voz): soprano 91%, contralto 87%, tenor 91%, baixo 95%. No `.ly`, só a **primeira** frase do coro é **em uníssono** (contralto igual ao soprano, tenor e baixo em pausa por 8 tempos); da segunda em diante o `.ly` volta às quatro vozes. O ABC harmoniza a primeira frase também a quatro vozes. **Escolha editorial:** usar o `.ly` do Mutopia (a música; a letra é alinhada ao soprano, que é o que o app destaca) e **não** o ABC, porque (a) o `.ly` é a edição cuja licença é a do digitador e já é o caminho do gerador; (b) o ABC declara o arranjo como "alt." da edição de 1916, ou seja, alterado por quem o digitou, e a procedência dessa alteração é desconhecida; (c) a página de 1916 também não bate com o ABC em tudo (não conferido nota a nota). Nenhum dos dois foi provado.

## Edição datada (a que consegui abrir)

- **Música e letra inglesa:** *The Hymnal ... authorized and approved ... by the General Convention of the Protestant Episcopal Church ... MCMXVI*, New York, Church Pension Fund, 1916 (digitalização da Princeton Theological Seminary Library): <https://archive.org/details/authoriz00epis>. Hino **72**, "Adeste Fideles", p. 86-87 do livro (páginas 160-161 do PDF). Cabeçalho da página: "J. F. Wade's *Cantus Diversi*, 1751"; rodapé: "Latin; Tr. Frederick Oakeley, 1841." A página **não credita harmonizador** e a tabela de melodias do livro não a marca com asterisco de copyright (o livro marca com asterisco as melodias com copyright; "Adeste Fideles" não tem). Arquivo baixado para conferência (**fora do repositório**): `authoriz00epis.pdf`, SHA-256 `9ae156664c71697fd2eabdb54f36043093ce63c3f81260d8b0bfbb8f8fed6ed1`.
- **Letra latina:** Robert Maude Moorsom, *A Historical Companion to Hymns Ancient and Modern*, Londres, 1889, p. 160 ("Adeste fideles", autor desconhecido, "Fifteenth century or later"; traz a 1ª estrofe e o coro): <https://archive.org/details/AHistoricalCompanionHymnsAncient>. O texto extraído (`_djvu.txt`) tem SHA-256 `a5d4c70e2854c2a1c663bae42bb2a7979140a0078d70d8e5f0cb613fbf67d695`.

## Letra

| Item | Dado |
|---|---|
| Texto latino | anônimo (o Companion de 1889 diz "autor desconhecido" e data "Fifteenth century or later"; a data exata não está provada e não afeta o prazo); sem autor vivo. Estrofe usada: a 1ª ("Adeste fideles, laeti triumphantes ...") com o coro. |
| Tradução inglesa | **Frederick Oakeley** (05/09/1802 - 30/01/1880), tradução de 1841 (capela de Margaret Street; começava "Ye faithful, approach ye"), **revista em 1852**; a forma "O come, all ye faithful" é a revista, **como impressa em 1916** (cronologia pela revisão do PR; não verifiquei a edição de 1841 nem a de 1852) |
| Óbito de Oakeley (2 fontes) | *Catholic Encyclopedia* (1913), Wikisource: <https://en.wikisource.org/wiki/Catholic_Encyclopedia_(1913)/Frederick_Oakeley>; Wikidata Q5498483 (<https://www.wikidata.org/wiki/Q5498483>; cita BnF, SNAC e Find a Grave). Livre no Brasil (óbito de 1880 + 70 anos: desde 1951-01-01) e nos EUA (publicada em 1841). |
| Estrofes usadas | as 4 estrofes de Oakeley **como impressas na edição de 1916** (alinhadas às notas segundo a página, com a adaptação abaixo) + a estrofe latina 1 como 5ª. |
| Fora (propositalmente) | estrofes 4 e 5 do Open Hymnal, de **William T. Brooke (1848-1917)**: só aparecem no cabeçalho do OH, o óbito tem **1 fonte** e não foi verificado; usar só Oakeley dispensa a prova. |

## Escolhas editoriais (não são o texto "puro" da fonte)

- **Idioma:** a letra está em **inglês** (o texto de 1916) e a última estrofe em **latim** (aparece como estrofe 5 no app; o formato não tem idioma por estrofe).
- **Títulos:** `titulo` = "O Come, All Ye Faithful" (título original na língua da letra); `titulos`: pt "Adeste Fideles" (nome latino, de uso corrente; **não é tradução**, o responsável pode trocá-lo) e es "Venid, fieles todos" (título consagrado do texto de Cabrera, **só o título**: nenhuma letra em espanhol foi usada).
- **Alinhamento letra x nota:** decisão editorial (o `.ly` não tem letra). As estrofes 2 a 4 seguem a posição das sílabas na página de 1916, que **deixa a anacruse sem sílaba** (a estrofe começa em "_"); onde a página de 1916 e o `.ly` diferem em número de notas ("ci-ti-zens", "O come ye" etc.), a sílaba foi posta na nota seguinte do `.ly`. A letra foi **conferida só contra a contagem de notas do gerador**, não contra o áudio.
- **Pontuação e grafia:** as de 1916 ("heav’n", "giv’n", "Thee"; apóstrofo tipográfico, como nos outros hinos do pacote), com "Virgin’s womb" e "Lo! He abhors not". O início de cada verso está em maiúscula (o conversor só quebra a linha antes de maiúscula).
- **Coro:** repetido em todas as estrofes (a música traz verso e coro numa só passagem); "Christ the Lord" / "Dominum" fecham a estrofe.
- **Andamento:** 55 semínimas por minuto, o do `.mid` do Mutopia (o app deixa mudar).
- **Gerador:** `python3 tools/gerar-exemplo.py --fontes fontes/tradicionais/adeste-fideles --saida <pasta temporária> --id tradicionais --nome "Hinos tradicionais"`; o `letras.json` desta pasta é um **fragmento** (hino `numero` 3; id provisório `tradicionais`), e uma etapa final monta o `letras.json` único do pacote.

## O que NÃO foi conferido

- A harmonização, nota a nota, contra qualquer edição datada (ver RISCO).
- Quem harmonizou (1916 e Mutopia).
- Se o texto de 1916 foi retocado em relação ao de Oakeley de 1841 (não abri o original de 1841 nem a revisão de 1852).
- O Open Hymnal contra a página de 1916.
