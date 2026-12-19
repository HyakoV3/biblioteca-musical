# 03 - Corais de Bach, corais luteranos e salmos de Genebra

Pesquisa só de leitura na web (nada baixado, nenhuma letra ou partitura copiada). Acesso a todas as URLs: **2026-12-18**. Não é parecer jurídico. Complementa `docs/ideia-dominio-publico.md` (I-64), que já cita DCML/CC0, music21 e CPDL; aqui entram os dados que faltavam (Kern, IMSLP, Mutopia, OpenScore, Genebra, traduções em português).

## 1. Fontes de partitura

| Fonte | Volume | Formatos | Licença declarada (literal) | Qualidade para SATB | URL |
|---|---|---|---|---|---|
| DCML bach_chorales (Zenodo, v2.0) | tabela com cerca de 361 corais (contagem do fetch, não oficial), numeração 001-370 com lacunas | MuseScore 3.6.2 (ms3), TSV; os Capella originais não vão no pacote | "CC0 1.0 Universal". Origem: edição de Ulrich Kaiser (Bärenreiter, 2002, CD-ROM) | 4 vozes completas, mas o README avisa "many incorrect accidentals" e que os arquivos precisam de correção completa | https://zenodo.org/records/8364931 ; https://github.com/DCMLab/bach_chorales |
| Kern/Humdrum (craigsapp/bach-370-chorales) | 370 corais (o nº 150 não é a 4 vozes); base: Breitkopf, 4ª ed., c. 1875, Dörffel | kern; conversões dinâmicas no kernScores/kern.humdrum.org | LICENSE.txt do repositório: "Licensed with Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)". O GitHub marca "other" | boa (edição acadêmica), mas **NC** | https://github.com/craigsapp/bach-371-chorales (redireciona ao 370) ; https://raw.githubusercontent.com/craigsapp/bach-370-chorales/master/LICENSE.txt |
| music21 (corpus de Bach) | corais em MusicXML, edição de Margaret Greentree "com permissão" | MusicXML | Texto do corpus: "Some encodings included in the corpus may not be used for commercial uses or have other restrictions"; sem licença própria declarada para os corais | boa, mas licença **não clara** | https://music21.org/music21docs/about/about.html |
| IMSLP, "371 Harmonized Chorales and 69 Chorale Melodies" | 440 peças; 1 edição listada: Riemenschneider (Schirmer nº 1679, 1941), 183 p. | PDF escaneado (36,9 MB) | Rótulo "Public Domain", categoria "Work-PD-US-notrenewed" (ou seja, PD pelo critério dos EUA; no Brasil a edição de 1941 tem editor vivo em discussão: **não conferido**) | boa, só imagem (exige OMR ou digitação) | https://imslp.org/wiki/371_Harmonized_Chorales_and_69_Chorale_Melodies_(Bach,_Johann_Sebastian) |
| Mutopia | na listagem de Bach vista (10 de muitas), só BWV 269 aparece como coral | LilyPond, MIDI, PDF | por peça: PD, CC BY 3.0, CC BY-SA 3.0/4.0 (BWV 259, 264 são BY-SA 4.0; BWV 269 é PD) | alta (LilyPond) | https://www.mutopiaproject.org/cgibin/make-table.cgi?Composer=BachJS&collection= |
| CPDL | corais de Bach e Genebra (Goudimel por C. K. Biebricher) | PDF, MusicXML, MIDI, às vezes Finale | **Não consegui abrir** (403). Por I-64: licença CPDL por edição; a página de Goudimel/Genebra aparece nos resultados com licença "Personal" (não PD) | varia por editor | https://cpdl.org/wiki/index.php/Genevan_Psalter_(Claude_Goudimel) |
| OpenScore | só Lieder e StringQuartets em repositório público | MusicXML/MuseScore | "CC0-1.0" (ambos) | **sem corais** achados | https://github.com/OpenScore |
| MuseScore.com | muitos usuários | MuseScore | **não conferido** (403); padrão é todos os direitos reservados | irregular | - |
| Wikisource (de) | texto alemão do "Ein feste Burg", com fonte: Insel 1984 / G. Hahn, 1967, "proofread twice" | texto | sem aviso de licença na página; a edição moderna de referência pode ter direito próprio, **conferir** | só letra | https://de.wikisource.org/wiki/Ein_feste_Burg_ist_unser_Gott |

Observações:
- **Licença por editor:** o mesmo coral de Bach aparece com Kaiser (CC0), Dörffel/Sapp (CC BY-NC-SA), Greentree (permissão, com restrições), Riemenschneider (PD-US pelo IMSLP) e editores do CPDL. Cada arquivo carrega a licença do codificador, não a de Bach.
- **Melhor arquivo:** DCML (CC0) como base, **com conferência contra o PDF de Riemenschneider/Dörffel** para corrigir acidentes. A Kern (NC) serve só como conferência privada, nunca no pacote.
- Bach (m. 1750) é livre; harmonizações dos corais são em boa parte de Bach, mas há corais de outros compositores nos 371 (Kirnberger, C. P. E. Bach etc. na compilação): **não conferido** coral a coral.

