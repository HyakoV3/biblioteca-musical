# Fluxo de produção de pacotes a partir de partituras de domínio público

Data do levantamento: 2026-12-18. Pesquisa somente leitura: nenhuma partitura baixada ou copiada; só URLs, metadados e fatos conferidos. **Os tempos por hino são estimativas minhas, não medições** (nenhuma fonte web os publica). Marcado "NÃO CONFERIDO" o que não consegui verificar.

## 1. Como o app já funciona (lido no repositório)

- Entrada do conversor: `.mscx` nomeado `hino-<n>.mscx` (`tools/mscx2json/README.md`). Ele lê pautas, vozes, ligaduras, quiálteras, anacruse; extrai tonalidade (armadura e modo, com o baixo como desempate) e a letra da **primeira pauta com `<Lyrics>`**; separa coro e final; avisa quando não decide.
- Já existe um caminho **automatizado** para fontes LilyPond: `tools/gerar-exemplo.py` lê o `.ly` (sem alterar), mais um `letras.json` (letra, andamento, nomes das 4 vozes, estrofes com marcas `sil-`, `_`, `+`), gera `.mscx` e MusicXML, roda o `mscx2json` e o Verovio (SVG, ids fixos). Ele recusa, dizendo a estrofe, quando a conta de marcas e notas não fecha (`docs/pacote-de-exemplo.md`). Esse é o modelo a generalizar.
- Gargalo real: **a letra** (separar sílabas, alinhar às notas) e **a prova de direitos da edição**, não a música.

## 2. Ferramentas (acesso em 2026-12-18)

| Ferramenta | Faz | Qualidade e limites | Fonte |
|---|---|---|---|
| MuseScore Studio (CLI) | `mscore -o saida.ext entrada` converte sem interface; `-j job.json` em lote; exporta mscz, mscx, musicxml, mxl, mid, pdf, svg | Importa MusicXML/MXL, MIDI, MuseData, Capella (busca web; lista oficial de importação NÃO CONFERIDA na página de CLI). ABC só por plugin (não confirmei se há plugin mantido). Modo sem tela no Linux (`QT_QPA_PLATFORM=offscreen`): NÃO CONFERIDO na página oficial | https://handbook.musescore.org/appendix/command-line-usage |
| MIDI (importação) | Notas e ritmo | Sem letra, sem armadura confiável, quantização e vozes ruins; só serve de rascunho | busca de formatos: https://musescore.org/en/handbook/file-formats |
| abc2xml / xml2abc (W. Vree) | ABC para MusicXML e o inverso | Código trata letra (`w:`) no xml2abc; comportamento do abc2xml com letra NÃO CONFERIDO. Leitura do readme: só uma barra de ligadura por grupo é traduzida | https://pypi.org/project/abc-xml-converter ; https://wim.vree.org/ (página abc2xml deu 404/timeout) |
| musicxml2ly (LilyPond) | MusicXML para `.ly` (notas, articulações, estrutura, letra) | Sentido inverso ao que precisamos | https://lilypond.org/doc/v2.24/Documentation/usage/invoking-musicxml2ly |
| ly-to-musicxml (PyPI) | `.ly` para MusicXML 4.0, "assistido por compilador" (roda o LilyPond) | Letra preservada? NÃO CONFERIDO. Projeto novo e pequeno | https://pypi.org/project/ly-to-musicxml/ |
| Frescobaldi / python-ly | Exporta MusicXML de `.ly` | Qualidade NÃO CONFERIDA; LilyPond puro não exporta MusicXML (discussões de lista até 2021) | https://groups.google.com/g/frescobaldi/c/uuuBmK4zubE |
| music21 | Biblioteca Python (BSD 3 cláusulas): análise, transposição, verificações em lote | Leitura de ABC/MIDI/MusicXML e escrita de MusicXML: NÃO CONFERIDO na página do repositório (é o uso conhecido, mas não confirmei). Python 3.12+ | https://github.com/cuthbertLab/music21 |
| Audiveris (OMR) | Imagem/PDF para MusicXML 4.0 | AGPL-3.0; release 5.11.0 (julho; ano NÃO CONFERIDO); o próprio projeto diz que 100% de acerto "está fora de alcance"; letra e várias pautas não tratadas na página; JRE embutido desde 5.5 | https://github.com/Audiveris/audiveris |
| Verovio | MusicXML/MEI para SVG | Já em uso; release 6.4.1 (3 de novembro; ano NÃO CONFERIDO). ABC como entrada: NÃO CONFERIDO | https://github.com/rism-digital/verovio/releases |

## 3. Retrabalho manual típico por origem

