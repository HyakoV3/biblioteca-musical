# Relatório da persona 16: internacionalização e traduções

## Identificação

- **Persona / auditor:** 16, internacionalização e traduções
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6)
- **Data:** 2026-11-26
- **Plataformas:** revisão estática do código web (Svelte/TS), do Rust e dos recursos Android. Não houve aparelho.
- **Artefatos analisados:** `src/lib/i18n/{pt,es,en}.ts`, `src/lib/i18n/index.svelte.ts`, `docs/TRADUCOES.md`, `tools/verificar-traducoes.py`, `src/lib/erros.ts`, `src/routes/ajustes/+page.svelte`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/lib/notacao.ts`, `src/lib/notacao.svelte.ts`, `src/lib/QualNota.svelte`, `src/lib/Afinador.svelte`, `src/lib/Player.svelte`, `src/lib/instrumentos.ts`, `src/lib/contexto.ts`, `src/lib/Gravador.svelte`, `src/lib/gravacoes.ts`, `src/lib/gravador.ts`, `src/lib/organizar.ts`, `src/lib/Segmentado.svelte`, `src-tauri/src/{hinario.rs,pacote.rs,svg.rs}`, `src-tauri/gen/android/app/src/main/res/values*/strings.xml`, `ServicoAudio.kt`, `tests/contexto.test.ts`, `tests/erros.test.ts`, `tests/afinador.test.ts`.
- **Ambiente e pré-requisitos:** cópia de trabalho `/home/eduardo/Development/BibliotecaMusical-auditoria`, somente leitura. Evidências prontas em `docs/auditoria/rodada-202611/evidencias/`.

**Caminhos do perfil (escrito para a 0.3.0):** todos existem neste commit: `src/lib/i18n/pt.ts`, `es.ts`, `en.ts`, `index.svelte.ts`, `docs/TRADUCOES.md`, `tools/verificar-traducoes.py`, `src/routes/ajustes/+page.svelte` e `src/lib/erros.ts`. Entraram na minha área desde a 0.3.0: `src/lib/notacao.ts` (Dó/C), as listas de instrumentos por tom do afinador, o texto de contexto da gravação (`contexto.ts`) e as strings nativas da notificação Android (`res/values-en`, `res/values-es`).

## Escopo e método

- **Dentro do escopo:** paridade de chaves, parâmetros e plurais. Qualidade e coerência dos termos musicais em pt, es e en. Nomes das notas e das tonalidades. Formatos de data e número. Textos dinâmicos (erros, contexto da gravação). Detecção, fallback e persistência do idioma. Risco de texto que estoura o layout.
- **Fora do escopo:** o conteúdo dos hinos (título e letra), que não se traduz. A acessibilidade em geral (05). As mensagens de erro do Rust quanto ao conteúdo (12 e 10).
- **Método:** revisão estática. Li os três dicionários lado a lado (488 chaves cada), refiz a extração do verificador com um regex corrigido (só leitura, em `python3 -I` com script em stdin) e conferi as regras de plural do CLDR no Node (`Intl.PluralRules`). Não criei nem alterei arquivos além deste relatório.
- **Dados usados:** só os fictícios dos testes do repositório.

## Resumo executivo

- **Veredito:** Aceite com condições. A cobertura é completa: as três línguas têm as mesmas 488 chaves, os mesmos parâmetros e os plurais exigidos, e não achei texto fixo em português nas telas Svelte. Data, número e lista seguem o idioma pelo `Intl`. O defeito mais visível está no texto de contexto que acompanha a gravação enviada ao professor: em inglês e em espanhol, ele sai com os nomes das vozes e a tonalidade em português.
- **Achados P0:** 0 | **P1:** 0 | **P2:** 1 | **P3:** 6
- **Riscos não verificados:** 2 (I18N-006 e o estouro de layout com fonte ampliada)
- **Bloqueadores de publicação:** nenhum.

**Existe texto não traduzido em fluxo crítico?** Não nas telas. Restam três vazamentos de português, todos fora das telas principais:
- o texto de contexto da gravação (I18N-001);
- os motivos de recusa de SVG (PART-005, da persona 10);
- o erro cru ao remover o conteúdo (PERS-005, da persona 12).

A notificação Android segue o idioma do sistema, e não o do app (I18N-006).

**Alguma tradução altera o sentido musical da ação?** Uma, levemente. Em inglês, a "vez" do hino é "Second time" no player e "verse 2" no contexto enviado, e "Verse" também é a tradução de "Estrofe" (I18N-003). As demais escolhas estão corretas:
- "flat" e "sharp" para "baixo" e "alto" no afinador;
- "Alto" para Contralto;
- "Bass clef" e "Treble clef";
- os compassos "simple/compound duple/triple/quadruple";
- "Key" para tonalidade, "semitone", "Tempo".

## Achados

### [P2] O texto de contexto da gravação sai com nomes de voz e tonalidade em português em en/es

- **ID:** I18N-001
- **Status:** Confirmado
- **Confiança:** Alta. O próprio teste do repositório fixa o resultado errado.
- **Ambiente:** `2260eac`, código web (igual no Android e no desktop)
- **Evidência:**
  - `src/lib/contexto.ts:170`: `const nome = (v) => v.nome.toLocaleLowerCase(idioma);` usa o nome cru do arquivo, sem `tipoDaVoz`/`voz.*`.
  - `src/lib/Gravador.svelte:138` guarda `v.nome` do hinário (`"Soprano"`, `"Contralto"`, `"Tenor"`, `"Baixo"`).
  - O Player traduz esses mesmos nomes (`src/lib/Player.svelte:52-55`, `tipoDaVoz` em `src/lib/instrumentos.ts:64-80`), e `docs/TRADUCOES.md` promete: "Nomes de voz do arquivo como 'Soprano', 'Contralto', 'Tenor' e 'Baixo' são reconhecidos e traduzidos".
  - `tests/contexto.test.ts:126` espera, em inglês, `"Voices in the headphones: soprano, contralto, tenor, and baixo"`.
  - `src/lib/contexto.ts:176`: `t("ctx.tom", { tom: limpo(h.tonalidade) })` usa a tonalidade crua ("Si♭ maior"). As telas a passam por `nomeDaTonalidade(tom, idioma, notacao)` (`src/routes/hino/[numero]/+page.svelte:51`, `src/routes/+page.svelte:201`), que daria "B♭ major" em inglês.
- **Pré-condições:** interface em English ou Español, hinário com vozes em português, fone conectado e um hino tocando durante a gravação.
- **Passos:** 1. Ajustes, idioma English. 2. Tocar um hino com fone e gravar. 3. Enviar com contexto (ou ver o cartão da gravação).
- **Esperado:** "Voices in the headphones: soprano, alto, tenor and bass", "Hymn key: B♭ major" (ou "Si♭ major" com a notação em sílabas).
- **Observado:** "…soprano, contralto, tenor, and baixo" e "Hymn key: Si♭ maior". Em espanhol: "…soprano, contralto, tenor y baixo", "Tono del himno: Si♭ maior".
- **Impacto:** o texto vai ao professor, que pode não ler português. "baixo" e "maior" no meio de uma frase em inglês ou espanhol confundem justamente as informações musicais (quais vozes e qual tom). O texto também ignora a escolha de notação feita em Ajustes.
- **Recomendação:** em `linhasDoContexto`, traduzir a voz por `tipoDaVoz` + `t("voz.<tipo>")` (o mesmo `nomeVoz` do Player) e a tonalidade por `nomeDaTonalidade(h.tonalidade, idioma, notacao)`.
- **Regressão sugerida:** corrigir `tests/contexto.test.ts:126` para `"soprano, alto, tenor, and bass"` e acrescentar casos com tonalidade em en e es.
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 06 (termos musicais)

### [P3] O espanhol mistura "tú" e "usted" e mistura variantes regionais

- **ID:** I18N-002
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`, `src/lib/i18n/es.ts`
- **Evidência:**
  - O mesmo texto em pt tem traduções de tratamento diferente: `es.ts:198` (`afinador.erro_negada`): "Permítelo … e inténtalo" (tú); `es.ts:312` (`gravador.erro_negada`): "Permítalo … e inténtelo" (usted).
  - Com "usted": `partitura.sem_pacote_texto` ("descárguelas"), `partitura.dica` ("arrastre"), `biblioteca.aviso_exemplo` ("Está viendo… Descargue"), `gravador.sem_som` ("Compruebe"), `gravador.perdida_incerta` ("Revise"), `gravador.sua_gravacao` ("Su grabación", `es.ts:310`), `saida.explica` ("pruebe"), `saida.sem_medida` ("Toque"), `hinario.aviso_texto` ("usted descarga", `es.ts:377`).
  - Com "tú": `sons.erro_rede` (`es.ts:126`), `biblioteca.continuar` ("donde lo dejaste", `es.ts:152`), `afinador.aviso_grave` ("Usa… elige", `es.ts:208`), `ajustes.remover_texto` ("Puedes", `es.ts:426`), e todo o Sobre.
  - Na variante regional: "móvil" (`es.ts:208`, Espanha) contra "celular" e "computadora" (`es.ts:406`, América Latina).
