# I-51 — Texto original da ideia (arquivado)

Movido de [`../roadmap-ideas.md`](../roadmap-ideas.md) sem alterar o texto em 2026-12-07, quando a I-51 foi implementada. O que ela virou está em [`../implementadas/ideias.md`](../implementadas/ideias.md) (I-51); o que ficou pendente, na seção 7 de [`../roadmap-pendencias.md`](../roadmap-pendencias.md).

## I-51 — Intensidade interna dos filtros de ruído (escala 1 a 12, só para quem desenvolve)

- **Status:** rascunho **revisado** (2026-11-27, subagente Opus; correções abaixo; o que o 1 a 12 significa, em dB, espera decisão do responsável).
- **Origem:** o responsável, 2026-11-27, depois de testar os filtros no aparelho (RC6 e seguintes): o Médio e o Alto "ficaram muito agressivos e cortavam notas longas, como previsto". Pedido: uma **escala de 1 a 12, para os desenvolvedores controlarem o nível aplicado** (não para a pessoa ajustar), com o Alto de 11 para **10** e o Médio de 8 para **6**; o Baixo (Android) fica em **3**.
- **Prioridade:** média (o resultado atual abafa instrumento).

### O problema

No Gravador, **Reduzir ruído** tem quatro níveis. Testados no aparelho do responsável (2026-11-27): **Desligado** deixa o ruído de fundo; **Baixo** some com o fundo e corta levemente notas longas; **Médio** corta notas longas de forma média; **Alto** de forma agressiva. O AudioWorklet roda no aparelho e a gravação não saiu muda; o custo de CPU e bateria não foi medido, "mas por enquanto está tranquilo".

O Médio (RNNoise) e o Alto (GTCRN) são redes neurais que o app liga **inteiras**: o pacote `@sapphi-red/web-noise-suppressor` não tem parâmetro de intensidade (os nós só aceitam `maxChannels` e o binário), então hoje não há como atenuar o corte das notas longas, que é o defeito para quem toca instrumento.

### O que se deseja

Uma **escala interna de 1 a 12**, **sem tela**, que diz quanto do filtro entra no som gravado. Ela é um **ajuste fino de compilação**: quem gera o APK (ou o RC) escolhe os valores na hora do build, sem mexer na lógica, para a equipe afinar de ouvido e comparar APKs de teste com valores diferentes. Os valores padrão (a coluna "proposta") ficam no código; um valor de ambiente os substitui. **Atenção (revisão):** com a mistura linear `m = nivel / 12`, o ruído cai **no máximo** `−20·log10(1 − m)`: o Médio em 6 deixa 50% do original e só tira **~6 dB**; o Alto em 10, **~15,6 dB**. O Médio em 6 provavelmente tira **menos ruído que o Baixo**. Por isso a escala deve representar a **atenuação máxima em dB** (`m = 1 − 10^(−dB/20)`), e não uma fração linear; o responsável decide o que o 1 a 12 significa (ver as perguntas).

| Nível na tela | Tecnologia | Escala hoje (sensação do responsável) | Escala proposta |
|---|---|---|---|
| Desligado | sem filtro | — | — |
| Baixo | filtro do Android | 3 | **3** (o filtro é do sistema, não tem intensidade: fica como está) |
| Médio | RNNoise | 8 | **6** |
| Alto | GTCRN | 11 | **10** |

**No frontend nada muda** (confirmado pelo responsável): a pessoa vê **sempre** os mesmos quatro níveis, Desligado, Baixo, Médio e Alto, com os mesmos nomes e o mesmo aviso; a escala de 1 a 12 não aparece na tela nem em Ajustes. Só o que cada nível faz por baixo fica mais suave, e só quem compila o APK mexe nos números.

Os números são **sensação de ouvido**, não medida: servem de ponto de partida a testar.

### Como (hipótese)

Misturar o som **filtrado** com o **original** (seco e molhado) antes do gravador: `saída = m · filtrado + (1 − m) · original`, com `m` saindo da escala (por exemplo `nivel / 12`, ou uma curva a calibrar de ouvido). O original devolve a nota longa que a rede cortaria.

- **O atraso precisa casar.** O filtro atrasa o som; o caminho do original ganha um `DelayNode` com o mesmo atraso, senão a soma vira um som "oco" (filtro de pente). O `AudioWorkletNode` **não informa** a latência; estimativa da revisão a partir do código (não medida): **RNNoise ~21 ms** (buffer em anel de 512 amostras mais ~480 do algoritmo); **GTCRN** com quadro de 768 amostras a 48 kHz, mais reamostragem e STFT, **desconhecido e provavelmente maior**. Os dois são **fixos e diferentes**: medir por **correlação cruzada** (um clique gravado), não de ouvido. Até o `.wasm` carregar o filtro devolve silêncio, e só o original passa.
- **Fase:** o RNNoise aplica ganhos reais por banda (risco pequeno de som oco com o atraso certo); o GTCRN usa máscara complexa (mexe na fase) e **pode soar oco mesmo com o atraso certo**. Clipping é risco baixo (os pesos somam 1).
- **Fora do alcance da escala:** o Baixo (Android) e o Desligado.
- Nível 12 equivale a "só filtrado" (como hoje); a escala nunca passa de 12.
- **Alternativas a testar para instrumento:** o mesmo pacote traz um `NoiseGateWorkletNode` (`openThreshold`, `closeThreshold`, `holdMs`) e o Speex; um gate, ou um filtro só nos graves/médios, pode tirar o chiado sem cortar a nota longa.

