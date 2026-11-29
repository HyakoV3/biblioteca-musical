# Relatório da persona 11 — Conversor MuseScore → JSON

## Identificação

- **Persona / auditor:** 11, conversor MuseScore (`mscx2json`)
- **Projeto:** Biblioteca Musical CCB
- **Versão/commit auditado:** `main` em `2260eac` (app 0.3.6; conversor `mscx2json` 0.1.0)
- **Data:** 2026-11-26
- **Plataformas:** ferramenta de linha de comando (desktop); o leitor do JSON é `src-tauri/src/hinario.rs`
- **Artefatos analisados:** `tools/mscx2json/src/main.rs` (3863 linhas, testes a partir da 1844), `tools/mscx2json/src/correcoes.rs`, `tools/mscx2json/tests/fixtures/`, `tools/mscx2json/Cargo.toml`, `tools/mscx2json/README.md`, `docs/FORMATO.md`, `docs/correcoes-da-letra.md`, `src-tauri/src/hinario.rs`, `.github/workflows/ci.yml`, `docs/auditoria/rodada-202611/evidencias/cargo-mscx2json.txt` e `cargo-app.txt`
- **Ambiente e pré-requisitos:** só leitura do worktree. Não rodei `cargo` (o briefing proíbe builds, e `cargo test` compila). Os resultados de teste citados vêm de `evidencias/`.

**Caminhos do perfil (escrito para a 0.3.0):** todos existem neste commit. `tools/mscx2json/tests/` só tem `fixtures/` (sem testes de integração em Rust). Os testes do conversor ficam dentro de `main.rs` e `correcoes.rs`.

## Escopo e método

- **Dentro do escopo:** leitura do `.mscx` (MuseScore 2 com `<tick>`/`<track>` e MuseScore 3+ com `<voice>`), durações, quiálteras, ligaduras, acordes, pausas, separação em vozes, repetições e final, introdução (`*`), tonalidade, letra, correções da letra, sincronia, compassos, saída JSON e compatibilidade com o leitor Rust.
- **Fora do escopo:** como o app toca (07, 08), como o karaokê é exibido (09), como as partituras são desenhadas (10), importação e persistência (12).
- **Método:** revisão estática com o caminho do dado traçado em `arquivo:linha`, mais os testes já rodados em `evidencias/`. Não executei nenhuma conversão.
- **Dados usados:** só as fixtures fictícias do repositório e exemplos fictícios descritos em texto. Nenhuma partitura real foi aberta.

## Resumo executivo

- **Veredito:** Aceite com condições
- **Achados P0:** 0 | **P1:** 1 | **P2:** 4 | **P3:** 4
- **Riscos não verificados:** 4 (MSCX-001, MSCX-006, MSCX-007 e MSCX-009 dependem de arquivos reais ou de execução)
- **Bloqueadores de publicação, se houver:** nenhum no app. Antes de regenerar o hinário, convém conferir MSCX-001 nos `.mscx` de origem.

O conversor é cuidadoso: avisa o que não interpreta, recusa o que tem erro de forma (correções), e 126 testes passam (`evidencias/cargo-mscx2json.txt:1`). Os defeitos estão em formatos ou combinações que os testes não cobrem: quiálteras no formato do MuseScore 2, final descartado, correção sobre sílaba duplicada e uníssono que se divide.

## Achados

### [P1] Quiálteras no formato MuseScore 2 encurtam todas as notas seguintes do compasso

