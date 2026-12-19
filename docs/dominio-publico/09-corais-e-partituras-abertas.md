# 09 - Corais e partituras com licença aberta (CPDL, IMSLP, Mutopia, OpenScore, MuseScore.com, Commons, WIMA, Kern)

Acesso a todas as URLs: 2026-12-18. Pesquisa só de leitura (nada baixado, nenhuma letra ou partitura copiada). Não é parecer jurídico. Complementa `docs/ideia-dominio-publico.md` (I-64), que já cobre Open Hymnal, Hymnary, DCML/Bach CC0, music21 e o resumo do CPDL; aqui não repito isso, só aprofundo.

Regra de ouro para o app (gratuito, sem anúncios, partituras dentro do pacote): vale a licença **da edição**, não a da obra. O texto/obra pode ser PD e a edição ter licença própria. Ordem de preferência: PD/CC0 > CC BY (basta atribuir) > CC BY-SA / CPDL (cópia-esquerda, ver riscos) > qualquer NC, "personal" ou "all rights reserved" (descartar).

## Resumo por fonte

| Fonte | Volume (corais SATB) | Formatos | Licença declarada (literal) | Uso comercial / dentro do app | Veredito |
|---|---|---|---|---|---|
| **CPDL** (cpdl.org) | Wikipédia: "over 27,800 scores by more than 2,900 composers" (dado de 2017-12-01; contagem atual NÃO conferida). Quase tudo é coral | PDF, PS, TIFF; fontes Finale, Sibelius, NoteWorthy, LilyPond; MIDI/MP3. MusicXML existe em parte das edições (NÃO conferi a proporção) | Padrão: licença CPDL (baseada na GPL, v4 de 2000-10-09), "unless otherwise indicated". Também aceita Creative Commons "provided such licensing allows cost-free use"; há edições PD e edições com "personal copyright... All rights reserved" (relato de usuário) | CPDL permite copiar/distribuir "free or for a fee"; derivados ficam sob a mesma licença (efeito SA). Edições "personal" não servem | **Usável com triagem edição a edição**. Preferir PD e CC0/CC BY; evitar CPDL se o projeto só aceita PD/CC0 (pergunta 9 da I-64) |
| **IMSLP** (imslp.org) | Enorme, mas misto (a maioria é PDF escaneado, não editável) | PDF escaneado; algumas edições tipografadas; MusicXML/MuseScore só nas de OpenScore e de editores que enviam | Permitidas para envios originais: "Creative Commons Zero (Public Domain Dedication)", "Creative Commons Attribution (CC BY)", "Creative Commons Attribution-Share Alike (CC BY-SA)"; NC "deprecated", só com aprovação e só para edições de obra PD; ND não aceito em novos envios | CC BY-SA permite vender cópias, mantendo a licença. NC proíbe uso comercial (um app gratuito sem anúncios talvez caiba, mas a definição de "não comercial" é ambígua; evitar) | **Fonte de originais para transcrição própria** (obra PD, edição escaneada). Edição tipografada só com CC0/CC BY/PD |
| **Mutopia** (mutopiaproject.org) | 2124 peças no total (site, 2026-12-18); SATB aparece em descrições como "for Voice (SATB)"; não há filtro de coro | PDF, MIDI, **LilyPond** (editável) | "Public Domain", "Creative Commons Attribution" (2.5, 3.0, 4.0), "Creative Commons Attribution-ShareAlike" (1.0 a 4.0); a página inicial diz que a maioria é CC | Declara permitir uso comercial nas três; BY e BY-SA exigem crédito; BY-SA exige a mesma licença nos derivados | **Bom** (já usado no pacote de exemplo). Filtrar licença manualmente em cada peça |
| **OpenScore Lieder** (GitHub OpenScore/Lieder) | "over 1,200" canções (não é SATB; voz + piano) | MuseScore .mscx, .txt (letras), MusicXML, PDF, MIDI | "released under Creative Commons Zero (CC0)"; pede crédito a "OpenScore Lieder" ao divulgar (pedido, não condição) | Sim | Excelente juridicamente, mas **não é coral**; serve só se o app aceitar canto solista |
| **OpenScore String Quartets** | "more than 100 full quartets by over 40 composers" (DLfM 2023) | MuseScore.com + espelho GitHub | CC0 (segundo o artigo) | Sim | Irrelevante: instrumental |
| **MuseScore.com** | Milhões de partituras de usuários; corais PD existem, mas misturados | MuseScore; download MusicXML/PDF/MIDI (algumas exigem conta ou Pro) | Cada página tem sua licença; o seletor de envio só oferece licenças Creative Commons (fórum musescore.org); "Public Domain" aparece como waiver CC (fórum). Site bloqueia leitura automatizada (403): rótulos do filtro NÃO conferidos | Só CC0/PD/CC BY; sem selo = não usar. Atenção: obra PD arranjada por usuário pode ter direito do arranjo | **Usar só via coleções OpenScore** (CC0) ou páginas com CC0/PD explícito |
| **Wikimedia Commons** | Categoria Sheet music tem subcategorias por gênero (35) e por software (4); sem subcategoria "SATB/coral" visível na página 1; leitura parcial | Sobretudo PDF/PNG de edições antigas; algumas LilyPond/MusicXML | Cada arquivo tem o seu selo; Commons só aceita PD ou licenças livres (incluindo SA). NÃO confirmei a regra por pesquisa | Sim, mas BY/SA como acima | **Baixo rendimento** para corais editáveis; bom para escaneados PD (transcrição própria) |
| **WIMA / Werner Icking** (icking-music-archive.org) | Acervo foi **migrado ao IMSLP (2012 a 2014)**; hoje o site é arquivo de software MusiXTeX (página de 2025-01-26) | MusiXTeX, PDF | Sem declaração de licença na página | Não aplicável | **Ir pelo IMSLP**, não pelo WIMA |
| **KernScores** (kern.humdrum.org, CCARH) | Muitos corais de Bach e Josquin etc. (contagem NÃO conferida) | Humdrum \*\*kern | Texto antigo: cópias "for personal or classroom use ... not made or distributed for profit or commercial advantage"; licença MuseData do CCARH restringe edições comerciais. Termos atuais NÃO conferidos | Presumir **não** (NC/acadêmico) | **Descartar** salvo licença escrita do CCARH |

