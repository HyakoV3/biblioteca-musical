# I-64 — Levantamento de músicas e categorias em domínio público (Harpa Cristã, Hinários 1 a 4 da CCB e outras obras)

> Card completo da **I-64**, mantido em arquivo próprio por ser longo. O resumo e o status ficam em [`roadmap-ideas.md`](roadmap-ideas.md) (seção I-64). Quando a ideia for concluída, este arquivo vai para `archive/` como os demais.

**Conclusão em uma linha:** a Harpa Cristã **não** está em domínio público como coleção (cerca de 40% das letras são de Paulo Leivas Macalão, morto em 1982, e a CPAD reivindica os direitos); os Hinários 1 a 4 da CCB têm digitalizações na internet, mas **sem nenhuma transcrição digital em 4 vozes encontrada** e com prova de domínio público ainda incompleta. O caminho mais seguro e barato é montar pacotes de **"hinos clássicos em português"** com letras de tradutores mortos até 1955 (Henry Maxwell Wright, Sarah Kalley, João Gomes da Rocha, Ginsburg, von Hafe) e música de edições livres (Open Hymnal, hymnary.org, corais de Bach em CC0), sem usar os nomes "Harpa Cristã" ou "CCB".

- **Status:** em análise (pré-levantamento; haverá revisão)
- **Origem:** o responsável, 2026-12-06: "pré-levantamento de músicas e categorias em domínio público, com foco na Harpa Cristã e nos hinários 1, 2, 3 e 4 da CCB, e todas as músicas em domínio público disponíveis na internet, para criarmos nossos pacotes; vai haver outra revisão depois."
- **Prioridade:** a definir

## Resumo (TL;DR)

- **Harpa Cristã:** só uma parte das letras pode estar em domínio público. Os casos mais firmes são os cerca de 49 a 51 hinos de **Henry Maxwell Wright (m. 1931-01-23)**, os **23 de Frida Vingren (m. 1940-09-30)**, número citado pelo portal CPAD News (fala do pastor Geremias Couto) e conferido na lista de doctypemusic.com.br, e 2 de **Gunnar Vingren (m. 1933-06-29)**. Macalão (m. 1982), Emílio Conde (m. 1971), Samuel Nyström (m. 1960) e Nils Kastberg (m. 1978) seguem protegidos. A CPAD declara ser dona dos direitos e já negou autorização a um app de Bíblia.
- **CCB 1 a 4:** as datas estão confirmadas na Wikipédia (1934, 1943-09, 1951-03, 1965-03), e há digitalizações no Internet Archive (sem licença declarada). Pela regra da obra anônima (art. 43), as edições de 1934, 1943 e 1951 **poderiam** estar livres, mas os tradutores são conhecidos (João Finotti, Miguel Oliva, João Baptista Vano, Anna Spina Finotti), o que derruba a tese até prova em contrário. **Não achei transcrição digital em 4 vozes de nenhum dos Hinários 1 a 4.**
- **Recomendação:** começar por um pacote-piloto de 5 a 11 hinos com letra de H. M. Wright e melodia de compositor morto antes de 1955 (ex.: ST. MARGARET, ROYAL BANNER). O texto deve vir de **edição antiga datada** (Salmos e Hinos ou Cantor Cristão anteriores a 1956), e não da Harpa revisada pela CPAD. Em paralelo, completar a I-44 com "Castelo Forte" (von Hafe, 1829–1908) e "Noite Feliz" (Frei Pedro Sinzig, m. 1952).

## Já está no plano (não duplicar)

- **I-30** (hinário CCB completo): este card só confirma que os Hinários 1 a 4 seguem **sem fonte editável**. Achei digitalizações (PDF/ePub), não partituras digitais.
- **I-44** (letras em português para os 5 hinos do exemplo): este card traz a data de morte de Jacob Eduardo von Hafe e a autoria de "Noite Feliz" (seção "Outras categorias"). A decisão continua na I-44.
- **I-63** (player e biblioteca de várias obras): este card entrega o "primeiro passo" pedido na revisão da I-63, uma lista de hinos da Harpa com tradutor identificado. A integração no player continua na I-63.

## O problema

- O app só pode distribuir obra cujo **autor, tradutor, arranjador e editor digital** estejam livres. Hoje só o pacote de exemplo (Mutopia + Wikisource) tem essa prova completa. O Hinário 5 da CCB tem autorização do transcritor, mas os direitos da obra seguem **sem registro** em `docs/licencas-de-terceiros.md`.
- A Harpa Cristã é o hinário mais pedido, mas é uma coleção mista: hinos centenários convivem com letras de autores mortos depois de 1955, e há revisões da CPAD (1979–1981) que podem gerar direito novo sobre o texto atual.\[1\]
- Os Hinários 1 a 4 da CCB só existem em papel ou digitalização. Qualquer uso exige **transcrição** (OMR + conferência) e prova jurídica que ainda não temos.

## O que se deseja

- Saber **o que existe** na internet, com que licença e em que formato, para escolher os primeiros pacotes.
- Ter, para cada coleção, a separação **letra / música / edição**, com nível de confiança.
- Uma taxonomia de categorias para os pacotes e uma ordem de prioridade do mais seguro e barato ao mais caro.

## Regras de direitos usadas neste levantamento

- **Data de corte (Brasil, Lei 9.610/1998, art. 41):** 70 anos contados de 1º de janeiro do ano seguinte à morte. Em **2026-12-06** está livre a obra de autor morto **até 1955**. Em **2027-01-01** entra a de autor morto em **1956**.
- **Obra anônima ou pseudônima (art. 43):** 70 anos contados de 1º de janeiro do ano seguinte à **primeira publicação**. Se o autor se der a conhecer antes do fim do prazo, volta a valer a regra do art. 41 (parágrafo único).
- **Autor desconhecido (art. 45, II):** domínio público, ressalvados os conhecimentos étnicos e tradicionais.
- **Obra coletiva (art. 5º, VIII, "h", e art. 17):** o organizador detém os direitos patrimoniais sobre o **conjunto**. Cada participação individual mantém o próprio direito. **Hipótese a confirmar:** a lei não fixa prazo próprio para a obra coletiva, e a aplicação a hinários é controversa.
- **Compilação (art. 7º, XIII):** a seleção e a organização de um hinário são protegidas como obra. Copiar o hinário inteiro, na mesma ordem e numeração, é mais arriscado do que usar hinos avulsos.
- **Obra derivada (art. 14):** quem traduz, adapta ou arranja obra em domínio público tem direito **sobre a sua versão**. Tradução e harmonização contam separadamente.
- **Estados Unidos:** obra publicada **até 1930** está livre. As de **1931** entram em 2027-01-01. **Portugal/UE:** 70 anos após a morte. **Prazo mais curto (Berna, art. 7.8):** cada país aplica a sua lei. O app publica no Brasil e nas lojas globais, então vale a regra mais restritiva entre os mercados visados (a confirmar com advogado).
- **Edição digital:** só entra a edição com licença declarada de domínio público ou equivalente (PD/CC0). CPDL só com a licença da edição conferida. MuseScore.com só com licença CC explícita na página da partitura (o padrão é "todos os direitos reservados").
- **Os textos legais acima foram resumidos e precisam ser conferidos no texto oficial em planalto.gov.br.** Este levantamento **não é parecer jurídico**.

## Levantamento: Harpa Cristã

### Histórico das edições (conferido em sites denominacionais; há divergências)

