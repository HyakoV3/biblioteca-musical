# 07 - Cantochão, hinos latinos e salmos métricos

Pesquisa só de leitura na web, acesso em 2026-12-18. Nada baixado; nenhuma letra ou partitura copiada. Não é parecer jurídico. Complementa `docs/ideia-dominio-publico.md` (I-64), que não cobre este tema ("gregoriano" e "salmos metrificados" estavam como "não pesquisado").

## Tabela de fontes

| Fonte | Volume | Formatos | Licença declarada (literal) | Pt/Es | Confiança |
|---|---|---|---|---|---|
| GregoBase, https://gregobase.net/ (antigo gregobase.selapa.net, redireciona 301) | Grande (Graduale Romanum e Liber Usualis digitados em gabc, segundo os créditos); **total não conferido** | gabc, PDF, PNG, SVG, EPS; dump completo diário (ZIPs de gabc, SQL, JSON) e API só leitura (notícias de 2026-12-13 e 12-18) | "All transcriptions are in the public domain (CC0)." (https://gregobase.net/?p=18) | Textos em latim; sem tradução | alta (licença e formatos) |
| Corpus GregoBase (bacor), https://github.com/bacor/gregobasecorpus | Espelho gerado de dumps do GregoBase; total não informado | gabc, csv; carrega no music21 via chant21 | Arquivos .gabc e .csv em CC0-1.0; código em MIT | idem | alta |
| Gregorio Project, https://gregorio-project.github.io/legalissues.html | Software (gabc + GregorioTeX) e orientação legal | gabc | "The public domain seems thus definitely the best solution for gabc files and modifications of the scores" | n/a | alta |
| IMSLP, Liber Usualis, https://imslp.org/wiki/Liber_Usualis_(Anonymous) | 13 PDFs da edição Desclée 1952 (reimpr. 1961) + Pro Dominicis (Tournai, 1913) | PDF escaneado (imagem) | Etiqueta "Public Domain" em todos; nota: "registered under US law in the name of Desclee & Co., under EFO-16387 ... however no renewal was made." | latim, rubricas em inglês | média (a etiqueta é dos voluntários do IMSLP, vale nos EUA; no Brasil é outra conta) |
| IMSLP, Graduale Romanum, https://imslp.org/wiki/Graduale_Romanum_(Anonymous) | Tournai 1938 (reimpr. 1961), segundo resultado de busca | PDF | **não aberta a página**; licença não conferida | latim | baixa |
| CPDL, Genevan Psalter (Goudimel), https://cpdl.org/wiki/index.php/Genevan_Psalter_(Claude_Goudimel) | 150 salmos em 4 vozes (1565) | PDF/MusicXML a conferir | Resumo da busca diz "Personal" para a edição; **página retornou 403, não conferido** | francês | baixa |
| IMSLP, Goudimel Psalms, https://imslp.org/wiki/Psalms_(Goudimel,_Claude) | 8 PDFs, nenhum MusicXML | PDF, ZIP MusiXTeX/Capella, MIDI | Douen, Paris 1879: "Public Domain" (80 pp, seleção). Edições Biebricher: CC BY-NC-SA 3.0. Outras: CC BY-NC 4.0 (Feller, Rink) | francês/alemão | alta |
| Salmos de Genebra (Dalitz, bicínios), https://music.dalitio.de/choir/dalitz/psalter-bicinia/ | 2 vozes | PDF | "Creative Commons Attribution-Share Alike" (segundo busca; **página não aberta**) | n/a | média |
| Scottish Psalter 1650 (texto), https://www.ccel.org/ccel/a/anonymous/scotpsalter/cache/scotpsalter.txt | 150 salmos, só texto | txt | CCEL: "Rights: Public Domain" (base impressa de 1973, OUP; a edição de 1973 pode ter direito próprio) | inglês | média |
| Bay Psalm Book 1640, https://archive.org/download/baypsalmbookbe00eame/baypsalmbookbe00eame.pdf | 1 livro | PDF escaneado | sem licença conferida; a edição de 1640 não tinha música (fato de memória, **não conferido**) | inglês | média |
| Himnario de Cabrera (1878), https://commons.ptsem.edu/id/himnarioparausod00cabr | Hinário espanhol | escaneamento | **não conferida** (Cabrera m. 1916, fato citado no I-64) | espanhol | baixa |
| Hymnary.org, https://hymnary.org/text/veni_creator_spiritus | Veni Creator em latim e em várias traduções inglesas | texto, PDF/MusicXML em itens PD | regras gerais já no I-64 (conferir cada item) | só en/la; **nenhuma tradução pt/es PD encontrada** | média |

## Respostas às perguntas

