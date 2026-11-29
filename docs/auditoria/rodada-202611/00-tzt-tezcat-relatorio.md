# 00 — Relatório do Tezcat (perfil strict)

> **Rodada:** auditoria 2026-11 · **Commit auditado:** `2260eac docs: atualiza o Sobre, os créditos e o README (#199)` (versão 0.3.6 na `main`; o bump 0.3.7 está na PR #200)
> **Ferramenta:** Tezcat (`~/Development/tezcat`, `tzt.py`) · **Perfil:** `strict` (barra de código novo, a mais alta dos 4 perfis)
> **Comando:** `python3 tzt.py <raiz> --profile strict --md --json --out-dir <saída>` (sem `--baseline-write`: nada foi gravado no repositório)

## Como ler este relatório

O perfil `strict` é a régua de projeto novo. Ele **não é um veredito de defeito**: muitas violações são tamanho de função ou
ramificação em código que funciona e está testado. Este arquivo **só mede**; quem categoriza (dívida real, ruído da régua, ferramenta de
manutenção fora do app) e prioriza é o **00 (coordenador)**, cruzando com os relatórios das personas. A saída completa está em
[`tzt/solid_report.md`](tzt/solid_report.md).

## Resumo

| Item | Valor |
|---|---|
| Unidades analisadas | 237 |
| Aprovadas | 183 |
| Reprovadas (FAIL) | 54 |
| Violações | 561 (165 FAIL / 396 WARN) |
| Score médio | 89.6/100 |

### Por princípio

| Princípio | FAIL | WARN |
|---|---:|---:|
| Clean/Método | 56 | 56 |
| OCP | 47 | 40 |
| Clean/Tamanho | 23 | 23 |
| Clean/Nesting | 15 | 173 |
| SRP | 12 | 14 |
| Clean/Params | 9 | 85 |
| DIP | 3 | 3 |
| Clean/Template | 0 | 1 |
| Rust/Unwrap | 0 | 1 |

### Por linguagem

| Linguagem | Unidades | Reprovadas | Violações FAIL | Violações WARN |
|---|---:|---:|---:|---:|
| ts | 140 | 28 | 53 | 164 |
| python | 44 | 12 | 49 | 74 |
| rust | 17 | 8 | 41 | 93 |
| svelte | 27 | 3 | 17 | 52 |
| kotlin | 7 | 3 | 5 | 13 |
| html | 2 | 0 | 0 | 0 |

### Por área do repositório

| Área | Unidades | FAIL | WARN |
|---|---:|---:|---:|
| tools (manutenção, fora do app) | 48 | 76 | 130 |
| src (front: Svelte/TS) | 113 | 70 | 202 |
| src-tauri (Rust do app) | 13 | 14 | 37 |
| src-tauri/gen (Android gerado) | 7 | 5 | 13 |
| outros | 2 | 0 | 0 |
| tests | 54 | 0 | 14 |

## Todos os arquivos que reprovam (do pior score para o melhor)

| Score | Área | Arquivo | Tipo | Linhas | FAIL | Violações |
|---:|---|---|---|---:|---:|---:|
| 0 | src | `src/lib/Gravador.svelte` | svelte/module | 618 | 9 | 23 |
| 0 | src-tauri | `src-tauri/src/pacote.rs` | rust/test | 1360 | 1 | 4 |
| 0 | tools | `tools/analisar-timbres.py` | python/module | 515 | 13 | 33 |
| 0 | tools | `tools/gerar-partituras.py` | python/module | 429 | 13 | 31 |
| 0 | tools | `tools/mscx2json/src/main.rs` | rust/module | 1843 | 21 | 62 |
| 6 | src-tauri | `src-tauri/src/pacote.rs` | rust/module | 472 | 6 | 22 |
| 7 | src | `src/lib/Partitura.svelte` | svelte/module | 396 | 6 | 13 |
| 17 | tools | `tools/mscx2json/src/main.rs` | rust/test | 2020 | 1 | 6 |
| 25 | src | `src/lib/gravador.ts` | ts/class | 183 | 5 | 12 |
| 27 | src | `src/lib/gravacoes.ts` | ts/class | 188 | 5 | 18 |
| 28 | src | `src/lib/reproducao.svelte.ts` | ts/module | 394 | 4 | 8 |
| 36 | src-tauri | `src-tauri/src/hinario.rs` | rust/test | 500 | 1 | 1 |
| 42 | tools | `tools/mscx2json/src/correcoes.rs` | rust/module | 263 | 5 | 13 |
| 43 | src-tauri | `src-tauri/src/svg.rs` | rust/module | 291 | 3 | 12 |
| 50 | src-tauri | `src-tauri/src/hinario.rs` | rust/module | 351 | 3 | 7 |
| 51 | tools | `tools/contraste.py` | python/module | 186 | 5 | 7 |
| 55 | src | `src/lib/busca-hinos.ts` | ts/module | 344 | 2 | 7 |
| 55 | src | `src/lib/contexto.ts` | ts/module | 209 | 4 | 13 |
| 55 | src | `src/lib/preferencias.ts` | ts/module | 271 | 2 | 8 |
| 57 | src | `src/lib/sintetizador.ts` | ts/module | 298 | 3 | 3 |
| 60 | src-tauri/gen | `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/PonteServico.kt` | kotlin/class | 227 | 2 | 6 |
| 63 | src | `src/lib/metronomo.ts` | ts/class | 152 | 1 | 8 |
| 65 | src | `src/lib/gravacoes.ts` | ts/module | 288 | 1 | 7 |
| 67 | tools | `tools/gerar-icone-do-app.py` | python/module | 227 | 3 | 13 |
| 67 | tools | `tools/test_gerar_partituras.py` | python/test | 630 | 2 | 3 |
| 68 | src-tauri/gen | `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/ServicoAudio.kt` | kotlin/class | 221 | 2 | 6 |
| 69 | src | `src/lib/QualNota.svelte` | svelte/module | 167 | 2 | 5 |
| 72 | src | `src/lib/metronomo.ts` | ts/module | 359 | 1 | 3 |
| 72 | src | `src/lib/timbres.ts` | ts/module | 172 | 1 | 6 |
| 73 | src | `src/lib/compartilhar.ts` | ts/module | 112 | 3 | 5 |
| 75 | src | `src/lib/gravador.ts` | ts/module | 418 | 1 | 3 |
| 75 | src | `src/lib/i18n/en.ts` | ts/module | 507 | 1 | 1 |
| 75 | src | `src/lib/i18n/es.ts` | ts/module | 507 | 1 | 1 |
| 75 | src | `src/lib/i18n/pt.ts` | ts/module | 510 | 1 | 1 |
| 78 | src | `src/lib/escuta.ts` | ts/class | 57 | 2 | 4 |
| 79 | src | `src/lib/webm.ts` | ts/module | 114 | 2 | 3 |
| 79 | tools | `tools/montar-manifesto-sons.py` | python/module | 69 | 2 | 3 |
| 79 | tools | `tools/montar-pacote.py` | python/module | 84 | 2 | 4 |
| 80 | src | `src/lib/ogg.ts` | ts/module | 117 | 2 | 5 |
| 82 | src | `src/lib/licencas.ts` | ts/module | 172 | 1 | 2 |
| 82 | tools | `tools/preparar-sons.py` | python/module | 114 | 2 | 3 |
| 82 | tools | `tools/verificar-movimento.py` | python/module | 103 | 3 | 7 |
| 84 | src | `src/lib/sons/baixar.ts` | ts/module | 57 | 2 | 4 |
| 84 | src | `src/lib/sons/extrair.ts` | ts/module | 66 | 1 | 3 |
| 85 | src | `src/lib/gravador.ts` | ts/class | 4 | 1 | 1 |
| 85 | tools | `tools/verificar-traducoes.py` | python/module | 62 | 2 | 3 |
| 86 | src-tauri/gen | `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/PonteCompartilhar.kt` | kotlin/class | 132 | 1 | 3 |
| 87 | src | `src/lib/suavizador.ts` | ts/class | 36 | 2 | 3 |
| 88 | tools | `tools/montar-manifesto-hinario.py` | python/module | 72 | 1 | 2 |
| 90 | src | `src/lib/detector.ts` | ts/class | 49 | 1 | 3 |
| 92 | src | `src/lib/instrumentos.ts` | ts/module | 90 | 1 | 1 |
| 92 | src | `src/lib/metronomo.svelte.ts` | ts/class | 83 | 1 | 2 |
| 94 | src | `src/lib/organizar.ts` | ts/module | 132 | 1 | 5 |
| 97 | tools | `tools/test_gerar_partituras.py` | python/test | 113 | 1 | 4 |

## As violações FAIL, por arquivo

### `src/lib/Gravador.svelte` (svelte/module, score 0)

- **SRP**: Módulo com 48 funções (limite: 22). Considere dividir em módulos menores.
- **OCP**: Método 'iniciar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'atualizarUma': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 618 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'iniciar': 44 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'guardar': 36 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'guardar': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Método**: Método 'atualizarUma': 37 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'pararEGuardarAoSair': 37 linhas (limite: 30). Extraia sub-métodos.

### `src-tauri/src/pacote.rs` (rust/test, score 0)

- **Clean/Tamanho**: 1360 linhas (limite: 500). Arquivo muito extenso.

### `tools/analisar-timbres.py` (python/module, score 0)

- **SRP**: Módulo com 23 funções (limite: 22). Considere dividir em módulos menores.
- **OCP**: Método 'analisar_nota': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'comparar_orgaos': 14 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'nivel_do_instrumento': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'comparar_niveis': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'interpolar': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'calibrar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'main': 17 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 515 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'analisar_nota': 44 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'comparar_orgaos': 46 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'comparar_niveis': 33 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'main': 59 linhas (limite: 30). Extraia sub-métodos.

### `tools/gerar-partituras.py` (python/module, score 0)

- **OCP**: Método 'tempos_no_compasso': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'marcar_notas': 13 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'tempos_do_desenho': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'gerar_hino': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'processar': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'principal': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 429 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Nesting**: Método 'tempos_no_compasso': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Método**: Método 'marcar_notas': 65 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'gerar_hino': 38 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Params**: Método 'gerar_hino': 9 parâmetros (limite: 5). Use um objeto de comando/DTO.
- **Clean/Params**: Método 'processar': 8 parâmetros (limite: 5). Use um objeto de comando/DTO.
- **Clean/Método**: Método 'principal': 44 linhas (limite: 30). Extraia sub-métodos.

### `tools/mscx2json/src/main.rs` (rust/module, score 0)

- **SRP**: Módulo com 55 funções (limite: 22). Considere dividir em módulos menores.
- **OCP**: Método 'percorrer': 12 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'corrigir_silabas': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'montar_letra': 14 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'converter_com': 28 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'para_json': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'executar': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 1843 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'percorrer': 100 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'percorrer': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Params**: Método 'registrar': 6 parâmetros (limite: 5). Use um objeto de comando/DTO.
- **Clean/Método**: Método 'dividir_em_vozes': 69 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'corrigir_silabas': 50 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'separar_o_final': 33 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'separar_o_coro': 59 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'montar_letra': 126 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'converter_com': 353 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'converter_com': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Método**: Método 'ler_armadura': 30 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'para_json': 47 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'executar': 97 linhas (limite: 30). Extraia sub-métodos.

### `src-tauri/src/pacote.rs` (rust/module, score 6)

- **OCP**: Método 'importar_zip_com_progresso': 11 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'preparar': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 472 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'importar_zip_com_progresso': 104 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'preparar': 73 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Params**: Método 'preparar': 7 parâmetros (limite: 5). Use um objeto de comando/DTO.

### `src/lib/Partitura.svelte` (svelte/module, score 7)

- **SRP**: Módulo com 24 funções (limite: 22). Considere dividir em módulos menores.
- **Clean/Tamanho**: 396 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'destacarCurvas': 82 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'destacarCurvas': nesting 5 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Método**: Método 'destacar': 45 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método '$effect@L358': 38 linhas (limite: 30). Extraia sub-métodos.

### `tools/mscx2json/src/main.rs` (rust/test, score 17)

- **Clean/Tamanho**: 2020 linhas (limite: 500). Arquivo muito extenso.

### `src/lib/gravador.ts` (ts/class, score 25)

- **SRP**: 15 métodos (limite: 12). Classe provavelmente faz coisas demais.
- **OCP**: Método 'parar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **DIP**: Instancia 6 tipos concretos diretamente: Float32Array, DOMException, ArrayBuffer, Contexto, Intl.NumberFormat. Prefira injeção de dependência.
- **Clean/Método**: Método 'ligarFiltro': 43 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'parar': 35 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/gravacoes.ts` (ts/class, score 27)

- **SRP**: 14 métodos (limite: 12). Classe provavelmente faz coisas demais.
- **Clean/Método**: Método 'abrirUma': 31 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'banco': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Nesting**: Método 'listar': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Nesting**: Método 'resumo': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.

### `src/lib/reproducao.svelte.ts` (ts/module, score 28)

- **SRP**: Módulo com 28 funções (limite: 22). Considere dividir em módulos menores.
- **Clean/Tamanho**: 394 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'tocar': 58 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'reagendar': 40 linhas (limite: 30). Extraia sub-métodos.

### `src-tauri/src/hinario.rs` (rust/test, score 36)

- **Clean/Tamanho**: 500 linhas (limite: 500). Arquivo muito extenso.

### `tools/mscx2json/src/correcoes.rs` (rust/module, score 42)

- **OCP**: Método 'ler': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 263 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'ler': 77 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'ler': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Método**: Método 'aplicar': 67 linhas (limite: 30). Extraia sub-métodos.

### `src-tauri/src/svg.rs` (rust/module, score 43)

- **OCP**: Método 'escrever': 13 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 291 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'escrever': 77 linhas (limite: 30). Extraia sub-métodos.

### `src-tauri/src/hinario.rs` (rust/module, score 50)

- **OCP**: Método 'ler': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Tamanho**: 351 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'ler': 48 linhas (limite: 30). Extraia sub-métodos.

### `tools/contraste.py` (python/module, score 51)

- **OCP**: Método 'ler_tokens': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'main': 32 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'ler_tokens': 36 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Método**: Método 'main': 86 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'main': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.

### `src/lib/busca-hinos.ts` (ts/module, score 55)

- **SRP**: Módulo com 31 funções (limite: 22). Considere dividir em módulos menores.
- **Clean/Tamanho**: 344 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/contexto.ts` (ts/module, score 55)

- **OCP**: Método 'linhasDoContexto': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'montarContexto': 37 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'montarContexto': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.
- **Clean/Nesting**: Método 'linhasDoContexto': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.

### `src/lib/preferencias.ts` (ts/module, score 55)

- **SRP**: Módulo com 28 funções (limite: 22). Considere dividir em módulos menores.
- **Clean/Tamanho**: 271 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/sintetizador.ts` (ts/module, score 57)

- **Clean/Tamanho**: 298 linhas (limite: 250). Arquivo muito extenso.
- **Clean/Método**: Método 'agendarNota': 52 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Params**: Método 'agendarNota': 8 parâmetros (limite: 5). Use um objeto de comando/DTO.

### `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/PonteServico.kt` (kotlin/class, score 60)

- **SRP**: 13 métodos (limite: 12). Classe provavelmente faz coisas demais.
- **Clean/Método**: Método 'ligar': 31 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/metronomo.ts` (ts/class, score 63)

- **SRP**: 18 métodos (limite: 12). Classe provavelmente faz coisas demais.

### `src/lib/gravacoes.ts` (ts/module, score 65)

- **Clean/Tamanho**: 288 linhas (limite: 250). Arquivo muito extenso.

### `tools/gerar-icone-do-app.py` (python/module, score 67)

- **OCP**: Método 'separar_camadas': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'principal': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'gerar': 33 linhas (limite: 30). Extraia sub-métodos.

### `tools/test_gerar_partituras.py` (python/test, score 67)

- **Clean/Tamanho**: 630 linhas (limite: 500). Arquivo muito extenso.
- **Clean/Params**: Método 'falso': 9 parâmetros (limite: 5). Use um objeto de comando/DTO.

### `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/ServicoAudio.kt` (kotlin/class, score 68)

- **OCP**: Método 'onStartCommand': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'onStartCommand': 51 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/QualNota.svelte` (svelte/module, score 69)

- **OCP**: Método 'iniciar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'iniciar': 37 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/metronomo.ts` (ts/module, score 72)

- **Clean/Tamanho**: 359 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/timbres.ts` (ts/module, score 72)

- **Clean/Método**: Método 'harmonicosEm': 32 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/compartilhar.ts` (ts/module, score 73)

- **OCP**: Método 'enviarAgora': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'enviarAgora': 40 linhas (limite: 30). Extraia sub-métodos.
- **Clean/Nesting**: Método 'enviarAgora': nesting 5 (limite: 4). Aplique guard-clauses / extraia métodos.

### `src/lib/gravador.ts` (ts/module, score 75)

- **Clean/Tamanho**: 418 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/i18n/en.ts` (ts/module, score 75)

- **Clean/Tamanho**: 507 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/i18n/es.ts` (ts/module, score 75)

- **Clean/Tamanho**: 507 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/i18n/pt.ts` (ts/module, score 75)

- **Clean/Tamanho**: 510 linhas (limite: 250). Arquivo muito extenso.

### `src/lib/escuta.ts` (ts/class, score 78)

- **DIP**: Instancia 4 tipos concretos diretamente: Float32Array, Contexto, DOMException, Medidor. Prefira injeção de dependência.
- **Clean/Método**: Método 'iniciar': 45 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/webm.ts` (ts/module, score 79)

- **OCP**: Método 'lerOpusDoWebm': 18 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'lerOpusDoWebm': 65 linhas (limite: 30). Extraia sub-métodos.

### `tools/montar-manifesto-sons.py` (python/module, score 79)

- **OCP**: Método 'main': 14 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'main': 43 linhas (limite: 30). Extraia sub-métodos.

### `tools/montar-pacote.py` (python/module, score 79)

- **OCP**: Método 'principal': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'principal': 31 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/ogg.ts` (ts/module, score 80)

- **Clean/Params**: Método 'pagina': 5 parâmetros (limite: 5). Use um objeto de comando/DTO.
- **Clean/Método**: Método 'escreverOgg': 31 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/licencas.ts` (ts/module, score 82)

- **OCP**: Método 'textoDaLicenca': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.

### `tools/preparar-sons.py` (python/module, score 82)

- **OCP**: Método 'main': 12 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'main': 52 linhas (limite: 30). Extraia sub-métodos.

### `tools/verificar-movimento.py` (python/module, score 82)

- **OCP**: Método 'verificar_movimento_css': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **OCP**: Método 'main': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'main': 30 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/sons/baixar.ts` (ts/module, score 84)

- **OCP**: Método 'baixarZip': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'baixarZip': 45 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/sons/extrair.ts` (ts/module, score 84)

- **Clean/Método**: Método 'extrairEConferir': 32 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/gravador.ts` (ts/class, score 85)

- **DIP**: Instancia 6 tipos concretos diretamente: Float32Array, DOMException, ArrayBuffer, Contexto, Intl.NumberFormat. Prefira injeção de dependência.

### `tools/verificar-traducoes.py` (python/module, score 85)

- **OCP**: Método 'main': 15 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Nesting**: Método 'main': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.

### `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/PonteCompartilhar.kt` (kotlin/class, score 86)

- **Clean/Método**: Método 'enviarComTexto': 41 linhas (limite: 30). Extraia sub-métodos.

### `src/lib/suavizador.ts` (ts/class, score 87)

- **OCP**: Método 'entrar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.
- **Clean/Método**: Método 'entrar': 31 linhas (limite: 30). Extraia sub-métodos.

### `tools/montar-manifesto-hinario.py` (python/module, score 88)

- **OCP**: Método 'montar': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.

### `src/lib/detector.ts` (ts/class, score 90)

- **Clean/Nesting**: Método 'entrar': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos.

### `src/lib/instrumentos.ts` (ts/module, score 92)

- **OCP**: Método 'tipoDaVoz': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia.

### `src/lib/metronomo.svelte.ts` (ts/class, score 92)

- **SRP**: 12 métodos (limite: 12). Classe provavelmente faz coisas demais.

### `src/lib/organizar.ts` (ts/module, score 94)

- **Clean/Params**: Método 'mesclar': 5 parâmetros (limite: 5). Use um objeto de comando/DTO.

### `tools/test_gerar_partituras.py` (python/test, score 97)

- **Clean/Params**: Método 'roda': 5 parâmetros (limite: 5). Use um objeto de comando/DTO.

## Limites e advertências

- O Tezcat mede **forma** (tamanho, ramificação, parâmetros, responsabilidades por arquivo), e não comportamento: um arquivo com FAIL pode estar correto e testado.
- Os arquivos de `tools/` são ferramentas de manutenção (conversor MuseScore, gerador de partituras, análise de timbres) que **não entram no APK**; o impacto delas no produto é indireto.
- O `src-tauri/gen/android/` é código do modelo do Tauri para Android. Ele só pesa no relatório se o app o alterou.
- O perfil `strict` é uma escolha da rodada (pedido do responsável), e não a régua histórica do projeto: sem baseline anterior, **não há como dizer o que piorou**, só o estado atual.