- **Esperado:** um só tratamento (o "tú", que já domina o Sobre e os botões) e uma só variante.
- **Observado:** a mesma tela (por exemplo, o Gravador) alterna entre "Inténtalo" e "Inténtelo".
- **Impacto:** soa descuidado para quem lê em espanhol. Não muda o sentido.
- **Recomendação:** padronizar o `es.ts` em "tú" e em espanhol latino-americano ("celular"), e registrar a escolha em `docs/TRADUCOES.md`.
- **Regressão sugerida:** lista de imperativos de "usted" ("Descargue", "Revise", "Compruebe", "inténtelo", "Su ") procurada por grep no CI, ou revisão na PR.
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 22

### [P3] Em inglês, a "vez" vira "verse" no contexto, o mesmo termo usado para "estrofe"

- **ID:** I18N-003
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`, `src/lib/i18n/en.ts`
- **Evidência:** `en.ts:260` `"ctx.parte_vez": "Part: verse {n}"`. Já `en.ts:482-489` (`vez.*`) traduz "First time", "Second time"… e `en.ts:328` `"hino.estrofe": "Verse {n}"`. Em `src/lib/vezes.ts:1-6`, a "vez" é a passada da música inteira, não a estrofe (com Coro e Final, as duas contagens não coincidem).
- **Passos:** 1. Interface em English. 2. Gravar com a 2ª vez tocando e enviar com contexto.
- **Esperado:** "Part: second time" (ou "Part: time 2"), coerente com o botão "Second time" que a pessoa tocou.
- **Observado:** "Part: verse 2", que quem recebe lê como a 2ª estrofe da letra.
- **Impacto:** pequeno erro de sentido musical no texto enviado ao professor. Em pt ("vez") e es ("vez") está certo.
- **Recomendação:** trocar `ctx.parte_vez` em en para "Part: time {n}" (ou reutilizar `vez.<n>`, "Second time").
- **Regressão sugerida:** caso em `tests/contexto.test.ts` com `parte: 2` em inglês.
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 06

### [P3] Plurais quebrados: o zero vira singular em pt, e "Apagar mesmo as 1?"

- **ID:** I18N-004
- **Status:** Confirmado
- **Confiança:** Alta. A regra do CLDR foi conferida no Node: `new Intl.PluralRules("pt").select(0)` dá `one`, e em es e en dá `other`.
- **Ambiente:** `2260eac`
- **Evidência:**
  - `src/lib/i18n/index.svelte.ts:73`: a forma `.zero` só é usada se existir. Só `plural.semitons` tem `.zero` (`pt.ts:474`).
  - `src/lib/Gravador.svelte:374-375`: com busca ativa e nenhum resultado, `n = 0` e o anúncio ao leitor de tela é `i18n.tn("plural.gravacoes", 0)`, que em pt dá "0 gravação".
  - `src/lib/Gravador.svelte:744-747`: "Apagar todas" aparece com qualquer quantidade, e a confirmação `t("gravador.apagar_todas_mesmo", { n })` não tem plural: com uma gravação sai "Apagar mesmo as 1?", "¿Borrar de verdad las 1?", "Really delete all 1?".
  - Há ainda um segundo mecanismo de plural, feito à mão: `ctx.semitom_um`/`ctx.semitom_varios` em `src/lib/contexto.ts:179` e `:202`, paralelo a `plural.semitons`.
- **Passos:** 1. Gravador com uma gravação. 2. Tocar "Apagar todas". 3. Com o TalkBack, buscar um termo sem resultado.
- **Esperado:** "Apagar a gravação?" ou "Apagar mesmo 1 gravação?" e "0 gravações" (ou "Nenhuma gravação").
- **Observado:** "Apagar mesmo as 1?" e o anúncio "0 gravação".
- **Impacto:** cosmético nas três línguas (a confirmação) e só no leitor de tela em pt (o zero).
- **Recomendação:** acrescentar `.zero` a `plural.hinos`, `plural.partituras` e `plural.gravacoes` em pt (como já existe em `semitons`), passar a confirmação para `plural.apagar_todas.{um,outros}` e trocar `ctx.semitom_*` por `i18n.tn("plural.semitons", …)`.
- **Regressão sugerida:** teste unitário de `tn` com 0, 1, 2 e 1,5 nas três línguas (hoje não há teste de `src/lib/i18n/index.svelte.ts`).
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 05 (anúncio ao leitor de tela)

### [P3] O verificador de traduções ignora as chaves com hífen, e `tn`/idioma inicial não têm teste

- **ID:** I18N-005
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  - `tools/verificar-traducoes.py:24`: o regex `"?([\w.]+)"?:` não aceita `-`.
  - A saída em `evidencias/py-verificar-traducoes.txt` conta "chaves em pt: 485". Com `[\w.\-]+`, o mesmo arquivo tem 488 chaves, e as três ignoradas são `saida.rota.alto-falante`, `saida.rota_curta.alto-falante` e `tema.alto-contraste`, nos três idiomas.
  - Hoje nenhuma delas tem parâmetro, e o `npm run check` cobre a presença das chaves (0 erros em `evidencias/check.txt`), então não há defeito escondido. Mas a conferência de parâmetros e plurais deixa de valer para qualquer chave futura com hífen.
  - `grep` em `tests/`: nenhum teste importa `i18n/index.svelte`. O fallback para pt, a detecção pelo `navigator.language` e a escolha da forma plural não têm teste.
- **Esperado:** o verificador lê todas as chaves.
- **Observado:** 3 de 488 ficam de fora em silêncio.
- **Impacto:** baixo hoje. É uma lacuna de prevenção.
- **Recomendação:** trocar o regex do verificador por `[\w.\-]+` e imprimir a contagem por idioma.
- **Regressão sugerida:** `tests/i18n.test.ts` com `tn` (0/1/2 em pt, es, en), `navigator.language` "es-419" → es, "fr" → pt, e o valor salvo inválido (ver PERS-004).
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 19

### [P3] A notificação do Android segue o idioma do aparelho, e não o escolhido no app

- **ID:** I18N-006
- **Status:** Provável (o código é claro, mas não foi visto num aparelho)
- **Confiança:** Média
- **Ambiente:** `2260eac`, Android
- **Evidência:** `ServicoAudio.kt:189`, `:211` e `:217` usam `getString(R.string.notificacao_*)`, que o Android resolve pela localidade do sistema (`res/values`, `values-en`, `values-es`). O idioma do app fica só no `localStorage` da WebView (`src/lib/i18n/index.svelte.ts:53-60`) e não é repassado ao serviço. Não há `AppCompatDelegate.setApplicationLocales` nem `locales_config`.
- **Pré-condições:** aparelho em português e app em espanhol (ou o contrário).
- **Passos:** 1. Ajustes, Español. 2. Tocar um hino ou gravar. 3. Abrir a gaveta de notificações.
- **Esperado:** "Reproduciendo", "Grabando", botão "Detener".
- **Observado:** a verificar. Pelo código: "Tocando", "Gravando", "Parar".
- **Impacto:** inconsistência visível, sem perda de função (o botão continua parando).
- **Recomendação:** enviar os rótulos já traduzidos pela ponte `BmServico` ao iniciar o serviço, como já se faz com o título do hino.
- **Regressão sugerida:** teste manual no aparelho com idiomas diferentes no sistema e no app.
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 17/18 (Android)

### [P3] Pequenas incoerências de terminologia e de rótulo

- **ID:** I18N-007
- **Status:** Confirmado
- **Confiança:** Alta
- **Ambiente:** `2260eac`
- **Evidência:**
  1. `en.ts:337` `"notacao.silabas": "Do, Re, Mi… (Si♭)"`, mas com a interface em inglês e a opção "sílabas" o app mostra "Dó, Ré" com acento (`src/lib/notacao.ts:16`: `silabas` + `en` → sistema `pt`). O rótulo não bate com o que aparece.
  2. `en.ts:193` `"genis (E♭ alto horn)"`: a letra da nota está fixa no texto e não segue a notação escolhida (os botões do tom ao lado seguem, em `QualNota.svelte:211`).
  3. `en.ts:84` "French horn" no player e `en.ts:194` "horn" na lista do afinador, para o mesmo instrumento.
  4. `en.ts:440`, `es.ts:440` e `pt.ts:440` (`player.duplo_clique_restaurar`): "Double-click/Doble clic/Dois cliques" num app de toque. O esperado é "Double-tap/Doble toque/Dois toques".
  5. O cabeçalho de grupo por mês (`Gravador.svelte:365`) sai em minúscula em pt e es ("novembro de 2026"), entre "Hoje" e "Ontem" com maiúscula.
- **Esperado:** rótulo igual ao exibido e um termo por instrumento.
- **Observado:** as diferenças acima.
- **Impacto:** cosmético.
- **Recomendação:** ajustar os cinco textos (no item 5, capitalizar a primeira letra do mês com `toLocaleUpperCase(idioma)`).
- **Regressão sugerida:** nenhuma automática. Revisar na PR.
- **Responsável sugerido:** 16
- **Persona(s) de apoio:** 22

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | Verificador de traduções (saída pronta) | Python, `2260eac` | Passou (485 chaves, sem problema) | `evidencias/py-verificar-traducoes.txt` |
| T-02 | Extração com regex corrigido (`[\w.\-]+`) | `python3 -I`, só leitura | 488 chaves em cada idioma, conjuntos iguais; 3 chaves fora do verificador | I18N-005 |
| T-03 | Leitura lado a lado dos 488 textos pt/es/en | revisão | 4 achados de texto (001, 002, 003, 007) | este relatório |
| T-04 | Regra de plural do CLDR para 0, 1, 2, 1,5 | Node | pt: one, one, other, one; es/en: other, one, other, other | I18N-004 |
| T-05 | `in IDIOMAS` com "toString"/"constructor" | Node, réplica mínima | aceito; `t()` lança TypeError | confirma PERS-004 (12) |
| T-06 | Formatos de data e número | revisão | Passou: `Intl.DateTimeFormat`/`NumberFormat`/`ListFormat` com o idioma (`gravacoes.ts:27`, `gravador.ts:25`, `sons/formato.ts:3`, `Afinador.svelte:81`, `contexto.ts:147`); "3,5 mm" em pt/es e "3.5 mm" em en | código |
| T-07 | Nomes das notas Dó/Do/C, ♭/♯ por extenso para o leitor de tela | revisão + `tests/afinador.test.ts:148-` | Passou, com a ressalva do rótulo (I18N-007) | `notacao.ts:21-67` |
| T-08 | Erros do Rust traduzidos | revisão + `tests/erros.test.ts` | Passou: os 20 códigos emitidos pelo Rust existem em `ERROS_DO_RUST` e nos 3 idiomas. Exceções: PERS-005 e PART-005 | `erros.ts:10-31` |
| T-09 | `lang` do documento acompanha o idioma | revisão | Passou | `+layout.svelte:42-44` |
| T-10 | Texto fixo em português nas telas Svelte | grep em atributos e nós de texto | Nenhum achado (só "bpm" e "Hz", unidades) | grep |
| T-11 | Troca de idioma em tela aberta | revisão | Passou pelo código: `atual` é `$state` e todos os `t()` são reativos; o mini-player usa `t()` | `index.svelte.ts:51` |
| T-12 | Vitest geral (saída pronta) | Node | 550/550 | `evidencias/vitest.txt` |

## Testes não executados e limitações

- Nenhum teste em aparelho Android: notificação (I18N-006), TalkBack com o anúncio "0 gravação" e troca de idioma com o app aberto em Android real.
- Estouro de layout com fonte ampliada: não medido (o e2e não roda em es ou en e eu não estava autorizado a abrir o app). Pelo CSS, os controles quebram linha (`Segmentado.svelte`, `overflow-wrap: break-word`, `flex-wrap: wrap`). O único `nowrap` com texto traduzido é `.nome-senhor` (`ajustes/+page.svelte:431`), que tem 23 caracteres em pt, 28 em es e 29 em en, com `clamp(0.7rem, 3.4vw, 1rem)`. Fica como risco a verificar com fonte do sistema em 200% e tela de 320 px.
- Não rodei `npx vitest` (não foi preciso): as conclusões vêm do código e dos testes já rodados.
- Cenário "erro fictício de importação": a importação manual saiu da interface (REQ, persona 01). A tradução dos códigos foi conferida por `tests/erros.test.ts`.

## Riscos a verificar

- Estouro de "In the name of the Lord Jesus" e "En el nombre del Señor Jesús" (`nowrap`) com fonte ampliada em tela estreita. Precisa de captura em 320 px com fonte a 200%. Personas 04 e 05.
- Notificação no idioma do sistema (I18N-006). Precisa de aparelho. Personas 17 e 18.

## Plano de regressão

1. `tests/contexto.test.ts`: contexto em en e es com vozes "Soprano/Contralto/Tenor/Baixo" e tonalidade "Si♭ maior". Espera "alto … bass" e "B♭ major" (I18N-001), e "Part: time 2" (I18N-003).
2. Novo `tests/i18n.test.ts`: `tn` com 0, 1 e 2 nos três idiomas; fallback de `navigator.language`; valor salvo inválido e herdado do protótipo.
3. Verificador com `[\w.\-]+` (I18N-005).
4. No Android: app em es com o sistema em pt, conferir a notificação.

## Encaminhamentos e decisão

- **Outras personas a envolver:**
  - 06: termos "vez" e "verse" (I18N-003), vozes (I18N-001);
  - 05: anúncio ao leitor de tela (I18N-004);
  - 19: teste de `i18n/index` (I18N-005);
  - 17 e 18: notificação (I18N-006);
  - 22: guia de estilo do espanhol (I18N-002).
- **Achados de outras personas que tocam a minha área (não reescritos aqui):**
  - PERS-004 (12): idioma salvo como "toString"/"constructor" derruba a interface. Confirmei com T-05.
  - PERS-005 (12): `ajustes/+page.svelte:173` mostra o JSON cru do Rust no erro de remover, sem `traduzirErro`.
  - PART-005 (10): os motivos de recusa do SVG ficam em português (`svg.rs`, `pacote.rs:366-387`), também em en e es.
  - KAR-007 (09): letra sem `idioma` herda o `lang` da interface.
  - REQ-005 e REQ-006 (01): os rótulos "Continuar de onde parou" e `sobre.fazer_1` precisam mudar nos três idiomas juntos.
- **Pendências do responsável:** decidir entre "tú" e "usted" e a variante regional do espanhol.
- **Recomendação de aceite:** aceite com condições. Corrigir I18N-001 antes de divulgar o envio com contexto a professores que falam outra língua. O resto pode ir junto numa PR de textos.

## Veredito da persona

Aceite com condições. A estrutura de i18n é boa: paridade total de chaves, plurais pelo CLDR, formatos pelo `Intl`, `lang` sincronizado e erros do Rust por código. Nenhum texto de tela ficou sem tradução. O que falta é o texto gerado a partir do conteúdo (contexto da gravação), coerência de registro no espanhol e alguns plurais e termos.

## Para o coordenador (00)

**As 5 coisas mais importantes:**
1. I18N-001 (P2): o contexto enviado com a gravação sai em en e es com "baixo" e "Si♭ maior". O teste `tests/contexto.test.ts:126` fixa o erro como esperado.
2. I18N-003 (P3): em inglês, "vez" vira "verse" no contexto, o mesmo termo de "estrofe". É o único desvio de sentido musical.
3. I18N-002 (P3): o espanhol alterna "tú" e "usted", até na mesma mensagem de permissão do microfone.
4. I18N-004 (P3): "0 gravação" no leitor de tela em pt e "Apagar mesmo as 1?".
5. I18N-005 (P3): o verificador ignora as chaves com hífen (485 de 488), e `i18n/index` não tem teste.

**O que duplica com outras personas:** PERS-004 e PERS-005 (12) e PART-005 (10) são do meu domínio, mas já estão descritos. Não os repeti e concordo com eles. KAR-007 (09) e REQ-005/006 (01) têm efeito nas traduções.

**O que tratar primeiro:** I18N-001, porque o texto sai do app e chega a terceiros; a correção reutiliza funções que já existem (`tipoDaVoz` e `nomeDaTonalidade`). Na mesma PR de textos: I18N-003, I18N-004 e PERS-005.
