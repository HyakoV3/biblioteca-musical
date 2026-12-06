// A versão do contexto de uma gravação (I-38) e a leitura que o valida ao ler do armazenamento. Separado de `contexto.ts`, que reexporta tudo daqui.
import type { ContextoGravacao } from "./contexto";

export const VERSAO_DO_CONTEXTO = 1;

const finito = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);

function metronomoValido(m: ContextoGravacao["metronomo"]): boolean {
  return !!m && finito(m.bpm) && finito(m.cliques) && (m.familia === "simples" || m.familia === "composto") && [2, 3, 4].includes(m.tempos);
}

const vozValida = (v: { nome: string; tocando: boolean } | null | undefined): boolean => !!v && typeof v === "object" && typeof v.nome === "string" && typeof v.tocando === "boolean";

function hinoValido(h: ContextoGravacao["hino"]): boolean {
  return (
    !!h &&
    finito(h.numero) &&
    typeof h.titulo === "string" &&
    finito(h.andamento) &&
    finito(h.transposicao) &&
    (h.tonalidade === undefined || typeof h.tonalidade === "string") &&
    (h.andamentoOriginal === undefined || finito(h.andamentoOriginal)) &&
    (h.parte === "tudo" || h.parte === "intro" || finito(h.parte)) &&
    (h.partesTocadas === undefined || (Array.isArray(h.partesTocadas) && h.partesTocadas.every((p) => p === "intro" || finito(p)))) &&
    (h.vezFinal === undefined || finito(h.vezFinal)) &&
    Array.isArray(h.vozes) &&
    h.vozes.every(vozValida)
  );
}

/** Quem valida o conteúdo de cada origem: uma origem nova entra aqui, sem mexer em `contextoValido`. */
const VALIDADORES: Record<ContextoGravacao["origem"], (c: Partial<ContextoGravacao>) => boolean> = {
  metronomo: (c) => metronomoValido(c.metronomo),
  hino: (c) => hinoValido(c.hino),
};

/** Lê um contexto guardado: devolve nulo se não é um objeto reconhecível. Campos que este app não conhece são ignorados ao ler, mas ficam no registro (não se reescreve o que está guardado). */
export function contextoValido(x: unknown): ContextoGravacao | null {
  if (!x || typeof x !== "object") return null;
  const c = x as Partial<ContextoGravacao>;
  if (typeof c.v !== "number" || c.v < 1 || c.v > VERSAO_DO_CONTEXTO) return null;
  const valida = typeof c.origem === "string" && Object.hasOwn(VALIDADORES, c.origem) ? VALIDADORES[c.origem] : undefined;
  return valida?.(c) ? (c as ContextoGravacao) : null;
}