| Ano | Fato | Fonte | Confiança |
|---|---|---|---|
| 1917-10-06 | Hinário dos missionários suecos em Belém, 194 hinos (antecessor)\[2\] | harpacrista.com.br ("Harpa Cristã completa 100 anos") | média |
| 1922 | **1ª edição, Recife (PE), 100 hinos**, sob orientação editorial do pastor **Adriano Nobre**, tiragem de 1.000 exemplares, impressa nas oficinas do *Jornal do Comércio* e distribuída por Samuel Nyström\[3\] | harpacrista.com.br ("Lançamento da Harpa Cristã") | alta |
| 1923 | 2ª edição, **300 hinos**, Oficinas Irmãos Pongetti, Rio de Janeiro, 3.000 exemplares\[2\]\[4\] | harpacrista.com.br; aviso no jornal *Boa Semente* de 1923-12, p. 4 (citado em pdfcoffee) | média |
| 1929 | Primeira versão com música, manuscrita e mimeografada, em Belém (Nyström e Julião Silva)\[4\]\[5\] | diariopentecostal.com; pdfcoffee | baixa |
| 1931-06 | *Psaltério Pentecostal*, editado por Gunnar Vingren para suprir a falta da Harpa\[6\] | slideshare ("Curiosidades Harpa Cristã") | baixa |
| 1932 | 3ª edição, **400 hinos**, 5.000 exemplares; também o *Livro de Música da Harpa Cristã*, mimeografado\[4\]\[7\] | mauricioberwaldoficial.blogspot (citando Nyström, *Despertamento apostólico no Brasil*) | média |
| 1937 | Convenção Geral (São Paulo) cria comissão para a Harpa com música: Emílio Conde, Samuel Nyström, Paulo Leivas Macalão, Jahn Sörheim e Nils Kastberg\[7\] | mauricioberwaldoficial.blogspot; diariopentecostal.com | média |
| 1941-01 | **1ª edição com música impressa, 524 hinos, "propriedade da CPAD"**\[8\] | historiadamusicasacra.blogspot; harpacrista.com.br | média |
| 1979–1981 | Comissão revisa letras e músicas; até 1981 "quase todos os hinos" revisados e transpostos; acréscimo de 116 hinos, total de **640**\[1\]\[3\] | terra.com.br; harpacrista.com.br | média |
| 1999 | 10ª edição, CPAD, Rio de Janeiro (indexada no hymnary.org como HC1999)\[9\] | hymnary.org/hymnal/HC1999 | alta |

- **Divergência:** o portal Ultimato atribui a 1922 uma publicação "supervisionada por Almeida Sobrinho" com 44 hinos e 10 corinhos.\[10\] Outras fontes atribuem esse número ao *Cantor Pentecostal* de Belém (1921). Tratar como **não conferido**.
- **Ano do acréscimo dos 116 hinos:** as fontes falam da comissão de 1979 e da revisão até 1981. O ano exato da 1ª edição com 640 hinos **não foi verificado**.

### Direitos e marca

- A CPAD publica o app oficial "Harpa Cristã" na App Store com a linha **"© 2017 Casa Publicadora das Assembleias de Deus"** e afirma: "Desde 1941, a CPAD tem publicado, revisado, ampliado e divulgado a Harpa Cristã".\[11\]
- O app Bíblia JFA Offline declara no seu FAQ: "a CPAD (Casa Publicadora das Assembleias de Deus) tem os direitos autorais da Harpa Cristã e **não permite que a publiquemos** no aplicativo".\[12\]
- O app "Harpa Cristã Cifrada (PRO)" (Governor LTDA) afirma que "as letras da Harpa Cristã e as cifras são de domínio público".\[13\] **Essa afirmação é falsa para boa parte do hinário** (Macalão, Conde, Nyström e Kastberg seguem protegidos) e não serve de precedente.
- Num processo no TJRJ (projeto "Harpa de Ouro", Jusbrasil), a CPAD aparece como "detentora dos direitos autorais advindo das obras da harpa Cristã". O mesmo autos registra que o hinário tem hinos "de propriedade da CPAD, outros de autores desconhecidos, e outros de autores conhecidos".\[14\]
- **Marca "Harpa Cristã" no INPI: não verificado** (a busca no INPI não foi feita neste levantamento). Até confirmar, **não usar "Harpa Cristã" no nome de pacote nem na ficha da loja**. Usar uma descrição como "hinos clássicos em português".

### Origem dos hinos (resumo)

- Traduções de hinos suecos (muitos do hinário *Segertoner*), feitas literalmente por Nyström e adaptadas à métrica por Macalão.\[15\]\[16\]\[17\]
- Traduções de hinos gospel ingleses e americanos do século XIX, muitas herdadas de *Salmos e Hinos* e do *Cantor Cristão* (ex.: os hinos de H. M. Wright).
- Composições brasileiras (Macalão, Conde e outros).
- O hymnary.org indexa a 10ª edição (HC1999) com número e primeira linha, **sem autor, tradutor nem melodia**.\[9\] O próprio site avisa que o hinário "has not been proofed".\[9\]

### Autores e tradutores mais frequentes

| Nome | Morte (data) | Fonte da data | Domínio público no Brasil | Nº de hinos na Harpa (fonte) | Confiança |
|---|---|---|---|---|---|
| Paulo Leivas Macalão | 1982-08-26 | pt.wikipedia; hymntime.com; Wikidata Q10346664\[18\]\[19\]\[20\] | **2053-01-01** | 246 (pt.wikipedia) / 244 = 54 próprios + 190 versões (blog Mario Sérgio)\[18\]\[21\] | alta |
| Emílio Conde | 1971-01-05 | hinologia.org; hinosdaharpa.org\[22\]\[23\] | **2042-01-01** | 25 | alta |
| Samuel Nyström | 1960-11-14 | hinologia.org\[24\] | **2031-01-01** | 17 | alta\[15\]\[25\] |
| Nils Kastberg | 1978-02-20 | blog citando *Dicionário do Movimento Pentecostal* (CPAD) | **2049-01-01** | a confirmar (co-autor com Conde) | média |
| Eufrosyne Kastberg | 1988-03-19 | idem | **2059-01-01** | a confirmar | média\[26\] |
| Daniel Berg | 1963-05-27 | blog citando *Enviado por Deus* (CPAD) | **2034-01-01** | não verificado | média\[27\] |
| Gunnar Vingren | 1933-06-29 | hinologia.org\[28\] | **livre desde 2004** | 2 versões (79 e 478) segundo hinologia.org; outra fonte diz 23 (provável confusão com Frida)\[28\]\[29\] | alta (data) / baixa (contagem) |
| Frida Vingren | 1940-09-30 | vieirademelo (citando *Mensageiro da Paz* nº 1.453, 2006-06); biblia.teo.br | **livre desde 2011** | **23** (CPAD News, citando Geremias Couto; lista em doctypemusic.com.br: 28, 59, 85, 97, 121, 126, 158, 177, 196, 246, 255, 316, 320, 361, 379, 390, 391, 394, 397, 445, 472, 515, 516), pelo menos 16 traduções; no 126 ela pode ter sido só tradutora (do *Segertoner*) | alta |
| Joel Carlson | 1942-09-07 (pt.wikipedia) ou 1942-09-08 (Wikidata e blogs da AD-PE) | pt.wikipedia; Wikidata Q10307584 | **livre desde 2013** | não verificado | alta (ano)\[30\]\[31\] |
| Henry Maxwell Wright (H.M.W.) | 1931-01-23, Porto | hinologia.org; hinosdaharpa.org; hymntime.com\[32\]\[33\]\[34\] | **livre desde 2002** | 49 (hinosdaharpa.org) / 51 (biblia.teo.br)\[33\]\[35\] | alta\[33\] |
| Sarah Poulton Kalley | 1907-08-08, Edimburgo | hinologia.org; hymnary.org; Wikidata Q10368417\[36\]\[37\]\[38\] | **livre** | não verificado | alta |
| Robert Reid Kalley | 1888 | hinologia.org (página de João Gomes da Rocha) | **livre** | não verificado | média |
| Solomon L. Ginsburg | 1927-04-01 (registro do cemitério) ou 1927-03-31 (Wikidata) | wholesomewords.org; Wikidata\[39\]\[40\] | **livre** | não verificado | alta (ano) |
| João Gomes da Rocha | 1947-07-11, Londres | hinologia.org; Portal Luteranos; hymnary.org (1861–1947) | **livre desde 2018** | não verificado | alta\[41\]\[42\]\[43\] |
| Almeida Sobrinho, Adriano Nobre, Jahn Sörheim, W. E. Entzminger, Justus H. Nelson | **não verificado** | — | desconhecido | — | — |

- **Ninguém da lista entra em domínio público em 2027-01-01** (nenhum autor identificado morreu em 1956).
- **Estimativa (baixa confiança).** Método: somar as contagens publicadas por autor. Os protegidos mais certos são Macalão (cerca de 244 a 246), Conde (25) e Nyström (17), cerca de **290 hinos** (45%), sem contar os Kastberg. Os prováveis livres pela letra são Wright (49 a 51), Frida Vingren (23, segundo a CPAD News) e Gunnar Vingren (2), cerca de **75 hinos** (12%), mais os de Kalley, Ginsburg, Rocha e Carlson, ainda não contados. O restante (cerca de 40%) tem autoria a levantar hino a hino.
- **Ressalva crítica:** mesmo com tradutor livre, o **texto atual** da Harpa pode ter sido alterado pela CPAD na revisão de 1979–1981 (revisão = possível obra derivada). Usar sempre o texto de **edição anterior a 1956 com data** (Harpa de 1941, *Salmos e Hinos* ou *Cantor Cristão* antigos).

