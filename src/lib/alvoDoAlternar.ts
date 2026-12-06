// Qual dos dois o botão "Tocar ou Pausar" da notificação do Android (e o do fone) mexe (I-47, etapa 1). Pura, sem o estado do app, para testar.
import type { Estado } from "./reproducaoPlano";

export type AlvoDoAlternar = "metronomo" | "hino" | "metronomo-pausado" | null;

/** O metrônomo que liga com um hino pausado esquece o hino (um som de cada vez): senão o botão Tocar retomaria o hino em vez do metrônomo. */
export const hinoPausadoDeveParar = (hino: Estado, metronomoLigado: boolean): boolean => metronomoLigado && hino === "pausado";

/** O que importa do metrônomo para decidir o alvo. */
export type MetronomoDoAlternar = { ligado: boolean; pausado: boolean };

/**
 * O metrônomo tocando vence (é o que se ouve; um hino tocando já o teria calado); depois o hino (tocando ou pausado); por fim o metrônomo
 * pausado, que volta a tocar. Sem nenhum dos três, não há o que alternar.
 */
export function alvoDoAlternar(hino: Estado, { ligado: metronomoLigado, pausado: metronomoPausado }: MetronomoDoAlternar): AlvoDoAlternar {
  if (metronomoLigado) return "metronomo";
  if (hino === "tocando" || hino === "pausado") return "hino";
  return metronomoPausado ? "metronomo-pausado" : null;
}
