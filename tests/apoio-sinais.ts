// Sinais sintéticos e determinísticos (PRNG com semente): nenhum teste depende de áudio real.
export function prng(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const dbParaAmp = (db: number) => 10 ** (db / 20);
export const ruido = (n: number, { db, sem = 1 }: { db: number; sem?: number }) => {
  const r = prng(sem);
  const a = dbParaAmp(db) * Math.sqrt(3); // branco uniforme: RMS = a/√3
  return Float32Array.from({ length: n }, () => (r() * 2 - 1) * a);
};
export const seno = (n: number, taxa: number, hz: number, db: number, fase = 0) => Float32Array.from({ length: n }, (_, i) => dbParaAmp(db) * Math.sin(2 * Math.PI * hz * (i / taxa) + fase));
export const somar = (a: Float32Array, b: Float32Array) => Float32Array.from(a, (v, i) => v + b[i]!);
export const quadros = (taxa: number, k: number, fazer: (i: number) => Float32Array) => Array.from({ length: k }, (_, i) => fazer(i));
export const N = (taxa: number) => Math.round(taxa * 0.1); // quadro de 100 ms
