# 15. Amostra do Open Hymnal: 25 hinos classificados (2026-12-20)

Objetivo: estimar **quantos dos ~300 hinos do Open Hymnal** chegam a utilizáveis, em vez de aceitar a marca "public domain" do cabeçalho. **Não é parecer jurídico**, e a amostra é pequena (veja os limites no fim).

## Método
- **Universo:** 301 arquivos ABC da pasta `Complete` do espelho `mzealey/openhymnal` (mais 4 em `Choir`: 305 no total).
- **Sorteio:** 25 arquivos com `random.sample`, semente `20261220`, sobre a lista ordenada por caminho (reproduzível).
- **Dados de cada hino:** as linhas `C:` do cabeçalho (letrista, tradutor, compositor e **arranjo, com a fonte e o ano**).
- **Óbitos:** conferidos por 3 pesquisas em paralelo (letristas e tradutores, compositores, hinários dos arranjos), cada uma com duas fontes quando possível. Os relatórios dos agentes são ponto de partida: "fonte única" e "não achado" ficam marcados.
- **Classes:** as do relatório 14, com uma subdivisão: **A** (tudo provado), **A-cond** (letra e melodia provadas, mas o **arranjo do hinário antigo** não: harmonizador não achado ou protegido; resolve com edição datada ou harmonização própria, decisão 4) e **E** (não serve). **Sem classe** = falta prova.

## Achado antes da amostra: a marca "public domain" do cabeçalho vale só para a partitura
Varredura dos 301 arquivos (as linhas `C:` de letra, música, tradução e arranjo):
- **21 arquivos** trazem aviso de **direitos reservados ou "uso livre em culto"** (letras e músicas de 2001 a 2013, de autores modernos). Todos, **exceto `Christ_My_King_On_High`** (a única sem a linha "public domain" do projeto), têm também essa linha. **Isso corrige o relatório 13**, que dava 304 de 305.
- **37 arquivos** (sem aviso) têm ano **a partir de 1926** em letra, música, tradução ou arranjo; a maioria é arranjo de **1931** (hinário luterano). Publicações de 1931 só entram em domínio público nos EUA em 2027-01-01, e o autor do arranjo pode estar vivo ou ter morrido depois de 1955.
- Portanto **até 58 dos 301 (19%) têm algum sinal de problema só pelo cabeçalho**, antes de conferir autor por autor.

