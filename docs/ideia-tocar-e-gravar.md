# Ideia: textos do Tocar/Gravar e o botão de gravar no Metrônomo (rascunho)

**Status:** 2026-11-29. Os textos do botão principal (Tocar, Pausar, Continuar) foram feitos na #315; o círculo de gravar no Metrônomo e os nomes do círculo estão na PR seguinte. As decisões estão em "Decisões" no fim. Separo o que foi **conferido no código** do que é **proposta minha**; o que depende de uma decisão do responsável está em "Perguntas abertas".

## O pedido (2026-11-29, do responsável)

1. Encurtar o botão principal do hino, que hoje diz **"Tocar o hino todo"**: algo como "Tocar" e "Parar".
2. Achar um **nome melhor, em português**, para o par "play" e "record".
3. O botão de gravar também **iniciar a música**, e/ou ter um **botão de gravar no Metrônomo**.

## Como é hoje (conferido no código)

| O quê | Hoje |
|---|---|
| Botão principal do hino | `Player.svelte` (`rotuloTudo`): **"Tocar o hino todo"** → **"Pausar o hino todo"** → **"Continuar o hino todo"** (`vez.tudo`, `vez.tudo_pausar`, `vez.tudo_continuar`). Sem partes (hino sem vezes), o texto já é curto: "Tocar", "Pausar", "Continuar" (`audio.*`). |
| Parar | Botão **separado** "Parar" (`audio.parar`), que só aparece com o hino tocando ou pausado. Ou seja, o principal alterna **tocar ⇄ pausar** e o parar é outro. |
| Por que "o hino todo" | Existe para se distinguir dos botões das **partes** logo abaixo (Intro, 1ª, 2ª...; o grupo se chama "Tocar só uma parte", `vez.grupo`). |
| Gravar com o hino | Desde a #312 é o **círculo dentro da pílula** `[ Tocar hino \| ● ]`. `decidirGravarComOHino`: **com fone**, toca (ou continua) o hino **e** grava; **sem fone**, só grava e explica por quê (o alto-falante entraria na gravação). Já é "gravar e iniciar a música". |
| Texto do círculo | Só `aria-label` e `title`: "Gravar com este hino" (com fone), "Gravar" (sem fone), "Parar de gravar" (gravando). |
| Metrônomo | Botão `#metronomo-iniciar` ("Iniciar" ⇄ "Parar"). **Sem botão de gravar.** Ao ligar, o hino para (um som de cada vez). Com gravação em curso: **com fone os dois seguem** (estudar gravando com o clique no ouvido), **sem fone a gravação para**. |
| Contexto da gravação | A gravação já guarda o que tocava (I-38): `lerContexto()` é lido quando o microfone chega. Por isso, na ação "gravar com o hino" a **ordem é: tocar primeiro, gravar depois**. |

## Proposta

### 1. Textos do botão principal

**Recomendo** manter os três estados e **só tirar o "o hino todo"**:

| Estado | Hoje | Proposta |
|---|---|---|
| Parado | Tocar o hino todo | **Tocar** |
| Tocando | Pausar o hino todo | **Pausar** |
| Pausado | Continuar o hino todo | **Continuar** |
| (botão à parte) | Parar | **Parar** (sem mudança) |

- Por que serve: o grupo das partes já se chama "Tocar só uma parte", e o botão principal fica no topo, grande, ao lado do círculo. Sem a concorrência de texto, "Tocar" basta.
- **Risco a conferir:** o nome acessível. O leitor de tela precisa distinguir "Tocar" (hino inteiro) de "Tocar: 1ª vez" (parte). Hoje o `aria-label` das partes já leva a vez (`vez.tocar`: "Tocar: {vez}"), então a distinção continua. Mantenho "o hino todo" **só no `aria-label`** do principal, se quisermos.
- **Alternativa B (a sua, "tocar, parar"):** principal vira **Tocar ⇄ Parar** e some a pausa. Fica mais simples, mas **perde o "continuar de onde parou"** (quem pausa para anotar uma coisa teria de recomeçar). Só vale se a pausa quase não é usada. Decisão sua.

### 2. Nomes em português

| Ideia | Usar | Motivo |
|---|---|---|
| Play | **Tocar** | É o verbo do músico ("toca o hino"). "Reproduzir" é de aparelho e longo para um botão. |
| Record | **Gravar** | Já é o termo do app (aba "Gravador"). "Rec" não existe em português. |
| Círculo (com fone) | **Tocar e gravar** | Diz o que o toque faz: os dois ao mesmo tempo. Hoje "Gravar com este hino" é longo e não diz que o hino começa. |
| Círculo (sem fone) | **Gravar** | Só grava; a linha de baixo explica por que o hino não toca. |
| Círculo (gravando) | **Parar a gravação** | Diferencia do "Parar" do hino, que fica ao lado. Hoje os dois dizem "Parar". |
| Metrônomo | **Iniciar** / **Parar** (sem mudança); círculo: **Clicar e gravar**? | "Clicar" é jargão de estúdio; a alternativa mais clara é **"Metrônomo e gravar"**. Ver perguntas. |

