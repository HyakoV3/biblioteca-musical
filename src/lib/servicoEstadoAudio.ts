// O estado do áudio do Android para o diagnóstico de som, lido com desconfiança do JSON que a ponte devolve.
import type { EstadoNativo as EstadoNativoDoAudio } from "./diagnosticoRelatorio";
import { ponte } from "./servicoPonte";

const numero = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);
const booleano = (x: unknown): boolean | null => (typeof x === "boolean" ? x : null);

/** Lê o JSON da ponte: cada campo só vale com o tipo certo, e o resto vira `null`/vazio. JSON válido que não é um objeto dá `null`; texto que não é JSON lança (quem chama trata, como `estadoDoAudio`). */
export function lerEstadoNativo(bruto: string): EstadoNativoDoAudio | null {
  const v: unknown = JSON.parse(bruto);
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  return {
    volumeMidia: numero(o.volumeMidia),
    volumeMaximo: numero(o.volumeMaximo),
    mudo: booleano(o.mudo),
    modo: numero(o.modo),
    tocandoMidia: booleano(o.tocandoMidia),
    saidas: Array.isArray(o.saidas) ? o.saidas.filter((s): s is string => typeof s === "string") : [],
  };
}

/**
 * O estado do áudio do Android para o diagnóstico de som (volume de mídia, mudo, modo, mídia tocando, tipos das saídas), ou `null` fora do Android, num APK antigo (sem o método) ou se a ponte falhar.
 * Quem usa passa o resultado pela lista branca do relatório.
 */
export function estadoDoAudio(): EstadoNativoDoAudio | null {
  try {
    const bruto = ponte()?.estadoDoAudio?.();
    return typeof bruto === "string" ? lerEstadoNativo(bruto) : null;
  } catch (e) {
    console.warn("servico: não deu para ler o estado do áudio", e);
    return null;
  }
}
