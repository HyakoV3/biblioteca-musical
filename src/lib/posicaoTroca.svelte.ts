// A posição do botão de troca rápida, lembrada neste aparelho (molde de `notacao.svelte.ts`). O arrasto e as escolhas de Ajustes mexem neste mesmo estado.
import { CHAVE_POSICAO, normalizarPosicao, type Posicao } from "./posicaoTroca";

function inicial(): Posicao {
  try {
    return normalizarPosicao(typeof localStorage === "undefined" ? null : localStorage.getItem(CHAVE_POSICAO));
  } catch {
    return normalizarPosicao(null); // sem armazenamento: o padrão
  }
}

let atual = $state<Posicao>(inicial());

export const posicaoTroca = {
  get atual(): Posicao {
    return atual;
  },
  /** Muda a posição (valor inválido vira o padrão) e guarda. */
  set atual(p: Posicao) {
    atual = normalizarPosicao(p);
    try {
      localStorage.setItem(CHAVE_POSICAO, JSON.stringify(atual));
    } catch {
      // sem armazenamento: vale só nesta abertura
    }
  },
};
