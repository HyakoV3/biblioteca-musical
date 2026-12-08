// A posição do botão de troca rápida, lembrada neste aparelho (molde de `notacao.svelte.ts`). O arrasto e as escolhas de Ajustes mexem neste mesmo estado.
import { gravarJson, lerJsonOu } from "./armazenamento";
import { CHAVE_POSICAO, normalizarPosicao, type Posicao } from "./posicaoTroca";

// Sem armazenamento ou com JSON inválido: o padrão.
const inicial = (): Posicao => lerJsonOu(CHAVE_POSICAO, normalizarPosicao, () => normalizarPosicao(null));

let atual = $state<Posicao>(inicial());

export const posicaoTroca = {
  get atual(): Posicao {
    return atual;
  },
  /** Muda a posição (valor inválido vira o padrão) e guarda. */
  set atual(p: Posicao) {
    atual = normalizarPosicao(p);
    gravarJson(CHAVE_POSICAO, atual);
  },
};
