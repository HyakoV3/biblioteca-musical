// A fase com o microfone do diagnóstico: mede o silêncio e escuta os tons que o app toca.

import { CONTROLE_HZ, TONS_HZ, juntarTons, medirPiso, medirTom, silencioDigital, type Acustico, type MedidaDoTom, type Piso } from "./diagnosticoSom";
import { juntarBlocos, lerDoMicrofone, montarSaida } from "./diagnosticoSomAudio";
import { IGNORAR_INICIO_MS, LEITURA_MS, SILENCIO_MS, TOM_MS, checar, type Controle, type Deps, type Passo } from "./diagnosticoSomTipos";

/** O que a fase com o microfone devolve. */
export type Fase = { piso: Piso; tons: MedidaDoTom[]; controle: MedidaDoTom; acustico: Acustico; picoDoApp: number; silencio: ReturnType<typeof silencioDigital> };

/** O que a fase precisa: o contexto que já roda, o microfone, as dependências, o controle e as frequências da música (que entram no piso). */
export type PedidoDaFase = {
  ctx: AudioContext;
  stream: MediaStream;
  d: Deps;
  c: Controle;
  aoPasso: (p: Passo) => void;
  freqsExtras?: readonly number[];
};

/** Lê o microfone de `LEITURA_MS` em `LEITURA_MS` durante `SILENCIO_MS`, sem tocar nada. */
async function escutarSilencio(ler: () => Float32Array, d: Deps, c: Controle): Promise<Float32Array[]> {
  const silencio: Float32Array[] = [];
  for (let t = 0; t < SILENCIO_MS; t += LEITURA_MS) {
    checar(c);
    await d.esperar(LEITURA_MS);
    silencio.push(ler());
  }
  return silencio;
}

/** O que a fase ouve: a saída do app (para tocar tons e ler o pico) e a leitura do microfone. */
type Ouvido = { saida: ReturnType<typeof montarSaida>; ler: () => Float32Array };

/** O pedido da fase junto com o que ela ouve. */
type Rodada = PedidoDaFase & { ouvido: Ouvido };

/** Toca o tom `hz` e devolve os quadros do microfone (depois do começo, que ainda sobe) e o maior pico visto no fim do grafo do app. */
async function escutarTom(r: Rodada, hz: number): Promise<{ quadros: Float32Array[]; pico: number }> {
  const { ctx, d, c, ouvido } = r;
  const inicio = ctx.currentTime + 0.05;
  ouvido.saida.tom(hz, inicio);
  const latencia = Number.isFinite(ctx.outputLatency) ? ctx.outputLatency * 1000 : 0;
  await d.esperar(50 + IGNORAR_INICIO_MS + latencia);
  const quadros: Float32Array[] = [];
  let pico = -240;
  for (let t = IGNORAR_INICIO_MS; t < TOM_MS; t += LEITURA_MS) {
    checar(c);
    pico = Math.max(pico, ouvido.saida.pico());
    await d.esperar(LEITURA_MS);
    quadros.push(ouvido.ler());
  }
  return { quadros, pico };
}

/** Toca cada tom e mede o que o microfone ouviu; os quadros de todos juntos servem à frequência de controle (que não se toca). */
async function escutarTons(r: Rodada, piso: Piso) {
  const taxa = r.ctx.sampleRate;
  const medidas: MedidaDoTom[] = [];
  const quadrosDeControle: Float32Array[] = [];
  let picoDoApp = -240;
  const alvo = { taxa, hz: 0, piso };
  for (const hz of TONS_HZ) {
    checar(r.c);
    const tom = await escutarTom(r, hz);
    picoDoApp = Math.max(picoDoApp, tom.pico);
    alvo.hz = hz;
    medidas.push(medirTom(tom.quadros, alvo));
    quadrosDeControle.push(...tom.quadros);
    await r.d.esperar(80); // um respiro entre os tons
  }
  return { medidas, quadrosDeControle, picoDoApp };
}

/** Mede o silêncio e escuta os tons, num contexto que já roda, com o microfone `stream`. */
export async function fase(p: PedidoDaFase): Promise<Fase> {
  const { ctx, stream, d, aoPasso } = p;
  const ouvido: Ouvido = { saida: montarSaida(ctx), ler: lerDoMicrofone(ctx, stream) };
  const taxa = ctx.sampleRate;

  aoPasso("silencio");
  const silencio = await escutarSilencio(ouvido.ler, d, p.c);
  // As frequências da música entram no piso AGORA: `medirTom` e `medirNota` dão "nao" para frequência sem piso medido.
  const piso = medirPiso(silencio, { taxa, freqs: [...TONS_HZ, CONTROLE_HZ, ...(p.freqsExtras ?? [])] });
  const todoOSilencio = juntarBlocos(silencio);

  aoPasso("tons");
  const { medidas, quadrosDeControle, picoDoApp } = await escutarTons({ ...p, ouvido }, piso);
  const controle = medirTom(quadrosDeControle, { taxa, hz: CONTROLE_HZ, piso });
  const acustico = juntarTons(medidas, { piso, controle });
  return { piso, tons: medidas, controle, acustico, picoDoApp, silencio: silencioDigital(todoOSilencio) };
}