## Resultado por hino
| # | Hino | Classe | Por quê |
|---|---|---|---|
| 1 | Christ Arose | **A** | Lowry (m. 1899, fonte única; a folga é de mais de 120 anos), letra e música dele. |
| 2 | To Shepherds as They Watched | **A-cond** | Lutero, Massie (m. 1887), melodia de 1539; arranjo do *Common Service Book* 1917: harmonizador não achado. |
| 3 | Christ Returneth | **E** | Letra de H. L. Turner, 1878: **autor sem biografia, óbito não achado**. Música de McGranahan (m. 1907) livre. |
| 4 | Lift Up Your Heads | **A-cond** | Weissel (1635), Winkworth (1878); melodia atribuída a "Lemke 1849" (identidade duvidosa, óbito de fonte única); arranjo de 1908 sem editor achado. |
| 5 | O Lord We Praise Thee | **sem classe** | Tradução "composta", sem autor nem ano. |
| 6 | We Now Implore God the Holy Ghost | **sem classe** | Tradução composta; arranjo "1931" sem hinário achado. |
| 7 | Lo! He Comes with Clouds | **A-cond** | Cennick, Wesley, melodia (a ligação de Olivers a "Helmsley" não foi confirmada); **arranjo de Vaughan Williams (m. 1958): protegido no Brasil até 2029**. Usar harmonização própria. |
| 8 | If God Himself Be for Me | **sem classe** | Mistura traduções de Massie e de um hinário de 1907 sem autor; a atribuição de Massie a Gerhardt não ficou clara. |
| 9 | When I Survey the Wondrous Cross | **E** (este arquivo) | A obra é livre (Watts, Hatton), mas **o arquivo traz aviso de 2013 na música**. Servem outra edição ou harmonização própria. |
| 10 | Now Thank We All Our God | **A-cond** | Rinkart, Winkworth, Crüger; arranjo "1931" sem hinário achado. |
| 11 | All Creatures of Our God and King | **A-cond** | Draper (m. 1933), melodia de 1623; **arranjo de Vaughan Williams (1906): protegido até 2029**. Harmonização própria. |
| 12 | Guide Me, O Thou Great Jehovah | **A-cond** | W. Williams, P. Williams, Hughes (m. 1932, livre desde 2003); arranjo de 1933: harmonizador não achado e só livre nos EUA em 2029. |
| 13 | 'Twas on That Dark, That Doleful Night | **A-cond** | Watts, Dykes (m. 1876); arranjo do *Hymns A&M* 1869: a edição de 1869 não foi achada (as datas citadas são 1861, 1868, 1875 e 1889), então o harmonizador não está provado. |
| 14 | All Praise to Thee, My God | **A-cond** | Ken, Tallis; arranjo de 1916 (editor Douglas, m. 1944, memória do agente); harmonizador do hino não achado. |
| 15 | Lord, Keep Us Steadfast | **A** | Lutero, Winkworth, melodia de 1543, arranjo de Hassler (m. 1612). |
| 16 | In the Bleak Midwinter | **A** (2ª fonte pendente) | Rossetti (m. 1894, confirmado); Holst (m. 1934, **fonte única**; 1934 + 70 = 2004). Falta a segunda fonte do óbito de Holst. |
| 17 | Have Mercy on Me, O My God | **E** | Letra de Penney, 2007, direitos reservados. |
| 18 | The Apostle Looked and Heard a Voice | **E** | Letra de Robertson, 2005, direitos reservados. |
| 19 | We All Believe in One True God | **sem classe** | Tradução composta, sem autor. |
| 20 | Jesus Christ Who Came to Save | **A** | Lutero, Bacon (m. 1907), melodia de 1533, arranjo de Bach (m. 1750). |
| 21 | Immortal, Invisible | **A-cond** | W. C. Smith (m. 1908), melodia galesa de 1839 (Roberts m. 1876); arranjo de 1878 do *Caniadau y Cyssegr a'r Teulu*: editor não achado (IMSLP: "vários músicos", fonte única). |
| 22 | Happy the Man Who Feareth God | **A-cond** | Lutero, Massie; arranjo "1931" sem hinário achado. |
| 23 | The First Noel | **A-cond** | Tradicional; o arranjo vem do *Methodist Sunday School Hymnal* (1911, editores J. R. Van Pelt e P. C. Lutkin): o hinário traz "English Traditional" **sem harmonizador creditado**. |
| 24 | Blessed Assurance | **A** | Crosby (m. 1915) e Phoebe Knapp (m. 1908), ambos em duas fontes. |
| 25 | Jesus Came, the Heavens Adoring | **A-cond** | Thring (m. 1903), melodia de 1698; arranjo "1931" sem hinário achado. |

## Contagem
| Classe | Hinos | % da amostra |
|---|---|---|
| **A** (tudo provado, inclusive o arranjo) | **5** (1, 15, 16, 20, 24) | 20% |
| **A-cond** (letra e melodia livres; arranjo do hinário em aberto) | **12** (2, 4, 7, 10, 11, 12, 13, 14, 21, 22, 23, 25) | 48% |
| **sem classe** (tradução composta, sem autor) | **4** (5, 6, 8, 19) | 16% |
| **E** (letra moderna, aviso de direitos ou autor sem prova) | **4** (3, 9, 17, 18) | 16% |

**Projeção grosseira para os 301:** **A** em torno de 60 hinos; **A + A-cond** em torno de 190 (se a harmonização própria for aceita, decisão 4); cerca de 60 sem classe; cerca de 50 em E. Isso é uma **estimativa de ordem de grandeza**, não uma contagem.

## O que a amostra ensinou
1. **A marca "public domain" do cabeçalho não basta.** Em 25 hinos, 4 (16%) caem em E por aviso, autor sem prova ou arquivo com música de 2013, e a varredura mostra até 19% de arquivos com sinal de problema.
2. **O gargalo é o arranjo, não a letra nem a melodia.** 12 dos 25 (48%) só ficam pendentes porque o **hinário de origem do arranjo** (1869, 1878, 1906, 1908, 1911, 1916, 1917, 1931, 1933) não tem harmonizador identificado, ou o harmonizador pode ser Vaughan Williams (protegido até 2029, se confirmado). A saída barata é **harmonização própria**, já aceita pela decisão 4.
3. **O "Evangelical Lutheran Hymn-Book 1931" não foi achado.** A pesquisa só achou edições de 1905, 1909 e 1912; o título pode estar errado no cabeçalho. Cerca de 20 arquivos usam esse arranjo e dependem disso.
4. **"Tradução composta"** (sem autor nem ano) é recorrente nos hinos de Lutero: não dá para provar o prazo, então fica sem classe.
5. **Lemke:** a Hymnary lista "Lemke, August (1820 a 1913)" com a melodia MILWAUKEE, mas nada liga essa pessoa a "Macht hoch die Tür" nem a 1849.

