# Hinos clássicos em inglês: acervos em domínio público (pesquisa 02)

Acesso a todas as URLs: **2026-12-18**. Só leitura na web; nada baixado, nenhuma letra ou partitura copiada. Não é parecer jurídico. Complementa `docs/ideia-dominio-publico.md` (que já cobre Open Hymnal, hymnary.org, CPDL, DCML, OpenScore em nível geral); aqui vão números, textos de licença e lacunas novos.

## Tabela

| Fonte | O que é / volume | Formatos | Licença declarada (literal) | 4 vozes e editável? | Reuso/raspagem |
|---|---|---|---|---|---|
| Open Hymnal (openhymnal.org, ed. 2026.11) | Projeto de hinos livres; **total não declarado** nas páginas lidas (índices existem, não contados) | PDF, GIF, MIDI, MP3, ABC Plus, módulo SWORD. **MusicXML não citado** | "Most of the hymns in the Open Hymnal are in the public domain in all four of these parts. Some are not." / "No one may restrict you from using these hymn parts in any way (in the USA)." Não-PD: "...may be freely reproduced or published for Christian worship, provided they are not altered." | Sim, partitura completa com acompanhamento; fonte ABC editável | Nada proibido encontrado; **licença por hino** (controla a nota da partitura/ABC) |
| Espelho github.com/mzealey/openhymnal | Clone do Open Hymnal + scripts (pastas Choir, Complete, bin) | ABC (inferido) | **Nenhuma licença no repositório** | idem | Usar o original, não o espelho |
| Hymnary.org | Índice enorme; Cyber Hymnal hospedado ("over 10,000" hinos) | Texto, PDF, FlexScore (LilyPond/MusicXML), áudio | Copyright: "Some texts, tunes, images, and other resources are in the public domain and some are copyrighted..." FAQ: "If the song is in the public domain you are free to reprint it"; PDFs PD "may now be used freely for any purpose, and you do not need to credit Hymnary.org" | FlexScores: **3.066** no total (página /flexscores), preço US$ 11,99 cada; fração PD não declarada na página (busca citou 2.123 de 2.872 via assinatura Pro, **não conferido**) | robots.txt: Crawl-delay 5; bloqueia /result/, /melody/search*, /database/ etc. Termos de uso/API/dump: **não achei**. MusicXML: sem regra oficial achada |
| The Cyber Hymnal (hymntime.com) | Fundado em 1996 por Dick Adams; "over 10,000" (hymnary) ou "over 14,700" (HymnWiki, jan/2021) | Texto, MIDI, PDF, NWC | Hymnary: "has not been proofed"; maioria PD, algumas com copyright "claramente marcado" (HymnWiki, secundária). **Termos do site próprio: não consegui abrir** (conexão recusada) | Parte tem 4 vozes (NWC/PDF); NWC é formato proprietário | Desconhecido; "The Cyber Hymnal™" é marca |
| Gospel Hymns Nos. 1-6 (Sankey, Bliss, McGranahan, Stebbins) | Scan de 1895, 522 p., Cincinnati: John Church / Chicago: Biglow & Main; fonte SIU Edwardsville | PDF, EPUB, DjVu TXT, hOCR, JP2 | Campo do IA: "NOT_IN_COPYRIGHT" (é "possível status", não prova) | Imagem + OCR; **sem MusicXML**; precisa transcrição (OMR) | Sem restrição declarada; IA tem termos gerais |
| Hymns Ancient and Modern (1861/1875/1904/1909) | Hymnary indexa 1875 e 1924; HathiTrust cataloga 1909; IMSLP tem página (Monk) | Scans (PDF), índices | Não conferi a licença de cada scan | Scans de 4 vozes; **sem fonte editável** achada. CPDL tem página "A&M New Standard", mas 403 ao abrir: **não conferido** | HathiTrust: restrições próprias, não conferidas |
| The English Hymnal (1906) | 744 hinos (IMSLP: "744 Hymns in 12 Parts"); scan no IA (englishhymnal00unse, Princeton) | PDF/scan | IMSLP: PD no Canadá/EUA/vida+50; **não PD em vida+70** (Vaughan Williams m. 1958) | Scan; sem fonte editável achada | **Risco para o app**: no Brasil (vida+70) a edição musical/harmonizações de RVW só caem em 2029 |
| Wikisource (en) | Não achei índice de A&M, English Hymnal ou Methodist Hymnal 1905 | Texto | CC BY-SA no site (conhecimento geral, **não conferido hoje**); texto PD | Só letra, sem música | Aberto |
| Hinários metodista/presbiteriano/batista 1850-1925 | Alguns scans (ex.: Church Hymnal no IA); hymnary indexa várias edições | Scans | Por item | Scan; sem editável | Por item |
| Internet Archive (geral) | Scans de todos acima | PDF, DjVu TXT, hOCR | Campo "possible copyright status" | Imagem | Termos gerais do IA; **não li** |
| Hymn Time | = Cyber Hymnal | | | | |