## 2. Salmos de Genebra

- Melodias e harmonizações de Goudimel (1565) são antigas; o site genevanpsalter.com declara que toda a música do saltério está em domínio público (afirmação do site, não conferida). https://genevanpsalter.com/
- IMSLP tem Goudimel "Psalms" (impressão de Paris, 1879; MIDI de 1565) e uma lista de coleções com melodias de Genebra: https://imslp.org/wiki/Psalms_(Goudimel,_Claude) ; https://imslp.org/wiki/List_of_collections_containing_the_Genevan_Psalter_melodies
- Edição CPDL de Biebricher: rotulada "Personal" nos resultados, **fora** do pacote sem permissão.
- Em português: o hinário luterano HPD usa melodias de Genebra (HPD 68, 93, 179, 180, 240, 259/270) com **textos modernos e traduções protegidas** (ex.: "© Igreja Evangélica Luterana do Brasil, 1986", Concórdia, em hymnary.org). https://www.luterano.org.br/salterio-de-genebra
- Não encontrei Saltério de Genebra em português com tradutor antigo e livre. **Não conferido:** Salmos e Hinos (Kalley) e salmos métricos de edições antigas.

## 3. Letras e traduções em português

- Letras alemãs (Lutero m. 1546, Nicolai m. 1608, Gerhardt m. 1676, Neander m. 1680, Crüger m. 1662) são livres. A fonte digital (ex.: Wikisource alemã) precisa de edição antiga datada.
- **Tradução livre confirmada:** "Castelo forte é nosso Deus", Jacob Eduard von Hafe, 1886, via versão espanhola de Cabrera (hymnary.org lista 1886; reedições modernas, como Louvor e Adoração 1982, só reproduzem; o óbito 1908 é de fonte única, conforme I-64). https://hymnary.org/hymn/LEA1982/4 ; https://hymnary.org/hymn/HPCC2011/406
- **Traduções luteranas modernas** (HPD, Hinário Luterano): tradutores como Rodolpho F. Hasse (1890-1968), Léo Winterle (1908-1973), Reinardo A. Albrecht (1910-1969) e Leonido Krey (1913-2008) morreram depois de 1955: **protegidas**. Martinho Lutero Hasse e João Soares da Fonseca (1990): sem datas, **não conferido**. Os 12 a 13 hinos de Lutero do HPD (ex.: HPD 97, "Deus é castelo forte e bom") são dessa linhagem. https://www.luterano.org.br/martin-luther-1483-1546
- Tradução portuguesa de textos de cantatas (bach-cantatas.com, Leonardo Santos, 2007): **protegida**, sem aviso de permissão na página. https://www.bach-cantatas.com/Texts/BWV225-Por2.htm
- Hymnary.org não lista tradução portuguesa para "Wachet auf" (só inglês, francês, alemão, galês + holandês, polonês, espanhol, suaíli). https://hymnary.org/text/wachet_auf_ruft_uns_die_stimme
- Pistas a seguir (não conferidas): Salmos e Hinos (Kalley, 1861/1889/1919), Cantor Cristão antigo, Psalmos e Hymnos de Lisboa [188-?], hinários luteranos do século XIX e início do XX (Igreja Luterana do Sínodo de Missouri/IECLB, que usavam alemão e português), hinários de Portugal.

## 4. Estimativa de corais úteis (com letra livre em português)

Estimativa de baixa confiança, por raciocínio, não por contagem:
- Música pronta (CC0, com conferência): cerca de 360 corais de Bach. Com letra alemã livre: praticamente todos (texto a conferir por edição).
- Com letra em português **comprovadamente livre**: hoje só "Castelo Forte" (von Hafe). Pelo método da I-64, outras poucas dezenas podem sair de Salmos e Hinos/Cantor Cristão antigos (melodias de Lutero, Gerhardt, Neander, Rinckart etc.), mas **nenhuma lista conferida**.
- Faixa de trabalho: **1 confirmado; 10 a 30 prováveis** após pesquisa nas edições antigas; o restante (centenas) só em alemão (ou nova tradução própria, que seria obra do projeto).

## 5. Lacunas

- Não abri CPDL, MuseScore.com, nem as páginas da Kern direto (503/403); licença de Kern vem do LICENSE.txt do repositório.
- Contagem exata de DCML (361 vs 370) e a numeração/compositores não-Bach nos 371.
- Digitalização das hinários antigos em português.
- Status da edição Riemenschneider fora dos EUA.