- **ID:** MSCX-001
- **Status:** Provável
- **Confiança:** Média. O caminho do código é certo. O que falta confirmar é o formato: pelo que conheço do MuseScore 2, ele declara `<Tuplet id="N">` no compasso, cada acorde aponta para ela com `<Tuplet>N</Tuplet>`, e não há `<endTuplet/>`. Não abri um `.mscx` real para conferir.
- **Evidência:** `tools/mscx2json/src/main.rs:282-293`. `"Tuplet"` empilha `normal/real` em `est.tuplos` e só desempilha se a `<Tuplet>` tiver `Chord`/`Rest` dentro (formato aninhado). `main.rs:322-324`: o outro jeito de desempilhar é `<endTuplet/>`. `main.rs:326` e `334`: toda duração seguinte é multiplicada por `est.tuplos.iter().product()`. `main.rs:1255-1257`: o código já conta com `Tuplet` solto no compasso (MuseScore 2), mas o teste `tercina_estilo_marcador_e_aninhado` (`main.rs:1948-1970`) só usa o formato do MuseScore 3 e o aninhado. Os `.mscx` do hinário são `version="2.06"` (`tools/mscx2json/README.md`, seção Ligaduras).
- **Pré-condições:** `.mscx` do MuseScore 2 com uma quiáltera (tercina) no meio do compasso.
- **Passos:** 1. Compasso 4/4 fictício: tercina de colcheias (`<Tuplet id="1">` com 2/3, três `<Chord>` com `<Tuplet>1</Tuplet>`), depois uma semínima e uma mínima. 2. Converter. 3. Olhar as notas da voz.
- **Esperado:** tercina de 0 a 1, semínima de 1 a 2, mínima de 2 a 4.
- **Observado:** a verificar no arquivo real. Pelo código, a semínima sai com 0,667 e a mínima com 1,333: o compasso fica com buraco no fim e as notas desalinham com as outras vozes. Duas quiálteras no mesmo compasso multiplicam o fator. O compasso seguinte volta ao lugar certo, porque `Estado` é recriado a cada compasso e voz (`main.rs:1273-1285`).
- **Impacto:** erro de ritmo audível e karaokê fora de tempo nos compassos com quiáltera, sem nenhum aviso. Atinge só os hinos que têm quiálteras.
- **Recomendação:** no formato MuseScore 2, aplicar o fator só ao acorde que tem `<Tuplet>N</Tuplet>`, procurando a declaração pelo `id`, em vez de empilhar o fator até o fim do compasso.
- **Regressão sugerida:** fixture MS2 fictícia (tercina + semínima + mínima, com `<tick>`/`<track>`) que confere `[(0,⅓),(⅓,⅓),(⅔,⅓),(1,1),(2,2)]`. Antes de corrigir, procurar `<Tuplet>` dentro de `<Chord>` nos `.mscx` de origem para medir o alcance.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 06 (estrutura musical).

### [P2] Quando o final é descartado, o hino perde a 2ª casa e o trecho final

- **ID:** MSCX-002
- **Status:** Confirmado
- **Confiança:** Alta. Um teste existente prova o comportamento, e ele passa.
- **Evidência:** `main.rs:1338-1352`: com o plano reconhecido, `vozes` recebe só `selecionar(…, &p.normal)`, que vai do começo ao fim da 1ª casa. `main.rs:1384-1398`: se o final tem outro número de vozes, `final_ok = false` e o final some. `main.rs:1423`: `passada_final` fica `None`. Nada devolve o resto da partitura. O teste `final_descartado_nao_deixa_compassos_do_final` (`main.rs:3672-3711`) confere `compassos.normal == [(0,0),(4,1),(8,2)]` numa partitura de 6 compassos: os compassos 4 a 6 não tocam em fluxo nenhum.
- **Pré-condições:** hino com o padrão de final reconhecido em que a passada do final tem mais notas simultâneas numa pauta (um acorde a mais só no final, numa pauta cujo nome não tem " e ").
- **Passos:** 1. Rodar o teste citado, ou converter uma fixture equivalente. 2. Comparar a duração de `vozes` com a da partitura.
- **Esperado:** sem o final separado, o hino continua inteiro: a partitura lida uma vez, em ordem, como nas estruturas não reconhecidas (`main.rs:1419-1421`). Ou então a conversão falha.
- **Observado:** sai só a passada normal. A 2ª casa e o trecho final somem, com o aviso "o final foi descartado". A letra pode ficar com o bloco `Final.`, porque `separar_o_final` roda antes (`main.rs:1301-1307`), sem nenhuma nota que o toque.
- **Impacto:** o fim do hino deixa de existir no app, e o aviso só aparece no terminal de quem converte.
- **Recomendação:** quando o final é descartado, gerar `vozes` com a leitura única e em ordem (o caminho sem plano), e não só com a passada normal.
- **Regressão sugerida:** mudar o teste citado para exigir que `vozes` cubra os 6 compassos (ou que a conversão falhe), e que a letra não tenha `Final.` sem `final`.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 06, 09 (bloco `Final.` sem passada).