## O que serve a um app gratuito, sem anúncios, com partituras no pacote

1. **Serve sem ressalva:** Mutopia com selo "Public Domain"; edições CPDL/IMSLP/MuseScore marcadas CC0 ou PD; OpenScore (CC0).
2. **Serve com cumprimento de condição:** CC BY (Mutopia/IMSLP/CPDL): mostrar crédito (editor, licença, link) na tela "Sobre" ou ficha do hino, e guardar o registro em `docs/licencas-de-terceiros.md`.
3. **Exige decisão do responsável:** CC BY-SA e licença CPDL. A obrigação é manter a mesma licença **na edição derivada** (partitura/MusicXML do pacote), e não necessariamente no código do app, mas se o pacote for redistribuído, a edição ficaria SA. É risco de interpretação, por isso mantive fora do "sem ressalva". NC é incompatível com a política do projeto (mesmo gratuito, distribuição por loja é arriscada).
4. **Não serve:** "personal", "all rights reserved", sem licença, NC, KernScores, MuseScore sem selo.

Observação: PD da **obra** não basta se a edição for tipografada com licença própria (IMSLP afirma que uma nova edição pode ter copyright em alguns países, sem alterar a PD da obra). O caminho mais seguro é editar a partir de um escaneado PD e aplicar a nossa própria licença (transcrição própria), ou usar edição declarada PD/CC0.

## Buscas e filtros concretos

