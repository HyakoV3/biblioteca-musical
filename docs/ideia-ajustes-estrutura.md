# Ajustes: separar ou juntar cartões (I-65)

- **Status:** **feita** em 2026-12-07 (o que virou está em [`implementadas/ideias.md`](implementadas/ideias.md)). Diferença do plano abaixo: o **Modo leve** (LEVE-08) entrou depois que o card foi escrito, entre o Diagnóstico e a Gravação, e ficou onde estava; por isso são **11 cartões**, e não 10. O "Créditos e licenças" já tinha esse nome. O cartão Notas e oitavas não é lembrado (sem chave nova em `prefs.ajustes`).
- **Origem:** o responsável, 2026-12-06, junto com a nova ordem dos cartões: "ver se tem algo que deve ser separado ou unificado".
- **Ponto de partida:** a ordem nova (interface, conteúdo, som, gravação, ajuste fino, suporte, Sobre e Créditos), já aplicada em `src/routes/ajustes/+page.svelte`.

## Estrutura atual x proposta

```text
ATUAL (10 cartões)                         PROPOSTA (10 cartões, um assunto por cartão)
--------------------------------------     ----------------------------------------------
[aviso "app independente", até Concordo]   [aviso "app independente", até Concordo]
1  Idioma da interface                     1  Idioma da interface (só o seletor)
     idioma + nomes das notas + oitavas    2  Notas e oitavas      <- SEPARADO do Idioma
2  Aparência (modo, estilo)                3  Aparência
3  Conteúdo (hinário, partituras, sons)         modo, estilo
4  Saída de áudio                               + Botão de troca rápida  <- UNIFICADO
5  Diagnóstico de som                      4  Conteúdo (hinário, partituras, sons)
6  Gravação (aviso + Liberar espaço)       5  Saída de áudio
7  Troca rápida                            6  Diagnóstico de som (logo abaixo, com atalho
8  Versão e estado                              a partir da Saída)
9  Sobre                                   7  Gravação (aviso + Liberar espaço)
10 Créditos                                8  Versão e estado
                                           9  Sobre
                                           10 Créditos e licenças
```

## Avaliação, cartão a cartão

| Caso | Recomendação | Prós | Contras |
|---|---|---|---|
| **Idioma** com nomes das notas e numeração das oitavas | **Separar** em "Idioma" e "Notas e oitavas" | São assuntos diferentes: idioma é a interface; notas e oitavas são a escrita musical (Afinador e tonalidade). Hoje o resumo do cartão fechado mostra só o idioma, e a escolha das notas fica escondida; com o cartão próprio o resumo mostra "Dó, Ré, Mi · Dó4". Quem procura "notas em letra" não pensa em "Idioma". | Um cartão a mais. A notação "Automática" segue o idioma: o cartão novo precisa dizer isso numa linha. Uma chave nova em `prefs.ajustes` se for lembrado. |
| **Troca rápida** e **Aparência** | **Juntar**: a troca rápida vira uma seção de Aparência (subtítulo `h3`) | Os dois mudam o desenho da tela; a troca rápida é um ajuste raro (o próprio botão se arrasta por toque longo) e não pede cartão inteiro. O assunto "interface" fica em um lugar. | Aparência fica mais longa (o mini-celular e mais dois grupos). O resumo só cabe "Escuro · Dourado": a posição do botão some da linha fechada. |
| **Saída de áudio** e **Diagnóstico de som** | **Manter separados**, lado a lado, com um atalho "Ainda com estalos? Diagnóstico de som" no fim da Saída | O mesmo assunto, e já estão juntos na ordem. Juntar poria o fluxo do diagnóstico (pedido de microfone, teste, arquivo para compartilhar; `DiagnosticoSom.svelte` tem 238 linhas) dentro do cartão que a pessoa abre só para trocar o buffer. Cada um tem o seu resumo útil (a saída em uso x "Nenhum teste"). | Duas aberturas para quem vai do sintoma ao teste (resolvido pelo atalho). |
| **Gravação** (aviso de gravação guardada + Liberar espaço) | **Manter** | É pequeno (um interruptor e um botão) e tudo é do Gravador. Separar criaria dois cartões quase vazios. | Mistura preferência e manutenção; o resumo mostra só o aviso. Aceitável. |
| **Conteúdo** (hinário, partituras, sons) | **Manter um cartão** (no código, extrair para `CartaoConteudo.svelte`, sem mudar a tela) | É o que se baixa no primeiro uso, num lugar só; as partes dependem umas das outras (partituras precisam do hinário). Os links `?abrir=hinario` e `?abrir=partituras` já rolam até a seção certa. | É o maior cartão. Separar daria resumos próprios, mas espalharia o primeiro uso por três cartões do acordeão. |
| **Sobre** e **Créditos** | **Manter separados**; só renomear para "Créditos e licenças" | Os dois são longos (o Sobre tem cinco seções; os Créditos, uma licença por item) e quase não se abrem; juntos virariam uma rolagem enorme. O nome novo diz o que tem dentro. | Dois cartões no fim que pouca gente abre (custo baixo: ficam fechados). |
| **Versão e estado** | **Manter** antes de Sobre | É o que se copia ao pedir ajuda: precisa ser achado sem abrir o Sobre. A versão já fica no resumo. | Nenhum relevante. |

Descartado: títulos de grupo ("Interface", "Som", "Suporte") entre os cartões. Empurrariam os cartões de `h2` para `h3` e somariam linhas numa tela que já é longa em 320 px (20 rem); a ordem já agrupa.

## Proposta final

Dez cartões, um assunto por cartão: **Idioma**, **Notas e oitavas**, **Aparência** (com a troca rápida), **Conteúdo**, **Saída de áudio**, **Diagnóstico de som**, **Gravação**, **Versão e estado**, **Sobre**, **Créditos e licenças**.

Para implementar (se aprovado): manter os ids usados por links e pelo e2e (`cartao-idioma`, `cartao-aparencia`, `conteudo`, `cartao-saida`, `cartao-diagnostico`, `cartao-gravacao`, `estado`); o `cartao-troca` vira uma seção dentro de Aparência (o e2e de ordem em `tests/e2e/karaoke.mjs` muda junto); o cartão novo de notas ganha id próprio e, se for lembrado, uma chave em `prefs.ajustes` (com `aplicarAcordeao` atualizado); textos novos nas três línguas; conferir em 320 px e com o TalkBack.