### [P2] `trocar` no arquivo de correções duplica a sílaba quando ela também está em outra camada

- **ID:** MSCX-003
- **Status:** Provável (traçado no código, não executado)
- **Confiança:** Alta. O caminho é determinístico.
- **Evidência:** `correcoes.rs:169-191`: `sequencia` tira da busca a cópia da sílaba vinda de outra camada (mesmo `t`, outra `voz`, mesmo texto) e guarda só a de menor `voz`. `correcoes.rs:234-237`: `Trocar` muda o texto só dessa sílaba, e a cópia continua com o texto antigo. `main.rs:829-836`: `montar_letra` só descarta a cópia se o texto for **igual** ao da sílaba anterior. Depois da troca ele é diferente, então as duas entram. O único teste com cópia em outra camada usa `juntar`, que não muda o texto (`correcoes.rs:568-576`).
- **Pré-condições:** a mesma sílaba escrita em duas camadas da pauta da letra (o código já trata esse caso como comum), e uma correção `trocar` sobre ela.
- **Passos:** 1. Sílabas fictícias: `"bta"` em `t=0`, voz 0, e a mesma `"bta"` em `t=0`, voz 1. 2. Correção `{ "estrofe": 1, "trocar": "bta", "por": "beta" }`. 3. Montar a letra.
- **Esperado:** `"1. beta"`.
- **Observado:** pelo código, `"1. beta bta"`, com o aviso "correção aplicada".
- **Impacto:** a correção piora a letra em vez de consertá-la e diz que deu certo. Isso fere a regra "o texto nunca muda sem estar listado" (`docs/correcoes-da-letra.md:8`). O karaokê também ganha um trecho a mais.
- **Recomendação:** em `aplicar`, levar `Trocar` (e `Juntar`/`Separar`, por coerência) também às cópias que `sequencia` descartou: mesmo `t`, mesma estrofe, mesmo texto original.
- **Regressão sugerida:** `a_copia_da_mesma_silaba_em_outra_camada_nao_atrapalha_a_busca` repetido com `Acao::Trocar`, exigindo `["1. beta"]`.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 09.

### [P2] O contrato entre o conversor e o leitor Rust é testado com um JSON antigo, e as fixtures `.mscx` não são usadas