### 3. Botão de gravar no Metrônomo

Repete a mesma ideia da #312: o botão grande vira a pílula `[ Iniciar | ● ]`.

| Situação | O que o círculo faz |
|---|---|
| **Com fone**, metrônomo parado | Liga o clique e **começa a gravar** (clique primeiro, para o contexto I-38 ler o bpm e o compasso). |
| **Com fone**, metrônomo ligado | Só começa a gravar; o clique segue. |
| **Sem fone** | Só grava, **sem clique** (ele entraria na gravação), com a mesma linha de explicação do hino. |
| Gravando | Vira o quadrado de parar; o toque **para a gravação**. |
| "Qual nota é essa?" com o microfone aberto | Bloqueado, como no hino (dois microfones esbarram no WebView). |

**Como construir sem duplicar:** `gravarComOHino.ts` já separa a **decisão** (função pura, com testes) da **ação** (atores trocáveis). Generalizar para `gravarComSom`, com a "fonte" (hino ou metrônomo) como ator:

- `decidirGravarCom...`: igual, trocando `hino: Estado` por "a fonte está tocando?".
- `Atores.hino` → `Atores.fonte`, com os mesmos `iniciar`, `continuar`, `parar`, `pausar`, `tocando`.
- Um componente só (`GravarCom.svelte`) que recebe a fonte e as chaves de texto; `GravarComHino` e `GravarComMetronomo` viram finos.
- `Player.svelte` já aceita o círculo por `extra` (dentro da linha do Play); o `PainelMetronomo.svelte` ganha o mesmo encaixe.

## Perguntas abertas

1. **Pausa:** manter Tocar → Pausar → Continuar (recomendado) ou só Tocar ⇄ Parar?
2. **Parar a gravação** com o hino/metrônomo tocando: para **só a gravação** (hoje no hino) ou **tudo**? Para o metrônomo, parar tudo parece mais natural (o clique sem gravar não faz falta); para o hino, deixá-lo tocando é útil. Quer igual nos dois?
3. **Nome do círculo do Metrônomo:** "Metrônomo e gravar", "Clicar e gravar" ou só "Gravar"?
4. **Sem fone no Metrônomo:** gravar sem o clique (proposta) ou desabilitar o círculo? (No hino já grava sem tocar.)
5. O círculo precisa de **texto visível** em algum lugar (uma dica na primeira vez, por exemplo), ou o `aria-label` e o `title` bastam? Quem não vê a dica pode não saber que o círculo também toca.

## Implementação (esboço, em PRs pequenas)

1. **Textos** (`pt`, `en`, `es`, as três): `vez.tudo*`, `gravarhino.*`, e o `aria-label` do principal. Só i18n, sem lógica; `tools/verificar-traducoes.py` confere as chaves.
2. **Generalizar** `gravarComOHino` → `gravarComSom` (função pura primeiro, com os testes que já existem, mais os do metrônomo). Sem mudar o comportamento do hino.
3. **Círculo no Metrônomo**: componente, encaixe em `PainelMetronomo.svelte`, e as mensagens (`metronomo.gravar_*`).
4. **e2e** (`tests/e2e/karaoke.mjs`): círculo do hino com e sem fone, o do Metrônomo, e o "Parar" que não confunde.
5. Cuidados: a **catraca do Tezcat** (o `PainelMetronomo.svelte` tem 177 linhas, perto do aviso de 150; o novo componente deve nascer pequeno), o **nome acessível** do principal (ver acima) e **testar no emulador** o toque em "Parar a gravação" com o clique ligado.

## O que NÃO muda

- O formato das gravações e o contexto guardado (I-38).
- A regra do **fone** (sem ele, nada toca junto da gravação).
- A regra de **um som de cada vez** (hino e metrônomo não tocam juntos).

## Decisões (2026-11-29, do responsável)

1. **Pausa:** fica Tocar → Pausar → Continuar, com o Parar à parte.
2. **Sem fone no Metrônomo:** o círculo fica **desabilitado**, com a linha de explicação. (No hino continua gravando sem tocar.)
3. **Parar a gravação:** no **hino**, para só a gravação (o hino segue); no **Metrônomo**, para a gravação **e o clique**.
4. **Nomes do círculo:** "Tocar e gravar" (hino, com fone), "Metrônomo e gravar" (Metrônomo, com fone), "Gravar" (sem fone) e "Parar a gravação". Em es: "Reproducir y grabar", "Metrónomo y grabar", "Grabar", "Detener la grabación"; em en: "Play and record", "Metronome and record", "Record", "Stop recording". O es passou a usar "Reproducir" também no botão principal, como o resto do app.

