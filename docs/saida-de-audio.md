# Saída de áudio

Em **Ajustes → Saída de áudio** a pessoa escolhe o modo do `AudioContext` para a saída em uso. Existe porque o som sintetizado (calculado na hora) pode **estalar**, e quanto
estala depende de **por onde o som sai**.

## Por que por rota

Todo celular tem um conversor de áudio. Sem a entrada de fone de 3,5 mm (a maioria hoje), o som sai **digital pela USB-C** e o conversor fica **no cabo ou adaptador**.
Cada rota tem o seu buffer: alto-falante, fone com fio, USB-C e Bluetooth. Um buffer maior **piorou** os estalos no fone USB-C do autor (APK 068), então não existe uma regra
segura para todos: a escolha é da pessoa e é **guardada por rota** (`prefs.saida-audio`, por exemplo `{"usb":"estavel"}`; só o que sai do padrão é guardado).

## Modos

| Modo | `AudioContext` | Para quê |
|---|---|---|
| Automático (padrão) | sem opções | o que o app sempre fez |
| Buffer alto (`estavel`) | `latencyHint: "playback"` | buffer maior: menos chance de estalar, um pouco mais de atraso |
| Buffer médio (`medio`) | `latencyHint: "balanced"` | meio-termo entre os dois (acrescentado em 2026-11-22 a pedido do responsável, depois de o buffer alto e o baixo terem melhorado o estalo no fone USB-C) |
| Buffer baixo (`atraso`) | `latencyHint: "interactive"` | buffer menor: responde mais rápido, mais chance de estalar |

O navegador pode tratar o `latencyHint` como um simples pedido (no Chrome do Android a latência base já ficou parada em cerca de 87 ms qualquer que fosse a dica).
Por isso o cartão mostra o que **valeu**: taxa de amostragem, `baseLatency` e `outputLatency` (alguns aparelhos não informam o segundo: aparece "não informado") do
**último contexto criado**, que o hino, o metrônomo e o afinador criam pelo mesmo ponto (`criarContexto()` em `src/lib/saidaAudio.ts`).

## Como funciona

- **Android (`PonteDoAparelho.rotaDeSaida()`, herdada pela `PonteServico`):** olha as saídas ligadas (`AudioManager.getDevices`) e devolve `usb` (fone ou dispositivo USB), `fio` (3,5 mm), `bluetooth`
  (A2DP, SCO ou BLE) ou `alto-falante`. Com várias ligadas, vale essa ordem. Fora do Android, ou num APK sem a função, o app trata como alto-falante.
- **`src/lib/saidaAudio.ts`:** rota, modos, preferências validadas ao ler, `criarContexto()` (cai no contexto padrão se o navegador recusar a opção: o som nunca deixa de
  tocar por causa disto) e a chave `rota:modo`.
- **Sintetizador:** guarda a chave com que o contexto nasceu; ao trocar de saída ou de modo, **fecha o contexto velho** (as ondas e os instrumentos gravados nasceram nele) e
  cria outro antes do próximo hino. O metrônomo e o afinador criam o contexto a cada uso e já nascem com a escolha.
- A mudança vale no **próximo som** que tocar (não troca o contexto no meio de um hino).
- **Qualidade do som (I-69, Ajustes → Qualidade do som; antes o "modo leve" LEVE-08):** quatro níveis, só no contexto do **hino**, definidos na tabela `NIVEIS` de `src/lib/modoLeve.ts`: **Levíssimo** 16 kHz, nenhuma voz gravada (tudo sintetizado); **Leve** 24 kHz e até 2 vozes gravadas (**o padrão** de quem nunca escolheu); **Médio** 32 kHz e até 3; **Alto** na taxa do aparelho (**não** se força 48 kHz), sem limite e sem o hint. Os três primeiros pedem `latencyHint: "playback"` **só no Automático** (um modo escolhido para a rota continua valendo, só a taxa muda: `opcoesDoContexto` em `saidaAudio.ts`). O limite conta só vozes **audíveis** (volume > 0: a muda e o "Só a minha voz" não gastam vaga); reativar uma voz no meio do hino a deixa sintetizada até o próximo agendamento, e o limite é alavanca de **memória/decodificação**, não de CPU. Trocar entre quaisquer dois níveis fecha o contexto velho e limpa as ondas e os gravados (a chave do contexto leva o nível, sem sufixo no Alto); o nível vale a partir do **próximo agendamento** (`tocar`, que também roda ao saltar na barra e ao trocar o andamento), não só no próximo hino. Se o navegador recusar a taxa, o contexto é refeito sem ela (qualquer nível com taxa), e a taxa pedida e a que valeu ficam na medida (Ajustes mostra o aviso quando diferem; o relatório do Diagnóstico traz o nível e a taxa pedida). O gravador (48 kHz), o afinador e o metrônomo não mudam. **Taxas e limites são palpites a conferir de ouvido** (32 kHz não divide 48 kHz: é convenção), e o Leve como padrão para todos ainda **não foi medido** (`medicoes-redmi-12c.md`). Preferência: chave `prefs.qualidade-som` com só a escolha explícita; a antiga `prefs.modo-leve` é migrada na leitura (ligado vira Leve; desligado e dispensado vira Alto só com RAM desconhecida ou acima de 4 GB).

## Verificar no aparelho

1. Ligue o fone, abra Ajustes → Saída de áudio e confira a rota (USB-C, fio, Bluetooth, alto-falante).
2. Toque um hino sintetizado e volte ao cartão: aparecem a taxa e os atrasos medidos.
3. Troque o modo, toque de novo e compare o estalo e os números. Cada rota guarda o seu modo.
4. Se ainda estalar, o atalho **"Ainda com estalos? Diagnóstico de som"**, no fim do cartão (I-65), abre o Diagnóstico de som, logo abaixo, e leva o foco ao título dele.

Ideia ainda não feita: fixar a taxa em 48 kHz (a do mixer do Android), caso a conversão de taxa seja a causa; só vale se os modos não resolverem. (Os níveis abaixo do Alto fazem o contrário, 16 a 32 kHz, para gastar menos; o efeito deles no estalo não foi medido. O Alto não força 48 kHz.)

## Estalo ao bloquear e desbloquear a tela (2026-11-23)

O `MainActivity.onPause` chamava `webView.onResume()` com o áudio ligado, para a WebView não ser pausada. Esse "pausa e volta" a cada bloqueio ou desbloqueio da tela estalava o som. Sem o religamento (APK `2952dc6`, de diagnóstico) o estalo **diminuiu bastante** no aparelho do responsável, e a mudança está na `main` (PR #142). O som com a tela bloqueada fica por conta do serviço em primeiro plano (`ServicoAudio`) e da prioridade "importante" do renderizador. **A conferir no aparelho:** o hino, o metrônomo e a gravação seguem por vários minutos com a tela bloqueada (se o som cair, o religamento volta, de outro jeito).
