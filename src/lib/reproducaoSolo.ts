// I-67, "Só a minha voz", no motor da reprodução global (separado de `reproducao.svelte.ts`, que só junta a API pública).
import type { Hino } from "./biblioteca.svelte";
import { chaveDoSoloDe, config, configs, est, sint } from "./reproducaoEstado.svelte";
import { efetivo } from "./reproducaoPlano";
import { biblioteca } from "./biblioteca.svelte";
import { lerPadrao, soloDoPadrao } from "./soloPadrao";
import { chaveDoSolo, gravarSolo, temMemoria, type Solo } from "./soloPorHino";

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

/**
 * I-71: a voz padrão mudou ("Minha voz"): reaplica o padrão aos hinos que JÁ foram abertos nesta sessão e ainda não têm memória própria (os ajustes de cada hino ficam em cache até o conteúdo mudar),
 * e, se um deles está tocando, ajusta o ganho das vozes na hora. Os hinos com memória própria (ligada ou desligada de propósito) ficam como estão.
 */
export function reaplicarPadraoDeVoz(): void {
  const padrao = lerPadrao();
  const idDoHinario = biblioteca.pacote?.hinario.hinario.id;
  for (const [numero, c] of configs) {
    const hino = biblioteca.pacote?.hinario.hinos.find((h) => h.numero === numero);
    if (!hino) continue;
    const nomes = hino.vozes.map((v) => v.nome);
    if (temMemoria(chaveDoSolo(idDoHinario, numero), nomes)) continue;
    c.solo = soloDoPadrao(padrao, nomes);
    if (est.atual?.numero === numero) hino.vozes.forEach((_, i) => sint.volume(i, efetivo(c, i)));
  }
}
