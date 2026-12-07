// As medidas de amplitude do diagnóstico de som (puras, sobre amostras de áudio): pico, RMS, Goertzel, percentil e o silêncio digital. O que se decide com elas fica em `diagnosticoSom.ts`,
// que reexporta tudo daqui (os imports não mudam).

const PISO_DBFS = -240; // "nada": evita log10(0)

const paraDb = (amplitude: number): number => (amplitude > 1e-12 ? 20 * Math.log10(amplitude) : PISO_DBFS);

/** O pico (dBFS) de uma janela de amostras (1,0 = 0 dBFS). */
export function picoDbfs(amostras: ArrayLike<number>): number {
  let pico = 0;
  for (let i = 0; i < amostras.length; i++) pico = Math.max(pico, Math.abs(amostras[i]!));
  return paraDb(pico);
}

/** O RMS (dBFS) de uma janela de amostras. */
export function rmsDbfs(amostras: ArrayLike<number>): number {
  if (!amostras.length) return PISO_DBFS;
  let soma = 0;
  for (let i = 0; i < amostras.length; i++) soma += amostras[i]! * amostras[i]!;
  return paraDb(Math.sqrt(soma / amostras.length));
}

/**
 * A amplitude (dBFS: um seno de pico 1,0 dá 0 dBFS) da energia perto de `freq` numa janela, por Goertzel com janela de Hann (o lóbulo principal tolera um desvio de poucos Hz do relógio).
 * `taxa` é a taxa de amostragem REAL do contexto (44,1 ou 48 kHz).
 */
export function goertzelDbfs(amostras: ArrayLike<number>, { taxa, freq }: { taxa: number; freq: number }): number {
  const n = amostras.length;
  if (n < 2 || !(taxa > 0) || !(freq > 0) || freq >= taxa / 2) return PISO_DBFS;
  const w = (2 * Math.PI * freq) / taxa;
  const coef = 2 * Math.cos(w);
  let s1 = 0;
  let s2 = 0;
  let somaJanela = 0;
  for (let i = 0; i < n; i++) {
    const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    somaJanela += hann;
    const s = amostras[i]! * hann + coef * s1 - s2;
    s2 = s1;
    s1 = s;
  }
  const potencia = Math.max(0, s1 * s1 + s2 * s2 - coef * s1 * s2);
  return paraDb((2 * Math.sqrt(potencia)) / somaJanela);
}

/** O percentil `p` (0 a 1) de uma lista de números (interpolação do vizinho mais próximo, em cima de uma cópia ordenada). */
export function percentil(valores: readonly number[], p: number): number {
  if (!valores.length) return PISO_DBFS;
  const o = [...valores].sort((a, b) => a - b);
  return o[Math.min(o.length - 1, Math.max(0, Math.round(p * (o.length - 1))))]!;
}

export type SilencioDigital = "vazio" | "digital" | "quase" | "nao";

/**
 * O microfone entregou silêncio digital? Zeros exatos (ou, no máximo, 1 LSB de 16 bits em menos de 4 valores distintos) não são ambiente quieto: um microfone de verdade, mesmo numa sala
 * silenciosa, fica em -85 a -95 dBFS com muitos valores distintos. Quase sempre é permissão negada sem erro, microfone bloqueado ou captura presa por outro app.
 */
export function silencioDigital(amostras: ArrayLike<number>): SilencioDigital {
  if (!amostras.length) return "vazio";
  let pico = 0;
  const distintos = new Set<number>();
  for (let i = 0; i < amostras.length; i++) {
    const v = amostras[i]!;
    pico = Math.max(pico, Math.abs(v));
    if (distintos.size < 4) distintos.add(v);
  }
  if (pico === 0) return "digital";
  return pico <= 1 / 32768 && distintos.size < 4 ? "quase" : "nao";
}
