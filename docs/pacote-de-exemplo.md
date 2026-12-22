# Pacote de exemplo embutido (5 hinos de domínio público)

O app traz dentro do binário um pacote de exemplo: **5 hinos reais de domínio público**, em quatro vozes, com letra, sincronia do karaokê e **partitura em SVG** (retrato e paisagem). Ele aparece quando **nenhum hinário foi baixado** (primeiro acesso, ou depois de Ajustes → Conteúdo → Remover) e some quando o hinário completo é instalado. É uma **exceção** à regra de que hinos reais não entram no Git (as fontes de domínio público dos outros pacotes, com ficha de prova, ficam no [repositório de pacotes](https://github.com/HyakoV3/biblioteca-musical-pacotes)); a procedência e a licença de cada música e letra estão em [`licencas-de-terceiros.md`](licencas-de-terceiros.md).

| N | Hino | Título original | Letra |
|---|---|---|---|
| 1 | Ein feste Burg | Ein feste Burg ist unser Gott | alemão (Luther, 1529) |
| 2 | Stille Nacht | Stille Nacht, heilige Nacht | alemão (Mohr, 1816) |
| 3 | Holy, Holy, Holy (Nicaea) | Holy, Holy, Holy | inglês (Heber, 1826) |
| 4 | Amazing Grace (New Britain) | Amazing Grace | inglês (Newton, 1779) |
| 5 | Ode à Alegria | An die Freude | alemão (Schiller, texto de 1808) |

Cada hino tem `titulo` (o original) e `titulos` com o nome consagrado em português, inglês e espanhol; a chave da língua original falta de propósito (ver "Campos de identificação" em [`FORMATO.md`](FORMATO.md)). **As letras não são traduzidas:** a regra é o idioma original, a menos que haja tradução em português de domínio público com fonte datada; o levantamento da I-44 (2026-12-07, em [`roadmap-ideas.md`](roadmap-ideas.md)) não achou prova completa para nenhum dos cinco (resumo em [`licencas-de-terceiros.md`](licencas-de-terceiros.md)). Se um hino a fechar, troca-se só a letra dele no `letras.json` (uma `letra` por hino, como hoje).

## Onde está cada coisa

| O quê | Onde |
|---|---|
| Partituras livres (LilyPond), **sem alteração**, do Mutopia Project | `src-tauri/exemplo/fontes/*.ly` |
| A letra, os títulos, o andamento e a escolha da fonte de cada hino | `src-tauri/exemplo/fontes/letras.json` |
| O MuseScore mínimo gerado (entrada do conversor) | `src-tauri/exemplo/fontes/mscx/` |
| O MusicXML gerado, sem letra (entrada do Verovio) | `src-tauri/exemplo/fontes/musicxml/` |
| O hinário que o app lê | `src-tauri/exemplo/hinario.json` |
| As partituras que o app embute | `src-tauri/exemplo/partituras/hino-N.svg` e `hino-N-paisagem.svg` |
| O zip comprimido dos SVG, montado no build (I-45) | `src-tauri/build.rs` (`gravar_partituras_do_exemplo`, grava `OUT_DIR/exemplo_partituras.zip`) |
| O leitor que descomprime cada SVG do zip embutido (e o passa por `svg::limpar`) | `src-tauri/src/exemplo.rs` |
| O gerador | `tools/gerar-exemplo.py` e `tools/exemplo/` |

As partituras embutidas só valem **sem hinário instalado**; com um hinário instalado, só as do disco valem (a embutida não vaza para um hino de mesmo número). Em Ajustes o card das partituras mostra "Embutidas no exemplo", sem Remover.

## Como regerar

O gerador lê as fontes e o `letras.json`, escreve os `.mscx` e o MusicXML, roda o `tools/mscx2json` (qualquer aviso dele interrompe) e, com `--partituras`, o `tools/gerar-partituras.py` (Verovio, com ids fixos: a mesma entrada dá os mesmos bytes).

```sh
python3 -m venv /tmp/venv-verovio && /tmp/venv-verovio/bin/pip install verovio   # só para os SVG
/tmp/venv-verovio/bin/python tools/gerar-exemplo.py --partituras --aplicar    # regrava tudo (sem --aplicar só simula: não grava nada)
/tmp/venv-verovio/bin/python tools/gerar-exemplo.py --partituras --conferir   # só confere (não grava)
python3 -m pytest tools/test_gerar_exemplo.py
```

### Gerar outro pacote (hinos de domínio público novos)

O mesmo gerador serve para outros pacotes, sem tocar no exemplo: `--fontes` aponta a pasta com os `.ly` e o `letras.json`, e `--saida` a pasta onde o pacote sai.

```sh
python3 tools/gerar-exemplo.py --fontes <pasta com .ly e letras.json> --saida <pasta do pacote> --id ocasiao --nome "Hinos de ocasião"            # simula
python3 tools/gerar-exemplo.py --fontes ... --saida ... --id ocasiao --nome "Hinos de ocasião" --partituras --aplicar                       # grava
```

| Opção | O que faz | Padrão |
|---|---|---|
| `--fontes` | pasta com os `.ly` (lidos sem alteração) e o `letras.json` | `src-tauri/exemplo/fontes` |
| `--saida` | pasta do pacote: `hinario.json`, `partituras/` e `fontes/mscx` e `fontes/musicxml` (intermediários) | `src-tauri/exemplo` |
| `--id` | troca o `hinario.id` do `letras.json` (minúsculas, dígitos e hífens) | o do `letras.json` |
| `--nome` | troca o `hinario.nome` do `letras.json` | o do `letras.json` |

- Sem nenhuma dessas opções o comportamento é o de sempre (o pacote de exemplo; os bytes gerados são idênticos).
- `--fontes` **exige** `--saida`: sem ela o gerador sobrescreveria o exemplo. As fontes nunca são alteradas; os `.mscx` e o MusicXML vão para `<saida>/fontes/`.
- Como em todo script de `tools/` que grava, o padrão é **simular**; só `--aplicar` (ou `--apply`) grava. `--conferir` vale também para o pacote novo.
- `--id` e `--nome` só trocam o cabeçalho do hinário: o `id` é a marca das partituras instaladas (`pacote::alinhar` apaga as de outro `id`), então um pacote baixável precisa de um `id` próprio.

Sem `--partituras` o gerador não precisa do `verovio`. O teste `tools/test_gerar_exemplo.py` confere, sem o Verovio, que os `.mscx` e o MusicXML gravados estão em dia, que o `hinario.json` tem os 5 hinos em 4 vozes e que cada SVG tem um `g.measure` por compasso do hinário e `data-t`/`data-f` em todas as notas.

## Trocar ou somar um hino

1. **Ache uma edição livre.** Só entram edições cuja licença **da edição** (não só da obra) seja domínio público ou equivalente. Hoje a fonte é o [Mutopia Project](https://www.mutopiaproject.org) (arquivo `.ly`, SATB). Confira na página da peça a licença, o digitador e a fonte, e que o arquivo não traz nada com copyright (por exemplo um descanto ou um arranjo de terceiros). O CPDL pode servir, mas só com a licença da edição conferida.
2. **Copie o `.ly` sem alterar** para `src-tauri/exemplo/fontes/` e anote o SHA-256.
3. **Acrescente a entrada em `letras.json`:** `numero`, `titulo` (original), `titulos`, `letrista`, `compositor`, `ly`, `vozes_ly` (os nomes das 4 vozes no arquivo), `andamento` (o do `.mid` do Mutopia, em semínimas por minuto) e `estrofes`. Cada marca da letra é **uma nota do soprano que leva sílaba**: `sil-` abre ou continua a palavra, `_` é uma nota sem sílaba (a anterior segue nela) e `+` junta duas palavras numa nota. O gerador recusa, dizendo a estrofe, se a conta de marcas e notas não fecha. Notas ligadas ou sob um arco de melisma já saem do cálculo.
4. **Quebra de verso:** o conversor só quebra a linha antes de uma palavra em maiúscula (e depois de pontuação, no caso de nomes reverenciais como "Jesus"). Capitalize o início do verso se a fonte não o fizer e **registre isso** na procedência.
5. **Regere** (`--partituras`), rode os testes (Rust, Vitest, pytest, e2e) e confira a imagem de um SVG.
6. **Registre em [`licencas-de-terceiros.md`](licencas-de-terceiros.md):** música (edição, URL, licença, SHA-256 do `.ly`), letra (autor, ano, idioma, edição citada), os títulos e qualquer escolha editorial. Atualize também as listas de números nos testes (`tests/exemplo.test.ts`, `src-tauri/src/exemplo.rs`).

## Limites e escolhas de leitura

- **Ligadura:** um arco entre duas notas de **mesma altura** é lido como ligadura de prolongamento (a nota toca uma vez só e aparece ligada na partitura). Um arco entre alturas diferentes vira melisma na letra.
- **Fidelidade:** as notas de cada hino foram conferidas contra o `.mid` que o Mutopia publica (início e altura), com a única diferença das notas ligadas. A partitura desenhada não foi comparada com o PDF do Mutopia.
- **Andamento:** o do `.mid` do Mutopia (dois hinos ficam lentos, em 50); o app deixa mudar.
- **Tamanho (I-45, 2026-12-07):** os 10 SVG somam 874.002 bytes em texto. O APK guarda a biblioteca nativa **sem compressão** e **uma vez por arquitetura**, então desde a I-45 o `build.rs` os junta num **zip comprimido** (deflate nível 9, data fixa: a mesma entrada dá os mesmos bytes; 151.137 bytes) que o binário inclui; `exemplo.rs` descomprime o SVG pedido a cada leitura e o passa por `svg::limpar`, como antes. Medido no APK universal (arm64 + x86_64) do commit `e203dc8`: a `.so` arm64 caiu de 10.227.736 para 9.541.672 bytes (-686.064), a x86_64 de 11.361.968 para 10.678.656 (-683.312), e o APK de 23.562.406 para 22.190.966 bytes (**-1.371.440, ~1,3 MiB**; ~0,65 MiB por arquitetura). Cada hino a mais pesa agora cerca de 30 KB comprimido por arquitetura. Os SVG seguem no Git como texto (`exemplo/partituras/`); o zip só existe no `OUT_DIR` do build. O `hinario.json` do exemplo (32 KB) continua em texto (`include_str!` em `hinario.rs`).