- **ID:** MSCX-004
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `src-tauri/src/hinario.rs:840-850` (`saida_do_conversor_mscx2json_e_aceita`) lê `tools/mscx2json/tests/fixtures/hinario.json` e diz no comentário que ele foi "Gerada por tools/mscx2json". O arquivo não tem `armadura`, `modo`, `tonalidade`, `compassos`, `sincronia`, `final` nem `introducao`. Para `hino-1.mscx`, a saída de hoje teria pelo menos `armadura`, `modo`, `tonalidade` e `compassos` (`main.rs:1659-1693`). `git log` mostra o arquivo alterado pela última vez em `1df268f`, um dos primeiros commits do conversor. Nenhum teste ou script lê `hino-1.mscx`, `hino-2.mscx` ou `coro-1.mscx` (este último é um arquivo de 2 bytes, `x`, e só o nome é testado em `main.rs:3517`, com caminho fictício). O CI roda os dois `cargo test` em separado (`.github/workflows/ci.yml:60` e `100`).
- **Pré-condições:** nenhuma.
- **Passos:** 1. Comparar `tests/fixtures/hinario.json` com o que `para_json` gera hoje. 2. Procurar quem lê as fixtures `.mscx`.
- **Esperado:** um teste que converte as fixtures `.mscx` e passa a saída ao leitor Rust, ou um JSON de referência regenerado e conferido.
- **Observado:** os campos novos (sincronia, compassos, final, introdução, tonalidade) nunca passam do conversor ao leitor em teste nenhum. Pela leitura dos tipos, hoje eles casam (`Nota(f32,f32,u8)`, `Trecho(f32,u32,u32)`, `InicioDeCompasso(f32,u32)`, `hinario.rs:64,96,143`, sem `deny_unknown_fields`), mas nada impede que se desencontrem.
- **Impacto:** se um dos lados mudar e o outro não, o hinário inteiro pode ser recusado na importação, ou um campo pode sumir sem aviso, e o CI continua verde.
- **Recomendação:** regenerar `tests/fixtures/hinario.json` a partir das fixtures `.mscx` (incluindo uma com letra, final e `*`) e manter no conversor um teste que compara a saída com esse arquivo. Assim, o teste do `src-tauri` passa a valer pelo contrato.
- **Regressão sugerida:** teste do conversor `fixtures_geram_o_hinario_de_referencia`, mais o `saida_do_conversor_mscx2json_e_aceita` já existente sobre o arquivo regenerado.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 12 (leitor), 19 (automação).

### [P2] Separação por altura: uníssono que se divide reataca a nota longa, e a voz em pausa recebe a nota da outra

- **ID:** MSCX-005
- **Status:** Provável (traçado no código, não executado)
- **Confiança:** Alta para o comportamento do código. Média para o quanto se ouve, que depende do sintetizador.
- **Evidência:** `main.rs:426-427`: a cada trecho, as notas ativas são ordenadas por altura e `dedup_by_key(midi)` fica com **uma** das notas de mesma altura (a de menor índice). `main.rs:446`: com menos notas que vozes, a voz `r` recebe `ativos[min(r, n-1)]`. `main.rs:449-458`: a nota só continua se o **id de origem** for o mesmo do trecho anterior. Caso fictício: camada 1 com Mi4 (semínima) e depois Fá4; camada 2 com Mi4 (mínima). No trecho 0–1, as duas vozes ficam com o id da camada 1. No trecho 1–2, a voz 2 passa ao id da camada 2, e sai uma nota nova em `t=1`. A mínima do contralto vira duas semínimas. O mesmo mecanismo põe a nota de uma voz na outra quando esta pausa: o teste `musescore_2_vozes_soltas_com_tick_e_track` (`main.rs:2057-2058`) aceita isso na 3ª voz. O README documenta o uníssono ("Quando só uma nota soa, ela é repetida nas demais vozes"), mas não o reataque.
- **Pré-condições:** pauta com duas vozes em camadas, começando em uníssono com durações diferentes, ou uma voz em pausa enquanto a outra canta.
- **Passos:** 1. Montar a fixture acima. 2. Converter e olhar as notas da voz 2.
- **Esperado:** voz 2 com `[(0,2,64)]`.
- **Observado:** pelo código, `[(0,1,64),(1,1,64)]`. Na pausa, a voz que pausa toca a nota da outra.
- **Impacto:** quem treina o próprio naipe (solo ou mudo) ouve ataques que não estão na partitura e notas que a voz não canta. É um erro musical localizado.
- **Recomendação:** antes de deduplicar por altura, preferir o id que a voz já tocava no trecho anterior, para a nota sustentada continuar sendo uma só.
- **Regressão sugerida:** fixture fictícia em uníssono que se divide (acima), exigindo a mínima inteira na voz 2.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 03 (treino por naipe), 06.

### [P3] Casas de volta do MuseScore 3 ou posterior não são reconhecidas: o final só sai de arquivos do MuseScore 2

