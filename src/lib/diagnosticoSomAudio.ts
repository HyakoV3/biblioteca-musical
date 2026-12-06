// O áudio do executor do diagnóstico: subir o contexto, conferir o relógio, montar a cadeia de saída do app e ler o microfone.

import { razaoDoRelogio, type EstadoDoContexto } from "./diagnosticoSom";
import { AMPLITUDE, BLOCO, OBSERVAR_RELOGIO_MS, PARTIDA_DO_RELOGIO_MS, PASSO_DA_PARTIDA_MS, PRAZO_RESUME_MS, RAMPA_MS, TOM_MS, checar, type Execucao } from "./diagnosticoSomTipos";

/** Retoma o contexto com prazo e devolve o estado em que ficou. */
export async function subir(ctx: AudioContext): Promise<EstadoDoContexto> {
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => (temporizador = setTimeout(r, PRAZO_RESUME_MS)))]);
  } finally {
    clearTimeout(temporizador);
  }
  const s = ctx.state as string;
  return s === "running" || s === "suspended" || s === "interrupted" || s === "closed" ? s : "desconhecido";
}

/**
 * O relógio do contexto contra o real, durante `OBSERVAR_RELOGIO_MS`, MEDIDO DEPOIS de ele partir (ver `PARTIDA_DO_RELOGIO_MS`). Se nunca parte, a razão é 0 e vale "relógio parado".
 * Medir desde o `resume()` dava ~0,6 num celular com som normal (um atraso de partida de ~200 ms numa janela de 500 ms).
 */
export async function relogio(ctx: AudioContext, x: Execucao) {
  const { d, c } = x;
  // O prazo conta em tempo REAL (`d.agora()`), não em soma de passos (cada espera dura um pouco mais que o pedido), e o cancelamento é visto a cada passo.
  const inicio = d.agora();
  while (!(ctx.currentTime > 0) && d.agora() - inicio < PARTIDA_DO_RELOGIO_MS) {
    checar(c);
    await d.esperar(PASSO_DA_PARTIDA_MS);
  }
  checar(c);
  const c0 = ctx.currentTime;
  const r0 = d.agora();
  await d.esperar(OBSERVAR_RELOGIO_MS);
  return razaoDoRelogio(ctx.currentTime - c0, (d.agora() - r0) / 1000);
}

/** Um tom a agendar: a frequência, o início (s do relógio do contexto) e a duração (ms). */
type Tom = { hz: number; inicio: number; ms: number };

/** Agenda o tom `t`, ligado a `destino`. */
function agendarTom(cadeia: { ctx: AudioContext; destino: AudioNode }, t: Tom) {
  const { ctx, destino } = cadeia;
  const { hz, inicio } = t;
  const osc = ctx.createOscillator();
  osc.frequency.value = hz;
  const g = ctx.createGain();
  const fim = inicio + t.ms / 1000;
  const r = RAMPA_MS / 1000;
  g.gain.setValueAtTime(0, inicio);
  g.gain.linearRampToValueAtTime(AMPLITUDE, inicio + r);
  g.gain.setValueAtTime(AMPLITUDE, fim - r);
  g.gain.linearRampToValueAtTime(0, fim);
  osc.connect(g);
  g.connect(destino);
  osc.start(inicio);
  osc.stop(fim + 0.02);
}

/** O pico (dBFS) agora no fim do grafo de áudio, lido pelo `analisador` em `buf`. */
function picoDoAnalisador(analisador: AnalyserNode, buf: Float32Array<ArrayBuffer>): number {
  analisador.getFloatTimeDomainData(buf);
  let p = 0;
  for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i]!));
  return p > 1e-9 ? 20 * Math.log10(p) : -240;
}

/** A cadeia de saída do app: oscilador → envelope → mestre → compressor (como no hino) → analisador → destino. Devolve o que se precisa para tocar tons e ler o pico no fim do grafo. */
export function montarSaida(ctx: AudioContext) {
  const mestre = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  const analisador = ctx.createAnalyser();
  analisador.fftSize = 2048;
  mestre.connect(comp);
  comp.connect(analisador);
  analisador.connect(ctx.destination);
  const buf = new Float32Array(analisador.fftSize);
  const cadeia = { ctx, destino: mestre };
  /** `ms`: a duração do tom (`TOM_MS` nos bipes; a nota do laço de gravação é mais longa). */
  const tom = (hz: number, inicio: number, ms: number = TOM_MS) => agendarTom(cadeia, { hz, inicio, ms });
  return { tom, pico: () => picoDoAnalisador(analisador, buf) };
}

/** Liga o microfone a um analisador que NÃO vai para o destino (o microfone nunca toca nos alto-falantes) e devolve a leitura do bloco mais recente. */
export function lerDoMicrofone(ctx: AudioContext, stream: MediaStream): () => Float32Array {
  const fonte = ctx.createMediaStreamSource(stream);
  const mic = ctx.createAnalyser();
  mic.fftSize = BLOCO;
  fonte.connect(mic);
  return () => {
    const b = new Float32Array(BLOCO);
    mic.getFloatTimeDomainData(b);
    return b;
  };
}

/** Junta os blocos (de `BLOCO` amostras cada) num vetor só, na ordem. */
export function juntarBlocos(blocos: readonly ArrayLike<number>[]): Float32Array {
  const todo = new Float32Array(blocos.length * BLOCO);
  blocos.forEach((b, i) => todo.set(b, i * BLOCO));
  return todo;
}