### Perguntas em aberto

1. Como se escolhe o valor na compilação? Hipótese: variáveis de ambiente (por exemplo `RUIDO_NIVEL_RNNOISE` e `RUIDO_NIVEL_GTCRN`, inteiros de 1 a 12) lidas no `vite.config.js` e repassadas por `define`, como o `__APP_COMMIT__` (`vite.config.js:34`); **nenhuma `VITE_` é usada hoje**, só `import.meta.env.DEV` em `tom.ts:59`. Os padrões (6 e 10) ficam no código; valor ausente, fora de 1 a 12 ou não inteiro **volta ao padrão** (nunca quebra o build). O Tauri roda `npm run build` como `beforeBuildCommand` (`tauri.conf.json:9`) e o `release.yml` builda **duas vezes** (APK em `:143`, AAB em `:150`): a variável precisa ficar no `env` do **job**, senão o APK e o AAB saem diferentes. O `workflow_dispatch` hoje não tem entradas (`:16`): o RC passa a aceitar as duas como entrada (para gerar APKs de teste com valores diferentes), ou só o build local? E a tela **Sobre**, junto do commit, deve mostrar os valores usados, para saber qual APK é qual? (Seria um número na tela, só no Sobre.)
2. **O que o 1 a 12 significa?** Mistura linear (`nivel / 12`, que dá só ~6 dB no Médio) ou **atenuação máxima em dB** (recomendação da revisão)? Em dB, o responsável escolhe, por exemplo, "Médio tira até 10 dB, Alto até 18 dB", e a mistura sai da conta.
3. Os atrasos do RNNoise e do GTCRN são diferentes e fixos (estimativas acima): medir por correlação cruzada, com tolerância de 1 ms, e conferir se mudam com o aparelho.
4. O gravador mede o nível do som **depois** do filtro (o medidor lê a saída dele): ler a mistura, não só o filtrado.
5. O texto do aviso ("Médio e Alto são feitos para voz falada e podem abafar notas longas") continua verdadeiro com a mistura? Revisar, e nos 3 idiomas, se a mistura mudar o que ele promete.

### Impacto técnico (hipóteses)

- `gravador.ts` (`ligarFiltro`): hoje `fonte → filtro → destino`. Passa a ter também `fonte → atraso → ganho seco → destino` e `filtro → ganho molhado → destino`, com os dois ganhos vindos da escala. O **medidor** (`ligarMedidorEm`, `gravador.ts:278`) deve ler a **mistura**, não só o filtrado, e o `soltar` (`:410-414`) e o `destroy` desligam o atraso e os ganhos novos.
- `filtroDeRuido.ts`: a escala (padrões 6 e 10, com leitura validada das variáveis de build) e uma função pura `misturaDoFiltro(filtro)` (0 a 1), testável sem áudio; `vite.config` repassa as variáveis. O valor vira constante do bundle: **não há ajuste em tempo de execução**.
- Teste unitário da função; a parte de áudio só se prova no aparelho.

### Critérios de aceitação (propostos)

- O Médio e o Alto, nos níveis propostos, deixam notas longas de instrumento mais inteiras que hoje, e ainda tiram uma parte do ruído de fundo (conferido de ouvido, no aparelho, com instrumento e com voz).
- Gerar o APK com outro valor de ambiente muda a mistura daquele APK, sem tocar na lógica e sem mexer na tela; sem valor (ou com um inválido), o padrão vale.
- A tela e os textos não mostram a escala em nenhum lugar.
- A soma não soa "oca" (sem filtro de pente audível): o atraso do original casa com o do filtro.
- O Baixo e o Desligado ficam como estão; a mistura em 12 equivale ao filtrado de hoje.
- A gravação continua não saindo muda; o CPU/bateria não piora de forma perceptível (a mistura soma poucos nós).
- **O atraso de cada filtro é medido** (correlação cruzada com um clique) e o do original casa com tolerância de **no máximo 1 ms**.
- **A redução de ruído em dB num trecho de silêncio é medida por nível** e confere com a escala escolhida.
- Teste unitário do valor padrão e do valor inválido (ausente, fora de 1 a 12, não inteiro: volta ao padrão).