### Fontes digitais existentes

| Fonte | Conteúdo | Formato | Licença | Pronto para o pipeline? | Confiança | Acesso |
|---|---|---|---|---|---|---|
| hymnary.org/hymnal/HC1999 | índice dos 640 hinos (nº + 1ª linha) | só índice\[9\] | termos do hymnary; nada livre declarado | não (só índice) | alta | 2026-12-06 |
| github.com/DjamesSuhanko/clavesol-harpa-crista | 639 hinos convertidos de MIDI para MusicXML/SVG/MuseScore (harpa.clavesol.com.br) | MusicXML, MuseScore\[44\] | **sem licença declarada** = todos os direitos reservados; origem dos MIDI não informada | **não usar** | média | 2026-12-06 (via subagente) |
| musescore.com (ex.: artist/harpa_crista-288913) | partituras de usuários\[45\] | MuseScore | **não conferida** (site bloqueou acesso automatizado); padrão é "All rights reserved" | não, até achar CC0 explícito | baixa | 2026-12-06 |
| App oficial CPAD (App Store, US$ 1,99) | letras | app | © CPAD 2017 | não | alta | 2026-12-06 |
| Digitalizações das edições de 1922 a 1941 (Biblioteca Nacional, Internet Archive, CEHAD) | — | — | **não pesquisado** | — | — | — |
| OpenLP / Holyrics (bancos de projeção) | — | — | **não pesquisado** | — | — | — |

### Música (melodias de origem)

- Boa parte das melodias são tunes ingleses e americanos do século XIX, com edições em 4 vozes livres no hymnary.org (PDF/MusicXML de hinos PD), no Open Hymnal (ABC) e no Cyber Hymnal (NWC/XML).
- A ideia **"letra em português de tradutor livre + harmonização de edição livre"** é viável. Mas a harmonização da Harpa/CPAD **não** deve ser copiada: usar a harmonização original publicada (ex.: *Hymns Ancient and Modern*, Sankey) a partir de edição PD.
- Ajuste técnico previsível: a métrica da tradução nem sempre casa com a edição inglesa (refrões, sílabas extras). O alinhamento sílaba a nota em `tools/mscx2json` terá de ser feito à mão.

### Pacote-piloto: candidatos mais seguros (todos de H. M. Wright, m. 1931)

| HC | Título | 1ª linha (curta) | Original | Melodia (tune / compositor, morte) | Situação | Fonte |
|---|---|---|---|---|---|---|
| 27 | Amor que Vence | "Amor, que por amor desceste!" | "O Love that wilt not let me go", George Matheson (m. 1906) | ST. MARGARET, Albert L. Peace (m. 1912) | **confirmado** (tradução de 1912)\[46\]\[47\] | hymnary.org/text/amor_que_por_amor_desceste |
| 46 | Um Pendão Real | "Um pendão real vos entregou o Rei" | "There's a royal banner", D. W. Whittle (m. 1901) | ROYAL BANNER, James McGranahan (m. 1907) | **confirmado** (publicado em *O Jornal Batista*, 1902-08-15; também no Cantor Cristão 469)\[48\]\[49\] | biblia.teo.br; hinologia.org |
| 99 | Eis o Dia a Declinar | "Eis o dia a declinar" | "Day is dying in the west", Mary A. Lathbury (m. 1913) | CHAUTAUQUA, W. F. Sherwin (m. 1888)\[50\] | provável | biblia.teo.br |
| 189 | Glória ao Salvador | "Chegado à cruz do meu bom Senhor" | "Down at the cross", E. A. Hoffman (m. 1929) | GLORY TO HIS NAME, J. H. Stockton (m. 1877)\[51\] | provável | biblia.teo.br |
| 15 | Conversão | "Oh! quão cego andei" | "At the Cross", I. Watts (m. 1748) / R. E. Hudson | HUDSON, R. E. Hudson (m. 1901)\[9\]\[52\] | provável | hymnary.org/hymn/HC1999/15; hymntime.com |
| 19 | O Convite de Cristo | "Eis, a voz de Cristo clama" | provável "Jesus calls us", C. F. Alexander (m. 1895) | GALILEE, W. H. Jude (m. 1922)\[9\]\[53\] | a confirmar | hymnary.org/hymn/HC1999/19\[54\] |
| 30 | Não Sou Meu | "Não sou meu! Por Cristo salvo"\[34\] | provável "Not my own", D. W. Whittle | a confirmar | a confirmar | hymntime.com |
| 33 | Com Tua Mão Segura | "Com Tua mão, segura bem a minha"\[34\] | provável "Hold Thou my hand", F. Crosby (m. 1915) | a confirmar | a confirmar | hymntime.com |
| 29, 39, 43 | (letras originais ou traduções de Wright) | — | não identificado | não identificada | a confirmar | hymntime.com; hinosdaharpa.org |

- Também candidatos, mas sem melodia levantada: **79 e 478** (versões de Gunnar Vingren, hinologia.org)\[28\] e os hinos de Frida Vingren (ex.: 85, 196).

### Adendo (2026-12-18): triagem das melodias da Harpa (30 hinos), cruzada com o pacote-piloto

Um subagente fez, em 2026-12-18 e **só lendo a web** (nada baixado, nenhuma letra ou partitura copiada), uma triagem das **melodias** da Harpa, o outro lado do levantamento acima, que olhou as **letras**. Os arquivos de apoio (`LEIAME.md` e `triagem.csv`, 30 hinos) estão em [`dominio-publico/harpa-triagem/`](dominio-publico/harpa-triagem/LEIAME.md).

**Resultado em números**
- **640 hinos** numerados na edição atual (lista do blog brasilevangelico, conferida com o Hymnary.org HC1999 e a Wikipédia). A loja da CPAD fala em **636 "com música"**: hipótese, não confirmada, de que os **637 a 640 são cívicos** (Bandeira, Nacional, Independência, Proclamação). Perguntar à CPAD.
- **30 hinos triados:** 19 com confiança **alta** e 11 **média** (nenhum baixa), todos com melodia em domínio público (sim ou provável), pelo critério de compositor morto até 1955 (Lei 9.610/98, art. 41). Foram conferidos na Wikipédia os anos de morte de 18 compositores; os outros vieram de memória e estão marcados "NÃO conferido" no CSV.
- **Alta confiança (19):** 1, 4, 15, 16, 20, 21, 27, 36, 40, 107, 120, 185, 212, 308, 388, 564, 581, 638 e 640. **Média (11):** 5, 8, 19, 28, 33, 41, 55, 135, 187, 205 e 491.
- **Cobertura (baixa confiança):** amostra de 64 hinos (a cada 10) classificados só pelo título: ~4 "sim", ~11 "provável", ~49 "incerto". Piso de 100 a 160 hinos fáceis de rastrear; teto de 320 a 420; **valor de trabalho de 200 a 250** com chance razoável de fonte livre. É estimativa, não contagem.
- **Fora, por serem protegidos:** 291 "A Mensagem da Cruz" (Bennard m. 1958, protegido até 2028), 545 "Porque Ele Vive" (Gaither vivo), 526 "Grandioso és Tu" (arranjo de Hine, m. 1989) e 7 "Cristo Cura, Sim" (Harkness m. 1961). Esses mapeamentos vêm de site não confiável; conferir.

