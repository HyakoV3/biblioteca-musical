// I-67: o efeito do atalho "Só a minha voz" no silêncio e no ganho de cada voz (a escolha guardada por hino fica em `soloPorHino.ts`).
import type { Solo } from "./soloPorHino";

/** O quanto as outras vozes ficam no modo "à frente" (25% do volume delas). Acertar de ouvido: o compressor do fim da cadeia sobe um pouco o que ficou baixo. */
export const GANHO_DAS_OUTRAS = 0.25;
/** A voz `i` fica calada com o atalho? A voz tirada ("sem") sim; a voz à frente toca mesmo desligada no cartão Vozes; as outras ficam como estão (`muda`). */
export function mudaComSolo(solo: Solo | null | undefined, { i, muda }: { i: number; muda: boolean }): boolean {
  return solo?.voz === i ? solo.modo === "sem" : muda;
}

/** O ganho da voz `i` com o atalho, a partir do volume e do silenciar dela no cartão Vozes: no modo "à frente", as outras vozes ficam em `GANHO_DAS_OUTRAS`. */
export function ganhoComSolo(solo: Solo | null | undefined, voz: { i: number; muda: boolean; volume: number }): number {
  if (mudaComSolo(solo, voz)) return 0;
  return solo?.modo === "frente" && solo.voz !== voz.i ? voz.volume * GANHO_DAS_OUTRAS : voz.volume;
}
