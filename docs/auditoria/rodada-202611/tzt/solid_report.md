# SOLID & Clean Code — Relatório de Qualidade
**Projeto:** `bibliotecamusical` v0.3.6

**Stack:** Svelte 5 · SvelteKit

**Perfil de rigor:** strict

---
## previa-dourado  ✅ PASSED
- **Arquivo:** `design/identidade/previa-dourado.html`
- **Tipo:** Módulo
- **Lang:** html  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 3  |  **Métodos:** 0

_Sem violações._

---
## app  ✅ PASSED
- **Arquivo:** `src/app.html`
- **Tipo:** Módulo
- **Lang:** html  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 13  |  **Métodos:** 0

_Sem violações._

---
## Abas  ✅ PASSED
- **Arquivo:** `src/lib/Abas.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** script 55 · template 24 · style 22  |  **Métodos:** 5

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'teclas': 5 branches (aviso: 4). |

---
## Afinador  ✅ PASSED
- **Arquivo:** `src/lib/Afinador.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 82.0 (GOOD)
- **Linhas:** script 166 · template 98 · style 43  |  **Métodos:** 16

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 16 funções (aviso: 15). |
| Clean/Tamanho | **WARN** | 166 linhas (aviso: 150). |
| Clean/Nesting | **WARN** | Método 'soar': nesting 2. |

---
## AndamentoDoTopo  ✅ PASSED
- **Arquivo:** `src/lib/AndamentoDoTopo.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 19 · template 10 · style 14  |  **Métodos:** 1

_Sem violações._

---
## Aviso  ✅ PASSED
- **Arquivo:** `src/lib/Aviso.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 8 · template 6 · style 19  |  **Métodos:** 0

_Sem violações._

---
## AvisoHinario  ✅ PASSED
- **Arquivo:** `src/lib/AvisoHinario.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 37 · template 26 · style 12  |  **Métodos:** 4

_Sem violações._

---
## Barra  ✅ PASSED
- **Arquivo:** `src/lib/Barra.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 30 · template 15 · style 29  |  **Métodos:** 0

_Sem violações._

---
## Busca  ✅ PASSED
- **Arquivo:** `src/lib/Busca.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 40 · template 21 · style 32  |  **Métodos:** 2

_Sem violações._

---
## Cartao  ✅ PASSED
- **Arquivo:** `src/lib/Cartao.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 32 · template 12 · style 13  |  **Métodos:** 0

_Sem violações._

---
## ControleAndamento  ✅ PASSED
- **Arquivo:** `src/lib/ControleAndamento.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 20 · template 15 · style 0  |  **Métodos:** 3

_Sem violações._

---
## ControleDeTamanho  ✅ PASSED
- **Arquivo:** `src/lib/ControleDeTamanho.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 26 · template 13 · style 3  |  **Métodos:** 0

_Sem violações._

---
## Estado  ✅ PASSED
- **Arquivo:** `src/lib/Estado.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 10 · template 7 · style 12  |  **Métodos:** 0

_Sem violações._

---
## Gravador  ❌ FAILED
- **Arquivo:** `src/lib/Gravador.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 0.0 (FAIL)
- **Linhas:** script 618 · template 138 · style 45  |  **Métodos:** 48

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 48 funções (limite: 22). Considere dividir em módulos menores. |
| OCP | **FAIL** | Método 'iniciar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'parar': 4 branches (aviso: 4). |
| OCP | **WARN** | Método 'guardar': 4 branches (aviso: 4). |
| OCP | **FAIL** | Método 'atualizarUma': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'recuperarFoco': 4 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 618 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Método | **WARN** | Método 'lerContexto': 23 linhas. |
| Clean/Nesting | **WARN** | Método 'lerContexto': nesting 3. |
| Clean/Método | **FAIL** | Método 'iniciar': 44 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'iniciar': nesting 2. |
| Clean/Método | **WARN** | Método 'parar': 20 linhas. |
| Clean/Método | **FAIL** | Método 'guardar': 36 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **FAIL** | Método 'guardar': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Nesting | **WARN** | Método 'carregarTudo': nesting 2. |
| Clean/Nesting | **WARN** | Método 'fixadas': nesting 2. |
| Clean/Nesting | **WARN** | Método 'linhas': nesting 2. |
| Clean/Método | **FAIL** | Método 'atualizarUma': 37 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'atualizarUma': nesting 2. |
| Clean/Método | **WARN** | Método 'apagarTodas': 25 linhas. |
| Clean/Método | **FAIL** | Método 'pararEGuardarAoSair': 37 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'pararEGuardarAoSair': nesting 3. |
| Clean/Nesting | **WARN** | Método '$effect@L508': nesting 2. |

---
## Icone  ✅ PASSED
- **Arquivo:** `src/lib/Icone.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 8 · template 14 · style 3  |  **Métodos:** 0

_Sem violações._

---
## ItemGravacao  ✅ PASSED
- **Arquivo:** `src/lib/ItemGravacao.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 78.0 (GOOD)
- **Linhas:** script 228 · template 76 · style 28  |  **Métodos:** 21

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 21 funções (aviso: 15). |
| OCP | **WARN** | Método 'ouvir': 4 branches (aviso: 4). |
| OCP | **WARN** | Método 'enviar': 4 branches (aviso: 4). |
| Clean/Tamanho | **WARN** | 228 linhas (aviso: 150). |
| Clean/Nesting | **WARN** | Método 'alternarFavorita': nesting 2. |
| Clean/Método | **WARN** | Método 'ouvir': 20 linhas. |
| Clean/Nesting | **WARN** | Método 'ouvir': nesting 2. |
| Clean/Método | **WARN** | Método 'player': 22 linhas. |
| Clean/Nesting | **WARN** | Método 'player': nesting 2. |

---
## LinhaPacote  ✅ PASSED
- **Arquivo:** `src/lib/LinhaPacote.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 40 · template 17 · style 5  |  **Métodos:** 0

_Sem violações._

---
## ListaRecentes  ✅ PASSED
- **Arquivo:** `src/lib/ListaRecentes.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 63 · template 14 · style 6  |  **Métodos:** 5

_Sem violações._

---
## Metronomo  ✅ PASSED
- **Arquivo:** `src/lib/Metronomo.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 76 · template 61 · style 23  |  **Métodos:** 7

_Sem violações._

---
## Miniplayer  ✅ PASSED
- **Arquivo:** `src/lib/Miniplayer.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 31 · template 31 · style 17  |  **Métodos:** 3

_Sem violações._

---
## Partitura  ❌ FAILED
- **Arquivo:** `src/lib/Partitura.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 7.0 (FAIL)
- **Linhas:** script 396 · template 44 · style 52  |  **Métodos:** 24

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 24 funções (limite: 22). Considere dividir em módulos menores. |
| OCP | **WARN** | Método 'destacarCurvas': 4 branches (aviso: 4). |
| OCP | **WARN** | Método 'destacar': 5 branches (aviso: 4). |
| OCP | **WARN** | Método '$effect@L358': 5 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 396 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'carregar': nesting 2. |
| Clean/Método | **WARN** | Método 'destacarNotas': 26 linhas. |
| Clean/Nesting | **WARN** | Método 'destacarNotas': nesting 2. |
| Clean/Método | **FAIL** | Método 'destacarCurvas': 82 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **FAIL** | Método 'destacarCurvas': nesting 5 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Método | **FAIL** | Método 'destacar': 45 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Método | **FAIL** | Método '$effect@L358': 38 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método '$effect@L358': nesting 2. |

---
## Passo  ✅ PASSED
- **Arquivo:** `src/lib/Passo.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 25 · template 15 · style 11  |  **Métodos:** 0

_Sem violações._

---
## Player  ✅ PASSED
- **Arquivo:** `src/lib/Player.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 82.0 (GOOD)
- **Linhas:** script 159 · template 217 · style 72  |  **Métodos:** 21

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 21 funções (aviso: 15). |
| Clean/Tamanho | **WARN** | 159 linhas (aviso: 150). |
| Clean/Params | **WARN** | Método 'mudarModo': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método '$effect@L42': nesting 2. |

---
## QualNota  ❌ FAILED
- **Arquivo:** `src/lib/QualNota.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 69.0 (WARN)
- **Linhas:** script 167 · template 59 · style 25  |  **Métodos:** 17

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 17 funções (aviso: 15). |
| OCP | **FAIL** | Método 'iniciar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **WARN** | 167 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'iniciar': 37 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'iniciar': nesting 2. |

---
## Segmentado  ✅ PASSED
- **Arquivo:** `src/lib/Segmentado.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 17 · template 10 · style 10  |  **Métodos:** 0

_Sem violações._

---
## afinador  ✅ PASSED
- **Arquivo:** `src/lib/afinador.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 95  |  **Métodos:** 13

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'leituraComHisterese': 4 branches (aviso: 4). |
| Clean/Params | **WARN** | Método 'leituraComHisterese': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'leituraComHisterese': nesting 2. |

