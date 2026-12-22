# Ficha: A Mighty Fortress Is Our God (Ein feste Burg), hino 4 do pacote "Hinos tradicionais"

Pasta própria para poder remover ou separar o hino depois. Nada daqui está publicado nem embutido no app. Conferido em 2026-12-22.

## Risco: B (aceito pelo responsável em 2026-12-22)

- **Provado:** a melodia e a letra. Lutero e Hedge têm óbito conferido em duas fontes (abaixo), há mais de 70 anos no Brasil e nos EUA. A letra vem de uma edição datada de 1853 (também PD nos EUA, publicada antes de 1931).
- **Não provado (o que falta):** quem fez a **harmonização em 4 vozes** do `.ly` e se ela vem de uma edição datada anterior a 1931. O arquivo do Mutopia diz só "Public Domain" (declaração do digitador, Steve Dunlop, 2008) e cita como fonte o cyberhymnal.org ("crosschecked against other sources"), sem arranjador nem edição. A comparação com o *Army and Navy Hymnal* (1920, hino 121, edição datada) confirma o **soprano inteiro** (as 9 frases da melodia, em Dó), mas, pelo que se lê no código da Wikisource, a **harmonização daquela edição difere** da do Mutopia (por exemplo, o contralto no 4º tempo do 1º compasso); não foi uma comparação nota a nota. Para fechar o risco: achar a edição impressa de onde vem a harmonização do Mutopia, ou trocar por uma harmonização de edição datada anterior a 1931 (o *Army and Navy Hymnal* de 1920 é candidato, mas exige transcrição).
- **Versões descartadas:** o Open Hymnal tem duas harmonizações; a rítmica cita o *Evangelical Lutheran Hymn-Book* de 1931, que **ainda é protegido nos EUA em 2026** e **não foi usada**. A isorrítmica cita o *Common Service Book* (ULCA, 1917/1918, hino 195, "alt. to match syncopation of Hedge translation"), mas está em Ré, com outra harmonização, e não foi usada: o Mutopia já serve à letra de Hedge e à nossa escolha de um arquivo só.

## Música

- **Obra:** "Ein feste Burg", melodia atribuída a **Martin Luther**, **1483-11-10 a 1546-02-18**, c. 1529 (a atribuição é a que o próprio arquivo e os hinários trazem; é tradicional).
  Fontes do óbito: Wikipédia (en) <https://en.wikipedia.org/wiki/Martin_Luther> e Wikidata Q9554 <https://www.wikidata.org/wiki/Q9554>.
