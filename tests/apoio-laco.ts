// Uma gravação sintética do laço do diagnóstico (I-58): silêncio com ruído de sala, a nota e a cauda, como o gravador entregaria depois de decodificada.

export type Gravacao = { taxa?: number; antesS?: number; notaS?: number; depoisS?: number; hz?: number; amplitude?: number; ruido?: number; harmonicos?: number[] };

/** Ruído branco determinístico (LCG) entre -1 e 1. */
function aleatorio(semente: number) {
  let s = semente >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;
}

export function gravacaoSintetica(o: Gravacao = {}): { amostras: Float32Array; taxa: number } {
  const { taxa = 48000, antesS = 0.6, notaS = 1.5, depoisS = 0.4, hz = 880, amplitude = 0.05, ruido = 0.0003, harmonicos = [1] } = o;
  const alea = aleatorio(99);
  const n = Math.round((antesS + notaS + depoisS) * taxa);
  const ini = Math.round(antesS * taxa);
  const fim = Math.round((antesS + notaS) * taxa);
  const rampa = Math.round(0.01 * taxa);
  const soma = harmonicos.reduce((a, b) => a + b, 0);
  const amostras = Float32Array.from({ length: n }, (_, i) => {
    let v = ruido * alea();
    if (i >= ini && i < fim) {
      const env = Math.min(1, (i - ini) / rampa, (fim - i) / rampa);
      harmonicos.forEach((a, k) => (v += (env * amplitude * a * Math.sin((2 * Math.PI * hz * (k + 1) * i) / taxa)) / soma));
    }
    return v;
  });
  return { amostras, taxa };
}

import { LACO_ANTES_MS, LACO_DEPOIS_MS, LACO_ENTRE_MS, LACO_NOTAS, LACO_NOTA_MS } from "../src/lib/diagnosticoLacoTipos";

/** Uma nota da gravação com várias notas: `null` ou `amplitude: 0` é um silêncio no lugar dela. */
export type NotaSintetica = { hz?: number; amplitude?: number; harmonicos?: number[] } | null;
export type GravacaoDeNotas = { taxa?: number; atrasoS?: number; ruido?: number; notas?: NotaSintetica[]; corteS?: number };

/**
 * A gravação do laço com as notas de `LACO_NOTAS` em sequência, nos tempos que o app toca (silêncio, nota, intervalo, ..., cauda), como o gravador a entregaria depois de decodificada.
 * `atrasoS` desloca tudo (a latência de partida do gravador: positivo atrasa, negativo adianta); `corteS` corta o arquivo nessa duração (uma gravação truncada).
 */
export function gravacaoSinteticaNotas(o: GravacaoDeNotas = {}): { amostras: Float32Array; taxa: number } {
  const { taxa = 48000, atrasoS = 0, ruido = 0.0003, corteS } = o;
  const notas: NotaSintetica[] = o.notas ?? LACO_NOTAS.map((n) => ({ hz: n.hz }));
  const alea = aleatorio(99);
  const totalS = (LACO_ANTES_MS + LACO_NOTAS.length * LACO_NOTA_MS + (LACO_NOTAS.length - 1) * LACO_ENTRE_MS + LACO_DEPOIS_MS) / 1000;
  const n = Math.round((corteS ?? totalS + Math.max(0, atrasoS)) * taxa);
  const rampa = Math.round(0.01 * taxa);
  const amostras = Float32Array.from({ length: n }, () => ruido * alea());
  LACO_NOTAS.forEach((alvo, i) => {
    const nota = notas[i];
    if (!nota || nota.amplitude === 0) return;
    const { hz = alvo.hz, amplitude = 0.05, harmonicos = [1] } = nota;
    const soma = harmonicos.reduce((a, b) => a + b, 0);
    const ini = Math.round((LACO_ANTES_MS / 1000 + atrasoS + (i * (LACO_NOTA_MS + LACO_ENTRE_MS)) / 1000) * taxa);
    const fim = ini + Math.round((LACO_NOTA_MS / 1000) * taxa);
    for (let k = Math.max(0, ini); k < Math.min(n, fim); k++) {
      const env = Math.min(1, (k - ini) / rampa, (fim - k) / rampa);
      harmonicos.forEach((a, h) => (amostras[k]! += (env * amplitude * a * Math.sin((2 * Math.PI * hz * (h + 1) * k) / taxa)) / soma));
    }
  });
  return { amostras, taxa };
}