---
## afinadorPrefs  ✅ PASSED
- **Arquivo:** `src/lib/afinadorPrefs.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 79  |  **Métodos:** 10

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'normalizarPref': nesting 2. |
| Clean/Nesting | **WARN** | Método 'lerAfinador': nesting 2. |

---
## biblioteca.svelte  ✅ PASSED
- **Arquivo:** `src/lib/biblioteca.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 130  |  **Métodos:** 11

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'importarPartituras': nesting 2. |

---
## busca-hinos  ❌ FAILED
- **Arquivo:** `src/lib/busca-hinos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 55.0 (WARN)
- **Linhas:** 344  |  **Métodos:** 31

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 31 funções (limite: 22). Considere dividir em módulos menores. |
| Clean/Tamanho | **FAIL** | 344 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'indexar': nesting 2. |
| Clean/Params | **WARN** | Método 'buscarNumero': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'buscarNumero': nesting 2. |
| Clean/Params | **WARN** | Método 'destacar': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'pontuar': 3 parâmetros. |

---
## cabem  ✅ PASSED
- **Arquivo:** `src/lib/cabem.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 16  |  **Métodos:** 1

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'quantosCabem': 4 parâmetros. |

---
## compartilhar  ❌ FAILED
- **Arquivo:** `src/lib/compartilhar.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 73.0 (GOOD)
- **Linhas:** 112  |  **Métodos:** 10

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'enviarAgora': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Params | **WARN** | Método 'compartilharGravacao': 4 parâmetros. |
| Clean/Método | **FAIL** | Método 'enviarAgora': 40 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'enviarAgora': 4 parâmetros. |
| Clean/Nesting | **FAIL** | Método 'enviarAgora': nesting 5 (limite: 4). Aplique guard-clauses / extraia métodos. |

---
## compassos  ✅ PASSED
- **Arquivo:** `src/lib/compassos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 50  |  **Métodos:** 4

_Sem violações._

---
## Contagem  ✅ PASSED
- **Arquivo:** `src/lib/contagem.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 31  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'iniciar': nesting 2. |

---
## contagem  ✅ PASSED
- **Arquivo:** `src/lib/contagem.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 67  |  **Métodos:** 2

_Sem violações._

---
## contexto  ❌ FAILED
- **Arquivo:** `src/lib/contexto.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 55.0 (WARN)
- **Linhas:** 209  |  **Métodos:** 14

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'contextoValido': 4 branches (aviso: 4). |
| OCP | **FAIL** | Método 'linhasDoContexto': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **WARN** | 209 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'montarContexto': 37 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **FAIL** | Método 'montarContexto': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Nesting | **WARN** | Método 'marcarMudanca': nesting 2. |
| Clean/Método | **WARN** | Método 'contextoValido': 25 linhas. |
| Clean/Nesting | **WARN** | Método 'lista': nesting 2. |
| Clean/Método | **WARN** | Método 'linhasDoContexto': 29 linhas. |
| Clean/Params | **WARN** | Método 'linhasDoContexto': 4 parâmetros. |
| Clean/Nesting | **FAIL** | Método 'linhasDoContexto': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Params | **WARN** | Método 'textoDoContexto': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'resumoDoContexto': nesting 2. |

---
## Medidor  ✅ PASSED
- **Arquivo:** `src/lib/detector.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 9  |  **Métodos:** 2

_Sem violações._

---
## Estabilizador  ❌ FAILED
- **Arquivo:** `src/lib/detector.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 49  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'entrar': 5 branches (aviso: 4). |
| Clean/Método | **WARN** | Método 'entrar': 26 linhas. |
| Clean/Nesting | **FAIL** | Método 'entrar': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |

---
## detector  ✅ PASSED
- **Arquivo:** `src/lib/detector.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 121  |  **Métodos:** 3

_Sem violações._

---
## erros  ✅ PASSED
- **Arquivo:** `src/lib/erros.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 54  |  **Métodos:** 2

_Sem violações._

---
## Escuta  ❌ FAILED
- **Arquivo:** `src/lib/escuta.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 78.0 (GOOD)
- **Linhas:** 57  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'iniciar': 5 branches (aviso: 4). |
| DIP | **FAIL** | Instancia 4 tipos concretos diretamente: Float32Array, Contexto, DOMException, Medidor. Prefira injeção de dependência. |
| Clean/Método | **FAIL** | Método 'iniciar': 45 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'iniciar': nesting 3. |

---
## estilos  ✅ PASSED
- **Arquivo:** `src/lib/estilos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 18  |  **Métodos:** 1

_Sem violações._

---
## filtroDeRuido  ✅ PASSED
- **Arquivo:** `src/lib/filtroDeRuido.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 25  |  **Métodos:** 3

_Sem violações._

---
## gravacaoEmCurso.svelte  ✅ PASSED
- **Arquivo:** `src/lib/gravacaoEmCurso.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 1

_Sem violações._

---
## Gravacoes  ❌ FAILED
- **Arquivo:** `src/lib/gravacoes.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 27.0 (FAIL)
- **Linhas:** 188  |  **Métodos:** 14

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | 14 métodos (limite: 12). Classe provavelmente faz coisas demais. |
| OCP | **WARN** | Método 'banco': 4 branches (aviso: 4). |
| OCP | **WARN** | Método 'atualizar': 5 branches (aviso: 4). |
| DIP | **WARN** | Instancia 2 tipos concretos: Intl.DateTimeFormat, Gravacoes. |
| Clean/Tamanho | **WARN** | 188 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'abrirUma': 31 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'abrirUma': nesting 3. |
| Clean/Método | **WARN** | Método 'banco': 27 linhas. |
| Clean/Nesting | **FAIL** | Método 'banco': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Nesting | **WARN** | Método 'aberto': nesting 3. |
| Clean/Método | **WARN** | Método 'salvar': 22 linhas. |
| Clean/Params | **WARN** | Método 'salvar': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'salvar': nesting 2. |
| Clean/Nesting | **FAIL** | Método 'listar': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Método | **WARN** | Método 'atualizar': 23 linhas. |
| Clean/Nesting | **WARN** | Método 'atualizar': nesting 2. |
| Clean/Nesting | **WARN** | Método 'blob': nesting 2. |
| Clean/Nesting | **FAIL** | Método 'resumo': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |

---
## gravacoes  ❌ FAILED
- **Arquivo:** `src/lib/gravacoes.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 65.0 (WARN)
- **Linhas:** 288  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 288 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Params | **WARN** | Método 'formatarData': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'formatarData': nesting 2. |
| Clean/Método | **WARN** | Método 'transacao': 24 linhas. |
| Clean/Params | **WARN** | Método 'transacao': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'transacao': nesting 3. |
| Clean/Params | **WARN** | Método 'comLimite': 3 parâmetros. |

---
## DetectorDeSom  ❌ FAILED
- **Arquivo:** `src/lib/gravador.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 85.0 (EXCELLENT)
- **Linhas:** 4  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| DIP | **FAIL** | Instancia 6 tipos concretos diretamente: Float32Array, DOMException, ArrayBuffer, Contexto, Intl.NumberFormat. Prefira injeção de dependência. |

---
## Gravador  ❌ FAILED
- **Arquivo:** `src/lib/gravador.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 25.0 (FAIL)
- **Linhas:** 183  |  **Métodos:** 15

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | 15 métodos (limite: 12). Classe provavelmente faz coisas demais. |
| OCP | **WARN** | Método 'ligarFiltro': 5 branches (aviso: 4). |
| OCP | **FAIL** | Método 'parar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| DIP | **FAIL** | Instancia 6 tipos concretos diretamente: Float32Array, DOMException, ArrayBuffer, Contexto, Intl.NumberFormat. Prefira injeção de dependência. |
| Clean/Tamanho | **WARN** | 183 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'ligarFiltro': 43 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'ligarFiltro': nesting 2. |
| Clean/Nesting | **WARN** | Método 'abrirMedidor': nesting 2. |
| Clean/Método | **FAIL** | Método 'parar': 35 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'parar': nesting 2. |
| Clean/Método | **WARN** | Método 'soltar': 29 linhas. |
| Clean/Nesting | **WARN** | Método 'soltar': nesting 2. |

---
## gravador  ❌ FAILED
- **Arquivo:** `src/lib/gravador.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 75.0 (GOOD)
- **Linhas:** 418  |  **Métodos:** 15

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 15 funções (aviso: 15). |
| Clean/Tamanho | **FAIL** | 418 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'corrigirDuracao': nesting 2. |

---
## aviso  ✅ PASSED
- **Arquivo:** `src/lib/hinario/aviso.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 25  |  **Métodos:** 3

_Sem violações._

---
## hinario.svelte  ✅ PASSED
- **Arquivo:** `src/lib/hinario/hinario.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 74  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Método | **WARN** | Método 'baixar': 29 linhas. |
| Clean/Nesting | **WARN** | Método 'baixar': nesting 3. |
| Clean/Nesting | **WARN** | Método 'remover': nesting 3. |

---
## manifesto  ✅ PASSED
- **Arquivo:** `src/lib/hinario/manifesto.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 11  |  **Métodos:** 0

_Sem violações._

---
## texto  ✅ PASSED
- **Arquivo:** `src/lib/hinario/texto.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 14  |  **Métodos:** 1

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'textoDoHinario': nesting 2. |

