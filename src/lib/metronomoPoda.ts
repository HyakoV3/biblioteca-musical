// Funções pequenas de apoio ao `Metronomo` (I-20): a poda do que já soou e o ciclo de vida do `AudioContext`.
import type { Clique } from "./metronomoAgenda";
import type { Agendado } from "./metronomoClique";

const SEGUNDOS_GUARDADOS = 2;
const FILA_MAX = 16;

/** Poda o que já soou e não serve mais: só a fila das últimas batidas importa para a bolinha. */
export function podar(agendados: Agendado[], fila: Clique[], agora: number): { agendados: Agendado[]; fila: Clique[] } {
  const limite = agora - SEGUNDOS_GUARDADOS;
  return {
    agendados: agendados.filter((a) => a.tempo > limite),
    fila: fila.length > FILA_MAX ? fila.slice(-FILA_MAX) : fila,
  };
}

/** Devolve o áudio ao aparelho: solta o ouvinte e fecha o contexto logo depois (se ainda não estiver fechado). */
export function devolverContexto(ctx: AudioContext | null): void {
  if (!ctx) return;
  ctx.onstatechange = null;
  if (ctx.state !== "closed") setTimeout(() => void ctx.close().catch(() => {}), 150);
}

/** Avisa quando o sistema tira o áudio de um contexto que ainda vale. */
export function aoPerderAudio(ctx: AudioContext, aindaVale: () => boolean, aviso: () => void): void {
  ctx.onstatechange = () => {
    if (ctx.state !== "running" && aindaVale()) aviso();
  };
}
