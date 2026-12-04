# Medições no Redmi 12C (antes e depois das PRs de desempenho)

O que medir, como e onde guardar os números do trabalho de "app leve em celular modesto" (aparelho de referência: **Redmi 12C**, Helio G85, 3 a 4 GB de RAM, eMMC, Android 12 com MIUI 13). Nada foi medido em aparelho ainda: os ganhos citados nas PRs são estimativas até esta tabela ser preenchida.

## O que já entrou (a medir contra a linha de base)

| Item | PR | O que muda | Cenário |
|---|---|---|---|
| LEVE-03 | #475 | o contexto de áudio é suspenso ao parar o hino e o metrônomo | E |
| LEVE-02 | #476 | hinário em `$state.raw` (sem proxies por objeto lido) | A, B |
| LEVE-01a | #477 | sons gravados carregam só as notas do hino por voz e soltam o que a voz deixou | C |
| LEVE-07a | #478 | `content-visibility: auto` nas linhas da lista | B |

**A linha de base é o APK do rc31 (0.3.31)**, que ainda não tem nenhuma delas. Depois, o primeiro APK de release com as PRs acima (o rc32, quando houver bump).

## Antes de medir

- Sempre o **APK de release** (o de depuração tem ~270 MB e distorce; ver `apk-de-teste.md`).
- Anotar: RAM (3 ou 4 GB), versão da MIUI/HyperOS, versão do WebView (aparece no relatório do Diagnóstico de som), os dados instalados (hinário completo, tons de partitura, pacote de sons), a versão e o commit do APK.
- **MIUI:** a economia de bateria da Xiaomi costuma matar serviços em segundo plano. Se o som parar com a tela apagada, primeiro pôr o app em "Sem restrições" na economia de bateria, antes de supor bug do app.
- O pacote do app é `app.bibliotecamusical`.

## Ferramentas

- `chrome://inspect` no PC → o app → **Performance** (tarefas longas) e o painel **WebAudio** (render capacity).
- `adb shell dumpsys meminfo app.bibliotecamusical` e `adb shell dumpsys meminfo | grep -i sandboxed` (o renderizador do WebView é outro processo).
- `adb shell dumpsys media.audio_flinger` (trilhas ativas) e `adb shell top -H` no processo do renderizador.
- `adb shell dumpsys batterystats --reset` e, depois, `adb shell dumpsys batterystats --charged app.bibliotecamusical`; `adb shell dumpsys battery` para a temperatura.

## Cenários

20 repetições quando der; registrar p50 e p95.

| # | Cenário | O que medir |
|---|---|---|
| A | Abrir o app frio até a lista, com o hinário completo | Tempo até a lista; maior tarefa longa |
| B | Abrir um hino e voltar à lista, 20× | Tarefas longas na volta (p95 abaixo de 100 ms); tendência do heap; a rolagem volta ao mesmo hino |
| C | Órgão gravado nas 4 vozes, tocar, depois 5 trocas de instrumento | Memória do renderizador a cada troca; o timbre segue igual ao de antes; trocar o tom com o hino pausado ainda toca |
| D | Hino longo sintetizado com vibrato: "tudo", 5 saltos na barra, mudar o andamento na pausa | Tempo até o som (`performance.now()` em volta de `tocar`); render capacity; estalos |
| E | Tocar um hino e o metrônomo, parar tudo; 10 min na lista e 10 min com a tela apagada; depois "Tocar" pela notificação do metrônomo | Trilhas no `audio_flinger`; CPU do renderizador; bateria; o "Tocar" da notificação volta a soar sem tocar na tela |
| F | Instalar as partituras de um tom | Pico de memória do renderizador (`dumpsys` a cada 1 s); a tela responde? |

O cenário D decide se vale agendar as vozes sintetizadas em janelas (LEVE-04): só se o tempo até o som passar de ~300 ms ou houver estalo. O cenário F decide o LEVE-06 (download das partituras no Rust).

## Resultados

Uma linha por medição. Copiar a tabela para cada aparelho.

| Data | Aparelho / RAM / WebView | APK (versão, commit) | Cenário | p50 | p95 | Observações |
|---|---|---|---|---|---|---|
| | | | | | | |