---
## en  ❌ FAILED
- **Arquivo:** `src/lib/i18n/en.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 75.0 (GOOD)
- **Linhas:** 507  |  **Métodos:** 0

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 507 linhas (limite: 250). Arquivo muito extenso. |

---
## es  ❌ FAILED
- **Arquivo:** `src/lib/i18n/es.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 75.0 (GOOD)
- **Linhas:** 507  |  **Métodos:** 0

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 507 linhas (limite: 250). Arquivo muito extenso. |

---
## index.svelte  ✅ PASSED
- **Arquivo:** `src/lib/i18n/index.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 79  |  **Métodos:** 7

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'preencher': 3 parâmetros. |
| Clean/Params | **WARN** | Método 't': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'tn': 4 parâmetros. |

---
## pt  ❌ FAILED
- **Arquivo:** `src/lib/i18n/pt.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 75.0 (GOOD)
- **Linhas:** 510  |  **Métodos:** 0

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 510 linhas (limite: 250). Arquivo muito extenso. |

---
## icones  ✅ PASSED
- **Arquivo:** `src/lib/icones.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 9  |  **Métodos:** 1

_Sem violações._

---
## inicio.svelte  ✅ PASSED
- **Arquivo:** `src/lib/inicio.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 9  |  **Métodos:** 0

_Sem violações._

---
## instalando.svelte  ✅ PASSED
- **Arquivo:** `src/lib/instalando.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 17  |  **Métodos:** 3

_Sem violações._

---
## instrumentos  ❌ FAILED
- **Arquivo:** `src/lib/instrumentos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 92.0 (EXCELLENT)
- **Linhas:** 90  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'tipoDaVoz': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |

---
## karaoke  ✅ PASSED
- **Arquivo:** `src/lib/karaoke.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 94.0 (EXCELLENT)
- **Linhas:** 82  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'confere': nesting 3. |
| Clean/Nesting | **WARN** | Método 'marcasDaVez': nesting 3. |

---
## leitura  ✅ PASSED
- **Arquivo:** `src/lib/leitura.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 33  |  **Métodos:** 4

_Sem violações._

---
## letra  ✅ PASSED
- **Arquivo:** `src/lib/letra.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 46  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Método | **WARN** | Método 'estrofes': 20 linhas. |
| Clean/Nesting | **WARN** | Método 'estrofes': nesting 3. |

---
## licencas-textos  ✅ PASSED
- **Arquivo:** `src/lib/licencas-textos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 14  |  **Métodos:** 0

_Sem violações._

---
## licencas  ❌ FAILED
- **Arquivo:** `src/lib/licencas.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 82.0 (GOOD)
- **Linhas:** 172  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'textoDaLicenca': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **WARN** | 172 linhas (aviso: 150). |

---
## metaGravacao  ✅ PASSED
- **Arquivo:** `src/lib/metaGravacao.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 41  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'normalizarMeta': nesting 2. |

---
## EstadoMetronomo  ❌ FAILED
- **Arquivo:** `src/lib/metronomo.svelte.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 92.0 (EXCELLENT)
- **Linhas:** 83  |  **Métodos:** 12

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | 12 métodos (limite: 12). Classe provavelmente faz coisas demais. |
| DIP | **WARN** | Instancia 2 tipos concretos: Metronomo, EstadoMetronomo. |

---
## Metronomo  ❌ FAILED
- **Arquivo:** `src/lib/metronomo.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 63.0 (WARN)
- **Linhas:** 152  |  **Métodos:** 18

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | 18 métodos (limite: 12). Classe provavelmente faz coisas demais. |
| OCP | **WARN** | Método 'iniciar': 5 branches (aviso: 4). |
| Clean/Tamanho | **WARN** | 152 linhas (aviso: 150). |
| Clean/Método | **WARN** | Método 'iniciar': 28 linhas. |
| Clean/Nesting | **WARN** | Método 'iniciar': nesting 2. |
| Clean/Nesting | **WARN** | Método 'fechar': nesting 2. |
| Clean/Método | **WARN** | Método 'olharAdiante': 20 linhas. |
| Clean/Nesting | **WARN** | Método 'cancelarAgendados': nesting 2. |

---
## metronomo  ❌ FAILED
- **Arquivo:** `src/lib/metronomo.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 72.0 (GOOD)
- **Linhas:** 359  |  **Métodos:** 12

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 359 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Params | **WARN** | Método 'progressoNoCompasso': 4 parâmetros. |
| Clean/Params | **WARN** | Método 'posicaoDoPendulo': 3 parâmetros. |

---
## metronomoPrefs  ✅ PASSED
- **Arquivo:** `src/lib/metronomoPrefs.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 59  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'normalizarPref': 5 branches (aviso: 4). |
| Clean/Nesting | **WARN** | Método 'normalizarPref': nesting 2. |

---
## navegacao  ✅ PASSED
- **Arquivo:** `src/lib/navegacao.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 15  |  **Métodos:** 1

_Sem violações._

---
## notacao.svelte  ✅ PASSED
- **Arquivo:** `src/lib/notacao.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 29  |  **Métodos:** 3

_Sem violações._

---
## notacao  ✅ PASSED
- **Arquivo:** `src/lib/notacao.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 69  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'nomeDaNotaPorExtenso': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'nomeDaTonalidade': 3 parâmetros. |

---
## notas  ✅ PASSED
- **Arquivo:** `src/lib/notas.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 94.0 (EXCELLENT)
- **Linhas:** 116  |  **Métodos:** 10

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'indexarNotas': nesting 3. |
| Clean/Params | **WARN** | Método 'notasEm': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'acesasEm': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'acesasEm': nesting 3. |
| Clean/Params | **WARN** | Método 'notasDoPonto': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'acesasDoPonto': 3 parâmetros. |

---
## numero  ✅ PASSED
- **Arquivo:** `src/lib/numero.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 10  |  **Métodos:** 2

_Sem violações._

---
## ogg  ❌ FAILED
- **Arquivo:** `src/lib/ogg.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 80.0 (GOOD)
- **Linhas:** 117  |  **Métodos:** 10

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'escreverOgg': 4 branches (aviso: 4). |
| Clean/Método | **WARN** | Método 'pagina': 25 linhas. |
| Clean/Params | **FAIL** | Método 'pagina': 5 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Método | **FAIL** | Método 'escreverOgg': 31 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'escreverOgg': 4 parâmetros. |

---
## organizar  ❌ FAILED
- **Arquivo:** `src/lib/organizar.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 94.0 (EXCELLENT)
- **Linhas:** 132  |  **Métodos:** 12

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **FAIL** | Método 'mesclar': 5 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Params | **WARN** | Método 'filtrar': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'filtrar': nesting 2. |
| Clean/Params | **WARN** | Método 'nomeDaGravacao': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'agrupar': nesting 2. |

---
## pacote  ✅ PASSED
- **Arquivo:** `src/lib/pacote.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 52  |  **Métodos:** 4

_Sem violações._

---
## partitura  ✅ PASSED
- **Arquivo:** `src/lib/partitura.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 63  |  **Métodos:** 8

_Sem violações._

---
## baixar  ✅ PASSED
- **Arquivo:** `src/lib/partituras/baixar.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 94.0 (EXCELLENT)
- **Linhas:** 55  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'zipConferido': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'extrairDaPastaReal': nesting 2. |
| Clean/Params | **WARN** | Método 'baixarEInstalar': 4 parâmetros. |

---
## manifesto  ✅ PASSED
- **Arquivo:** `src/lib/partituras/manifesto.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 0

_Sem violações._

---
## partituras.svelte  ✅ PASSED
- **Arquivo:** `src/lib/partituras/partituras.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 73  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'baixar': 4 branches (aviso: 4). |
| Clean/Método | **WARN** | Método 'baixar': 24 linhas. |
| Clean/Nesting | **WARN** | Método 'baixar': nesting 3. |
| Clean/Nesting | **WARN** | Método 'remover': nesting 3. |

---
## tipos  ✅ PASSED
- **Arquivo:** `src/lib/partituras/tipos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 18  |  **Métodos:** 0

_Sem violações._

---
## preferencias  ❌ FAILED
- **Arquivo:** `src/lib/preferencias.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 55.0 (WARN)
- **Linhas:** 271  |  **Métodos:** 28

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 28 funções (limite: 22). Considere dividir em módulos menores. |
| OCP | **WARN** | Método 'lerVoz': 4 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 271 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'lerTudo': nesting 2. |
| Clean/Nesting | **WARN** | Método 'lerCartoes': nesting 2. |
| Clean/Nesting | **WARN** | Método 'salvarZoomPartitura': nesting 2. |
| Clean/Nesting | **WARN** | Método 'lerAjustes': nesting 2. |
| Clean/Nesting | **WARN** | Método 'salvarAjustes': nesting 2. |

---
## realista  ✅ PASSED
- **Arquivo:** `src/lib/realista.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 73  |  **Métodos:** 6

_Sem violações._

---
## reproducao.svelte  ❌ FAILED
- **Arquivo:** `src/lib/reproducao.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 28.0 (FAIL)
- **Linhas:** 394  |  **Métodos:** 28

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 28 funções (limite: 22). Considere dividir em módulos menores. |
| OCP | **WARN** | Método 'irPara': 4 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 394 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Método | **FAIL** | Método 'tocar': 58 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'tocar': nesting 3. |
| Clean/Método | **FAIL** | Método 'reagendar': 40 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'reagendar': nesting 2. |
| Clean/Método | **WARN** | Método 'irPara': 22 linhas. |