- **Edição:** Mutopia Project, "Ein' Feste Burg (hymntune)", digitação de Steve Dunlop, 2008-01-12 (página <https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1237>); arquivo <https://www.mutopiaproject.org/ftp/LutherM/ein_feste_burg/ein_feste_burg.ly>.
- **Licença do `.ly`:** `copyright = "Public Domain"` (marca "No rights reserved" do Mutopia; o rodapé diz "placed in the public domain by the typesetter", <http://creativecommons.org/licenses/publicdomain>). Cópia **sem alteração** do mesmo arquivo que já está em `src-tauri/exemplo/fontes/ein_feste_burg.ly` (hino 1 do pacote de exemplo).
- **SHA-256:** `ein_feste_burg.ly` `db6a3526fb4b3114adb5f97884bf486d81d4be656391260b17bb54a8ec2b2263`.
- **Ritmo:** **isorrítmico** (quase todas as notas em semínimas, com colcheias de passagem), 4/4 com anacruse, em Dó maior, 18 compassos mais a anacruse. O soprano confere com o do *Army and Navy Hymnal* (1920, também em Dó) nas 9 frases, lido no código da Wikisource. Com o *Open Hymnal* (isorrítmico, em Ré) só as 4 primeiras frases coincidem: a segunda metade da melodia e as harmonizações divergem.

## Letra

- **Texto original:** Martin Luther, 1529 (alemão); **tradução inglesa de Frederic Henry Hedge, 1853**, *Hymns for the Church of Christ* (Boston, Crosby, Nichols and Co., 1853), hino 852 "Luther's Psalm", suplemento, pp. 619-620.
  **Hedge:** 1805-12-12 a 1890-08-21. Fontes do óbito: Wikipédia (en) <https://en.wikipedia.org/wiki/Frederic_Henry_Hedge> e Wikidata Q5497046 <https://www.wikidata.org/wiki/Q5497046>.
- **Fontes do texto (2):**
  1. Internet Archive, digitalização da edição de 1853 (texto OCR): <https://archive.org/details/hymnsforchurchof1853hedg>; arquivo baixado <https://archive.org/download/hymnsforchurchof1853hedg/hymnsforchurchof1853hedg_djvu.txt>, SHA-256 `35f8fcec3f9e4e01401dce0c3b36e041268e51f5096fe943a94ca6e8cd69a022`. É a fonte do texto usado.
  2. Wikisource (en), *The Army and Navy Hymnal* (1920), hino 121 (transcrição não revisada, com erros de digitação): <https://en.wikisource.org/wiki/The_Army_and_Navy_Hymnal/Hymns/A_Mighty_Fortress_is_Our_God> (página `Page:The_Army_and_Navy_Hymnal.djvu/136`, SHA-256 do texto bruto `6753eb82922321dd5a52fa111fd344a8922c35d715343290e8db743000864e40`). Confere com a de 1853 nas 4 estrofes.
- **Licença:** domínio público (tradutor morto em 1890; edição de 1853). A Wikisource marca a tradução "PD-old".
- **Cabeçalho do Open Hymnal** (<https://www.hymnary.org> não pôde ser lido, 403): a isorrítmica traz como fonte da letra o *Presbyterian Hymnal, Revised* (1911), hino 122, e a mesma divisão das sílabas usada aqui; só serviu de guia para o alinhamento. SHA-256 do `.abc` baixado (não usado como fonte de música): `408e5eecb9b4a653a176072e1a82c8eb33104d45b73cfc0744793dc83b974b85`.

## Escolhas editoriais

- **Estrofes:** as 4 estrofes de Hedge (1853), na ordem da fonte.
- **Texto:** o de 1853, com a grafia e as maiúsculas dele ("he", "man", "his name", "Through Him", "The spirit"). Exceções: sem o travessão ("The Prince of Darkness grim, ---" e "That word above all earthly powers ---") e a pontuação final de cada verso foi regularizada ("And, armed with cruel hate,"; "Lord Sabaoth his name,"; "For lo! his doom is sure,"); o OCR "stiU" foi lido como "still" e "gi\*eat" como "great"; o ponto de interrogação sem espaço antes ("be?"). "power" e "powers" valem uma sílaba, "cruel" duas, "Sabaoth" três.
- **Quebra de verso:** todo verso começa com maiúscula (o conversor só quebra a linha antes de maiúscula); a fonte já faz isso.
- **Tom:** Dó maior, o do arquivo do Mutopia (sem transposição; o app transpõe).
- **Ritmo e alinhamento:** versão isorrítmica; as sílabas de Hedge foram postas nas notas como no *Open Hymnal* (aqui só como guia): cada estrofe tem 9 versos, de 10, 9, 10, 9, 6, 6, 6, 6 e 9 notas com marca (71 por estrofe); os versos de 10 notas usam `for- _ tress` e `is _ our` (colcheias em duas notas) e os de 9 a melisma de 3 notas (`fail- _ _ ing`). O gerador confere a conta de marcas e notas.
- **Títulos:** `titulo` é o original em inglês ("A Mighty Fortress Is Our God"); `titulos` traz o nome consagrado em português e em espanhol (a chave `en` falta de propósito, pela regra do gerador). A autoria dessas traduções de título não tem registro específico.
- **Andamento:** 112 semínimas por minuto, o do `.mid` do Mutopia.
- **Fragmento:** `letras.json` aqui é só um fragmento (`hinario.id` provisório `tradicionais`, `numero` 4); uma etapa final monta o `letras.json` único do pacote.

## Como gerar (só para conferir)

```sh
python3 tools/gerar-exemplo.py --fontes fontes/tradicionais/mighty-fortress --saida <pasta fora do repositório> --id tradicionais --nome "Hinos tradicionais" --aplicar
```
