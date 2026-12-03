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