---
## rotulo-vez  ✅ PASSED
- **Arquivo:** `src/lib/rotulo-vez.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 21  |  **Métodos:** 4

_Sem violações._

---
## ruido  ✅ PASSED
- **Arquivo:** `src/lib/ruido.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 35  |  **Métodos:** 1

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'criarFiltro': nesting 2. |

---
## saidaAudio  ✅ PASSED
- **Arquivo:** `src/lib/saidaAudio.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 96.0 (EXCELLENT)
- **Linhas:** 107  |  **Métodos:** 13

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'lerModos': nesting 2. |
| Clean/Método | **WARN** | Método 'criarContexto': 21 linhas. |
| Clean/Nesting | **WARN** | Método 'criarContexto': nesting 2. |

---
## servico  ✅ PASSED
- **Arquivo:** `src/lib/servico.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 82.0 (GOOD)
- **Linhas:** 161  |  **Métodos:** 18

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 18 funções (aviso: 15). |
| Clean/Tamanho | **WARN** | 161 linhas (aviso: 150). |
| Clean/Nesting | **WARN** | Método 'sincronizarServico': nesting 2. |

---
## Sintetizador  ✅ PASSED
- **Arquivo:** `src/lib/sintetizador.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 82.0 (GOOD)
- **Linhas:** 75  |  **Métodos:** 9

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | 9 métodos (aviso: 8). Considere extrair responsabilidades. |
| Clean/Params | **WARN** | Método 'real': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'real': nesting 3. |
| Clean/Método | **WARN** | Método 'parar': 28 linhas. |
| Clean/Nesting | **WARN** | Método 'parar': nesting 2. |

---
## sintetizador  ❌ FAILED
- **Arquivo:** `src/lib/sintetizador.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 57.0 (WARN)
- **Linhas:** 298  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 298 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Método | **FAIL** | Método 'agendarNota': 52 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **FAIL** | Método 'agendarNota': 8 parâmetros (limite: 5). Use um objeto de comando/DTO. |

---
## armazenamento  ✅ PASSED
- **Arquivo:** `src/lib/sons/armazenamento.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 47  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'guardar': nesting 2. |

---
## baixar  ❌ FAILED
- **Arquivo:** `src/lib/sons/baixar.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 84.0 (GOOD)
- **Linhas:** 57  |  **Métodos:** 1

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'baixarZip': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **FAIL** | Método 'baixarZip': 45 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'baixarZip': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'baixarZip': nesting 3. |

---
## ErroPacote  ✅ PASSED
- **Arquivo:** `src/lib/sons/extrair.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| DIP | **WARN** | Instancia 2 tipos concretos: ErroPacote, Uint8Array. |

---
## extrair  ❌ FAILED
- **Arquivo:** `src/lib/sons/extrair.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 84.0 (GOOD)
- **Linhas:** 66  |  **Métodos:** 5

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'extrairEConferir': 5 branches (aviso: 4). |
| Clean/Método | **FAIL** | Método 'extrairEConferir': 32 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'extrairEConferir': nesting 3. |

---
## formato  ✅ PASSED
- **Arquivo:** `src/lib/sons/formato.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 5  |  **Métodos:** 1

_Sem violações._

---
## manifesto  ✅ PASSED
- **Arquivo:** `src/lib/sons/manifesto.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 0

_Sem violações._

---
## pacotes.svelte  ✅ PASSED
- **Arquivo:** `src/lib/sons/pacotes.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 93.0 (EXCELLENT)
- **Linhas:** 93  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Método | **WARN** | Método 'baixar': 27 linhas. |
| Clean/Nesting | **WARN** | Método 'baixar': nesting 3. |

---
## tipos  ✅ PASSED
- **Arquivo:** `src/lib/sons/tipos.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 25  |  **Métodos:** 1

_Sem violações._

---
## SuavizadorDeCents  ❌ FAILED
- **Arquivo:** `src/lib/suavizador.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 87.0 (EXCELLENT)
- **Linhas:** 36  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'entrar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **FAIL** | Método 'entrar': 31 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'entrar': nesting 2. |

---
## TelaLigada  ✅ PASSED
- **Arquivo:** `src/lib/telaLigada.svelte.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 4  |  **Métodos:** 1

_Sem violações._

---
## tema.svelte  ✅ PASSED
- **Arquivo:** `src/lib/tema.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 81  |  **Métodos:** 9

_Sem violações._

---
## tempo  ✅ PASSED
- **Arquivo:** `src/lib/tempo.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 14  |  **Métodos:** 2

_Sem violações._

---
## timbres  ❌ FAILED
- **Arquivo:** `src/lib/timbres.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 72.0 (GOOD)
- **Linhas:** 172  |  **Métodos:** 16

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 16 funções (aviso: 15). |
| OCP | **WARN** | Método 'harmonicosEm': 4 branches (aviso: 4). |
| Clean/Tamanho | **WARN** | 172 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'harmonicosEm': 32 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'harmonicosEm': nesting 2. |
| Clean/Nesting | **WARN** | Método 'perfilDaNota': nesting 2. |

---
## TomSustentado  ✅ PASSED
- **Arquivo:** `src/lib/tom.ts`
- **Tipo:** Classe
- **Lang:** ts  |  **Score:** 96.0 (EXCELLENT)
- **Linhas:** 74  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | 8 métodos (aviso: 8). Considere extrair responsabilidades. |
| Clean/Método | **WARN** | Método 'tocar': 27 linhas. |
| Clean/Nesting | **WARN** | Método 'sonda': nesting 2. |

---
## ultimoHino.svelte  ✅ PASSED
- **Arquivo:** `src/lib/ultimoHino.svelte.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 17  |  **Métodos:** 2

_Sem violações._

---
## vezes  ✅ PASSED
- **Arquivo:** `src/lib/vezes.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 115  |  **Métodos:** 10

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'ehFinal': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'vozesDaVez': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'partesDoTudo': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'partesDoTudo': nesting 2. |
| Clean/Params | **WARN** | Método 'montarTudo': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'montarTudo': nesting 2. |
| Clean/Params | **WARN** | Método 'parteNaBatida': 3 parâmetros. |

---
## webm  ❌ FAILED
- **Arquivo:** `src/lib/webm.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 79.0 (GOOD)
- **Linhas:** 114  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'lerOpusDoWebm': 18 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **FAIL** | Método 'lerOpusDoWebm': 65 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'lerOpusDoWebm': nesting 3. |

---
## +layout  ✅ PASSED
- **Arquivo:** `src/routes/+layout.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 51 · template 4 · style 57  |  **Métodos:** 5

_Sem violações._

---
## +layout  ✅ PASSED
- **Arquivo:** `src/routes/+layout.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 0

_Sem violações._

---
## +page  ✅ PASSED
- **Arquivo:** `src/routes/+page.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** script 116 · template 131 · style 52  |  **Métodos:** 8

_Sem violações._

---
## ajustes/+page  ✅ PASSED
- **Arquivo:** `src/routes/ajustes/+page.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 79.0 (GOOD)
- **Linhas:** script 176 · template 251 · style 51  |  **Métodos:** 18

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 18 funções (aviso: 15). |
| Clean/Tamanho | **WARN** | 176 linhas (aviso: 150). |
| Clean/Nesting | **WARN** | Método 'remover': nesting 3. |
| Clean/Template | **WARN** | Template com 251 linhas (aviso: 250) — avalie extrair sub-componentes. |

---
## hino/[numero]/+page  ✅ PASSED
- **Arquivo:** `src/routes/hino/[numero]/+page.svelte`
- **Tipo:** Módulo
- **Lang:** svelte  |  **Score:** 86.0 (EXCELLENT)
- **Linhas:** script 204 · template 146 · style 30  |  **Métodos:** 15

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 15 funções (aviso: 15). |
| OCP | **WARN** | Método 'atualizarKaraoke': 4 branches (aviso: 4). |
| OCP | **WARN** | Método '$effect@L163': 4 branches (aviso: 4). |
| Clean/Tamanho | **WARN** | 204 linhas (aviso: 150). |
| Clean/Nesting | **WARN** | Método '$effect@L72': nesting 2. |
| Clean/Método | **WARN** | Método '$effect@L138': 21 linhas. |
| Clean/Nesting | **WARN** | Método '$effect@L138': nesting 2. |

---
## build  ✅ PASSED
- **Arquivo:** `src-tauri/build.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 98.0 (EXCELLENT)
- **Linhas:** 21  |  **Métodos:** 1

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Rust/Unwrap | **WARN** | Método 'main': 2 unwrap()/expect() (aviso: 2). |

---
## MainActivity  ✅ PASSED
- **Arquivo:** `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/MainActivity.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 73  |  **Métodos:** 7

_Sem violações._