**Cruzamento com o pacote-piloto (letra de H. M. Wright, m. 1931)**
- **Coincidem** (letra de Wright e melodia livre): **15** (Conversão), **19**, **27** (Amor que Vence), **33**. O 27 e o 15 saem com confiança **alta** na melodia (Peace m. 1912; Hudson m. 1901); o 19 e o 33 ficam com melodia **média**, e a letra segue "a confirmar" na tabela do piloto.
- **Novos candidatos, achados só nesta triagem:** o Hymnary.org atribui a **H. M. Wright** a tradução do **41** (A Cristo Coroai, "Crown Him with Many Crowns", melodia DIADEMATA, Elvey, que a triagem dá como m. 1893, a conferir) e do **55** (Mais Perto da Tua Cruz, melodia de W. H. Doane, m. 1915, a conferir). A triagem os marcou como "protegida" por cautela, porque não conferiu o óbito do tradutor; **a I-64 já estabeleceu que Wright morreu em 1931**, então a conferência cabe aqui (continua valendo: usar o texto de **edição antiga datada**, nunca o da CPAD de 1979 a 1981).
- **Fora da letra livre:** **135** (letra de Macalão, m. 1982) e **187** (letra de J. G. Rocha, óbito não conferido). A melodia é livre, a letra não.
- **Divergência a tirar a limpo:** para o **33**, a I-64 deu "provável *Hold Thou my hand*" (F. Crosby) e a triagem deu *With Thy Hand* (Crosby, melodia de H. P. Main). Só o livro impresso resolve.

**O que a triagem acrescenta**
1. **Dois níveis de prova, melodia e letra.** Um hino só entra num pacote quando os dois estão provados. A triagem cobre a melodia; a I-64 cobre a letra por tradutor. O pacote-piloto passa a ter **candidatos nos dois**: 15, 27 (mais firmes), 19, 33, 41 e 55.
2. **O número da Harpa nem sempre bate com o hino original.** O 252 "Santo, Santo és Tu" **não** é "Holy, Holy, Holy" (NICAEA); o 28 aparece como "Deus Vai Te Guiar" numa lista e "Jesus Understands" em outra. **Cada número precisa ser conferido no livro impresso** (tonalidade e compasso inclusive) antes de entrar.
3. **A Harpa adaptou letras novas a melodias existentes e transpôs ou reharmonizou até 1981.** A melodia de origem ser livre **não** prova que a harmonização da CPAD seja: usar a harmonização original de edição antiga.
4. **Hinos cívicos (638 e 640):** melodia e letra originais brasileiras, de autores mortos até 1934; verificar também a Lei 5.700/1971 (símbolos nacionais).
5. **Partitura livre em formato editável é bem menos que a melodia livre.** A maioria dos acervos tem só MIDI ou PDF; LilyPond, ABC e MusicXML existem para hinos clássicos no Mutopia, no Open Hymnal (espelho em github.com/mzealey/openhymnal) e no CPDL. Em geral será **transcrição própria** a partir de edição PD (o conversor lê MuseScore).

**Limitações:** nenhuma fonte pública traz a melodia (tune) de cada hino da Harpa (o Hymnary.org deixa a coluna vazia); a correspondência "melodia da Harpa = melodia do original" é **suposta** na maioria dos casos; não se viu o livro impresso; a triagem não pesquisou o óbito dos tradutores (Macalão, Nyström, Rocha e outros) além do que a I-64 já tem; as URLs de partitura no CSV são **buscas**, não links verificados.

**Próximos passos (propostos, o responsável decide)**
1. **Conferir no livro impresso** a melodia, a tonalidade e o compasso dos 6 candidatos do piloto (15, 19, 27, 33, 41, 55).
2. **Perguntar à CPAD** (ou a advogado de direito autoral) o que está protegido: letras traduzidas, revisões de 1979 a 1981, a seleção e a numeração; e a diferença 636 contra 640. **Não escrito ainda:** o responsável não respondeu se quer que o rascunho da mensagem seja feito.
3. **Registrar, para cada partitura** antes de publicar: fonte, licença declarada e data de morte do compositor e do tradutor.
4. **Ampliar a triagem** para os 200 a 250 prováveis, começando pelos de Kirkpatrick, Crosby, Sankey, Bradbury e Lowry e pelas canções folclóricas.

## Levantamento: Hinários 1 a 4 da CCB

### Edições (conferido na pt.wikipedia, que cita relatórios e prefácios da CCB)

| Livro | Título | Data | Nº de hinos | Observações |
|---|---|---|---|---|
| (italianos) | *Nuovo Innario Evangelico*; *Inni e Salmi Spirituali* (1914, 195 hinos); *Nuovi Inni e Salmi Spirituali* (1919, 266); *Inni e Salmi Spirituali* (1924, 313); ***Nuovo Libro di Inni e Salmi Spirituali*** (1928, 375 = 329 + 46 para escola dominical) | 1914–1928 | — | editados pela Assemblea/Congregazione Cristiana Italiana de Chicago; o de 1928 serviu de base ao hinário da CCB\[55\] |
| misto | hinário bilíngue: 329 em italiano + nºs 330 a 518 em português | 1932 | 518 | cerca de 3.900 exemplares; recolhido na era Vargas; tradutores João Finotti, Miguel Oliva e João Baptista Vano\[55\] |
| **Nº 1** | *Novo Livro de Hymnos e Psalmos Espirituaes* | 1934 | 189 (nºs 330 a 518) | primeiro hinário todo em português\[55\] |
| **Nº 2** | *Hymnos e Psalmos Espirituaes Nº 2* | 1943-09 | 250 + 25 (jovens e menores) | o prefácio diz que a maioria das melodias é de "autores americanos, italianos, de outras nacionalidades" e de membros da CCB\[55\] |
| **Nº 3** | *Hinos de Louvores e Súplicas a Deus* | 1951-03 | 330 | organizadora principal: **Anna Spina Finotti** (também nos nºs 4 e 5)\[55\] |
| **Nº 4** | *Hinos de Louvores e Súplicas a Deus*, Livro nº 4 | 1965-03 | 400 + 50 + 7 coros | "foram adquiridos os direitos autorais dos hinos e o hinário foi registrado no MEC"; atualizado até 2002\[55\] |
| Nº 5 | idem, Livro nº 5 | 2012-06 (uso desde 2013-03-17) | 480 + 6 coros\[55\] | já no app (transcrições de Enéias Ramos) |

- **Divergência:** a tabela de correlação numérica no Internet Archive data o "Livro nº 1" de **1928** (o hinário italiano), e um blog chama a edição de **1951** de "primeira edição de *Hinos de Louvores e Súplicas a Deus*".\[56\]\[57\] Ambas as leituras são compatíveis com a Wikipédia (mudança de título em 1951). Manter os anos 1934 / 1943 / 1951 / 1965.
- **Autoria:** os hinários não creditam autores por hino, segundo as fontes vistas. Muitas melodias são tunes ingleses e americanos; a Wikipédia lista exemplos do Hinário 5, como Leila N. Morris (1898) e S. S. Wesley (1864).\[55\] Segundo a tabela de correlação, só **144 hinos** mantiveram melodia ou letra ao longo das 5 edições.\[56\]

### Posição da CCB sobre direitos

- O Hinário 5 traz: "© Copyright by Congregação Cristã no Brasil · Todos os direitos reservados · **Proibida a reprodução total ou parcial** · É terminantemente vedada a distribuição ou comercialização fora dos recintos da Congregação Cristã no Brasil". Traz também um registro no Ministério da Cultura (nº 546.522, 2011-12-30).\[58\]
- Também se declara "para uso exclusivo das igrejas da Congregação Cristã no Brasil".\[55\]\[59\]
- Apps de terceiros declaram "não temos vínculo oficial com a CCB".\[60\]
- **Avisos dos Hinários 1 a 3, notificações ou ações judiciais contra apps, e marca da CCB no INPI: não verificados.**

### Análise de domínio público (hipótese, não parecer)

| Livro | Se for anônimo/coletivo (art. 43): livre desde | O que derruba a tese | Conclusão provisória |
|---|---|---|---|
| Nº 1 (1934) | 2005-01-01 | tradutores conhecidos (Finotti, Oliva, Vano) → volta o art. 41 (vida + 70); letras italianas de origem com autores a identificar | **pode** estar livre; falta provar datas de morte dos tradutores ou anonimato real |
| Nº 2 (1943) | 2014-01-01 | idem | idem |
| Nº 3 (1951) | 2022-01-01 | Anna Spina Finotti como organizadora; letras revisadas | duvidoso |
| Nº 4 (1965) | 2036-01-01 | direitos "adquiridos" e registro no MEC | **protegido** |

- **O que falta provar:** quem escreveu ou traduziu cada letra e quando morreu; se o hinário foi publicado como obra anônima; a autoria das harmonizações; a ausência de registro de direitos anterior a 1965.
- **Risco prático alto:** a CCB declara uso exclusivo. Mesmo com prova jurídica, publicar o hinário inteiro com nome e numeração da CCB é o cenário mais exposto.