- **ID:** MSCX-006
- **Status:** Provável
- **Confiança:** Média. O formato do MuseScore 3 é de memória: `<Spanner type="Volta">` sem `id`, fechado por `<Spanner type="Volta"><prev>…`, sem `<endSpanner>`.
- **Evidência:** `main.rs:1072-1085`: a volta é lida por `<Volta id>` e fechada por `<endSpanner id>`. Sem `id`, `f1`/`f2` ficam `None`, e `plano_passadas` devolve `None` (`main.rs:1109`). Todos os testes de final usam a forma do MuseScore 2 (`main.rs:2560`, `3016`, `3286`, `3682`). O README diz que o conversor "entende … a estrutura do MuseScore 3 (`<voice>`)" sem fazer essa ressalva.
- **Pré-condições:** hino com final salvo no MuseScore 3 ou 4.
- **Passos:** 1. Fixture fictícia MS3 com repetição e 1ª/2ª casas como `Spanner`. 2. Converter.
- **Esperado:** final reconhecido, ou limitação documentada.
- **Observado:** a verificar. Pelo código, não há final e aparece o aviso "estrutura não reconhecida". O hino é lido uma vez, em ordem, com a 1ª e a 2ª casa em sequência.
- **Impacto:** um hinário novo vindo de MS3/MS4 perde a passada do final. O aviso existe, então não há erro silencioso.
- **Recomendação:** documentar no README e no `FORMATO.md` que o final só é reconhecido no formato do MuseScore 2, até haver suporte ao `Spanner` de volta.
- **Regressão sugerida:** quando houver suporte, fixture MS3 com `Spanner type="Volta"` que gera as duas passadas.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 22 (documentação).

### [P3] A saída não é validada: valor não finito vira `null`, que faz o leitor recusar o hinário inteiro

- **ID:** MSCX-007
- **Status:** Provável
- **Confiança:** Média. O caminho é certo, mas só se alcança com um arquivo malformado.
- **Evidência:** `main.rs:296` (`*t = v / est.divisao`, sem conferir `<Division>0</Division>`), `main.rs:283-285` (`normal / real`, sem conferir `actualNotes` = 0) e `main.rs:341` (`pitch` lido como `u8`, então aceita 128 a 255, fora do MIDI). `main.rs:1711`: `json!([arredondar(inicio), …])`, e o `serde_json` grava `f64` infinito ou NaN como `null`. No leitor, `Nota(f32,f32,u8)` com `null` dá `json_invalido` e o hinário inteiro é recusado (`hinario.rs:176-177`).
- **Pré-condições:** um `.mscx` malformado entre centenas de arquivos.
- **Passos:** 1. Fixture fictícia com `<Division>0</Division>` e um `<tick>`. 2. Converter e importar no app.
- **Esperado:** a conversão falha nesse arquivo, dizendo o motivo.
- **Observado:** a verificar. Pelo código, o JSON sai com `null` nas notas, e o erro só aparece na importação, sem dizer qual hino.
- **Impacto:** baixo (entrada malformada), mas o erro aparece longe da causa.
- **Recomendação:** antes de gravar, conferir que todo tempo e duração são finitos e não negativos e que todo MIDI está entre 0 e 127, e falhar citando o arquivo.
- **Regressão sugerida:** testes com `Division` 0, `actualNotes` 0 e `pitch` 200, todos dando `Err`.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 12.

### [P3] `FORMATO.md` diverge do leitor: estrofe 0, `armadura` e `modo`

