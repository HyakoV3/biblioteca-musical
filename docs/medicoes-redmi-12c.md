# Medições no Redmi 12C (antes e depois das PRs de desempenho)

O que medir, como e onde guardar os números do trabalho de "app leve em celular modesto" (aparelho de referência: **Redmi 12C**, Helio G85, 3 a 4 GB de RAM, eMMC, Android 12 com MIUI 13). Nada foi medido em aparelho ainda: os ganhos citados nas PRs são estimativas até esta tabela ser preenchida.

## O que já entrou (a medir contra a linha de base)

| Item | PR | O que muda | Cenário |
|---|---|---|---|
| LEVE-03 | #475 (mesclada) | o contexto de áudio é suspenso ao parar o hino e o metrônomo | E |
| LEVE-02 | #476 (mesclada) | hinário em `$state.raw` (sem proxies por objeto lido) | A, B |
| LEVE-01a | #477 (mesclada) | sons gravados carregam só as notas do hino por voz e soltam o que a voz deixou | C |
| LEVE-07a | #478 (mesclada) | `content-visibility: auto` nas linhas da lista | B |
| LEVE-05a | #486 (mesclada, desde a rc33) | só o idioma escolhido carrega na abertura; os outros, sob demanda | A |
| LEVE-05b | #493 (mesclada, desde a rc34) | smplr e fflate sob demanda (fora do pacote inicial) | A, C |
| LEVE-08 | #615 (mesclada, desde a rc41); virou 4 níveis na I-69 (mesclada, #656 e #659, na 0.3.45 a 0.3.47) | **qualidade do som** (antes, o "modo leve", desligado por padrão): Levíssimo 16 kHz sem gravados, **Leve 24 kHz e 2 vozes gravadas (novo padrão)**, Médio 32 kHz e 3 vozes, Alto na taxa do aparelho e sem limite. Ajustes sugere o Levíssimo com até 2 GB. **Medir os 4 níveis contra o Alto no mesmo APK antes de dar o Leve como padrão por validado** (hoje o padrão é palpite, sem medição); o limite de vozes é alavanca de memória/decodificação (cenário C), não de CPU | C, D, E |
| LEVE-13 e 13b | #616 e #624 (mescladas, rc41 e rc42) | o Diagnóstico de som mede a memória (não muda o desempenho; ajuda a anotar) | — |
| I-45 | #625 (mesclada, desde a rc42) | as partituras do exemplo vão comprimidas na biblioteca nativa (APK menor; cada abertura de partitura do exemplo descomprime um SVG) | — (anotar o tamanho do APK) |

**A linha de base é o APK do rc31 (0.3.31)**, que ainda não tem nenhuma delas (o pré-lançamento mais novo, em 2026-12-08, é a `v0.3.42-rc42`, que tem todas). O APK "depois" só vale se for cortado de um commit da `main` que já tenha todas as linhas acima; **em cada linha de resultado, anotar o commit do APK**, para saber quais PRs ele contém (o APK sai de um commit, não de uma lista).

## Antes de medir