### Fontes digitais

| Fonte | Conteúdo | Formato | Licença | Pipeline | Confiança | Acesso |
|---|---|---|---|---|---|---|
| archive.org/details/HinariosCCB | "Hinário 1 CCB (1910-1936) - 313 Hinos Inni e Salmi Spirituali" (PDF, OCR), Hinário Nº 2 e Nº 3 (ePub), "Histórico da correlação numérica" (PDF)\[61\] | PDF escaneado, ePub (só texto) | **nenhuma declarada**; descrição: "Este Site não tem Vinculo nenhum com a CCB"; alguns escaneamentos do historiador Itamar Coutinho | transcrever (OMR) / só letra | alta (existência) | 2026-12-06\[61\] |
| Scribd / SlideShare (correlação numérica; Hinário 5 de órgão) | tabelas e PDFs\[62\]\[63\] | PDF | sem licença; material protegido | não usar | média | 2026-12-06 |
| **Transcrição digital em 4 vozes dos Hinários 1 a 4** | **nenhuma encontrada** | — | — | — | média (busca limitada) | 2026-12-06 |

## Levantamento: outros hinários em português

| Coleção | Tradição | 1ª edição / edições | Nº de hinos | Titular atual | Letra / Música / Edição | Onde | Formato | Pipeline | Confiança |
|---|---|---|---|---|---|---|---|---|---|
| *Salmos e Hinos* (Robert e Sarah Kalley) | congregacional / presbiteriana | 1861 (50 = 18 salmos + 32 hinos; uso desde 1861-11-17); 2ª 1865 (25 + 58); **3ª com músicas 1889, Londres** (J. G. da Rocha); 4ª 1919 com índices | hoje 650 + 27 coros + 12 améns | Igreja Evangélica Fluminense (direitos doados por J. G. da Rocha em 1947) | edições até 1919: letra **provável** (Kalley m. 1907, Rocha m. 1947, Wright m. 1931), música provável, edição **desconhecida**; edições modernas: não | digitalização das edições de 1889 e 1919 **não localizada** | — | transcrever | média\[64\]\[65\] |
| *Cantor Cristão* (Salomão Ginsburg) | batista | 1891 (16 hinos;\[66\] outra edição de 1891 com 23, Salvador); edição com música impressa na Alemanha (ano a confirmar) | hoje 581 ("A última versão, a 37ª edição, contém 581 hinos", segundo hinologia.org; brasilevangelico.wordpress.com fala em "54ª" edição, então a numeração das edições diverge) | a JUERP não publica mais; hoje é republicado pela Editora Geográfica (segundo brasilevangelico.wordpress.com) | no Cantor Cristão atual, 104 hinos levam o nome de Ginsburg (m. 1927), 72 de Entzminger (morte não verificada) e 61 de H. M. Wright (historiadocantorcristao.blogspot; letras.com.br); edições antigas prováveis | não localizado | — | transcrever | média |
| *Hinos e Cânticos* | (a confirmar) | 1876 | — | — | desconhecido | — | — | — | baixa (uma única fonte o cita como 2º hinário, em conflito com outras que dão o Cantor Cristão como 2º)\[67\] |
| *In memoriam Henry Maxwell Wright* (J. P. da Conceição) | evangélica, Portugal | 1932 | 151 hinos + 42 cânticos\[32\]\[35\] | desconhecido | letras de Wright: **livres**; edição de 1932: provável | não localizado | — | só letra | média\[68\] |
| *Hinário Evangélico* (Confederação Evangélica do Brasil) | interdenominacional | 1962 | — | — | edição posterior a 1955: não | — | — | — | média\[42\] |
| Hinários adventistas, luteranos, metodistas e de Portugal | — | — | — | — | **não pesquisado** | — | — | — | — |

- Pista registrada para a revisão: uma tese da Baylor University cita um hinário digitalizado no Internet Archive ("hinariodivuludia00unse").\[69\] **Não aberto.**

## Repositórios e bases internacionais

| Repositório | O que oferece | Licença | Uso em app | Lote / API | Confiança |
|---|---|---|---|---|---|
| **Hymnary.org** | mais de 1 milhão de textos e tunes indexados; texto integral dos hinos PD; PDF e **MusicXML** em muitos hinos PD (FlexScores); Cyber Hymnal com NWC e XML | "Some texts, tunes, images… are in the public domain and some are copyrighted" (página de copyright); o FAQ diz que PDFs marcados "This hymn is in the public domain" "may now be used freely for any purpose" | sim, para itens marcados PD (conferir a nota de cada partitura) | API e dumps **não verificados** | alta\[70\]\[71\]\[72\] |
| **Open Hymnal Project** | edição 2026.11: PDF único, zip com todo o ABC (fonte), MIDI, MP3; hinos, prelúdios e edição de Natal | cada hino tem 4 direitos separados (música, harmonização, letra, tradução); "most… public domain in all four"; conteúdo próprio do projeto dedicado ao domínio público; status escrito em cada partitura | sim, hino a hino | **sim, zip completo** | alta\[73\]\[74\] |
| **CPDL** (ChoralWiki) | partituras corais (milhares de obras) | licença CPDL v4 (2000-10-09), baseada na GPL: copiar, distribuir e modificar livremente, mas obras derivadas ficam sob a mesma licença; nem toda partitura usa a CPDL (há "personal" e não comercial) | só com licença conferida por edição; a cláusula de manter a licença deve constar em `docs/licencas-de-terceiros.md` | não verificado | alta\[75\]\[76\] |
| **OpenScore Lieder Corpus** | canções do século XIX transcritas de fontes PD do IMSLP: "over 1,200" segundo Gotham & Jonas (MEC 2021, DOI 10.17613/1my2-dm23, citado no README do GitHub OpenScore/Lieder) e "over 1,300" segundo fourscoreandmore.org (o número varia conforme a fonte e a data) | **CC0** ("no limits on commercial use") | sim | GitHub OpenScore/Lieder | alta |
| **Corais de Bach (DCML)** | 371 corais em MuseScore 3.6.2 | **CC0** (Zenodo, DOI 10.5281/zenodo.8364931) | sim, **mas** o próprio projeto avisa que a conversão gerou "many incorrect accidentals" | GitHub DCMLab/bach_chorales | alta\[77\] |
| **Corpus do music21** | corais de Bach em MusicXML (edição de Margaret Greentree, com permissão) | código BSD; algumas codificações do corpus "may not be used for commercial uses" | conferir licença arquivo a arquivo | pip / GitHub | alta\[78\] |
| Mutopia Project | LilyPond / MIDI / PDF (já usado no exemplo) | PD / CC0 / CC-BY por peça | sim (por peça) | **não verificado neste levantamento** | média |
| IMSLP, Wikisource (pt, es, en, de), Project Gutenberg, Internet Archive, HathiTrust, KernScores, MuseScore.com (filtro de licença) | — | — | **não verificados neste levantamento** | — | — |

## Outras categorias em domínio público

| Categoria | Exemplos e pistas | Fonte livre provável | Situação |
|---|---|---|---|
| Natal | "Noite Feliz" (versão de Frei Pedro Sinzig, c. 1912; Sinzig m. 1952 → **livre desde 2023**); edição de Natal do Open Hymnal | Open Hymnal; hymnary.org | letra pt: provável (falta edição datada)\[79\]\[80\] |
| Corais luteranos | "Ein feste Burg" e 371 corais de Bach | DCML (CC0) | pronto para converter |
| Hinos gospel do século XIX (Crosby, Sankey, Bliss, Whittle, McGranahan) | base de boa parte das traduções de Wright e Ginsburg | hymnary.org; Open Hymnal | pronto para converter (inglês) |
| Canções de arte do século XIX | OpenScore Lieder | CC0 | pronto (não é coral SATB) |
| Salmos metrificados (Genebra), gregoriano, spirituals, Sacred Harp, hinos em espanhol (Cabrera m. 1916, Westrup), hinos patrióticos (Lei 5.700/1971), folclore, peças corais clássicas | — | — | **não pesquisado neste levantamento** |

