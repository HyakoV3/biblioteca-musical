// Dados FICTÍCIOS para os testes. Nenhum hino real entra no repositório: estas notas e letras são inventadas.
import type { Voz } from "../src/lib/sintetizador";

/** Notas de uma voz: uma nota por `passo` batidas, de 0 até `fim` (exclusive), alternando duas alturas. */
export function escada(nome: string, { fim, passo = 4, base = 60 }: { fim: number; passo?: number; base?: number }): Voz {
  const notas: Voz["notas"] = [];
  for (let t = 0, i = 0; t < fim; t += passo, i++) notas.push([t, passo, base + (i % 2) * 2]);
  return { nome, notas };
}

/**
 * Um hino fictício com a mesma estrutura de um hino com final: introdução de 11 batidas, passada normal de 48 e
 * passada do final de 96. Duas vozes (Soprano e Baixo).
 */
export function hinoComFinal() {
  const normal = [escada("Soprano", { fim: 48 }), escada("Baixo", { fim: 48, passo: 4, base: 48 })];
  const final = [escada("Soprano", { fim: 96 }), escada("Baixo", { fim: 96, passo: 4, base: 48 })];
  const introducao = [escada("Soprano", { fim: 11, passo: 1, base: 72 }), escada("Baixo", { fim: 11, passo: 1, base: 40 })];
  return { vozes: normal, final: { vozes: final }, introducao: { vozes: introducao } };
}

/** Hino fictício sem final nem introdução (uma passada de 24 batidas). */
export function hinoSimples() {
  return { vozes: [escada("Soprano", { fim: 24 }), escada("Baixo", { fim: 24, passo: 4, base: 48 })] };
}
