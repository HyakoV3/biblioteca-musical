// Pular uma parte inteira do hino todo (I-18): a conta pura de para onde vão os botões "parte anterior" e "próxima parte", sem estado.
// O lado do estado (e o `irPara`) fica em `reproducaoPulo.svelte.ts`.
import type { Tocando } from "./reproducaoPlano";
import { parteNaBatida } from "./vezes";

/** Para onde vai o botão de pular parte: a parte anterior ou a próxima do hino todo. */
export type DirecaoDoPulo = "anterior" | "proxima";

/** No "anterior", até quantos segundos depois do início da parte o toque vai à parte anterior (depois disso, volta ao início desta), como num player de música. */
export const VOLTA_AO_INICIO_S = 2;
/**
 * Folga (em segundos) somada ao início da parte de destino: segundos→batidas pode cair um fio antes do marco (ex.: 12,7333332 em vez de 12,7333333),
 * e aí `parteNaBatida` ainda diria a parte de antes. 0,01 s não se ouve e fica longe dos 2 s do "anterior".
 */
export const FOLGA_DO_PULO_S = 0.01;

/** O pedido de pulo: os marcos (em batidas, de `Tocando`), o andamento que os converte, o ponto de agora (em segundos) e a direção. */
export type PedidoDePulo = { marcos: Tocando["marcos"]; andamento: number; decorrido: number; direcao: DirecaoDoPulo };

/**
 * O ponto (em segundos da barra) para onde pular uma parte do hino todo, ou nulo se não há para onde ir. Próxima: o início da seguinte
 * (nulo na última). Anterior: passados mais de 2 s do início da parte atual, volta ao início dela; senão vai ao início da anterior (na
 * primeira, ao 0). Na pausa entre duas partes vale a que acabou de terminar. Com menos de duas partes, nulo.
 */
export function alvoDoPulo({ marcos, andamento, decorrido, direcao }: PedidoDePulo): number | null {
  if (marcos.length < 2 || !(andamento > 0)) return null;
  const emSegundos = (batidas: number) => (batidas * 60) / andamento;
  const agora = Math.max(0, Number.isFinite(decorrido) ? decorrido : 0);
  const i = indiceDaParte(marcos, (agora * andamento) / 60);
  const passou = agora - emSegundos(marcos[i].inicio) > VOLTA_AO_INICIO_S;
  const destino = direcao === "proxima" ? i + 1 : passou ? i : i - 1;
  if (destino >= marcos.length) return null;
  return destino < 0 ? 0 : emSegundos(marcos[destino].inicio) + FOLGA_DO_PULO_S;
}

/** A posição, em `marcos`, da parte que toca na batida (a mesma regra de `parteNaBatida`). */
function indiceDaParte(marcos: Tocando["marcos"], batida: number): number {
  const parte = parteNaBatida(marcos, batida);
  return Math.max(0, marcos.findIndex((m) => m.parte === parte));
}