- **Para a I-44:** "Castelo Forte é o Nosso Deus", tradução de **Jacob Eduard von Hafe (1829–1908)**, de 1886, feita a partir da versão espanhola de Juan Bautista Cabrera, *Salmos e Hinos* nº 640, segundo Rolando de Nassau (hinologia.org).\[81\] Isso daria **domínio público desde 1979**. A autoria e o ano de 1886 aparecem também no hymnary.org ("Translator: Jacob Eduard von Hafe (1886)") e na pt.wikisource ("Versão em língua portuguesa feita em 1886 por Jacob Eduardo von Hafe, a partir da versão em língua espanhola de Juan Bautista Cabrera Ibarz"). A data de morte (1908) segue com fonte única: conferir. **Atualização (2026-12-07):** a I-44 refez a busca e não achou segunda fonte; achou o texto numa edição antiga de Lisboa (*Psalmos e Hymnos*, "[188-?]") e respostas para "Noite Feliz" e "Santo, Santo, Santo" (ver a I-44 em [`roadmap-ideas.md`](roadmap-ideas.md)).
- "Noite Feliz": Sinzig é o autor atribuído por pt.wikipedia e Aleteia (versão de 1912).\[79\]\[80\] As letras divergem entre sites, então é preciso uma edição datada anterior a 1956.
- "Santo! Santo! Santo!": há indício de tradução de João Gomes da Rocha (blog "História do Cantor Cristão", hino 2).\[82\] **A confirmar.**
- "Maravilhosa Graça" e "Ode à Alegria" em português: **não pesquisados**.

## Proposta de categorias para os pacotes

- **Por coleção:** "Hinos clássicos em português" (Wright, Kalley, Rocha, Ginsburg); "Corais de Bach"; "Hinos ingleses e americanos"; "CCB Hinário 5" (já existe). Harpa e CCB 1 a 4 ficam **só como metadado de correspondência** ("também cantado como HC nº X"), se o jurídico permitir.
- **Por tema (pedido do responsável, 2026-12-20; a lista continua aberta):** **Hinos nacionais** (Brasil só em uníssono, Lei 5.700/1971; outros países a conferir um a um); **Músicas militares** (hinos e canções das Forças, marchas; "gratuita" não prova domínio público, conferir cada obra); e outras categorias que o responsável for lembrando (cívicas, folclore, cantigas de roda, canto coletivo, cantochão). Cada pacote de tema segue as mesmas regras de prova. Detalhes e cuidados na [I-72](roadmap-ideas.md).
- **Por ocasião:** adoração; oração; Palavra; abertura e encerramento; Santa Ceia; batismo; casamento; apresentação de crianças; culto fúnebre; Natal; Páscoa; segunda vinda; jovens e menores; coros. Essa lista junta as liturgias citadas pela Harpa (culto público, Santa Ceia, batismo, casamento, apresentação de crianças, funeral) e as classes do Hinário CCB nº 3 e nº 4 (abertura, oração, Palavra, encerramento, Santa Ceia, batismo, funeral).\[8\]\[55\]
- **Por idioma:** pt, en, de, la, es.
- **Por formação:** SATB completo; melodia + acompanhamento; só melodia.
- **Taxonomia externa reaproveitável:** "Topics" e "Elements of Worship" do hymnary.org\[9\] (mapear para as ocasiões acima).

## Pacotes candidatos (do mais seguro e barato ao mais caro)

| # | Pacote | Letra | Música / edição | Esforço | Risco |
|---|---|---|---|---|---|
| P1 | Corais de Bach (alemão) | Lutero e poetas do século XVII (livres) | DCML CC0 (conferir acidentes) | baixo (MuseScore → `tools/mscx2json`) | muito baixo |
| P2 | Hinos ingleses e americanos | autores mortos antes de 1955 | Open Hymnal (ABC → MusicXML) e PDFs/MusicXML PD do hymnary | baixo a médio | baixo |
| P3 | **Piloto "Hinos clássicos em português"** (5 a 11 hinos de H. M. Wright, mais "Castelo Forte") | texto de edição antiga datada | harmonização PD da edição inglesa | médio (alinhamento manual das sílabas) | baixo a médio |
| P4 | Natal em português | Sinzig e outros tradutores livres | Open Hymnal / hymnary | médio | médio (edição datada pendente) |
| P5 | Ampliação Wright / Kalley / Rocha (Salmos e Hinos 1889/1919) | livre | transcrever da digitalização | alto (OMR) | médio |
| P6 | CCB Hinários 1 a 3 | prova pendente | transcrever do PDF | muito alto | **alto** |

## Perguntas em aberto

1. "Harpa Cristã", "Congregação Cristã no Brasil" e "Hinos de Louvores e Súplicas a Deus" são marcas registradas no INPI? De quem, e em que classes?
2. Em que ano saiu a 1ª edição da Harpa com 640 hinos? O que a CPAD alterou nos textos de Wright e dos Vingren na revisão de 1979–1981?
3. Existe digitalização pública da Harpa de 1922, 1932 ou 1941 (Biblioteca Nacional, Hemeroteca, CEHAD)?
4. Quando morreram Almeida Sobrinho, Adriano Nobre, Jahn Sörheim, W. E. Entzminger e Justus H. Nelson?
5. Quais hinos da Harpa são de Joel Carlson, Kalley, Ginsburg e Rocha? (levantar no índice de autores do hymnary ou no hinologia.org)
6. Quando morreram João Finotti, Miguel Oliva, João Baptista Vano e Anna Spina Finotti? Os Hinários 1 a 3 trazem aviso de direitos?
7. A CCB já notificou sites ou apps por uso dos hinários antigos?
8. A data de morte de von Hafe (1908) se confirma numa segunda fonte? Qual edição datada de "Noite Feliz" usar?
9. O projeto aceita conteúdo sob licença CPDL (tipo GPL), ou só PD/CC0?
10. Para as lojas globais, vale a regra do Brasil (vida + 70) ou também a dos EUA (publicação até 1930)? Precisa de consulta jurídica.
11. A Google Play e a App Store exigem documentação de domínio público para apps de hinos? (políticas não verificadas neste levantamento)

## Impacto técnico (hipóteses)

- **ABC → MusicXML** (Open Hymnal): precisa de um conversor no pipeline (ex.: abc2xml, ou importação no MuseScore) antes de `tools/mscx2json`.
- **Letra pt + partitura en:** precisa de um passo para trocar a letra e realinhar as sílabas no soprano, possivelmente com notas ligadas ou divididas. Documentar em `docs/FORMATO.md` como registrar "letra de fonte A + música de fonte B".
- **Metadados de direitos por hino:** campos separados (autor da letra, tradutor, compositor, harmonizador, editor digital, cada um com data de morte e fonte) no `hinario.json` e em `docs/licencas-de-terceiros.md`.
- **Correspondência com hinários protegidos:** um campo opcional "também em" (ex.: HC 27, CC 469), sem reproduzir texto ou numeração completa.
- **OMR (Audiveris)** para os PDFs da CCB e de *Salmos e Hinos*: custo alto de conferência manual.

## Critérios de aceitação (propostos)

- Cada hino de pacote novo tem **letra, tradução, música, harmonização e edição digital** com status e fonte datada registrados em `docs/licencas-de-terceiros.md`.
- Nenhum hino entra com autor ou tradutor morto depois de 1955 (até 2027-01-01) ou com status "desconhecido".
- O piloto P3 tem pelo menos 5 hinos com tradutor e compositor **confirmados** (não "provável") e texto tirado de edição anterior a 1956.
- Nenhum pacote, ficha de loja ou tela usa "Harpa Cristã" ou "CCB" no nome enquanto a pergunta 1 estiver aberta.
- A revisão posterior deste card confirma ou corrige cada linha marcada "a confirmar" ou "não verificado".

## Fontes (URLs, com data de acesso)

Todas acessadas em 2026-12-06.

