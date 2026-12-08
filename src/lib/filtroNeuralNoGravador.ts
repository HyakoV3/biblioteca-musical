// Liga o filtro neural de ruído entre o microfone e o gravador dentro do contexto de áudio do gravador: o filtrado e o original atrasado se somam na
// proporção da escala interna (I-51, `misturaDoFiltroNoGravador.ts`), e a soma vai ao destino (o que se grava).

import { TAXA_NEURAL } from "./filtroDeRuido";
import { ligarMistura } from "./misturaDoFiltroNoGravador";
import type { NoDeFiltro } from "./ruido";

type NoComFim = AudioNode & { destroy?: () => void };
/**
 * Os nós que o filtro neural deixa ligados: o gravador grava a saída do `destino`, e o medidor lê a `soma` (a mistura, o que vai ser gravado). `mistura` são
 * os nós da mistura (ganhos, atraso e soma), para desligar junto.
 */
export type NosDoFiltro = { fonte: AudioNode; filtro: NoComFim; soma: AudioNode; mistura: AudioNode[]; destino: MediaStreamAudioDestinationNode };
/** O que já foi criado (no meio do caminho, se algo falhar), para desfazer. */
type Parcial = { fonte?: AudioNode; filtro?: NoComFim; mistura?: AudioNode[] };

/** Desfaz as ligações, inclusive as da mistura (se já estavam desfeitas, não faz mal). */
export function desligarNos({ fonte, filtro, mistura = [] }: Parcial): void {
  try {
    fonte?.disconnect();
    mistura.forEach((no) => no.disconnect());
    filtro?.disconnect();
    filtro?.destroy?.();
  } catch {
    /* já desligado */
  }
}

/** Se o contexto ainda não roda, espera um pouco (o `resume()` com prazo de 1,5 s). */
async function esperarOContexto(ctx: AudioContext): Promise<void> {
  if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
}

/** Os dois filtros neurais. */
type Neural = "rnnoise" | "gtcrn";

/**
 * Carrega o filtro e espera o contexto rodar (senão a gravação sairia muda: espera um pouco e, se não der, o microfone vai direto). Nulo se `valido` deixou
 * de valer (um `soltar` aconteceu no meio): aí nada fica ligado.
 */
async function carregarFiltro(ctx: AudioContext, { qual, valido, parcial }: { qual: Neural; valido: () => boolean; parcial: Parcial }): Promise<NoDeFiltro | null> {
  const { criarFiltro } = await import("./ruido");
  const filtro = (parcial.filtro = await criarFiltro(ctx, qual));
  if (!valido()) {
    filtro.destroy();
    return null;
  }
  await esperarOContexto(ctx);
  if (!valido()) {
    filtro.destroy();
    return null;
  }
  if (ctx.state !== "running") throw new Error("o contexto de áudio não está rodando");
  return filtro;
}

/**
 * Devolve os nós ligados, ou nulo se não deu (sem contexto de 48 kHz, sem AudioWorklet, arquivo que não carrega, ou `valido()` falso): nada fica ligado
 * pela metade e a gravação segue sem filtro.
 */
export async function ligarFiltroNeural(ctx: AudioContext | null, { mic, qual, valido }: { mic: MediaStream | null; qual: Neural; valido: () => boolean }): Promise<NosDoFiltro | null> {
  if (!ctx || !mic || ctx.sampleRate !== TAXA_NEURAL) {
    console.warn("gravador: sem contexto de 48 kHz para o filtro de ruído; gravando sem filtro");
    return null;
  }
  const parcial: Parcial = {};
  try {
    const filtro = await carregarFiltro(ctx, { qual, valido, parcial });
    if (!filtro) return null;
    const fonte = (parcial.fonte = ctx.createMediaStreamSource(mic));
    const { soma, nos } = ligarMistura(ctx, { fonte, filtro, qual });
    parcial.mistura = nos;
    const destino = ctx.createMediaStreamDestination();
    soma.connect(destino);
    return { fonte, filtro, soma, mistura: nos, destino };
  } catch (e) {
    console.warn(`gravador: não foi possível ligar o filtro de ruído ${qual}; gravando sem filtro`, e);
    desligarNos(parcial);
    return null;
  }
}