---
## PonteCompartilhar  ❌ FAILED
- **Arquivo:** `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/PonteCompartilhar.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 86.0 (EXCELLENT)
- **Linhas:** 132  |  **Métodos:** 7

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Método | **WARN** | Método 'comecar': 21 linhas. |
| Clean/Método | **FAIL** | Método 'enviarComTexto': 41 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'enviarComTexto': nesting 2. |

---
## PonteServico  ❌ FAILED
- **Arquivo:** `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/PonteServico.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 60.0 (WARN)
- **Linhas:** 227  |  **Métodos:** 13

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | 13 métodos (limite: 12). Classe provavelmente faz coisas demais. |
| OCP | **WARN** | Método 'ligar': 4 branches (aviso: 4). |
| Clean/Tamanho | **WARN** | 227 linhas (aviso: 150). |
| Clean/Nesting | **WARN** | Método 'temFone': nesting 2. |
| Clean/Nesting | **WARN** | Método 'rotaDeSaida': nesting 2. |
| Clean/Método | **FAIL** | Método 'ligar': 31 linhas (limite: 30). Extraia sub-métodos. |

---
## ServicoAudio  ❌ FAILED
- **Arquivo:** `src-tauri/gen/android/app/src/main/java/br/pro/bibliotecamusical/ServicoAudio.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 68.0 (WARN)
- **Linhas:** 221  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | 8 métodos (aviso: 8). Considere extrair responsabilidades. |
| OCP | **FAIL** | Método 'onStartCommand': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **WARN** | 221 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'onStartCommand': 51 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'onStartCommand': 3 parâmetros. |
| Clean/Método | **WARN** | Método 'montarNotificacao': 26 linhas. |

---
## BuildTask  ✅ PASSED
- **Arquivo:** `src-tauri/gen/android/buildSrc/src/main/java/br/pro/bibliotecamusical/kotlin/BuildTask.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 89.0 (EXCELLENT)
- **Linhas:** 75  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Método | **WARN** | Método 'assemble': 28 linhas. |
| Clean/Nesting | **WARN** | Método 'assemble': nesting 3. |
| Clean/Método | **WARN** | Método 'runTauriCli': 21 linhas. |

---
## Config  ✅ PASSED
- **Arquivo:** `src-tauri/gen/android/buildSrc/src/main/java/br/pro/bibliotecamusical/kotlin/RustPlugin.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 3  |  **Métodos:** 0

_Sem violações._

---
## RustPlugin  ✅ PASSED
- **Arquivo:** `src-tauri/gen/android/buildSrc/src/main/java/br/pro/bibliotecamusical/kotlin/RustPlugin.kt`
- **Tipo:** Classe
- **Lang:** kotlin  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 73  |  **Métodos:** 1

_Sem violações._

---
## Compassos  ✅ PASSED
- **Arquivo:** `src-tauri/src/hinario.rs`
- **Tipo:** Receiver
- **Lang:** rust  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 5  |  **Métodos:** 1

_Sem violações._

---
## Sincronia  ✅ PASSED
- **Arquivo:** `src-tauri/src/hinario.rs`
- **Tipo:** Receiver
- **Lang:** rust  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 3  |  **Métodos:** 1

_Sem violações._

---
## hinario  ❌ FAILED
- **Arquivo:** `src-tauri/src/hinario.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 50.0 (WARN)
- **Linhas:** 351  |  **Métodos:** 13

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'ler': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **FAIL** | 351 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Método | **FAIL** | Método 'ler': 48 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'ler': nesting 3. |
| Clean/Método | **WARN** | Método 'carregar': 22 linhas. |
| Clean/Nesting | **WARN** | Método 'carregar': nesting 2. |
| Clean/Nesting | **WARN** | Método 'remover': nesting 2. |

---
## hinario::testes  ❌ FAILED
- **Arquivo:** `src-tauri/src/hinario.rs`
- **Tipo:** Teste
- **Lang:** rust  |  **Score:** 36.0 (FAIL)
- **Linhas:** 500  |  **Métodos:** 37

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 500 linhas (limite: 500). Arquivo muito extenso. |

---
## lib  ✅ PASSED
- **Arquivo:** `src-tauri/src/lib.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 82  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'importar_partituras': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'ler_partitura': 3 parâmetros. |

---
## main  ✅ PASSED
- **Arquivo:** `src-tauri/src/main.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 1

_Sem violações._

---
## Limites  ✅ PASSED
- **Arquivo:** `src-tauri/src/pacote.rs`
- **Tipo:** Receiver
- **Lang:** rust  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 8  |  **Métodos:** 1

_Sem violações._

---
## Variante  ✅ PASSED
- **Arquivo:** `src-tauri/src/pacote.rs`
- **Tipo:** Receiver
- **Lang:** rust  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 1

_Sem violações._

---
## pacote  ❌ FAILED
- **Arquivo:** `src-tauri/src/pacote.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 6.0 (FAIL)
- **Linhas:** 472  |  **Métodos:** 20

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 20 funções (aviso: 15). |
| OCP | **FAIL** | Método 'importar_zip_com_progresso': 11 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'preparar': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'ler_partitura': 4 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 472 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Método | **WARN** | Método 'classificar': 22 linhas. |
| Clean/Nesting | **WARN** | Método 'classificar': nesting 2. |
| Clean/Params | **WARN** | Método 'ler_entrada': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'importar_base64_com': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'importar_base64_progresso': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'importar_base64_com_progresso': 4 parâmetros. |
| Clean/Params | **WARN** | Método 'importar_zip_com': 3 parâmetros. |
| Clean/Método | **FAIL** | Método 'importar_zip_com_progresso': 104 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'importar_zip_com_progresso': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'importar_zip_com_progresso': nesting 2. |
| Clean/Método | **FAIL** | Método 'preparar': 73 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **FAIL** | Método 'preparar': 7 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Nesting | **WARN** | Método 'preparar': nesting 3. |
| Clean/Nesting | **WARN** | Método 'numeros': nesting 2. |
| Clean/Método | **WARN** | Método 'ler_partitura': 29 linhas. |
| Clean/Params | **WARN** | Método 'ler_partitura': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'ler_partitura': nesting 2. |

---
## pacote::testes  ❌ FAILED
- **Arquivo:** `src-tauri/src/pacote.rs`
- **Tipo:** Teste
- **Lang:** rust  |  **Score:** 0.0 (FAIL)
- **Linhas:** 1360  |  **Métodos:** 65

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 1360 linhas (limite: 500). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'conteudo_real': nesting 3. |
| Clean/Nesting | **WARN** | Método 'arquivos': nesting 3. |
| Clean/Método | **WARN** | Método 'classifica_so_os_nomes_exatos': 76 linhas. |

---
## svg  ❌ FAILED
- **Arquivo:** `src-tauri/src/svg.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 43.0 (FAIL)
- **Linhas:** 291  |  **Métodos:** 9

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'escrever': 13 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'valor_final': 5 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 291 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Método | **WARN** | Método 'limpar_com': 23 linhas. |
| Clean/Nesting | **WARN** | Método 'limpar_com': nesting 2. |
| Clean/Método | **FAIL** | Método 'escrever': 77 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'escrever': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'escrever': nesting 3. |
| Clean/Método | **WARN** | Método 'valor_final': 25 linhas. |
| Clean/Nesting | **WARN** | Método 'valor_final': nesting 2. |
| Clean/Params | **WARN** | Método 'escapar': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'escapar': nesting 2. |

---
## svg::testes  ✅ PASSED
- **Arquivo:** `src-tauri/src/svg.rs`
- **Tipo:** Teste
- **Lang:** rust  |  **Score:** 73.0 (GOOD)
- **Linhas:** 477  |  **Métodos:** 28

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **WARN** | 477 linhas (aviso: 300). |
| Clean/Nesting | **WARN** | Método 'svgs_gerados_passam_na_limpeza': nesting 4. |

---
## afinador.test  ✅ PASSED
- **Arquivo:** `tests/afinador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 260  |  **Métodos:** 1

_Sem violações._

---
## amostras  ✅ PASSED
- **Arquivo:** `tests/amostras.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 27  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'escada': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'hinoComFinal': nesting 2. |

---
## busca-hinos.test  ✅ PASSED
- **Arquivo:** `tests/busca-hinos.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 356  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **WARN** | 356 linhas (aviso: 300). |

---
## cabem.test  ✅ PASSED
- **Arquivo:** `tests/cabem.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 73  |  **Métodos:** 0

_Sem violações._

---
## compartilhar.test  ✅ PASSED
- **Arquivo:** `tests/compartilhar.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 134  |  **Métodos:** 6

_Sem violações._

---
## compassos.test  ✅ PASSED
- **Arquivo:** `tests/compassos.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 106  |  **Métodos:** 0

_Sem violações._

---
## contagem.test  ✅ PASSED
- **Arquivo:** `tests/contagem.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 150  |  **Métodos:** 2

_Sem violações._

---
## contexto.test  ✅ PASSED
- **Arquivo:** `tests/contexto.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 162  |  **Métodos:** 4

_Sem violações._

---
## detector.test  ✅ PASSED
- **Arquivo:** `tests/detector.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 129  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'som': 4 parâmetros. |

---
## erros.test  ✅ PASSED
- **Arquivo:** `tests/erros.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 56  |  **Métodos:** 3

