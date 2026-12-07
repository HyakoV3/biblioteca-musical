// Pular uma parte inteira do hino todo (I-18), do lado do estado: se os botões existem, para onde levariam e o pulo em si (pelo `irPara` da barra).
// Separado de `reproducao.svelte.ts`, que reexporta estas funções no objeto `reproducao`.
import { alvoDoPulo, type DirecaoDoPulo } from "./puloDeParte";
import { irPara } from "./reproducaoAgenda.svelte";
import { est, motor } from "./reproducaoEstado.svelte";
import { parteNaBatida } from "./vezes";

/** Os botões de pular parte só existem no hino todo com mais de uma parte, tocando ou pausado. Reativo. */
export function pulaPartes(): boolean {
  return !!est.atual && est.atual.parte === "tudo" && est.atual.marcos.length > 1 && est.estado !== "parado";
}

/** O ponto (em segundos) para onde o botão levaria a partir de `decorrido`, ou nulo (não há botão, ou não há para onde ir). */
function alvoEm(direcao: DirecaoDoPulo, decorrido: number): number | null {
  if (!est.atual || !pulaPartes()) return null;
  return alvoDoPulo({ marcos: est.atual.marcos, andamento: est.atual.andamento, decorrido, direcao });
}

/** A parte onde o botão cairia agora (para o rótulo "Próxima parte: Segunda vez"), ou nulo. Reativo (lê o `decorrido` do store). */
export function destinoDoPulo(direcao: DirecaoDoPulo): "intro" | number | null {
  const alvo = alvoEm(direcao, est.decorrido);
  return alvo === null || !est.atual ? null : parteNaBatida(est.atual.marcos, (alvo * est.atual.andamento) / 60);
}

/**
 * Pula para a parte anterior ou a próxima, tocando ou pausado, pelo mesmo caminho da barra (`irPara`). O ponto de partida é o `decorrido` (que já
 * vale o ponto pedido enquanto o som é reagendado) ou, se há outra busca na fila, essa: assim toques seguidos andam uma parte cada, em vez de
 * calcularem todos a partir do som antigo.
 */
export async function pularParte(direcao: DirecaoDoPulo) {
  const de = motor.trocando && motor.buscaPendente !== null ? motor.buscaPendente : est.decorrido;
  const alvo = alvoEm(direcao, de);
  if (alvo !== null) await irPara(alvo);
}