## Limites
- **n = 25**: a margem é grande (cerca de ±18 pontos percentuais em cada proporção).
- Óbitos de **Holst e Vaughan Williams** (fonte única), **Lowry**, **Lemke**, **Massie** e **Peter Williams** (segunda fonte só por resultado de busca) e vários de memória do agente ficam **a conferir**.
- **Luther, Bach, Tallis** e os autores anteriores a 1700 não foram pesquisados individualmente: a data é conhecida, mas não está em duas fontes citadas aqui.
- A **regra dos EUA** foi aplicada pelo ano da publicação do hinário-fonte (até 1930 livre em 2026; 1931 em 2027-01-01; 1933 em 2029), sem consultar renovações.
- **Autoria de arranjo** em hinário antigo costuma ser coletiva ou de comissão: só uma conferência das páginas de rosto resolve.

## Próximos passos sugeridos
1. Achar a página de rosto (Archive.org) de cada hinário-fonte dos arranjos e registrar o harmonizador.
2. Decidir se o pacote usa **harmonização própria** nos casos A-cond (decisão 4) e, nesse caso, registrar a autoria na ficha de prova.
3. Segunda fonte para Holst, Vaughan Williams, Lowry e Lemke.
4. Se a proporção se mantiver, **classificar o resto** em lotes, começando pelos hinos de autor único antigo (Watts, Wesley, Luther com tradutor conhecido).

---

# Páginas de rosto dos hinários dos arranjos (2026-12-20)

Três pesquisas de leitura no Archive.org (página de rosto, prefácio e texto OCR; HathiTrust bloqueou com 403 e Google Books não foi consultado). **Resultado: nenhum hino subiu de A-cond para A**, porque **os hinários quase nunca creditam o harmonizador de cada melodia no texto**: o nome só estaria na pauta, que o OCR não lê. Os óbitos dos editores vieram de memória dos agentes, **sem fonte lida**, salvo onde indicado.

