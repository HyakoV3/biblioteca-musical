// O que o afinador lembra: a lista das últimas notas dadas em "Outra nota" (sem repetir, a mais recente no topo) e o tempo do temporizador (até parar, 10, 20 ou 30 s), no mesmo molde do metrônomo (`metronomoPrefs.ts`).
// Guardado no aparelho (localStorage) e SEMPRE validado ao ler: valor fora da faixa é descartado, e uma falha de armazenamento é ignorada.
import { OITAVA_MAX, OITAVA_MIN } from "./afinador";
import { gravarJson, lerJsonOu } from "./armazenamento";
import { LIMITES, type Limite } from "./contagem";

export type NotaRecente = { classe: number; oitava: number };
export type PrefAfinador = { recentes: NotaRecente[]; limite: Limite };

export const CHAVE_AFINADOR = "prefs.afinador";
export const RECENTES_MAX = 10;

const inteiro = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;

function lerNota(v: unknown): NotaRecente | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  return inteiro(o.classe, 0, 11) && inteiro(o.oitava, OITAVA_MIN, OITAVA_MAX) ? { classe: o.classe, oitava: o.oitava } : null;
}

/** Põe `nota` no topo, sem repetir (a mesma nota e oitava sobe em vez de duplicar), com no máximo `RECENTES_MAX`. */
export function adicionarNota(lista: readonly NotaRecente[], nota: NotaRecente): NotaRecente[] {
  return [nota, ...lista.filter((n) => !(n.classe === nota.classe && n.oitava === nota.oitava))].slice(0, RECENTES_MAX);
}

const limiteValido = (v: unknown): v is Limite => (LIMITES as readonly unknown[]).includes(v);

const comoObjeto = (v: unknown): Record<string, unknown> | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null);

const mesmaNota = (a: NotaRecente, b: NotaRecente) => a.classe === b.classe && a.oitava === b.oitava;

/** As notas válidas e sem repetição, na ordem salva (do topo para baixo), até `RECENTES_MAX`. */
function lerRecentes(brutas: unknown): NotaRecente[] {
  const recentes: NotaRecente[] = [];
  if (!Array.isArray(brutas)) return recentes;
  for (const r of brutas) {
    const n = lerNota(r);
    if (n && !recentes.some((x) => mesmaNota(x, n)) && recentes.length < RECENTES_MAX) recentes.push(n);
  }
  return recentes;
}

export function normalizarPref(bruto: unknown): PrefAfinador {
  const o = comoObjeto(bruto);
  const salvo = o?.limite;
  const limite: Limite = limiteValido(salvo) ? salvo : 0; // valor inválido ou ausente: "até parar", o padrão de sempre
  return { recentes: lerRecentes(o?.recentes), limite };
}

const prefVazia = (): PrefAfinador => ({ recentes: [], limite: 0 });

export const lerAfinador = (): PrefAfinador => lerJsonOu(CHAVE_AFINADOR, normalizarPref, prefVazia);

export const salvarAfinador = (p: PrefAfinador): void => gravarJson(CHAVE_AFINADOR, p);