- **ID:** MSCX-008
- **Status:** Confirmado
- **Confiança:** Alta
- **Evidência:** `docs/FORMATO.md:165` diz que a leitura descarta a sincronia com "estrofe 0". Mas o conversor gera a estrofe 0 para o coro e o final (`main.rs:949-953`), o próprio `FORMATO.md:151,156` diz isso, e o leitor aceita (`hinario.rs:561-572`, `sincronia_com_o_coro_na_estrofe_0_e_aceita`). `FORMATO.md:14-15` traz `armadura` e `modo` como campos do formato. O `struct Hino` do leitor não os tem (`hinario.rs:25-59`), então o Rust os descarta em silêncio e eles não chegam à interface (que hoje só usa `tonalidade`, `src/routes/hino/[numero]/+page.svelte:51`).
- **Pré-condições:** nenhuma.
- **Passos:** ler os trechos citados.
- **Esperado:** o documento descreve o que o leitor faz.
- **Observado:** os dois pontos divergem.
- **Impacto:** quem edita o JSON à mão ou escreve outro conversor segue a regra errada. Uma função futura que use `armadura` vai achar o campo vazio sem entender por quê.
- **Recomendação:** corrigir `FORMATO.md:165` (tirar "estrofe 0") e marcar `armadura`/`modo` como "gerados pelo conversor, ainda não lidos pelo app".
- **Regressão sugerida:** nenhuma de código.
- **Responsável sugerido:** documentação. Apoio: 22, 09.

### [P3] Ligadura do MuseScore 2: cada fim de spanner varre o documento inteiro

- **ID:** MSCX-009
- **Status:** Risco a verificar
- **Confiança:** Média. A complexidade é certa, mas não medi o tempo.
- **Evidência:** `main.rs:165-171`: `abre_ligadura_com_id` percorre `nota.document().descendants()` a cada `<endSpanner>` dentro de nota (`main.rs:182-184`), o que dá O(fins × nós). Também são quadráticos `ultimo_instante_com_estrofes_juntas` (`main.rs:656-670`) e a contagem de respirações por sílaba (`main.rs:798`, `854`).
- **Pré-condições:** arquivo grande (partitura longa ou com muitas ligaduras).
- **Passos:** medir a conversão de uma fixture sintética grande, gerada por script com dados fictícios.
- **Esperado:** tempo linear no tamanho.
- **Observado:** a verificar.
- **Impacto:** baixo para hinos de 4 vozes. Só pesa em arquivos grandes.
- **Recomendação:** juntar uma vez os `id` de `<Tie>` dentro de `<Note>` num `HashSet` antes de percorrer as pautas.
- **Regressão sugerida:** teste de fumaça com um `.mscx` sintético grande e tempo limite folgado.
- **Responsável sugerido:** mantenedor do conversor. Apoio: 17.

## Respostas às perguntas do perfil

- **O JSON gerado satisfaz o leitor Rust?** Pela leitura dos tipos, sim: as notas, a sincronia, os compassos, o final e a introdução casam com `hinario.rs`, e as vozes do final e da introdução saem com os mesmos nomes e na mesma ordem (`main.rs:1384-1390`, `nomes_satb` em `main.rs:1017-1034`). `armadura` e `modo` são ignorados pelo leitor (MSCX-008). Há duas ressalvas: nenhum teste prova esse contrato com a saída atual (MSCX-004), e um valor não finito vira `null` e derruba a importação inteira (MSCX-007).
- **As transformações musicais são explícitas e testáveis?** Na maioria, sim. Cada desvio gera um aviso (estrutura não reconhecida, notas do meio omitidas, final descartado, coro ou final separado, refrão com estrofe trocada, introdução, tonalidade assumida, correções aplicadas ou não), e há 126 testes. As exceções: a quiáltera do MS2 (MSCX-001) e o reataque no uníssono (MSCX-005) mudam o ritmo sem aviso, e o final descartado (MSCX-002) avisa, mas corta conteúdo.

## Tabela de elementos MuseScore

