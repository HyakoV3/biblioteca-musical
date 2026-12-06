// Lógica pura da notificação de mídia (I-47): o hino anterior e o seguinte e o texto do metrônomo. Sem o estado do app, para testar.
import { ehComposto } from "./metronomoClique";

export type Vizinhos<T> = { anterior: T | null; proximo: T | null };

/**
 * O hino anterior e o seguinte NA ORDEM DA LISTA do hinário (a ordem em que ele veio, sem filtro de busca nem de favoritos). No primeiro não há anterior e no último
 * não há seguinte (não dá a volta: um botão a menos é mais claro que pular do último para o primeiro). Hino que não está na lista, ou nenhum, não tem vizinhos.
 */
export function vizinhosDoHino<T extends { numero: number }>(lista: readonly T[], numeroAtual: number | null): Vizinhos<T> {
  const i = numeroAtual === null ? -1 : lista.findIndex((h) => h.numero === numeroAtual);
  if (i < 0) return { anterior: null, proximo: null };
  return { anterior: lista[i - 1] ?? null, proximo: lista[i + 1] ?? null };
}

/** A fórmula de compasso do metrônomo: o número de colcheias ou tempos vira "n/4" (simples) ou "n/8" (compostos, de 3 em 3). */
export const formulaDoCompasso = (compasso: number): string => `${compasso}/${ehComposto(compasso) ? 8 : 4}`;

/** A segunda linha da notificação com o metrônomo: o andamento e a fórmula, como "96 bpm · 4/4" (sem palavras: vale nos três idiomas). */
export const textoDoMetronomo = (bpm: number, compasso: number): string => `${Math.round(bpm)} bpm · ${formulaDoCompasso(compasso)}`;
