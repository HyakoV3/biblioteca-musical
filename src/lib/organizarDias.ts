// Agrupar as gravações por dia e achar as mais antigas (I-39). PURO, como o resto de organizar.ts, que reexporta estas funções.
import type { MetaGravacao } from "./gravacoes";

// ---------- agrupar por dia ----------

/** O dia civil LOCAL de um instante, como um número de dias (as componentes locais; subtrair dois deles dá a diferença certa mesmo na mudança de horário de verão). */
export function diaCivil(ms: number): number {
  const d = new Date(ms);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

export type TipoDeGrupo = "hoje" | "ontem" | "semana" | "mes";
export type Grupo = { chave: string; tipo: TipoDeGrupo; ano: number; mes: number; itens: MetaGravacao[] };

/** Em que grupo cai um instante, em relação a `agora`: hoje, ontem, os 5 dias antes (completando os últimos 7 dias) e depois o mês. Instante no futuro vale "hoje". */
export function grupoDe(criadaEm: number, agora: number): { chave: string; tipo: TipoDeGrupo; ano: number; mes: number } {
  const dias = diaCivil(agora) - diaCivil(criadaEm);
  const d = new Date(criadaEm);
  if (dias <= 0) return { chave: "hoje", tipo: "hoje", ano: d.getFullYear(), mes: d.getMonth() };
  if (dias === 1) return { chave: "ontem", tipo: "ontem", ano: d.getFullYear(), mes: d.getMonth() };
  if (dias < 7) return { chave: "semana", tipo: "semana", ano: d.getFullYear(), mes: d.getMonth() };
  return { chave: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, tipo: "mes", ano: d.getFullYear(), mes: d.getMonth() };
}

// ---------- liberar espaço ----------

/** Os prazos de "Apagar as mais antigas que…" (em dias). */
export const PRAZOS_DE_LIMPEZA = [30, 90, 180] as const;

/**
 * As gravações com mais de `dias` dias (dias civis locais, como os grupos: `Δms / 86400000` erraria na mudança de horário de verão). As favoritas ficam de fora, a não ser que
 * `comFavoritas` diga o contrário.
 */
export function maisAntigasQue(lista: readonly MetaGravacao[], { dias, agora, comFavoritas = false }: { dias: number; agora: number; comFavoritas?: boolean }): MetaGravacao[] {
  const hoje = diaCivil(agora);
  return lista.filter((m) => (comFavoritas || m.favorita !== true) && hoje - diaCivil(m.criadaEm) > dias);
}

/** Junta, em ordem, as gravações seguidas do mesmo grupo (a lista já vem da mais nova para a mais antiga, então cada grupo é um trecho só). */
export function agrupar(lista: readonly MetaGravacao[], agora: number): Grupo[] {
  const grupos: Grupo[] = [];
  for (const m of lista) {
    const g = grupoDe(m.criadaEm, agora);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.chave === g.chave) ultimo.itens.push(m);
    else grupos.push(novoGrupo(g, m));
  }
  return grupos;
}

const novoGrupo = (g: Omit<Grupo, "itens">, m: MetaGravacao): Grupo => ({ ...g, itens: [m] });