- https://www.harpacrista.com.br/lancamento-da-harpa-crista/
- https://www.harpacrista.com.br/harpa-crista-completa-100-anos/
- https://www.ultimato.com.br/conteudo/harpa-crista-completa-100-anos/992
- https://www.terra.com.br/diversao/musica/historia-da-harpa-crista-o-maior-hinario-com-cancoes-de-adoracao,76863037bf3a1606d18a87935289386ardx3iqc1.html
- https://historiadamusicasacra.blogspot.com/2014/11/historia-da-harpa-crista-n2.html
- https://mauricioberwaldoficial.blogspot.com/2016/02/historia-da-harpa-crista.html
- https://www.diariopentecostal.com/2019/06/conheca-historia-da-harpa-crista-o.html
- https://pdfcoffee.com/historia-da-harpa-crista-completa-pdf-pdf-free.html
- https://hymnary.org/hymnal/HC1999
- https://hymnary.org/text/amor_que_por_amor_desceste
- https://apps.apple.com/us/app/harpa-crist%C3%A3/id603994970
- https://bibliajfa.com.br/faq-duvidas-frequentes/
- https://apps.apple.com/br/app/harpa-crist%C3%A3-cifrada-pro/id6743419650
- https://www.jusbrasil.com.br/jurisprudencia/tj-rj/1201120268/inteiro-teor-1201120285
- https://pt.wikipedia.org/wiki/Paulo_Leivas_Macal%C3%A3o
- https://mariosergiohistoria.blogspot.com/2009/10/paulo-leivas-macalao-um-lider-e-varios.html
- http://www.hinologia.org/emilio-conde/
- http://www.hinologia.org/samuel-nystrom/
- https://www.hinologia.org/gunnar-vingren/
- https://jacorodriguessantiago.blogspot.com/2013/10/missionario-nils-kastberg.html
- https://sites.google.com/site/vieirademelo/fridavingren
- https://pt.wikipedia.org/wiki/Joel_Carlson
- https://www.wikidata.org/wiki/Q10307584
- http://harpacristalouvoresungidos.blogspot.com/p/blog-page_24.html
- https://www.hinosdaharpa.org/2021/02/henry-maxwell-wright.html?m=1
- http://www.hymntime.com/tch/bio/w/r/i/g/wright_hm.htm
- https://biblia.teo.br/harpa/hino/46/um-pendao-real/historia
- https://biblia.teo.br/harpa/hino/99/eis-o-dia-a-declinar/historia
- https://biblia.teo.br/harpa/hino/189/gloria-ao-salvador-1/historia
- https://www.hinologia.org/sarah-kalley/
- https://www.wholesomewords.org/missions/bioginsburg3.html
- https://www.hinologia.org/joao-gomes-da-rocha/
- https://hymnary.org/person/Rocha_JGd
- https://github.com/DjamesSuhanko/clavesol-harpa-crista
- https://pt.wikipedia.org/wiki/Hinos_de_Louvores_e_S%C3%BAplicas_a_Deus
- https://archive.org/details/HinariosCCB
- https://idoc.pub/documents/idocpub-143081xj0g4j
- https://apps.apple.com/us/app/b%C3%ADblia-e-hin%C3%A1rio-5-ccb/id6504291938
- https://www.hinologia.org/salmos-e-hinos-sh/
- https://projetosalmosehinos.blogspot.com/p/historia-dos-salmos-e-hinos.html
- http://www.hinologia.org/http-www-hinologia-org-dados-historicos-do-cantor-cristao-bill-ichter/
- https://batistadapromessa.weebly.com/cantor-cristao.html
- https://baylor-ir.tdl.org/server/api/core/bitstreams/927998ee-b9eb-46c4-98ec-acce38ddb6c3/content
- http://www.hinologia.org/o-hino-de-lutero/
- https://pt.wikipedia.org/wiki/Noite_Feliz
- https://pt.aleteia.org/2018/12/10/noite-feliz-ha-200-anos-emocionando-o-natal/
- https://historiadocantorcristao.blogspot.com/
- https://hymnary.org/copyright
- https://hymnary.org/faq
- https://openhymnal.org/
- http://openhymnal.org/copying.html
- https://www.cpdl.org/wiki/index.php/ChoralWiki:CPDL
- https://www.cpdl.org/wiki/index.php/Help:Copyright_Issues_FAQ
- https://musescore.org/en/node/315935
- https://github.com/OpenScore/Lieder/blob/main/README.md
- https://zenodo.org/records/8364931
- https://music21.org/music21docs/about/about.html
- Não acessados nesta rodada (registrar na revisão): planalto.gov.br (Lei 9.610/1998 e Lei 5.700/1971), busca de marcas do INPI, sites oficiais da CPAD e da CCB, Biblioteca Nacional Digital, Mutopia, IMSLP, Wikisource, políticas da Google Play e da App Store. O musescore.com bloqueou o acesso automatizado (não contornado).

## Sources

