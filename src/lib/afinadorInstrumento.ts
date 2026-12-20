import { DESLOCAMENTO_ESCRITO, TRANSPOSICAO_MAX, TRANSPOSICAO_MIN, type Transposicao } from "./afinadorTransposicao";
import { gravarTexto, lerTexto } from "./armazenamento";

// O instrumento de "Qual nota é essa?" (o que transpõe: a nota escrita para ele), à parte do resto das preferências do afinador. Guarda o deslocamento em semitons (0 a 11) como texto;
// antes da I-61 guardava um de quatro nomes (concerto, si_bemol, mi_bemol, fa), que ainda são lidos e convertidos, para quem já tinha escolhido continuar com o mesmo instrumento.
export const CHAVE_INSTRUMENTO = "prefs.afinador.instrumento";
export const ehInstrumento = (v: unknown): v is Transposicao => typeof v === "number" && Number.isInteger(v) && v >= TRANSPOSICAO_MIN && v <= TRANSPOSICAO_MAX;

/** O deslocamento de um texto guardado (um número de 0 a 11 ou um dos 4 nomes antigos); qualquer outra coisa: nulo. */
export function lerDeslocamento(bruto: unknown): Transposicao | null {
  if (typeof bruto !== "string") return null;
  if (Object.hasOwn(DESLOCAMENTO_ESCRITO, bruto)) return DESLOCAMENTO_ESCRITO[bruto as keyof typeof DESLOCAMENTO_ESCRITO];
  return /^(?:[0-9]|1[01])$/.test(bruto) ? Number(bruto) : null;
}
const guardadoValido = (v: unknown): v is string => lerDeslocamento(v) !== null;

/** O instrumento lembrado; sem nada guardado (ou com lixo), 0 ("concerto"): mostra a nota que soa. */
export const lerInstrumento = (): Transposicao => lerDeslocamento(lerTexto(CHAVE_INSTRUMENTO, guardadoValido, "")) ?? 0;

const ouvintes = new Set<(v: Transposicao) => void>();

/** Avisa `fn` a cada instrumento salvo (de qualquer tela, ex.: "Meu tom e minha voz" em Ajustes), para o Afinador já aberto acompanhar sem reabrir a aba. Devolve a função que cancela. */
export function aoSalvarInstrumento(fn: (v: Transposicao) => void): () => void {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

export const salvarInstrumento = (v: Transposicao): void => {
  if (!ehInstrumento(v)) return;
  gravarTexto(CHAVE_INSTRUMENTO, String(v));
  for (const fn of ouvintes) fn(v);
};
