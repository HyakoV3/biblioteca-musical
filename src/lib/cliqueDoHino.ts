// I-68, etapa 2: a voz extra de cliques que soa junto com o hino, montada a partir dos `compassos` do hinário (o 1º tempo de cada compasso forte, os outros fracos).
// As batidas do hinário são semínimas: sem `formula` o clique marca semínimas; num compasso composto (6/8, 9/8, 12/8, pela `formula`) o tempo é a semínima pontuada, 1,5 batida.
import type { Hino, InicioDeCompasso } from "./biblioteca.svelte";
import { listaDoPonto } from "./compassos";
import { compassoTipico, ehComposto, TEMPO_COMPOSTO } from "./contagemDeEntrada";
import type { Plano } from "./reproducaoPlano";
import type { Nota, Voz } from "./sintetizador";
import { ehFinal } from "./vezes";

const EPS = 1e-6;
/** Duração de cada clique na régua das notas (batidas): curta, o som real dura só alguns milissegundos. */
const DURACAO = 0.01;

/** Os cliques de um compasso (de `inicio` a `fim`): o forte no 1º tempo, a menos que seja anacruse (todos fracos). */
function cliquesDoCompasso(inicio: number, fim: number, { passo, composto, anacruse }: { passo: number; composto: boolean; anacruse: boolean }): Nota[] {
  if (anacruse && composto) {
    // Os pulsos da anacruse caem antes do fim dela: conta-se para trás a partir do início do compasso 1 (fim - k * passo), todos fracos.
    const pulsos: number[] = [];
    for (let t = fim - passo; t >= inicio - EPS; t -= passo) pulsos.unshift(Math.max(t, inicio));
    return pulsos.map((t) => [t, DURACAO, 0]);
  }
  const notas: Nota[] = [];
  for (let k = 0; inicio + k * passo < fim - EPS; k++) notas.push([inicio + k * passo, DURACAO, k === 0 && !anacruse ? 1 : 0]);
  return notas;
}

/**
 * Os cliques de UMA parte: um por tempo (batida, ou 1,5 batida se `composto`) dentro de cada compasso, a partir do início dele. O 1º do compasso é o forte (`midi` 1), os outros fracos (0).
 * Se o hino abre com anacruse (o 1º compasso mais curto que o típico), os cliques dela são todos fracos. `duracao`: o fim da parte, em batidas (fecha o último compasso).
 */
export function cliquesDaParte(lista: readonly InicioDeCompasso[], { duracao, composto = false }: { duracao: number; composto?: boolean }): Nota[] {
  const passo = composto ? TEMPO_COMPOSTO : 1;
  if (lista.length < 2) return [];
  const tipico = compassoTipico(lista) ?? Infinity;
  return lista.flatMap(([inicio], i) => {
    const fim = i + 1 < lista.length ? lista[i + 1][0] : duracao;
    const anacruse = i === 0 && lista.length >= 3 && fim - inicio < tipico - EPS;
    return cliquesDoCompasso(inicio, fim, { passo, composto, anacruse });
  });
}

/** A voz de cliques de tudo o que vai tocar (o "hino todo" com as pausas, ou uma parte), ou nulo se o hinário não traz os compassos. */
export function vozDeCliques(hino: Hino, { plano, parte }: { plano: Plano; parte: "tudo" | "intro" | number }): Voz | null {
  const compassos = hino.compassos;
  if (!compassos) return null;
  const notas: Nota[] = [];
  const partes = parte === "tudo" ? plano.partes : plano.partes.filter((p) => p.parte === parte).map((p) => ({ ...p, fim: p.fim - p.inicio, inicio: 0 }));
  // Uma parte pedida sozinha que o plano não tem como tal (a introdução de um hino sem ela toca a 1ª vez): usa o que de fato tocou.
  const alvos = partes.length > 0 ? partes : plano.partes.slice(0, 1).map((p) => ({ ...p, fim: p.fim - p.inicio, inicio: 0 }));
  for (const p of alvos) {
    const final = typeof p.parte === "number" && ehFinal(hino, { vez: p.parte, total: plano.total });
    const lista = listaDoPonto(compassos, { parte: p.parte, batida: 0, final });
    if (!lista) continue;
    const duracao = p.fim - p.inicio;
    for (const [ini, dur, midi] of cliquesDaParte(lista, { duracao, composto: ehComposto(hino.formula) })) notas.push([p.inicio + ini, dur, midi]);
  }
  return notas.length > 0 ? { nome: "clique", notas, clique: true } : null;
}