- Sempre um APK **tipo release** (o de depuração tem ~270 MB e distorce; ver `apk-de-teste.md`): o de release de verdade para as medidas por `adb`, e a variante com `devtools` (ver abaixo) para o que precisa do inspetor.
- Anotar: RAM (3 ou 4 GB; **o Diagnóstico de som agora traz a RAM** (LEVE-13, PR #616): faixa da RAM total, RAM livre no pior momento da música, memória do app e avisos de pressão, então não precisa anotar à mão, só conferir; o PSS do app subconta, porque a WebView roda em outro processo; a queda da RAM livre do começo do teste ao pior momento da música pega a WebView, mas também o resto do aparelho), versão da MIUI/HyperOS, versão do WebView (aparece no relatório do Diagnóstico de som), os dados instalados (hinário completo, tons de partitura, pacote de sons), a versão e o commit do APK.
- **MIUI:** a economia de bateria da Xiaomi costuma matar serviços em segundo plano. Se o som parar com a tela apagada, primeiro pôr o app em "Sem restrições" na economia de bateria, antes de supor bug do app.
- O pacote do app é `app.bibliotecamusical`.

## Ferramentas

**Funcionam com o APK de release (só `adb`):**

- **Memória do app:** `adb shell dumpsys meminfo app.bibliotecamusical`.
- **Memória do renderizador (outro processo):** todo WebView aparece como `...webview:sandboxed_process0:...`, e o Chrome ou outro app com WebView também casa, então primeiro **feche os outros apps com WebView** e ache o PID ligado ao app: `adb shell pidof app.bibliotecamusical` e `adb shell ps -A | grep -i sandboxed` (ou `adb shell dumpsys activity processes | grep -i -A3 bibliotecamusical`); confira o PID olhando se o `dumpsys meminfo <pid>` muda ao abrir e fechar o app. Depois, `adb shell dumpsys meminfo <pid>`.
- **CPU do renderizador:** `adb shell top -H -p <pid-do-renderizador>` (sem o `-p` o `top -H` lista as threads de todo o sistema).
- **Trilhas de áudio ativas:** `adb shell dumpsys media.audio_flinger`.
- **Bateria e temperatura:** o `batterystats` só acumula consumo com o aparelho **na bateria**; com o cabo do adb ele está carregando e o consumo e a temperatura saem distorcidos. Use `adb` por Wi-Fi (`adb pair` e `adb connect`, com o cabo solto), ou simule: `adb shell dumpsys battery unplug`, medir, e `adb shell dumpsys battery reset` ao final. Antes, `adb shell dumpsys batterystats --reset`; depois, `adb shell dumpsys batterystats --charged app.bibliotecamusical` e `adb shell dumpsys battery`.

**Precisam do inspetor do WebView (`chrome://inspect`: Performance para tarefas longas, painel WebAudio para a render capacity, `performance.now()` no console):** o `tauri` do app não tem a feature `devtools` (`src-tauri/Cargo.toml`) e nada liga a depuração remota do WebView, então o APK de release **provavelmente não aparece** no `chrome://inspect`. Para os cenários A, B e D, gere um build "tipo release inspecionável" **com a feature `devtools` e usado nas duas pontas da comparação** (o do commit da linha de base e o do commit "depois"), de modo que a feature não vire diferença entre eles. Esse build é só de medição e não é publicado. Sem ele, ficam só as medidas por `adb` acima.

## Cenários

20 repetições quando der; registrar p50 e p95.

| # | Cenário | O que medir |
|---|---|---|
| A | Abrir o app frio até a lista, com o hinário completo | Tempo até a lista; maior tarefa longa |
| B | Abrir um hino e voltar à lista, 20× | Tarefas longas na volta (p95 abaixo de 100 ms); tendência do heap; a rolagem volta ao mesmo hino |
| C | Órgão gravado nas 4 vozes, tocar, depois 5 trocas de instrumento | Memória do renderizador a cada troca; o timbre segue igual ao de antes; trocar o tom com o hino pausado ainda toca |
| D | Hino longo sintetizado com vibrato: "tudo", 5 saltos na barra, mudar o andamento na pausa | Tempo até o som (`performance.now()` em volta de `tocar`); render capacity; estalos |
| E | Tocar um hino e o metrônomo, parar tudo; 10 min na lista e 10 min com a tela apagada; depois "Tocar" pela notificação do metrônomo | Trilhas no `audio_flinger`; CPU do renderizador; bateria; o "Tocar" da notificação volta a soar sem tocar na tela |
| G | **Lista de gravações com muitas gravações (I-39)**: semear 1000 e 5000 registros sintéticos (receita abaixo), abrir a aba Gravador a frio, digitar uma busca, trocar o filtro, "Mostrar mais (20)" 5× e "Selecionar as filtradas" + "Apagar" | Tempo de `listarTodas` (orçamento: 1000 em < 200 ms, 5000 em < 1 s); filtrar e ordenar 5000 (< 30 ms por mudança); memória do renderizador com 5000 (o `$state.raw` e a chave de busca única existem por isto); apagar 300 de uma vez (uma transação) |
| F | Instalar as partituras de um tom | Pico de memória do renderizador (`dumpsys` a cada 1 s); a tela responde? |

**Receita do cenário G (build com `devtools`, no console do `chrome://inspect`):** o banco é `bm-gravacoes` (versão 2), com as lojas `meta` e `blobs`. Os registros sintéticos levam só o `meta` (o áudio de verdade não importa para a lista; "Ouvir" mostrará "não foi possível abrir", e é esperado). Para semear `N` (troque o `5000`) e depois limpar, rode:

```js
const N = 5000, agora = Date.now();
const db = await new Promise((ok, no) => { const r = indexedDB.open("bm-gravacoes"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
await new Promise((ok, no) => {
  const t = db.transaction("meta", "readwrite"), l = t.objectStore("meta");
  for (let i = 0; i < N; i++) l.put({ id: `sint-${i}`, criadaEm: agora - i * 3_600_000, segundos: 30, tipo: "audio/ogg", bytes: 380_000, ...(i % 7 === 0 ? { favorita: true } : {}) });
  t.oncomplete = ok; t.onerror = () => no(t.error);
});
// medir a leitura: performance.now() em volta de await gravacoes.listarTodas() não é acessível do console; use a aba Performance e recarregue a página.
// limpar: apaga só os sintéticos
await new Promise((ok) => { const t = db.transaction("meta", "readwrite"), l = t.objectStore("meta"); l.openCursor().onsuccess = (e) => { const c = e.target.result; if (!c) return; if (String(c.key).startsWith("sint-")) c.delete(); c.continue(); }; t.oncomplete = ok; });
```

Sem o inspetor, dá para sentir o cenário (a lista abre sem travar, a busca acompanha a digitação) e medir só a memória por `adb` (`dumpsys meminfo`) com 1000 e 5000 registros semeados por esse mesmo script num build de depuração. Linha de base: **0.3.36**; as PRs da I-39 entram a partir do rc seguinte.

Para a qualidade do som (I-69), repita C, D e E em cada um dos 4 níveis e compare com o Alto; só então o Leve como padrão para todos passa a validado. O cenário D decide se vale agendar as vozes sintetizadas em janelas (LEVE-04): só se o tempo até o som passar de ~300 ms ou houver estalo. O cenário F decide o LEVE-06 (download das partituras no Rust).

## Resultados

Uma linha por medição. Copiar a tabela para cada aparelho.

| Data | Aparelho / RAM / WebView | APK (versão, commit) | Cenário | p50 | p95 | Observações |
|---|---|---|---|---|---|---|
| | | | | | | |
