// I-68: a contagem de entrada ("1, 2, 3, 4") antes de o hino tocar. Só cliques, no andamento do hino; quantos, vem dos compassos e da fórmula do hinário.
import type { Compassos, InicioDeCompasso } from "./biblioteca.svelte";

/** A fórmula de compasso do hinário: [numerador, denominador]. */
export type Formula = readonly [number, number];

/** Batidas da contagem quando o hinário não traz os compassos. */
export const CONTAGEM_PADRAO = 4;
const MIN = 2;
const MAX = 6;
const EPS = 1e-6;

/** Duração do tempo de um compasso composto (semínima pontuada), em batidas do hinário (semínimas). */
export const TEMPO_COMPOSTO = 1.5;

/** Compasso composto (6/8, 9/8, 12/8): denominador exatamente 8, numerador múltiplo de 3 e ao menos 6. Sem fórmula, simples. */
export function ehComposto(formula: Formula | null | undefined): boolean {
  if (!formula) return false;
  const [n, d] = formula;
  return Number.isInteger(n) && Number.isInteger(d) && d === 8 && n >= 6 && n % 3 === 0;
}

const limitar = (n: number): number => Math.min(MAX, Math.max(MIN, Math.round(n)));

/** O tamanho do compasso, em batidas: a duração que mais se repete entre dois inícios seguidos (a do 1º compasso pode ser uma anacruse, mais curta). */
export function compassoTipico(lista: readonly InicioDeCompasso[]): number | null {
  const contagem = new Map<number, number>();
  const duracoes = lista.slice(1).map((c, i) => Math.round((c[0] - lista[i][0]) * 1000) / 1000).filter((d) => d > EPS);
  for (const d of duracoes) contagem.set(d, (contagem.get(d) ?? 0) + 1);
  return maisFrequente(contagem);
}

/** A chave de maior contagem (a primeira, em caso de empate), ou nulo se vazio. */
function maisFrequente(contagem: Map<number, number>): number | null {
  let melhor: number | null = null;
  let vezes = 0;
  for (const [d, n] of contagem) [melhor, vezes] = n > vezes ? [d, n] : [melhor, vezes];
  return melhor;
}

/**
 * Quantos cliques contar antes de o hino começar: um compasso inteiro, e, se o hino abre com anacruse, só o que falta até ela (2 a 6).
 * Sem compassos no hinário, 4. As batidas do hinário são semínimas: sem `formula`, um 6/8 conta 3 (o compasso em semínimas); com a fórmula composta
 * o tempo é a semínima pontuada (1,5 batida) e conta-se n/3: 6/8 → 2, 9/8 → 3, 12/8 → 4.
 */
export function temposDaContagem(compassos: Compassos | null | undefined, formula?: Formula | null): number {
  return planoDaContagem(compassos, formula).cliques;
}

/** O plano da contagem: quantos cliques, se é parcial e o passo entre eles. */
export type PlanoDaContagem = { cliques: number; parcial: boolean; passo: number };

/** Como `temposDaContagem`, e diz se a contagem é parcial (anacruse): nela nenhum clique é o 1º tempo do compasso, então nenhum recebe o acento forte. `passo`: batidas entre cliques (1; 1,5 nos compostos). */
export function planoDaContagem(compassos: Compassos | null | undefined, formula?: Formula | null): PlanoDaContagem {
  const lista = compassos?.normal ?? compassos?.introducao;
  if (!lista || lista.length < 3) return { cliques: CONTAGEM_PADRAO, parcial: false, passo: 1 };
  const tipico = compassoTipico(lista);
  if (tipico === null) return { cliques: CONTAGEM_PADRAO, parcial: false, passo: 1 };
  const composto = ehComposto(formula);
  const passo = composto ? TEMPO_COMPOSTO : 1;
  const compasso = limitar(composto ? tipico / passo : tipico);
  const primeiro = lista[1][0] - lista[0][0];
  const anacruse = primeiro > EPS && primeiro < tipico - EPS ? primeiro : 0;
  if (!anacruse) return { cliques: compasso, parcial: false, passo };
  // Simples: o caminho de sempre (`limitar(compasso - anacruse)`, com o compasso já limitado); composto: o que falta, em tempos de 1,5 batida.
  const cliques = composto ? limitar((tipico - anacruse) / passo) : limitar(compasso - anacruse);
  return { cliques, parcial: true, passo };
}
