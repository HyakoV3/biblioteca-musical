// Funções pequenas de apoio ao `Metronomo` (I-20): a poda do que já soou e o ciclo de vida do `AudioContext`.
import type { Clique } from "./metronomoAgenda";
import type { Agendado } from "./metronomoClique";

const SEGUNDOS_GUARDADOS = 2;
const FILA_MAX = 16;

/** O que o metrônomo guarda do que já foi agendado: os osciladores e a fila de cliques. */
export type Agenda = { agendados: Agendado[]; fila: Clique[] };

/** Poda o que já soou e não serve mais: só a fila das últimas batidas importa para a bolinha. */
export function podar({ agendados, fila }: Agenda, agora: number): Agenda {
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

/** Suspende o contexto parado: com ele rodando, a thread de áudio segue calculando silêncio (CPU e bateria à toa). O próximo `iniciar()` o retoma. */
export function suspenderContexto(ctx: AudioContext): void {
  if (ctx.state === "running") void ctx.suspend().catch((e: unknown) => console.warn("não foi possível suspender o contexto de áudio", e));
}