**Licença do GregoBase.** O texto "CC0" cobre as **transcrições** (gabc). Não resolve a edição de origem: a página do Gregorio Project diz que partituras de Solesmes "published in books dated before 1945" estão em domínio público e que o aviso deve citar lugar e data, como "(c) Solesmes, 1934". O Graduale (1938/1961) e o Liber (1952/1961) ficam fora dessa janela. A melodia gregoriana em si é medieval; o risco está na edição rítmica (sinais de Solesmes, episemas) e nos textos modernos. **Não conferi** quais fontes cada chant do GregoBase usa nem quantos têm origem pós-1945.

**Tradução livre.** Não achei nenhuma tradução portuguesa nem espanhola de hino latino com tradutor e data conferidos. A busca por "Vem, Espírito Criador" só trouxe versões sem tradutor/data (Opus Dei pt-PT) e a dissertação PUCPR (2020, não aberta). Em inglês há traduções antigas livres (por exemplo, Cosin 1625 para Veni Creator, segundo a busca; John Mason Neale m. 1866 é a pista clássica para hinos latinos, **não conferida aqui**). Para pt: a Liturgia das Horas e hinários católicos modernos (CNBB) são protegidos; o caminho é traduzir nós mesmos ou buscar versões datadas até 1955 (Salmos e Hinos, Kalley, 1861-1919, ver I-64). Espanhol: Cabrera (m. 1916) é livre, mas a lista de títulos dele não foi conferida.

**Serve a 4 vozes?** Não diretamente. Cantochão é monofônico. Existem harmonizações SATB livres de melodias de hinos latinos em Open Hymnal, CPDL e hymnary (hinos como Veni Creator, Pange Lingua, Te Deum em melodia gregoriana com acompanhamento), mas **não verifiquei títulos nem licenças**. Os salmos de Genebra são a melhor fonte para 4 vozes: Goudimel 1565 (nota contra nota, m. 1572) e Bourgeois (melodias, m. c. 1560) são livres como obra; só a edição digital precisa de licença (a de Douen 1879 está marcada PD no IMSLP, em PDF, sem MusicXML).

**Como tocar.** Uma voz só: o app teria um "pacote monofônico" com uma faixa (soprano) e as outras vozes vazias ou ocultas. O parser gabc para MusicXML existe via music21/chant21 (ver o corpus bacor), com ritmo livre (notas de duração igual); precisa de decisão de produto sobre ritmo e sobre mostrar neumas ou notação moderna. **Não testei nenhum conversor.**

## O mais aproveitável

1. **GregoBase CC0** (dump + API + gabc): melhor fonte técnica, com licença declarada literalmente. Filtrar por fonte com data até 1944 ou por hinos de domínio tradicional (Veni Creator, Pange Lingua, Ave Maris Stella, Te Deum). Registrar a fonte de cada chant.
2. **Salmos de Genebra em 4 vozes** (Goudimel) via IMSLP/Douen 1879 (PD), com transcrição própria; letra em francês, Marot e Bèze, livres.
3. **Letras em português de tradutores antigos** (Kalley etc., I-64) casadas com melodias de salmos métricos: já há vínculo com o piloto.
4. Scottish Psalter e Bay Psalm Book: texto livre, mas só inglês e música a levantar.

## Armadilhas

- **Solesmes e edições modernas.** Neumas, sinais rítmicos e adaptações de 1930-1960 podem ter direito; a nota do IMSLP trata só do registro nos EUA, não do Brasil. Graduale Triplex, Graduale Novum, Antiphonale Monasticum recentes e o Graduale Simplex são **protegidos** (não conferi cada um). O Vaticano e a Libreria Editrice Vaticana editam as Typica; **não conferi** as condições.
- **CPDL por editor.** Cada edição tem licença própria; "Personal" e CC BY-NC não servem ao app.
- **"Domínio público" do IMSLP é regra dos EUA/Canadá,** e o Brasil usa vida + 70 (ver I-64).
- **Hinos latinos com texto litúrgico moderno** (reformas pós-1968): texto latino antigo é livre, mas traduções oficiais (CNBB, Liturgia das Horas) são protegidas.
- **Taizé** fica de fora, como combinado (protegido).
- Salmos métricos: textos modernos do Salmos e Hinos revisados e do Salterio Genebrino em português do século XX podem ter direito.

## Não consegui conferir

- Total de chants e distribuição por fonte no GregoBase.
- Páginas CPDL (403) e Graduale no IMSLP.
- Tradução pt ou es de hinos latinos com tradutor morto até 1955.
- Se a melodia de cada hino tem harmonização SATB livre.
- Existência de MusicXML do Salterio de Genebra de 1565 com licença livre.
- Condições de uso de Solesmes e do Vaticano para edições pós-1945.
