// O karaokê da letra na tela do hino: rolar até a linha acesa e ler o relógio do áudio a cada quadro.

import { ESPERA_ROLAGEM_MANUAL_MS, ultimaEm } from "./rolagemManual";
import { foraDaVistaVertical } from "./partituraDestaque";

const NO_CENTRO: ScrollIntoViewOptions = { block: "center" };

/**
 * Leva a tela à linha `linha-<chave>` se ela não está à vista (entre a barra de cima e as de baixo). Se a pessoa rolou há pouco, espera o resto da pausa e então leva a tela à linha de AGORA
 * (a de antes já ficou para trás); devolve a função que desfaz a espera (se o destaque andar antes, o efeito roda de novo).
 * A rolagem é suave só se a pessoa não pediu menos movimento (regra `scroll-behavior` em movimento.css).
 */
export function rolarAteALinha(chave: string): (() => void) | undefined {
  const el = document.getElementById(`linha-${chave}`);
  if (!el) return;
  const rolar = () => {
    if (foraDaVistaVertical(el.getBoundingClientRect())) el.scrollIntoView(NO_CENTRO);
  };
  const restante = ESPERA_ROLAGEM_MANUAL_MS - (performance.now() - ultimaEm());
  if (restante <= 0) {
    rolar();
    return;
  }
  const id = setTimeout(rolar, restante);
  return () => clearTimeout(id);
}

/** Chama `fn` a cada quadro de animação; devolve a função que para o laço. */
export function aCadaQuadro(fn: () => void): () => void {
  let id = 0;
  const quadro = () => {
    fn();
    id = requestAnimationFrame(quadro);
  };
  id = requestAnimationFrame(quadro);
  return () => cancelAnimationFrame(id);
}
