// I-67, "Só a minha voz", no motor da reprodução global (separado de `reproducao.svelte.ts`, que só junta a API pública).
import type { Hino } from "./biblioteca.svelte";
import { chaveDoSoloDe, config, est, sint } from "./reproducaoEstado.svelte";
import { efetivo } from "./reproducaoPlano";
import { gravarSolo, type Solo } from "./soloPorHino";

/**
 * Liga, troca ou (com nulo) desliga o atalho do hino. Vale na hora, até tocando (só mexe no ganho de cada voz, que é o mesmo no sintetizado e no gravado,
 * sem reagendar), e fica lembrado para este hino; não toca nos mudos e volumes do cartão Vozes, que são de todos os hinos.
 */
export function definirSolo(hino: Hino, solo: Solo | null): void {
  const c = config(hino);
  const antes = c.solo ?? null;
  c.solo = solo;
  gravarSolo(chaveDoSoloDe(hino), { nomes: hino.vozes.map((v) => v.nome), solo, lembrar: antes });
  if (est.atual?.numero === hino.numero) hino.vozes.forEach((_, i) => sint.volume(i, efetivo(c, i)));
}