_Sem violações._

---
## estilos.test  ✅ PASSED
- **Arquivo:** `tests/estilos.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 129  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'executar': nesting 3. |

---
## filtroDeRuido.test  ✅ PASSED
- **Arquivo:** `tests/filtroDeRuido.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 23  |  **Métodos:** 0

_Sem violações._

---
## opus  ✅ PASSED
- **Arquivo:** `tests/fixtures/opus.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 5  |  **Métodos:** 1

_Sem violações._

---
## gravacoes.test  ✅ PASSED
- **Arquivo:** `tests/gravacoes.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 388  |  **Métodos:** 16

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **WARN** | 388 linhas (aviso: 300). |
| Clean/Nesting | **WARN** | Método 'fabricaMuda': nesting 3. |

---
## AudioFalso  ✅ PASSED
- **Arquivo:** `tests/gravador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## Trilha  ✅ PASSED
- **Arquivo:** `tests/gravador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 4  |  **Métodos:** 2

_Sem violações._

---
## RecorderFalso  ✅ PASSED
- **Arquivo:** `tests/gravador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 17  |  **Métodos:** 6

_Sem violações._

---
## ContextoFalso  ✅ PASSED
- **Arquivo:** `tests/gravador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 17  |  **Métodos:** 6

_Sem violações._

---
## Suspenso  ✅ PASSED
- **Arquivo:** `tests/gravador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## gravador.test  ✅ PASSED
- **Arquivo:** `tests/gravador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 475  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **WARN** | 475 linhas (aviso: 300). |
| Clean/Nesting | **WARN** | Método 'preparar': nesting 3. |
| Clean/Nesting | **WARN** | Método 'preparar': nesting 3. |

---
## hinario-baixar.test  ✅ PASSED
- **Arquivo:** `tests/hinario-baixar.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 93  |  **Métodos:** 2

_Sem violações._

---
## instrumento.test  ✅ PASSED
- **Arquivo:** `tests/instrumento.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 34  |  **Métodos:** 1

_Sem violações._

---
## karaoke.test  ✅ PASSED
- **Arquivo:** `tests/karaoke.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 79  |  **Métodos:** 0

_Sem violações._

---
## leitura.test  ✅ PASSED
- **Arquivo:** `tests/leitura.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 94  |  **Métodos:** 0

_Sem violações._

---
## letra.test  ✅ PASSED
- **Arquivo:** `tests/letra.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 90  |  **Métodos:** 0

_Sem violações._

---
## licencas.test  ✅ PASSED
- **Arquivo:** `tests/licencas.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 88  |  **Métodos:** 7

_Sem violações._

---
## metaGravacao.test  ✅ PASSED
- **Arquivo:** `tests/metaGravacao.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 63  |  **Métodos:** 1

_Sem violações._

---
## OscFalso  ✅ PASSED
- **Arquivo:** `tests/metronomo.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 12  |  **Métodos:** 4

_Sem violações._

---
## metronomo.test  ✅ PASSED
- **Arquivo:** `tests/metronomo.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 375  |  **Métodos:** 14

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **WARN** | 375 linhas (aviso: 300). |
| Clean/Nesting | **WARN** | Método 'ganhoFalso': nesting 3. |

---
## metronomoPrefs.test  ✅ PASSED
- **Arquivo:** `tests/metronomoPrefs.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 60  |  **Métodos:** 1

_Sem violações._

---
## notas.test  ✅ PASSED
- **Arquivo:** `tests/notas.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 165  |  **Métodos:** 5

_Sem violações._

---
## numero.test  ✅ PASSED
- **Arquivo:** `tests/numero.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 21  |  **Métodos:** 0

_Sem violações._

---
## ogg.test  ✅ PASSED
- **Arquivo:** `tests/ogg.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 114  |  **Métodos:** 7

_Sem violações._

---
## organizar.test  ✅ PASSED
- **Arquivo:** `tests/organizar.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 188  |  **Métodos:** 13

_Sem violações._

---
## pacote.test  ✅ PASSED
- **Arquivo:** `tests/pacote.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 81  |  **Métodos:** 4

_Sem violações._

---
## partitura-classes.test  ✅ PASSED
- **Arquivo:** `tests/partitura-classes.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 60  |  **Métodos:** 3

_Sem violações._

---
## partitura.test  ✅ PASSED
- **Arquivo:** `tests/partitura.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 142  |  **Métodos:** 0

_Sem violações._

---
## partituras-baixar.test  ✅ PASSED
- **Arquivo:** `tests/partituras-baixar.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 144  |  **Métodos:** 5

_Sem violações._

---
## preferencias.test  ✅ PASSED
- **Arquivo:** `tests/preferencias.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 240  |  **Métodos:** 2

_Sem violações._

---
## realista.test  ✅ PASSED
- **Arquivo:** `tests/realista.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 45  |  **Métodos:** 1

_Sem violações._

---
## FakeCtx  ✅ PASSED
- **Arquivo:** `tests/saidaAudio.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 3  |  **Métodos:** 1

_Sem violações._

---
## saidaAudio.test  ✅ PASSED
- **Arquivo:** `tests/saidaAudio.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 126  |  **Métodos:** 4

_Sem violações._

---
## servico.test  ✅ PASSED
- **Arquivo:** `tests/servico.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 233  |  **Métodos:** 14

_Sem violações._

---
## FakeCtx  ✅ PASSED
- **Arquivo:** `tests/sintetizador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 58  |  **Métodos:** 19

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'createBiquadFilter': nesting 3. |

---
## sintetizador.test  ✅ PASSED
- **Arquivo:** `tests/sintetizador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 227  |  **Métodos:** 4

_Sem violações._

---
## sons-extrair.test  ✅ PASSED
- **Arquivo:** `tests/sons-extrair.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 87  |  **Métodos:** 7

_Sem violações._

---
## suavizador.test  ✅ PASSED
- **Arquivo:** `tests/suavizador.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 137  |  **Métodos:** 3

_Sem violações._

---
## timbres.test  ✅ PASSED
- **Arquivo:** `tests/timbres.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 187  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'mix': 3 parâmetros. |

---
## ParamFalso  ✅ PASSED
- **Arquivo:** `tests/tom.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 12  |  **Métodos:** 4

_Sem violações._

---
## OscilatorFalso  ✅ PASSED
- **Arquivo:** `tests/tom.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 10  |  **Métodos:** 4

_Sem violações._

---
## GanhoFalso  ✅ PASSED
- **Arquivo:** `tests/tom.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 3  |  **Métodos:** 1

_Sem violações._

---
## ContextoFalso  ✅ PASSED
- **Arquivo:** `tests/tom.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 32  |  **Métodos:** 9

_Sem violações._

---
## tom.test  ✅ PASSED
- **Arquivo:** `tests/tom.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 161  |  **Métodos:** 2

_Sem violações._

---
## vezes.test  ✅ PASSED
- **Arquivo:** `tests/vezes.test.ts`
- **Tipo:** Teste
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 139  |  **Métodos:** 1

_Sem violações._

---
## analisar-timbres  ❌ FAILED
- **Arquivo:** `tools/analisar-timbres.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 0.0 (FAIL)
- **Linhas:** 515  |  **Métodos:** 23

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 23 funções (limite: 22). Considere dividir em módulos menores. |
| OCP | **WARN** | Método 'espectro_harmonico': 5 branches (aviso: 4). |
| OCP | **FAIL** | Método 'analisar_nota': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'comparar_orgaos': 14 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'nivel_do_instrumento': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'comparar_niveis': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'interpolar': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'medir_distancia': 5 branches (aviso: 4). |
| OCP | **FAIL** | Método 'calibrar': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'main': 17 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **FAIL** | 515 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Params | **WARN** | Método 'rms_janelas': 3 parâmetros. |
| Clean/Método | **WARN** | Método 'espectro_harmonico': 26 linhas. |
| Clean/Params | **WARN** | Método 'espectro_harmonico': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'espectro_harmonico': nesting 2. |
| Clean/Método | **WARN** | Método 'corte_de_abertura': 21 linhas. |
| Clean/Params | **WARN** | Método 'corte_de_abertura': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'corte_de_abertura': nesting 2. |
| Clean/Método | **FAIL** | Método 'analisar_nota': 44 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'analisar_nota': nesting 2. |
| Clean/Params | **WARN** | Método 'amplitudes_em': 3 parâmetros. |
| Clean/Método | **FAIL** | Método 'comparar_orgaos': 46 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'comparar_orgaos': nesting 2. |
| Clean/Método | **WARN** | Método 'nivel_do_instrumento': 21 linhas. |
| Clean/Params | **WARN** | Método 'nivel_do_instrumento': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'nivel_do_instrumento': nesting 2. |
| Clean/Método | **FAIL** | Método 'comparar_niveis': 33 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Método | **WARN** | Método 'medir_distancia': 28 linhas. |
| Clean/Nesting | **WARN** | Método 'medir_distancia': nesting 3. |
| Clean/Método | **WARN** | Método 'calibrar': 26 linhas. |
| Clean/Nesting | **WARN** | Método 'calibrar': nesting 2. |
| Clean/Método | **FAIL** | Método 'main': 59 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'main': nesting 3. |