| Origem | O que costuma quebrar | Tempo estimado por hino (4 vozes, 3 a 4 estrofes) |
|---|---|---|
| **LilyPond SATB (Mutopia) com o gerador próprio** | Só a letra: digitar `letras.json` com sílabas e marcar `_`/`+`; notas ligadas e melismas | 10 a 20 min (letra de domínio público já em texto) |
| **MusicXML SATB bom** (hymnary.org marca PDFs/MusicXML PD) | Abrir no MuseScore, verificar 2 pautas com 2 vozes cada, mover letra para a pauta certa, refrão e casas 1ª/2ª | 15 a 30 min |
| **ABC (ex.: Open Hymnal)** | Muitas vezes é melodia + cifra, ou 4 vozes em `V:` com letra incompleta; reescrever repetições; conferir ligaduras | 20 a 40 min se tiver 4 vozes; 60+ min se só tiver melodia (harmonizar a partir de edição PD) |
| **MIDI** | Sem letra, sem clave, vozes misturadas, quantização: refazer quase tudo | 45 a 90 min |
| **PDF/imagem via OMR** | Erros de leitura (acidentes, ritmos, pontos), letra com sílabas coladas, clave de fá, ligaduras; exige comparar com a imagem compasso a compasso | 40 a 90 min (PDF limpo e moderno); mais em imagem de má qualidade |
| **Transcrição manual no MuseScore** a partir de edição PD | Tudo, mas com controle total | 40 a 70 min |

Regra prática para orçar um pacote de 10 hinos: de 3 a 5 horas se a fonte já é SATB digital; de 8 a 12 horas se vier de OMR.

## 4. Fluxo recomendado

1. **Escolher o hino com prova dupla** (melodia e letra, edição datada), registrando em `docs/licencas-de-terceiros.md` a edição, o digitador e a licença da edição (não só da obra). Prioridade de fonte: LilyPond/Mutopia, MusicXML PD (hymnary.org), CPDL com licença conferida, Open Hymnal; OMR só como último recurso.
2. **Converter para MusicXML** (ABC com abc2xml; MIDI e MXL direto no MuseScore; imagem com Audiveris).
3. **Abrir no MuseScore, normalizar** em 2 pautas (S+C na clave de sol, T+B na de fá), vozes 1 e 2 em cada pauta, armadura e compasso corretos, transposição para o tom do pacote (Dó, Ré, Mi♭, Fá, Sol, Lá, Si♭).
4. **Colocar a letra** na pauta do soprano (a primeira com `<Lyrics>`), uma camada por estrofe; refrão na camada correta; respiração (`<Breath>`) no fim do verso com a próxima palavra em maiúscula, como o conversor espera.
5. **Salvar `hino-<n>.mscx`** e rodar `mscx2json`; tratar todo aviso; usar o arquivo de correções só onde houver mais de uma leitura.
6. **Gerar o SVG** (Verovio) e conferir `g.measure` por compasso e `data-t`/`data-f` nas notas (como faz o teste do exemplo).
7. **Conferir com a lista abaixo** e só então incluir no pacote por tom.

## 5. Lista de verificação de qualidade

- Letra: texto bate com a edição datada citada; sem pontuação ou caixa alta herdada de OCR; acentos e ç corretos; estrofes completas e na ordem; refrão e final no lugar.
- Sílabas por nota: cada nota do soprano com 0 ou 1 sílaba; melismas e ligaduras sem sílaba repetida; palavras hifenizadas ligadas; elisões conferidas.
- Tonalidade: armadura e modo do `mscx2json` batem com a nota final do baixo e com o tom do pacote; modulações anotadas (o conversor só lê a primeira armadura).
- Compasso e anacruse: fórmula certa; compassos completos; anacruse no primeiro compasso e a soma com o último; casas 1ª/2ª e repetições expandidas como o app espera.
- Vozes: 4 vozes presentes, ordem S, C, T, B; extensões plausíveis (soprano não abaixo do dó central, baixo não acima do ré agudo da clave de fá); sem cruzamento absurdo; sem uníssonos falsos por OCR.
- Intervalos suspeitos: saltos maiores que uma oitava na mesma voz (indício de erro de oitava ou clave).
- Comparação auditiva: tocar o MIDI gerado e ouvir contra a melodia conhecida.
- Direitos: edição e letra com fonte, data e licença registradas.

## 6. O que automatizar

- **Já automatizado:** `.ly` para `.mscx`/MusicXML/JSON/SVG (gerador próprio) e as checagens de contagem de marcas e de compassos.
- **Automatizável a baixo custo (proposta):** (a) script music21 que lê o MusicXML e lista âmbito por voz, saltos grandes, duração dos compassos, armadura vs. nota final; (b) hifenizador em português (regras de sílaba) para pré-preencher `letras.json`; (c) transposição em lote com music21 ou MuseScore CLI (`-j`); (d) um relatório único por hino com avisos do conversor e do teste de SVG.
- **Não automatizável com segurança:** decidir a edição e provar os direitos; escolha de refrão e repetições; harmonização quando só há melodia; revisão final de ouvido.

## 7. Onde voluntários ajudam (tarefas pequenas e definidas)

- **Digitar e revisar letra** de uma edição antiga datada (conferir contra a imagem, sem copiar de edição protegida).
- **Revisar OMR**: comparar a saída do Audiveris com a imagem e corrigir notas, em lotes de 1 hino.
- **Conferência de ouvido**: tocar o MIDI e comparar com a melodia conhecida.
- **Provar direitos**: achar óbito de tradutor e a edição datada, preencher uma ficha padrão.
- **Revisão pelo cantor**: um segundo par de olhos nas sílabas por nota, com a lista da seção 5.

## 8. Não conferido

Importadores exatos do MuseScore 4 (lista oficial); modo offscreen no Linux; comportamento de abc2xml e ly-to-musicxml com letra; música21 lendo ABC/MIDI e escrevendo MusicXML (fonte direta); anos dos releases do Audiveris e do Verovio; todos os tempos por hino (estimativas).
