// Os relatórios do diagnóstico de som guardados no aparelho (localStorage): quantos ficam, ler com tolerância, gravar e apagar.

import { reconstruir, type Relatorio } from "./diagnosticoRelatorio";

export const CHAVE_DIAGNOSTICOS = "diagnostico.relatorios";
/** Quantos relatórios ficam guardados (os mais novos) e o teto de tamanho do que se grava. */
export const MAXIMO_DE_DIAGNOSTICOS = 5;
export const MAXIMO_DE_CARACTERES = 40_000;

/** Põe `novo` no topo, mantendo no máximo `maximo` relatórios e `maxCaracteres` de texto (descarta os mais velhos até caber). */
export function acrescentarRelatorio(lista: readonly Relatorio[], novo: Relatorio, limites: { maximo?: number; maxCaracteres?: number } = {}): Relatorio[] {
  const { maximo = MAXIMO_DE_DIAGNOSTICOS, maxCaracteres = MAXIMO_DE_CARACTERES } = limites;
  let r = [novo, ...lista].slice(0, maximo);
  while (r.length > 1 && JSON.stringify(r).length > maxCaracteres) r = r.slice(0, -1);
  return r;
}

/** Lê a lista guardada com tolerância: texto vazio, corrompido ou de outro formato vira lista vazia; itens que não parecem relatório são descartados e os demais são RECONSTRUÍDOS pela lista branca. */
export function relatoriosDoTexto(bruto: string | null): Relatorio[] {
  if (!bruto) return [];
  try {
    const v: unknown = JSON.parse(bruto);
    if (!Array.isArray(v)) return [];
    return v.map(reconstruir).filter((r): r is Relatorio => r !== null).slice(0, MAXIMO_DE_DIAGNOSTICOS);
  } catch {
    return [];
  }
}

export function lerDiagnosticos(): Relatorio[] {
  try {
    return relatoriosDoTexto(localStorage.getItem(CHAVE_DIAGNOSTICOS));
  } catch {
    return [];
  }
}

/** Guarda a lista. Devolve `false` se não deu (cota cheia, modo privado), para a tela poder avisar em vez de dizer que guardou. */
export function salvarDiagnosticos(lista: readonly Relatorio[]): boolean {
  try {
    localStorage.setItem(CHAVE_DIAGNOSTICOS, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

/** Apaga o que está guardado. Devolve `false` se não deu (os dados continuam lá), para a tela não dizer que apagou. */
export function apagarDiagnosticos(): boolean {
  try {
    localStorage.removeItem(CHAVE_DIAGNOSTICOS);
    return true;
  } catch {
    return false;
  }
}
