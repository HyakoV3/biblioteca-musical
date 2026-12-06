// Os avisos que o Android manda ao JavaScript (botões da notificação, falhas do serviço): cada `ao...` registra o `quando` e devolve a função que o remove.
// `servico.ts` reexporta tudo daqui.

import { registrarAviso } from "./servicoPonte";

/**
 * O botão "Tocar ou Pausar" da notificação (ou do fone) chama isto (o Android avisa o JavaScript): `quando` deve alternar o hino ou o metrônomo, o que
 * estiver à mão, e o novo estado volta ao Android por `sincronizarServico` e pelo metrônomo. Devolve a função que remove o aviso.
 */
export const aoAlternarPelaNotificacao = (quando: () => void): (() => void) => registrarAviso("__bmAlternadoPelaNotificacao", quando);

/** O botão "Parar" da notificação, durante uma gravação: `quando` deve parar a gravação de verdade. */
export const aoPararGravacaoPelaNotificacao = (quando: () => void): (() => void) => registrarAviso("__bmGravacaoParadaPelaNotificacao", quando);

/**
 * O Android recusou ou derrubou o serviço de gravação depois de a ponte já ter dito que o assumira: `quando` deve tirar a proteção da gravação
 * (e, se o app está em segundo plano, pará-la, porque o microfone se foi). Devolve a função que remove o aviso.
 */
export const aoFalharServicoDeGravacao = (quando: () => void): (() => void) => registrarAviso("__bmServicoDeGravacaoFalhou", quando);

/** O botão "Parar" da notificação com o metrônomo ligado: `quando` deve parar o clique de verdade. Devolve a função que remove o aviso. */
export const aoPararMetronomoPelaNotificacao = (quando: () => void): (() => void) => registrarAviso("__bmMetronomoParadoPelaNotificacao", quando);

/** O Android recusou ou derrubou o serviço do metrônomo: `quando` deve parar o clique e avisar na tela. Devolve a função que remove o aviso. */
export const aoFalharServicoDoMetronomo = (quando: () => void): (() => void) => registrarAviso("__bmServicoDoMetronomoFalhou", quando);

/** Arrastar a bolinha da barra na notificação chama isto (em segundos): `quando` salta o hino para esse ponto. Devolve a função que remove o aviso. */
export const aoIrParaPelaNotificacao = (quando: (segundos: number) => void): (() => void) => registrarAviso<[number]>("__bmIrParaPelaNotificacao", quando);

/** O botão "Anterior" da notificação (ou do fone) chama isto: `quando` toca o hino anterior da lista. Devolve a função que remove o aviso. */
export const aoHinoAnteriorPelaNotificacao = (quando: () => void): (() => void) => registrarAviso("__bmHinoAnteriorPelaNotificacao", quando);

/** O botão "Próximo" da notificação (ou o duplo toque do fone) chama isto: `quando` toca o hino seguinte da lista. Devolve a função que remove o aviso. */
export const aoHinoProximoPelaNotificacao = (quando: () => void): (() => void) => registrarAviso("__bmHinoProximoPelaNotificacao", quando);

/** O botão "Parar" da notificação chama isto (o Android avisa o JavaScript): `quando` deve parar o hino de verdade. */
export function aoPararPelaNotificacao(quando: () => void): void {
  (globalThis as { __bmParadoPelaNotificacao?: () => void }).__bmParadoPelaNotificacao = quando;
}
