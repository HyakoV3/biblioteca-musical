// I-68: a contagem de entrada ("1, 2, 3, 4") antes de o hino tocar. Só cliques, no andamento do hino; quantos, vem dos compassos e da fórmula do hinário.
import type { Compassos, InicioDeCompasso } from "./biblioteca.svelte";

/** Batidas da contagem quando o hinário não traz os compassos. */
export const CONTAGEM_PADRAO = 4;
const MIN = 2;
const MAX = 6;
const EPS = 1e-6;

/** Duração do tempo de um compasso composto (semínima pontuada), em batidas do hinário (semínimas). */
export const TEMPO_COMPOSTO = 1.5;

/** Compasso composto (6/8, 9/8, 12/8...): denominador de colcheia ou menor, numerador múltiplo de 3 e ao menos 6. Sem fórmula, simples. */
export function ehComposto(formula: readonly [number, number] | null | undefined): boolean {
  if (!formula) return false;
  const [n, d] = formula;
  return Number.isInteger(n) && Number.isInteger(d) && d >= 8 && n >= 6 && n % 3 === 0;
}

const limitar = (n: number): number => Math.min(MAX, Math.max(MIN, Math.round(n)));

/** O tamanho do compasso, em batidas: a duração que mais se repete entre dois inícios seguidos (a do 1º compasso pode ser uma anacruse, mais curta). */
export function compassoTipico(lista: readonly InicioDeCompasso[]): number | null {
  const contagem = new Map<number, number>();
  for (let i = 1; i < lista.length; i++) {
    const d = Math.round((lista[i][0] - lista[i - 1][0]) * 1000) / 1000;
    if (d > EPS) contagem.set(d, (contagem.get(d) ?? 0) + 1);
  }
  let melhor: number | null = null;
  let vezes = 0;
  for (const [d, n] of contagem) {
    if (n > vezes) {
      melhor = d;
      vezes = n;
    }
  }
  return melhor;
}

/**
 * Quantos cliques contar antes de o hino começar: um compasso inteiro, e, se o hino abre com anacruse, só o que falta até ela (2 a 6).
 * Sem compassos no hinário, 4. As batidas do hinário são semínimas: sem `formula`, um 6/8 conta 3 (o compasso em semínimas); com a fórmula composta
 * o tempo é a semínima pontuada (1,5 batida) e conta-se n/3: 6/8 → 2, 9/8 → 3, 12/8 → 4.
 */
export function temposDaContagem(compassos: Compassos | null | undefined, formula?: readonly [number, number] | null): number {
  return planoDaContagem(compassos, formula).cliques;
}

/** Como `temposDaContagem`, e diz se a contagem é parcial (anacruse): nela nenhum clique é o 1º tempo do compasso, então nenhum recebe o acento forte. */
export function planoDaContagem(compassos: Compassos | null | undefined, formula?: readonly [number, number] | null): { cliques: number; parcial: boolean } {
  const lista = compassos?.normal ?? compassos?.introducao;
  if (!lista || lista.length < 3) return { cliques: CONTAGEM_PADRAO, parcial: false };
  const tipico = compassoTipico(lista);
  if (tipico === null) return { cliques: CONTAGEM_PADRAO, parcial: false };
  // Em tempos: semínimas (1 batida) ou, nos compostos, semínimas pontuadas (1,5 batida).
  const tempo = ehComposto(formula) ? TEMPO_COMPOSTO : 1;
  const compasso = limitar(tipico / tempo);
  const primeiro = lista[1][0] - lista[0][0];
  const anacruse = primeiro > EPS && primeiro < tipico - EPS ? primeiro : 0;
  return anacruse ? { cliques: limitar((tipico - anacruse) / tempo), parcial: true } : { cliques: compasso, parcial: false };
}