---
## baixar-sons-gm  ✅ PASSED
- **Arquivo:** `tools/baixar-sons-gm.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 93.0 (EXCELLENT)
- **Linhas:** 65  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'main': 5 branches (aviso: 4). |
| Clean/Método | **WARN** | Método 'main': 24 linhas. |
| Clean/Nesting | **WARN** | Método 'main': nesting 2. |

---
## contraste  ❌ FAILED
- **Arquivo:** `tools/contraste.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 51.0 (WARN)
- **Linhas:** 186  |  **Métodos:** 5

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'ler_tokens': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'main': 32 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **WARN** | 186 linhas (aviso: 150). |
| Clean/Método | **FAIL** | Método 'ler_tokens': 36 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'ler_tokens': nesting 2. |
| Clean/Método | **FAIL** | Método 'main': 86 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **FAIL** | Método 'main': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |

---
## ErroIcone  ✅ PASSED
- **Arquivo:** `tools/gerar-icone-do-app.py`
- **Tipo:** Classe
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## gerar-icone-do-app  ❌ FAILED
- **Arquivo:** `tools/gerar-icone-do-app.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 67.0 (WARN)
- **Linhas:** 227  |  **Métodos:** 10

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'separar_camadas': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'desenhar': 4 branches (aviso: 4). |
| OCP | **FAIL** | Método 'principal': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **WARN** | 227 linhas (aviso: 150). |
| Clean/Método | **WARN** | Método 'separar_camadas': 22 linhas. |
| Clean/Params | **WARN** | Método 'desenhar': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'raio_maximo': nesting 3. |
| Clean/Nesting | **WARN** | Método 'sem_alfa': nesting 2. |
| Clean/Método | **FAIL** | Método 'gerar': 33 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'gerar': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'gerar': nesting 2. |
| Clean/Método | **WARN** | Método 'principal': 20 linhas. |
| Clean/Nesting | **WARN** | Método 'principal': nesting 2. |

---
## ErroHino  ✅ PASSED
- **Arquivo:** `tools/gerar-partituras.py`
- **Tipo:** Classe
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## gerar-partituras  ❌ FAILED
- **Arquivo:** `tools/gerar-partituras.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 0.0 (FAIL)
- **Linhas:** 429  |  **Métodos:** 21

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **WARN** | Módulo com 21 funções (aviso: 15). |
| OCP | **WARN** | Método 'achar_musescore': 5 branches (aviso: 4). |
| OCP | **WARN** | Método 'mscx_para_musicxml': 4 branches (aviso: 4). |
| OCP | **WARN** | Método 'gravar': 4 branches (aviso: 4). |
| OCP | **FAIL** | Método 'tempos_no_compasso': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'marcar_notas': 13 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'tempos_do_desenho': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'gerar_hino': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'processar': 8 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'principal': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **FAIL** | 429 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Params | **WARN** | Método 'achar_musescore': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'achar_musescore': nesting 2. |
| Clean/Params | **WARN** | Método 'mscx_para_musicxml': 4 parâmetros. |
| Clean/Nesting | **WARN** | Método 'gravar': nesting 2. |
| Clean/Método | **WARN** | Método 'tempos_no_compasso': 23 linhas. |
| Clean/Nesting | **FAIL** | Método 'tempos_no_compasso': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Nesting | **WARN** | Método 'inicios_absolutos': nesting 3. |
| Clean/Método | **FAIL** | Método 'marcar_notas': 65 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'marcar_notas': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'marcar_notas': nesting 3. |
| Clean/Método | **WARN** | Método 'tempos_do_desenho': 24 linhas. |
| Clean/Params | **WARN** | Método 'tempos_do_desenho': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'tempos_do_desenho': nesting 3. |
| Clean/Método | **FAIL** | Método 'gerar_hino': 38 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **FAIL** | Método 'gerar_hino': 9 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Nesting | **WARN** | Método 'gerar_hino': nesting 3. |
| Clean/Params | **FAIL** | Método 'processar': 8 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Nesting | **WARN** | Método 'processar': nesting 2. |
| Clean/Método | **FAIL** | Método 'principal': 44 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'principal': nesting 2. |

---
## montar-manifesto-hinario  ❌ FAILED
- **Arquivo:** `tools/montar-manifesto-hinario.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 88.0 (EXCELLENT)
- **Linhas:** 72  |  **Métodos:** 2

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'montar': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **WARN** | Método 'montar': 23 linhas. |

---
## montar-manifesto-partituras  ✅ PASSED
- **Arquivo:** `tools/montar-manifesto-partituras.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 54  |  **Métodos:** 2

_Sem violações._

---
## montar-manifesto-sons  ❌ FAILED
- **Arquivo:** `tools/montar-manifesto-sons.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 79.0 (GOOD)
- **Linhas:** 69  |  **Métodos:** 1

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'main': 14 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **FAIL** | Método 'main': 43 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'main': nesting 3. |

---
## montar-pacote  ❌ FAILED
- **Arquivo:** `tools/montar-pacote.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 79.0 (GOOD)
- **Linhas:** 84  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'principal': 9 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Nesting | **WARN** | Método 'escrever_zip': nesting 3. |
| Clean/Método | **FAIL** | Método 'principal': 31 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'principal': nesting 2. |

---
## correcoes  ❌ FAILED
- **Arquivo:** `tools/mscx2json/src/correcoes.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 42.0 (FAIL)
- **Linhas:** 263  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'ler': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'aplicar': 4 branches (aviso: 4). |
| Clean/Tamanho | **FAIL** | 263 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Params | **WARN** | Método 'palavras': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'duas_ou_mais': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'inteiro_positivo': 3 parâmetros. |
| Clean/Método | **FAIL** | Método 'ler': 77 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **FAIL** | Método 'ler': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Método | **WARN** | Método 'sequencia': 23 linhas. |
| Clean/Nesting | **WARN** | Método 'sequencia': nesting 2. |
| Clean/Método | **FAIL** | Método 'aplicar': 67 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'aplicar': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'aplicar': nesting 3. |

---
## correcoes::testes  ✅ PASSED
- **Arquivo:** `tools/mscx2json/src/correcoes.rs`
- **Tipo:** Teste
- **Lang:** rust  |  **Score:** 90.0 (EXCELLENT)
- **Linhas:** 341  |  **Métodos:** 26

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **WARN** | 341 linhas (aviso: 300). |
| Clean/Params | **WARN** | Método 's': 3 parâmetros. |

---
## main  ❌ FAILED
- **Arquivo:** `tools/mscx2json/src/main.rs`
- **Tipo:** Módulo
- **Lang:** rust  |  **Score:** 0.0 (FAIL)
- **Linhas:** 1843  |  **Métodos:** 55

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| SRP | **FAIL** | Módulo com 55 funções (limite: 22). Considere dividir em módulos menores. |
| OCP | **FAIL** | Método 'percorrer': 12 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'dividir_em_vozes': 5 branches (aviso: 4). |
| OCP | **FAIL** | Método 'corrigir_silabas': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **WARN** | Método 'separar_o_coro': 5 branches (aviso: 4). |
| OCP | **FAIL** | Método 'montar_letra': 14 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'converter_com': 28 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'para_json': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'executar': 7 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Tamanho | **FAIL** | 1843 linhas (limite: 250). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'liga_inicio': nesting 2. |
| Clean/Nesting | **WARN** | Método 'liga_fim': nesting 2. |
| Clean/Params | **WARN** | Método 'fecha_asteriscos_na_respiracao': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'fecha_asteriscos_na_respiracao': nesting 2. |
| Clean/Params | **WARN** | Método 'fecha_asterisco': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'fecha_asterisco': nesting 2. |
| Clean/Método | **FAIL** | Método 'percorrer': 100 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'percorrer': 3 parâmetros. |
| Clean/Nesting | **FAIL** | Método 'percorrer': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Params | **FAIL** | Método 'registrar': 6 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Nesting | **WARN** | Método 'registrar': nesting 2. |
| Clean/Método | **FAIL** | Método 'dividir_em_vozes': 69 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'dividir_em_vozes': nesting 3. |
| Clean/Nesting | **WARN** | Método 'palavra_a_partir': nesting 2. |
| Clean/Método | **FAIL** | Método 'corrigir_silabas': 50 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'corrigir_silabas': nesting 3. |
| Clean/Método | **FAIL** | Método 'separar_o_final': 33 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'separar_o_final': nesting 2. |
| Clean/Método | **FAIL** | Método 'separar_o_coro': 59 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'separar_o_coro': nesting 2. |
| Clean/Método | **WARN** | Método 'refrao_com_estrofe_trocada': 29 linhas. |
| Clean/Método | **FAIL** | Método 'montar_letra': 126 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'montar_letra': nesting 3. |
| Clean/Params | **WARN** | Método 'instante_na_passada': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'instante_na_passada': nesting 2. |
| Clean/Método | **WARN** | Método 'estrofes_da_passada': 29 linhas. |
| Clean/Params | **WARN** | Método 'estrofes_da_passada': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'estrofes_da_passada': nesting 3. |
| Clean/Nesting | **WARN** | Método 'texto_completo': nesting 3. |
| Clean/Método | **WARN** | Método 'texto_de_estilo': 20 linhas. |
| Clean/Nesting | **WARN** | Método 'texto_de_estilo': nesting 3. |
| Clean/Nesting | **WARN** | Método 'nomes_satb': nesting 2. |
| Clean/Método | **WARN** | Método 'registrar_marcas': 23 linhas. |
| Clean/Params | **WARN** | Método 'registrar_marcas': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'registrar_marcas': nesting 3. |
| Clean/Método | **WARN** | Método 'plano_passadas': 20 linhas. |
| Clean/Params | **WARN** | Método 'selecionar': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'selecionar': nesting 2. |
| Clean/Nesting | **WARN** | Método 'compassos_da_passada': nesting 2. |
| Clean/Método | **FAIL** | Método 'converter_com': 353 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Params | **WARN** | Método 'converter_com': 3 parâmetros. |
| Clean/Nesting | **FAIL** | Método 'converter_com': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |
| Clean/Método | **FAIL** | Método 'ler_armadura': 30 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Método | **WARN** | Método 'modo_pelo_baixo': 21 linhas. |
| Clean/Params | **WARN** | Método 'modo_pelo_baixo': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'modo_pelo_baixo': nesting 2. |
| Clean/Método | **WARN** | Método 'recortar_inicio': 23 linhas. |
| Clean/Método | **FAIL** | Método 'para_json': 47 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'para_json': nesting 2. |
| Clean/Params | **WARN** | Método 'cabecalho': 3 parâmetros. |
| Clean/Método | **FAIL** | Método 'executar': 97 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'executar': nesting 2. |

---
## main::testes  ❌ FAILED
- **Arquivo:** `tools/mscx2json/src/main.rs`
- **Tipo:** Teste
- **Lang:** rust  |  **Score:** 17.0 (FAIL)
- **Linhas:** 2020  |  **Métodos:** 129

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 2020 linhas (limite: 500). Arquivo muito extenso. |
| Clean/Nesting | **WARN** | Método 'letra_por_estrofe_com_silabas_e_quebra_na_respiracao': nesting 3. |
| Clean/Params | **WARN** | Método 'silaba_de': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'silaba_em': 3 parâmetros. |
| Clean/Params | **WARN** | Método 'comp_com_silaba': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'sincronia_marca_a_posicao_na_linha_e_o_instante_de_cada_silaba': nesting 3. |

---
## preparar-sons  ❌ FAILED
- **Arquivo:** `tools/preparar-sons.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 82.0 (GOOD)
- **Linhas:** 114  |  **Métodos:** 4

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'main': 12 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **FAIL** | Método 'main': 52 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'main': nesting 2. |

