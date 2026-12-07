// I-16, parte 2: marcar o trecho que repete (a parte pura, sem estado). A tela marca o início e o fim no instante que se ouve; aqui eles viram
// batidas do hino (a régua do motor, `reproducao.laco`) e, quando a partitura tem compassos (`compassos.ts`), se ajustam ao compasso mais próximo:
// o início ao começo de um compasso e o fim ao fim de um. Sem compassos, valem o instante exato.
import type { Compassos } from "./biblioteca.svelte";
import { listaDoPonto } from "./compassos";
import { LACO_MIN_BATIDAS, type Laco } from "./reproducaoLaco";
import type { Ponto, Tocando } from "./reproducaoPlano";
import { parteNaBatida } from "./vezes";

const EPS = 1e-6;

/** O que importa do hino que toca para ir da parte às batidas do hino: o que foi pedido e onde cada parte começa e termina. */
export type Regua = Pick<Tocando, "parte" | "marcos" | "comFinal" | "total">;
/** O ponto ouvido: a parte e a batida dentro dela. */
type PontoOuvido = Pick<Ponto, "parte" | "batida">;

/** O ponto ouvido (`reproducao.ponto()`, local à parte) em batidas do hino: no hino todo, somado ao início da parte; numa parte sozinha, ele mesmo. */
export function batidaNoHino(regua: Regua, ponto: PontoOuvido): number {
  if (regua.parte !== "tudo") return ponto.batida;
  const marco = regua.marcos.find((m) => m.parte === ponto.parte);
  return (marco?.inicio ?? 0) + ponto.batida;
}

/**
 * As divisas de compasso (em batidas do hino) da parte em que uma batida cai: o começo de cada compasso e o fim da parte (o fim do último compasso).
 * Nulo se a partitura não traz compassos para essa parte. Devolve a função que `ajustarTrecho` usa.
 */
export function divisasDoHino(regua: Regua, compassos: Compassos | null | undefined): (batida: number) => number[] | null {
  return (batida) => (compassos ? divisasDaParte({ regua, compassos }, batida) : null);
}

function divisasDaParte({ regua, compassos }: { regua: Regua; compassos: Compassos }, batida: number): number[] | null {
  const parte = regua.parte === "tudo" ? parteNaBatida(regua.marcos, batida) : regua.parte;
  const marco = parte === null ? undefined : regua.marcos.find((m) => m.parte === parte);
  if (parte === null || !marco) return null;
  const final = parte !== "intro" && regua.comFinal && parte === regua.total;
  const lista = listaDoPonto(compassos, { parte, batida: 0, final });
  if (!lista || lista.length === 0) return null;
  // No hino todo a parte começa no marco; tocada sozinha, começa em 0.
  const inicio = regua.parte === "tudo" ? marco.inicio : 0;
  return [...lista.map(([b]) => inicio + b), inicio + (marco.fim - marco.inicio)];
}

/** A divisa mais perto de `x` (a primeira, num empate). */
function maisPerto(x: number, divisas: readonly number[]): number {
  return divisas.reduce((melhor, d) => (Math.abs(d - x) < Math.abs(melhor - x) - EPS ? d : melhor));
}

/**
 * O trecho marcado, de `a` (o início) a `b` (o fim), em batidas do hino, pronto para `reproducao.laco.definir`. `divisas(x)` dá as divisas de compasso
 * da parte em que `x` cai (ou nulo, sem compassos: vale o instante exato). Cada ponta vai à divisa mais próxima; se as duas caem na mesma, vale o compasso
 * em que o início foi marcado (um compasso, no mínimo). Nulo se o fim não vem depois do início ou se o trecho fica menor que `LACO_MIN_BATIDAS`.
 */
export function ajustarTrecho({ a, b }: Laco, divisas: (x: number) => number[] | null): Laco | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return null;
  const doInicio = divisas(a);
  const doFim = divisas(b);
  const ini = doInicio ? maisPerto(a, doInicio) : a;
  const fim = doFim ? maisPerto(b, doFim) : b;
  if (fim - ini >= LACO_MIN_BATIDAS) return { a: ini, b: fim };
  return doInicio ? compassoDasMarcas({ a, b }, [...doInicio, ...(doFim ?? [])]) : null;
}

/** As duas pontas caíram na mesma divisa: vale o compasso em que o início foi marcado (da divisa em ou antes dele até a seguinte). */
function compassoDasMarcas({ a, b }: Laco, divisas: number[]): Laco | null {
  const ordem = [...divisas].sort((x, y) => x - y);
  const ini = ordem.filter((d) => d <= a + EPS).at(-1) ?? a;
  const fim = ordem.find((d) => d - ini >= LACO_MIN_BATIDAS) ?? b;
  return fim - ini >= LACO_MIN_BATIDAS ? { a: ini, b: fim } : null;
}

/** O trecho em segundos da barra de progresso (a régua de `reproducao.decorrido`), no andamento em que o hino está agendado. */
export function trechoEmSegundos(trecho: Laco, andamento: number): { inicio: number; fim: number } {
  const seg = 60 / Math.max(andamento, 1);
  return { inicio: trecho.a * seg, fim: trecho.b * seg };
}
