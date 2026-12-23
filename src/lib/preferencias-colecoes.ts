// Quais coleções da lista de hinos a pessoa deixou abertas ou fechadas, guardado no aparelho (localStorage), por `id` da coleção. Só o que a pessoa escolheu
// entra: a coleção que nunca foi tocada segue o padrão dela. Tudo é validado ao ler (só booleanos, só chaves de texto curto) e a falha de armazenamento é ignorada.
import { gravarJson, lerJsonOu } from "./armazenamento";

export const CHAVE_COLECOES = "prefs.colecoes-abertas";
const MAX_CHAVES = 64;
const MAX_ID = 64;

export type ColecoesAbertas = Record<string, boolean>;

/** Do valor guardado fica só `{ id: boolean }` (as últimas 64 coleções, `id` de até 64 caracteres); qualquer outra coisa vale como nada guardado. */
export function normalizarColecoes(bruto: unknown): ColecoesAbertas {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return {};
  const validos = Object.entries(bruto as Record<string, unknown>).filter(([id, v]) => typeof v === "boolean" && id.length > 0 && id.length <= MAX_ID);
  return limitarColecoes(Object.fromEntries(validos) as ColecoesAbertas);
}

/** Fica com as últimas 64 escolhas (as mais antigas saem), na leitura e na gravação: o que a pessoa escolheu agora nunca é o que se descarta. */
export const limitarColecoes = (v: ColecoesAbertas): ColecoesAbertas => Object.fromEntries(Object.entries(v).slice(-MAX_CHAVES));

export const lerColecoes = (): ColecoesAbertas => lerJsonOu(CHAVE_COLECOES, normalizarColecoes, () => ({}));
export const salvarColecoes = (v: ColecoesAbertas): void => gravarJson(CHAVE_COLECOES, v);