---
## SepararCamadas  ✅ PASSED
- **Arquivo:** `tools/test_gerar_icone_do_app.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 67  |  **Métodos:** 10

_Sem violações._

---
## Desenhar  ✅ PASSED
- **Arquivo:** `tools/test_gerar_icone_do_app.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 34  |  **Métodos:** 5

_Sem violações._

---
## Principal  ✅ PASSED
- **Arquivo:** `tools/test_gerar_icone_do_app.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 24  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'test_svg_que_nao_e_o_esperado_sai_com_codigo_2': nesting 3. |

---
## Imagens  ✅ PASSED
- **Arquivo:** `tools/test_gerar_icone_do_app.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 56  |  **Métodos:** 8

_Sem violações._

---
## test_gerar_icone_do_app  ✅ PASSED
- **Arquivo:** `tools/test_gerar_icone_do_app.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 251  |  **Métodos:** 2

_Sem violações._

---
## RemoverAndamento  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 16  |  **Métodos:** 5

_Sem violações._

---
## RemoverLetra  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 25  |  **Métodos:** 7

_Sem violações._

---
## NumeroDoHino  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 7  |  **Métodos:** 2

_Sem violações._

---
## InteiroPositivo  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 8  |  **Métodos:** 2

_Sem violações._

---
## AcharMusescore  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 28  |  **Métodos:** 6

_Sem violações._

---
## Ok  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## OpcoesVerovio  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 24  |  **Métodos:** 4

_Sem violações._

---
## Versoes  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 5  |  **Métodos:** 1

_Sem violações._

---
## UltimasLinhas  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 6  |  **Métodos:** 2

_Sem violações._

---
## MscxParaMusicxml  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 58  |  **Métodos:** 11

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método 'falso': 4 parâmetros. |

---
## Gravar  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 31  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'test_falha_na_escrita_no_meio_nao_deixa_arquivo_nem_temporario': nesting 3. |

---
## FalsoToolkit  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 17  |  **Métodos:** 6

_Sem violações._

---
## GerarHino  ❌ FAILED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 97.0 (EXCELLENT)
- **Linhas:** 113  |  **Métodos:** 15

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **FAIL** | Método 'roda': 5 parâmetros (limite: 5). Use um objeto de comando/DTO. |
| Clean/Nesting | **WARN** | Método 'roda': nesting 3. |
| Clean/Params | **WARN** | Método 'roda_sobre': 3 parâmetros. |
| Clean/Nesting | **WARN** | Método 'roda_sobre': nesting 3. |

---
## Espiao  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## FalhaNaSegunda  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 0  |  **Métodos:** 0

_Sem violações._

---
## Processar  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 27  |  **Métodos:** 3

_Sem violações._

---
## NumeroCurto  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 7  |  **Métodos:** 1

_Sem violações._

---
## TemposNoCompasso  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 27  |  **Métodos:** 5

_Sem violações._

---
## MarcarNotas  ✅ PASSED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 79  |  **Métodos:** 14

_Sem violações._

---
## test_gerar_partituras  ❌ FAILED
- **Arquivo:** `tools/test_gerar_partituras.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 67.0 (WARN)
- **Linhas:** 630  |  **Métodos:** 11

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Tamanho | **FAIL** | 630 linhas (limite: 500). Arquivo muito extenso. |
| Clean/Params | **WARN** | Método 'run': 3 parâmetros. |
| Clean/Params | **FAIL** | Método 'falso': 9 parâmetros (limite: 5). Use um objeto de comando/DTO. |

---
## test_montar_manifesto_hinario  ✅ PASSED
- **Arquivo:** `tools/test_montar_manifesto_hinario.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 55  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Params | **WARN** | Método '_hinario': 3 parâmetros. |

---
## NumeroDoSvg  ✅ PASSED
- **Arquivo:** `tools/test_montar_pacote.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 16  |  **Métodos:** 3

_Sem violações._

---
## Zip  ✅ PASSED
- **Arquivo:** `tools/test_montar_pacote.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 61  |  **Métodos:** 8

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'test_sem_nenhum_svg_ou_pasta_inexistente_da_erro_sem_criar_o_zip': nesting 3. |

---
## Manifesto  ✅ PASSED
- **Arquivo:** `tools/test_montar_pacote.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 52  |  **Métodos:** 6

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| Clean/Nesting | **WARN** | Método 'test_link_ruim_e_arquivo_que_nao_e_zip_dao_erro': nesting 3. |
| Clean/Nesting | **WARN** | Método 'test_erro_nao_escreve_nada': nesting 3. |

---
## test_montar_pacote  ✅ PASSED
- **Arquivo:** `tools/test_montar_pacote.py`
- **Tipo:** Teste
- **Lang:** python  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 200  |  **Métodos:** 1

_Sem violações._

---
## verificar-movimento  ❌ FAILED
- **Arquivo:** `tools/verificar-movimento.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 82.0 (GOOD)
- **Linhas:** 103  |  **Métodos:** 5

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **WARN** | Método 'blocos': 4 branches (aviso: 4). |
| OCP | **FAIL** | Método 'verificar_movimento_css': 6 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| OCP | **FAIL** | Método 'main': 10 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Nesting | **WARN** | Método 'blocos': nesting 2. |
| Clean/Nesting | **WARN** | Método 'verificar_movimento_css': nesting 3. |
| Clean/Método | **FAIL** | Método 'main': 30 linhas (limite: 30). Extraia sub-métodos. |
| Clean/Nesting | **WARN** | Método 'main': nesting 2. |

---
## verificar-traducoes  ❌ FAILED
- **Arquivo:** `tools/verificar-traducoes.py`
- **Tipo:** Módulo
- **Lang:** python  |  **Score:** 85.0 (EXCELLENT)
- **Linhas:** 62  |  **Métodos:** 3

### Violações

| Princípio | Severity | Mensagem |
|---|---|---|
| OCP | **FAIL** | Método 'main': 15 branches (limite: 6). Substitua condicionais por polimorfismo/estratégia. |
| Clean/Método | **WARN** | Método 'main': 29 linhas. |
| Clean/Nesting | **FAIL** | Método 'main': nesting 4 (limite: 4). Aplique guard-clauses / extraia métodos. |

---
## vitest.config  ✅ PASSED
- **Arquivo:** `vitest.config.ts`
- **Tipo:** Módulo
- **Lang:** ts  |  **Score:** 100.0 (EXCELLENT)
- **Linhas:** 11  |  **Métodos:** 0

_Sem violações._

---