## Estimativa de hinos com 4 vozes em formato editável (baixa confiança)

Nenhuma fonte declara contagem confiável. Pelo que li:
- **Open Hymnal (ABC):** única fonte realmente editável e com licença explícita por hino. Total **não conferido**; ordem de grandeza de centenas (estimativa de memória, não conferida). Conferir contando o zip de ABC.
- **Hymnary FlexScores:** 3.066 no total, mas é produto pago (US$ 11,99) ou via Pro; fração PD e termos de MusicXML **não conferidos**. Pode ser a maior reserva editável, com custo/licença a esclarecer.
- **Cyber Hymnal:** NWC e PDF de milhares de hinos, mas formato fechado/imagem e termos não lidos.
- **Gospel Hymns, A&M, English Hymnal:** zero editáveis; só imagem. Exigem OMR (Audiveris) e conferência manual.
- Estimativa de trabalho: **centenas** de hinos (Open Hymnal) sem custo; **milhares** só se Hymnary/Cyber Hymnal liberarem arquivos. Não há número verificável.

## "Domínio público" que é só afirmação

1. **Open Hymnal:** "most" PD, "some are not"; a prova é a nota de cada partitura, sem fonte da edição/harmonização citada na página lida. Harmonizações são o ponto fraco (arranjos modernos podem ser de voluntários).
2. **Hymnary.org:** o próprio copyright diz que parte é PD e parte não; o selo "This hymn is in the public domain" em PDFs é afirmação do site, e a edição digital (FlexScore) é obra deles. Cyber Hymnal: "not been proofed".
3. **Cyber Hymnal:** PD "na maioria" vem de fonte secundária; termos do site original não lidos.
4. **Internet Archive:** "NOT_IN_COPYRIGHT" é metadado de escaneamento, sem análise de autores/tradutores/arranjadores. Edições de 1895 podem conter peças de autores mortos depois de 1955 (ex.: Stebbins m. 1945 ok; outros colaboradores a conferir).
5. **English Hymnal:** PD nos EUA, não na regra vida+70 (RVW).
6. **Regra do app (4 camadas):** nenhuma dessas fontes prova letra+tradução+melodia+arranjo+edição digital de uma vez; só a ficha por hino.

## Aproveitável

1. **Open Hymnal** (ABC, zip completo, licença por hino): melhor candidato; exige conversor ABC para MusicXML e conferência hino a hino de harmonização.
2. **Hymnary PD PDFs/MusicXML** marcados "This hymn is in the public domain": uso livre declarado ("for any purpose"), respeitando Crawl-delay 5 e os caminhos bloqueados; **perguntar ao site** sobre MusicXML em lote.
3. **Gospel Hymns 1-6 e A&M** só como fonte de imagem para OMR/conferência.

## Dúvidas abertas

- Total real de hinos do Open Hymnal e proporção com 4 vozes.
- Termos de uso/API/dump do Hymnary; licença de MusicXML dos FlexScores.
- Termos de reuso do hymntime.com (site recusou conexão).
- CPDL "A&M New Standard" (403) e licença dos scans de A&M.
- Wikisource: ausência de índices não prova que não existam.
- Hinários 1850-1925 de metodistas/presbiterianos/batistas: nenhum scan específico verificado.

## URLs (acesso 2026-12-18)

- https://openhymnal.org/ e http://openhymnal.org/copying.html
- https://github.com/mzealey/openhymnal
- https://hymnary.org/copyright, https://hymnary.org/faq, https://hymnary.org/robots.txt, https://hymnary.org/flexscores
- https://hymnary.org/hymnal/CYBER ; https://www.hymnwiki.org/Cyberhymnal (redirect, sem dados)
- https://archive.org/details/gospelhymns16sank
- https://hymnary.org/hymnal/HAAM1875 ; https://imslp.org/wiki/Hymns_Ancient_and_Modern_(Monk,_William_Henry)
- https://imslp.org/wiki/The_English_Hymnal_(Various) ; https://archive.org/download/englishhymnal00unse/englishhymnal00unse.pdf
- https://cpdl.org/wiki/index.php/Hymns_Ancient_and_Modern,_New_Standard (403)
- hymntime.com/tch/ (conexão recusada)