| Hinário (hino da amostra) | O que a página de rosto mostrou | Harmonizador |
|---|---|---|
| ***Evangelical Lutheran Hymn-Book*** (hinos 2, 10, 22, 25 e os "1931") | As edições de Pittsburg de **1905 e 1909** são do **Sínodo de Missouri** (ramo inglês), **só texto, sem música**. A edição com música é a de **Concordia (St. Louis)**, sem ano no rosto (catalogada em 1928, texto de 1912), com créditos só de **origem da melodia** (Cruger, Schumann 1539, Stobäus 1634, Nicolai 1599). **As edições "1907" e "1931 (ULCA/Pittsburgh)" citadas pelo Open Hymnal não foram achadas.** A provável origem do "1931" é o *American Lutheran Hymnal* (1930, comissão intersinodal presidida por E. Poppen), **não confirmado**. | **Não achado** (os corais não têm "harm. by"; só um outro hino traz "Harm. by Ch. Heinroth, 1910") |
| ***Common Service Book*** (ULCA, 1917 sem música e 1918 com música; hino 2) | Prefácio assinado por "a Comissão" **sem nomes**; J. F. Ohl compilou as melodias da liturgia. Corais "na maioria em forma rítmica". **As melodias compostas para o livro levam cruz e não podem ser reimpressas sem permissão.** | **Não achado** para os corais (Ohl, Gauntlett, Dykes, Monk, Sullivan e Vincent só nos outros hinos) |
| ***Concordia Kinderchöre*** (1908; hino 4) | **Nenhuma digitalização no Archive.org**; HathiTrust bloqueou. | **Não achado** |
| ***The English Hymnal*** (1906; hinos 7 e 11) | Editor musical: **R. Vaughan Williams**; comissão no prefácio (Birkbeck, Lacey, Dearmer e outros). HELMSLEY (nº 7): "English Melody of the 18th century". LASST UNS ERFREUEN (nº 519): "Melody from Geistliche Kirchengesäng (Cöln, 1623)". **O índice de compositores só atribui a Vaughan Williams os nº 152, 524, 624 e 641**, e o prefácio só diz que W. Phillips harmonizou quase metade dos cantos-chãos. | **Não achado** no texto. Hymnary e CCEH creditam Helmsley a Vaughan Williams (mesma base, fonte única), e o próprio cabeçalho do Open Hymnal credita Vaughan Williams em "All Creatures". **Conflito não resolvido:** só vendo a imagem da página. |
| ***The Methodist Hymn-Book*** (1933; hino 12) | Itens do Archive com acesso restrito (empréstimo), sem OCR aberto. | **Não achado**; e a edição de 1933 só é livre nos EUA em 2029 |
| ***The Hymnal*** (Igreja Episcopal, 1916; hino 14) | Prefácio de comissão (Whitehead, Damrosch, Douglas e outros), sem "editor musical" no rosto. **TALLIS' CANON: só "Thomas Tallis, c 1567", sem crédito de harmonização.** Douglas só é creditado nos cantos-chãos. | **Não achado** (provavelmente a harmonização tradicional; sem prova) |
| ***Hymns Ancient and Modern*** (hino 13) | 1861: editor musical **W. H. Monk**. ST. CROSS é o nº 100 em 1861 e o **nº 114 em 1875 e 1889**. **"'Twas on That Dark, That Doleful Night" não foi achado em nenhuma das edições lidas**; a edição de 1869 citada pelo Open Hymnal não foi identificada. | Monk (editor); **o pareamento do Open Hymnal parece vir de outro hino** |
| ***The Methodist Sunday School Hymnal*** (1911; hino 23) | Editores **John R. Van Pelt e Peter C. Lutkin**; "The First Nowell" como "English Traditional". | Sem crédito |
| ***The Finest of the Wheat No. 3*** (1904; hino 9) | Editores Elderkin, McCabe, Kirkpatrick, Gilmour, G. W. Elderkin e Hardin (Chicago). DUKE STREET só com "John Hatton". | **Não achado** |
| ***Caniadau y Cyssegr a'r Teulu*** (1878; hino 21) | Prefácio de abril de 1878 assinado só por "Y Detholwyr" (os compiladores, **sem nomes**). A melodia aparece como **JOANNA** (nº 442 e 443), o nome galês de ST. DENIO. É **outro livro** que o *Caniadau y Cyssegr* de 1839 de John Roberts (Henllan), do qual extraíram "cryn nifer o alawon, a rhai trefniadau" (várias melodias e alguns arranjos). Roberts já era falecido em 1878 (o prefácio o lista entre os mortos). | **Não achado** (arranjo anônimo ou herdado de Roberts, já falecido, e de J. Ambrose Lloyd, também falecido) |
| **August Lemke** (hino 4) | **Sem verbete no *Dictionary of Hymnology* de Julian.** Hymnary: "Lemke, August, 1820 a 1913", organista em Milwaukee, com a melodia MILWAUKEE; **nada liga a pessoa a MACHT HOCH DIE TÜR nem a 1849**. | Identidade **não confirmada** |

## O que isso muda
1. **A-cond continua A-cond em todos os 12 hinos.** Nenhum hinário credita o harmonizador de forma legível; só a imagem da pauta resolveria, e mesmo assim muitas vezes só dá o nome do hinário.
2. **O "protegido até 2029" dos arranjos de Vaughan Williams fica em dúvida**, não afastado: o próprio Open Hymnal o credita em "All Creatures", mas o índice do *English Hymnal* só lhe dá quatro hinos. Tratar como protegido até conferir a imagem da página (hinos 7 e 11).
3. **Há dois pareamentos suspeitos do Open Hymnal:** o "Hymns A&M 1869" do hino 13 e o "ELHB 1931" (provavelmente outro hinário). A citação do arranjo no cabeçalho **não é fonte confiável**.
4. **Conclusão prática:** o caminho que funciona para os A-cond é **harmonização própria sobre melodia e letra livres** (decisão 4), ou usar arranjos de autor conhecido já morto (Bach, Hassler, Dykes na própria melodia). Pedir ao Open Hymnal "quem harmonizou" não resolve.
5. **Não achei** o *Concordia Kinderchöre* (1908) nem o *Methodist Hymn-Book* (1933) abertos; ficam para o HathiTrust (bloqueado) ou para a imagem das páginas.