1. [História da Harpa Cristã: o maior hinário com canções de adoração](https://www.terra.com.br/diversao/musica/historia-da-harpa-crista-o-maior-hinario-com-cancoes-de-adoracao,76863037bf3a1606d18a87935289386ardx3iqc1.html)
2. [Harpa Cristã completa 100 anos - Harpa Cristã](https://www.harpacrista.com.br/harpa-crista-completa-100-anos/)
3. [Lançamento da Harpa Cristã - Harpa Cristã](https://www.harpacrista.com.br/lancamento-da-harpa-crista/)
4. [História Da Harpa Cristã Completa PDF - PDFCOFFEE.COM](https://pdfcoffee.com/historia-da-harpa-crista-completa-pdf-pdf-free.html)
5. [100 anos da harpa cristã, Conheça a história do hinário oficial das Assembleias de Deus](https://www.diariopentecostal.com/2019/06/conheca-historia-da-harpa-crista-o.html)
6. [328710306-CURIOSIDADES-HARPA-CRISTA-pdf.pdf](https://www.slideshare.net/slideshow/328710306curiosidadesharpacristapdfpdf/264753991)
7. [Lições biblicas Assembleia de Deus lições CPAD BETEL: Historia da Harpa Cristã](https://mauricioberwaldoficial.blogspot.com/2016/02/historia-da-harpa-crista.html)
8. [historia da musica sacra gospel history of sacred music iglesia eglise church: HISTORIA DA HARPA CRISTÃ](https://historiadamusicasacra.blogspot.com/2014/11/historia-da-harpa-crista-n2.html)
9. [Harpa Cristã | Hymnary.org](https://hymnary.org/hymnal/HC1999)
10. [Harpa Cristã completa 100 anos](https://www.ultimato.com.br/conteudo/harpa-crista-completa-100-anos/992)
11. [Harpa Cristã App - App Store](https://apps.apple.com/us/app/harpa-crist%C3%A3/id603994970)
12. [FAQ](https://bibliajfa.com.br/faq-duvidas-frequentes/)
13. [App Harpa Cristã Cifrada (PRO)](https://apps.apple.com/br/app/harpa-crist%C3%A3-cifrada-pro/id6743419650)
14. [TJRJ • Procedimento Comum • XXXXX-58.2015.8.19.0207 • Vara Empresarial do Tribunal de Justiça do Rio de Janeiro](https://www.jusbrasil.com.br/jurisprudencia/tj-rj/1201120268/inteiro-teor-1201120285)
15. [História do Hino 167 — As Testemunhas de Jesus](https://biblia.teo.br/harpa/hino/167/as-testemunhas-de-jesus/historia)
16. [A Harpa Cristã e suas Melodias - Gabriel Santana](http://www.hinologia.org/a-harpa-crista-e-suas-melodias-gabriel-santana/)
17. [A Harpa Cristã e a sua História \~ Revista Cristão Alerta](https://www.cristaoalerta.com.br/2020/05/harpa-crista-sua-historia.html)
18. [Paulo Leivas Macalão](https://pt.wikipedia.org/wiki/Paulo_Leivas_Macal%C3%A3o)
19. [Paulo Leivas Macalão](http://www.hymntime.com/tch/bio/m/a/c/a/macalao_pl.htm)
20. [Paulo Leivas Macalão - Wikidata](https://www.wikidata.org/wiki/Q10346664)
21. [Paulo Leivas Macalão - um líder e vários olhares](https://mariosergiohistoria.blogspot.com/2009/10/paulo-leivas-macalao-um-lider-e-varios.html)
22. [Emílio Conde (1901-1971)](http://www.hinologia.org/emilio-conde/)
23. [2020-10-04 - Hinos da Harpa Cristã](https://www.hinosdaharpa.org/2020_10_04_archive.html)
24. [Samuel Nyström (1891-1960)](http://www.hinologia.org/samuel-nystrom/)
25. [Assembleianos Puritanos ®: BIOGRAFIA: Pastor Samuel Nyström](https://assembleianospuritanos.blogspot.com/2011/06/biografia-pastor-samuel-nystrom.html)
26. [Jacó Santiago: Missionário NILS KASTBERG](https://jacorodriguessantiago.blogspot.com/2013/10/missionario-nils-kastberg.html)
27. [HISTÓRIAS \~ HINOS UNGIDOS HARPA CRISTÃ E SUA ORIGEM](http://harpacristalouvoresungidos.blogspot.com/p/blog-page_24.html)
28. [Gunnar Vingren (1879-1933)](https://www.hinologia.org/gunnar-vingren/)
29. [Cooperadores da Graça - A BIOGRAFIA de Gunnar Vingren](https://sites.google.com/site/dodavidbezerragospel/mensagens-da-graca/a-biografia-de-gunnar-vingren)
30. [Joel Carlson](https://pt.wikipedia.org/wiki/Joel_Carlson)
31. [Joel Carlson - Wikidata](https://www.wikidata.org/wiki/Q10307584)
32. [Henry Maxwell Wright (1849-1931) - Hinologia Cristã](http://www.hinologia.org/henry-maxwell-wright/)
33. [Hinos da Harpa Cristã: Henry Maxwell Wright](https://www.hinosdaharpa.org/2021/02/henry-maxwell-wright.html?m=1)
34. [Henry Maxwell Wright](http://www.hymntime.com/tch/bio/w/r/i/g/wright_hm.htm)
35. [História do Hino 044 — Oh! Que Glória!](https://biblia.teo.br/harpa/hino/44/oh-que-gloria/historia)
36. [Sarah Poulton Kalley - Wikidata](https://www.wikidata.org/wiki/Q10368417)
37. [Sarah Poulton Kalley](https://hymnary.org/person/Kalley_Sarah)
38. [Sarah Kalley (1825-1907)](https://www.hinologia.org/sarah-kalley/)
39. [Solomon Louis Ginsburg - Wikidata](https://www.wikidata.org/wiki/Q10367025)
40. [Gravestone Plate for Solomon L. Ginsburg - Worldwide Missions](https://www.wholesomewords.org/missions/bioginsburg3.html)
41. [João Gomes da Rocha](https://hymnary.org/person/Rocha_JGd)
42. [Portal Luteranos](https://legado.luteranos.com.br/textos/joao-gomes-da-rocha-1861-1947)
43. [João Gomes da Rocha (1861-1947)](https://www.hinologia.org/joao-gomes-da-rocha/)
44. [GitHub - DjamesSuhanko/clavesol-harpa-crista: Harpa Cristã: partituras, busca e player Clave Sol](https://github.com/DjamesSuhanko/clavesol-harpa-crista)
45. [Free Harpa Cristã sheet music](https://musescore.com/artist/harpa_crista-288913)
46. [Coletânea Hinário Para o Culto Cristão - 171 - Amor, Que Por Amor Desceste!](https://sites.google.com/site/coletaneahcc/171-amor-que-por-amor-desceste)
47. [Amor, Que por Amor Desceste!](https://hymnary.org/text/amor_que_por_amor_desceste)
48. [2021-02-21 - Hinos da Harpa Cristã](https://www.hinosdaharpa.org/2021_02_21_archive.html)
49. [História do Hino 046 — Um Pendão Real | Harpa Cristã | Bíblia.teo.br](https://biblia.teo.br/harpa/hino/46/um-pendao-real/historia)
50. [História do Hino 099 — Eis o Dia a Declinar](https://biblia.teo.br/harpa/hino/99/eis-o-dia-a-declinar/historia)
51. [História do Hino 189 — Glória ao Salvador](https://biblia.teo.br/harpa/hino/189/gloria-ao-salvador-1/historia)
52. [Harpa Cristã Letra - 15 Conversão - Doctype Music](https://doctypemusic.com.br/harpa-crista-letra-15-conversao-h-m-w/)
53. [Harpa Cristã - História dos autores e tradutores - 17 Hinos - PDFCOFFEE.COM](https://pdfcoffee.com/harpa-crista-historia-dos-autores-e-tradutores-17-hinos-pdf-free.html)
54. [Harpa Cristã 19. Eis, a voz de Cristo clama](https://hymnary.org/hymn/HC1999/19)
55. [Hinos de Louvores e Súplicas a Deus](https://pt.wikipedia.org/wiki/Hinos_de_Louvores_e_S%C3%BAplicas_a_Deus)
56. [Livro nº - data 5 - 06/2012 4 - 03/1965 3 - 03/1951 2 - 09/1943 1 - 1928 Título](https://ia800204.us.archive.org/26/items/HinariosCCB/Hist%C3%B3rico%20da%20correla%C3%A7%C3%A3o%20num%C3%A9rica%20-%20Hinos%20de%20Louvores%20e%20S%C3%BAplicas%20a%20DEUS.pdf)
57. [♪♫ ♪♫ BLOG CCB ♪♫ ♪♫ : História do Hinário](http://blogcristanobrasil.blogspot.com/2014/06/a-congregacao-crista-no-brasil.html)
58. [Hinário Da Congregação Cristão Do Brasil.pdf \[143081xj0g4j\]](https://idoc.pub/documents/idocpub-143081xj0g4j)
59. [Hinário n 5 ccb \[para órgão\]](https://pt.slideshare.net/slideshow/hinario-de-orgao-n-5-ccb/35552177)
60. [Bíblia e Hinário 5 CCB App - App Store](https://apps.apple.com/us/app/b%C3%ADblia-e-hin%C3%A1rio-5-ccb/id6504291938)
61. [Hinários da Congregação Cristã no Brasil : CCB and Hymnal International : Free Download, Borrow, and Streaming : Internet Archive](https://archive.org/details/HinariosCCB)
62. [Histórico Da Correlação Numérica - Hinos de Louvores e Súplicas A DEUS](https://www.scribd.com/doc/161946269/Historico-da-correlacao-numerica-Hinos-de-Louvores-e-Suplicas-a-DEUS)
63. [Histórico da correlação numérica hinos de louvores e súplicas a deus](https://www.slideshare.net/slideshow/histrico-da-correlao-numrica-hinos-de-louvores-e-splicas-a-deus/61398014)
64. [Salmos e Hinos (SH)](https://www.hinologia.org/salmos-e-hinos-sh/)
65. [Projeto Salmos e Hinos: Breve resumo histórico dos Salmos e Hinos](https://projetosalmosehinos.blogspot.com/p/historia-dos-salmos-e-hinos.html)
66. [Portal Luteranos](https://legado.luteranos.com.br/textos/salomao-luiz-ginsburg-1867-1927)
67. [CANTOR CRISTÃO - Hinário das Igrejas Batistas do Brasil](https://batistadapromessa.weebly.com/cantor-cristao.html)
68. [História dos Hinos: Cantor Cristão - PDFCOFFEE.COM](https://pdfcoffee.com/historia-dos-hinos-cantor-cristao-pdf-free.html)
69. [ABSTRACT Perceiving Parallax: Human Agency in the Changing Nature, History, and](https://baylor-ir.tdl.org/server/api/core/bitstreams/927998ee-b9eb-46c4-98ec-acce38ddb6c3/content)
70. [Hymnary.org](https://en.wikipedia.org/wiki/Hymnary.org)
71. [Frequently Asked Questions](https://hymnary.org/faq)
72. [Hymnary.org copyright information](https://hymnary.org/copyright)
73. [The Open Hymnal Project - Freely Distributable Christian Hymnody for Today's World](http://openhymnal.org/copying.html)
74. [The Open Hymnal Project - Freely Distributable Christian Hymnody for Today's World](https://openhymnal.org/)
75. [ChoralWiki:CPDL - ChoralWiki](https://www.cpdl.org/wiki/index.php/ChoralWiki:CPDL)
76. [Help:Copyright Issues FAQ - ChoralWiki](https://www.cpdl.org/wiki/index.php/Help:Copyright_Issues_FAQ)
77. [Johann Sebastian Bach](https://zenodo.org/records/8364931)
78. [Authors, Acknowledgments, Contributing, and Licensing — music21 Documentation](https://music21.org/music21docs/about/about.html)
79. [Noite Feliz](https://pt.wikipedia.org/wiki/Noite_Feliz)
80. [“Noite Feliz”: há 200 anos emocionando o Natal - Aleteia](https://pt.aleteia.org/2018/12/10/noite-feliz-ha-200-anos-emocionando-o-natal/)
81. [O Hino de Lutero - Rolando de Nassau](http://www.hinologia.org/o-hino-de-lutero/)
82. [História do Cantor Cristão](https://historiadocantorcristao.blogspot.com/)