| Elemento | Situação | Onde | Fixture mínima (fictícia) |
|---|---|---|---|
| `Chord`/`Note`/`pitch`, `durationType`, `dots` | Suportado | `main.rs:119-143`, `330-368` | já existe: `pontuada_pausa_e_segundo_compasso` |
| `Rest`, inclusive `measure` com `<duration>` | Suportado (a pausa não vira evento, só avança o tempo) | `main.rs:325-329`, `137-139` | já existe |
| Anacruse (`Measure len`) | Suportado | `main.rs:1248-1251` | já existe: `anacruse_com_len` |
| `TimeSig` | Suportado (por compasso, em cada pauta) | `main.rs:1243-1247` | já existe |
| `Tuplet` MS3 (marcador + `endTuplet`) e aninhado | Suportado | `main.rs:282-293`, `322` | já existe |
| `Tuplet` MS2 (`id` + referência no acorde) | **Parcial / provável erro** | MSCX-001 | a criar |
| Ligadura MS2 (`Tie id` / `endSpanner`) e MS3 (`Spanner type="Tie"`) | Suportado | `main.rs:153-188`, `375-388` | já existem |
| Acordes de várias notas, várias camadas e pautas | Suportado por altura, com aviso quando sobram notas | `main.rs:396-464` | a criar: uníssono que se divide (MSCX-005) |
| Apojaturas (`grace*`, `acciaccatura`, `appoggiatura`) | Ignoradas, como documentado | `main.rs:145-151` | já existe |
| `Note/play=0` | Ignorada | `main.rs:338` | a criar (trivial) |
| `Tempo` | Só o primeiro; mudanças de andamento são ignoradas | `main.rs:277-281` | a criar: dois `Tempo` |
| `KeySig` | Só o primeiro; modulações são ignoradas (documentado) | `main.rs:1535-1564` | já existe |
| Repetição + 1ª/2ª casa (MS2) + final | Suportado num único padrão | `main.rs:1103-1122` | já existe |
| Casas de volta MS3+ (`Spanner type="Volta"`) | Não reconhecidas (aviso) | MSCX-006 | a criar |
| Outras repetições, `Jump` (D.C., D.S., coda) | Rejeitados: leitura única, em ordem, com aviso | `main.rs:1413-1422` | já existe |
| `Marker` (segno, coda, fine) sozinho | Ignorado sem aviso (sem `Jump` não muda nada) | `main.rs:1416` | — |
| `*` em `StaffText` ou `Harmony` (introdução) | Suportado | `main.rs:306-321`, `1446-1458` | já existem |
| `Breath` (quebra de verso) | Suportado | `main.rs:299-304`, `784-909` | já existem |
| `Lyrics` (`no`, `syllabic`, elisão `sym`) | Suportado, só da primeira pauta com letra | `main.rs:345-359`, `966-982` | já existem |
| Dinâmica, articulação, fermata, ligadura de expressão | Ignoradas (documentado para dinâmica) | — | — |
| `.mscz` compactado | Rejeitado (precisa exportar `.mscx`) | README | — |
| Arquivo `coro-N.mscx` | Ignorado, com aviso, pelo nome | `main.rs:1735-1737`, `1793-1799` | já existe |
| XML inválido, sem `<Score>`, sem notas | Erro com o nome do arquivo, sem panic | `main.rs:1180-1184`, `1479-1481` | já existe |

## Testes e verificações

| ID | Procedimento | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| T-01 | `cargo test` do conversor (rodada única do coordenador) | `2260eac`, desktop | Passou (126) | `evidencias/cargo-mscx2json.txt:1` |
| T-02 | `cargo test --lib` do `src-tauri`, inclusive `saida_do_conversor_mscx2json_e_aceita` | `2260eac`, desktop | Passou (106, 4 ignorados) | `evidencias/cargo-app.txt` |
| T-03 | Traçar o caminho de quiálteras, ligaduras, vozes, repetições, `*`, letra e correções | leitura | Feito | achados acima |
| T-04 | Comparar as fixtures com a saída atual e ver quem as usa | leitura e `git log` | Falhou (fixture desatualizada e `.mscx` sem uso) | MSCX-004 |
| T-05 | Panics em entrada ruim (`unwrap`, índices, fatias de texto) | leitura | Nenhum panic encontrado: índices protegidos, `&texto[1..]` só depois de um `'I'` ASCII (`main.rs:592`), `estrofe - 1` com `estrofe ≥ 1` garantido (`correcoes.rs:80,199`), `roxmltree` sem DTD por padrão | — |

## Testes não executados

