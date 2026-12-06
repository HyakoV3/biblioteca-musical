// O apoio do `Sintetizador`: o que não depende do estado dele (o prazo do `resume()`, a cadeia de ganhos e a carga dos sons gravados).

import type { Opcoes, Voz } from "./agendamento";
import { notasDistintas, type Gravados, type InstrumentoGravado } from "./gravados";
import { ehRealista } from "./realista";

/** Quanto o `resume()` do contexto de áudio pode demorar antes de o hino desistir e avisar (ms). */
const PRAZO_DO_AUDIO_MS = 1500;

/** Como `tocar` deve começar: o que o contexto precisa saber (se o relógio fica suspenso). */
type Partida = { pausado?: boolean };

/**
 * Retoma o contexto, ou o suspende se a partida é pausada. Devolve `null` se deu certo e o motivo da falha se o contexto não ficou rodando.
 * Em iOS/WebView o áudio só inicia após um gesto do usuário (clique em "Tocar"). O `resume()` pode nunca resolver (WebView com o áudio travado) ou resolver com o contexto
 * ainda suspenso: com prazo, e conferindo o estado, o hino AVISA ("player.erro_audio") em vez de ficar mudo em silêncio, como o metrônomo já faz.
 */
export async function retomarOuSuspender(ctx: AudioContext, partida: Partida): Promise<{ motivo: unknown } | null> {
  if (!partida.pausado) {
    let motivo: unknown;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([ctx.resume().catch((e: unknown) => void (motivo = e)), new Promise((r) => (temporizador = setTimeout(r, PRAZO_DO_AUDIO_MS)))]);
    } finally {
      clearTimeout(temporizador); // o caso normal (resume() rápido) não deixa um temporizador de 1,5 s pendurado a cada Tocar
    }
    if (ctx.state !== "running") return { motivo };
  }
  // Pedido de um ponto COM o hino pausado (arrastar a barra depois de trocar de saída): o contexto novo nasce rodando, e a tela diz "pausado".
  if (partida.pausado && ctx.state === "running") await ctx.suspend();
  return null;
}

/** Compressor no fim da cadeia (várias vozes somadas não estouram o volume), o volume mestre e um ganho por voz. */
export function montarCadeia(ctx: AudioContext, vozes: Voz[], volumes: number[]): { mestre: GainNode; ganhos: GainNode[] } {
  const compressor = ctx.createDynamicsCompressor();
  compressor.connect(ctx.destination);
  const mestre = ctx.createGain();
  mestre.gain.value = 0.9;
  mestre.connect(compressor);
  // Todas as vozes são agendadas; silenciar é só baixar o volume da voz (vale ao vivo).
  const ganhos = vozes.map((_, i) => {
    const g = ctx.createGain();
    g.gain.value = volumes[i] ?? 1;
    g.connect(mestre);
    return g;
  });
  return { mestre, ganhos };
}

/** Instrumentos gravados: carrega antes de marcar o início (a primeira vez demora; depois ficam guardados). `null` na voz que toca sintetizada. */
export function carregarGravados(reais: Gravados, ctx: AudioContext, pedido: { vozes: Voz[]; opcoes: Opcoes; ganhos: GainNode[] }): Promise<(InstrumentoGravado | null)[]> {
  const { vozes, opcoes, ganhos } = pedido;
  return Promise.all(
    vozes.map((_, i) => {
      const instrumento = opcoes.instrumentos[i];
      if (!instrumento || !ehRealista(instrumento)) return null;
      // Só as notas que a voz toca neste hino (com a transposição); sem nenhuma (voz vazia), não há o que carregar.
      const notas = notasDistintas(vozes[i]!.notas.map((n) => n[2] + opcoes.transposicao));
      if (notas.length === 0) return null;
      // Se o som gravado não carregar (pacote removido, sem arquivo), a voz toca na síntese padrão.
      return reais.carregar({ ctx, id: instrumento, voz: i, destino: ganhos[i]!, notas }).catch(() => null);
    }),
  );
}