- **Mutopia:** abrir https://www.mutopiaproject.org/ > Advanced Search; parâmetros aceitos na URL de listagem: Composer, Instrument, Style, collection, solo, recent, time length. Usar `Instrument=Voice` (https://www.mutopiaproject.org/cgibin/make-table.cgi?Instrument=Voice) e procurar por "SATB" no texto. Em cada peça, ler a linha de licença.
- **IMSLP:** em páginas de obra, ver a coluna "Copyright" de cada arquivo; clicar no selo. Para originais livres, procurar a categoria "OpenScore" (https://imslp.org/wiki/Category:OpenScore).
- **CPDL:** em cada página de obra, ler "Copyright:" da edição (Public domain, CPDL, Creative Commons ...). Busca útil: no campo de busca do cpdl.org usar o título + "SATB" + idioma; abrir o link do editor para confirmar a licença. Para o MusicXML, procurar o ícone/arquivo ".mxl" ou ".xml" na linha da edição (NÃO confirmei a incidência).
- **MuseScore.com:** na busca, usar o painel de filtros "Licenses" (nomes exatos NÃO conferidos) e, melhor ainda, ir direto às contas `openscore`, `openscore-string-quartets` e `openscore-lieder-corpus` (CC0). Confirmar o selo na página.
- **Commons:** https://commons.wikimedia.org/wiki/Category:Sheet_music e subcategorias "Sheet music by genre"; conferir o selo de cada arquivo.

## Dicas para achar peças SATB curtas, com letra, nas línguas úteis

- **Inglês:** hinos SATB de 4 a 8 compassos por frase (Sankey, Bradbury, Lowry, Stainer), corais harmonizados em CPDL por título "hymn" e compositor; em Mutopia, busca por "hymn" e "anthem".
- **Latim:** Ave verum, motetes curtos de Tallis, Byrd, Palestrina, Victoria, Mozart (Ave verum KV 618 tem 46 compassos): obra PD, mas conferir a edição no CPDL.
- **Alemão:** corais de Bach e Lutero/Praetorius em CPDL; letras em alemão exigem tradução livre própria (a tradução de terceiros tem direito próprio). Fonte já mapeada: DCML CC0 (I-64).
- **Espanhol:** pesquisar no CPDL por "Spanish" e Cabrera (letras PD; mortos até 1955). Cobertura de coros brasileiros e portugueses em CPDL: NÃO conferida.
- **Português:** quase inexistente em fontes abertas; o caminho continua sendo letra PD de tradutor datado + harmonização PD (I-64, pacote P3).
- Em geral: filtrar por compositor morto até 1955 (regra de corte da I-64), ou por "anonymous"; priorizar peças a 4 vozes homofônicas e silábicas (mais simples de alinhar letra).

## Não conferido (marcado)

- Contagem atual do CPDL e proporção com MusicXML; lista exata de licenças aceitas (páginas do cpdl.org deram 403; li só resumos).
- Rótulos exatos do filtro de licença do MuseScore.com e a regra de "Public Domain" (site bloqueado; só fóruns).
- KernScores: termos atuais; texto atual de Commons para partituras.
- Se o texto "most are Creative Commons" da página inicial do Mutopia reflete a realidade (a amostra da listagem de Voz mostrava maioria PD).
- Quantas peças SATB curtas em CPDL cumprem PD/CC0 de fato (precisa de amostragem).

## URLs (acesso 2026-12-18)

- https://www.mutopiaproject.org/ e https://www.mutopiaproject.org/legal.html
- https://www.mutopiaproject.org/cgibin/make-table.cgi?Instrument=Voice
- https://github.com/OpenScore/Lieder
- https://github.com/OpenScore (espelho StringQuartets)
- https://imslp.org/wiki/IMSLP:Licensing_Policy_and_Guidelines
- https://imslp.org/wiki/Category:OpenScore
- https://cpdl.org/wiki/index.php/ChoralWiki:Copyright e https://cpdl.org/wiki/index.php/ChoralWiki:Creative_Commons (só trechos via busca; 403 na leitura direta)
- https://en.wikipedia.org/wiki/Choral_Public_Domain_Library
- https://musescore.org/en/node/315935 (OpenScore Lieder e uso comercial; só via busca; 403 direto)
- https://musescore.org/about/musescore-license-policy (não trata de licenças de partituras)
- https://commons.wikimedia.org/wiki/Category:Sheet_music
- https://www.icking-music-archive.org/index.php
- Kern: busca web com trechos do texto antigo e do espelho https://code.soundsoftware.ac.uk/projects/kernscores-utf8