- Não rodei `cargo test` nem o conversor: o briefing proíbe builds, e `cargo test` compila. Os resultados vêm de `evidencias/`. Os cenários de MSCX-001, 003, 005, 006 e 007 foram traçados no código, não executados.
- Não abri nenhum `.mscx` real (fora do worktree e com direitos de terceiros). Por isso o formato da quiáltera do MS2 (MSCX-001) e o da volta do MS3 (MSCX-006) ficam a confirmar.
- Não medi o desempenho com arquivo grande (MSCX-009).
- Nada aqui depende de Android: o conversor roda no computador de quem converte.

## Riscos a verificar

- Formato das quiálteras nos `.mscx` de origem (MSCX-001): procurar `<Tuplet>` dentro de `<Chord>`. Persona 11, com o responsável.
- Quantos hinos de origem têm a mesma sílaba em duas camadas e uma correção `trocar` (MSCX-003): conferir o arquivo de correções local do responsável.
- Ataques extras por uníssono que se divide (MSCX-005) no hinário real: comparar as vozes geradas com a partitura em alguns hinos. Personas 06 e 03.

## Plano de regressão

1. Fixture MS2 com tercina no meio do compasso (MSCX-001).
2. Final descartado: o hino continua inteiro e a letra fica sem `Final.` órfão (MSCX-002).
3. `trocar` com cópia da sílaba em outra camada (MSCX-003).
4. Fixtures `.mscx` → `hinario.json` de referência, comparado pelo conversor e lido pelo `src-tauri` (MSCX-004).
5. Uníssono que se divide, com a mínima inteira na voz 2 (MSCX-005).
6. Entradas degeneradas (`Division` 0, `actualNotes` 0, `pitch` 200) dão `Err` (MSCX-007).

## Encaminhamentos e decisão

- **Outras personas a envolver:** 06 (MSCX-001, 002, 005), 09 (MSCX-002 bloco `Final.`, MSCX-003, MSCX-008), 12 (MSCX-004, 007), 19 (MSCX-004), 03 (MSCX-005), 22 (MSCX-006, 008), 17 (MSCX-009).
- **Pendências do responsável:** confirmar o formato das quiálteras nos `.mscx` de origem antes da próxima geração do hinário.
- **Recomendação de aceite:** aceite com condições. O conversor é sólido e transparente nos avisos. Tratar MSCX-001 a 004 antes de regenerar o hinário.

## Veredito da persona

Aceite com condições: 0 P0, 1 P1, 4 P2, 4 P3. Não há panic em entrada inválida. A saída casa com o leitor Rust pela leitura dos tipos, mas sem teste que o garanta.

## Para o coordenador (00)

**As 5 mais importantes**
1. MSCX-001 (P1): quiálteras no formato do MuseScore 2, o formato do hinário, podem encurtar o resto do compasso sem aviso.
2. MSCX-002 (P2, confirmado por teste existente): final descartado corta a 2ª casa e o trecho final do hino.
3. MSCX-004 (P2): o contrato conversor → leitor é testado com um JSON congelado desde o começo do conversor, e as fixtures `.mscx` não são usadas.
4. MSCX-003 (P2): `trocar` sobre sílaba duplicada em outra camada piora a letra e diz que aplicou.
5. MSCX-005 (P2): uníssono que se divide gera ataque extra na voz que sustenta a nota.

**Possível duplicação**
- MSCX-005 com a persona 06 (estrutura musical) e a 03 (treino por naipe), se elas olharem as vozes geradas.
- MSCX-004 com a persona 19 (lacunas de automação) e a 12 (leitor).
- MSCX-008 com a persona 22 (documentação) e a 09 (karaokê, estrofe 0).
- O bloco `Final.` sem passada (dentro de MSCX-002) com a persona 09.

**Tratar primeiro:** MSCX-001 (confirmar nos `.mscx` de origem e corrigir), depois MSCX-002 e MSCX-004. Os três afetam diretamente o conteúdo que o app toca e a confiança na próxima geração do hinário.
