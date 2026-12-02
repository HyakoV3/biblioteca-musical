// Como se numeram as oitavas (Lá4 ou Lá3 para os 440 Hz), lembrado neste aparelho. Ver `notacao.ts`.
import { CHAVE_NUMERACAO, ehNumeracao, type Numeracao } from "./notacao";

function inicial(): Numeracao {
  try {
    const salvo = typeof localStorage === "undefined" ? null : localStorage.getItem(CHAVE_NUMERACAO);
    return ehNumeracao(salvo) ? salvo : "c4";
  } catch {
    return "c4"; // sem armazenamento: a científica
  }
}

let atual = $state<Numeracao>(inicial());

export const oitavas = {
  get atual() {
    return atual;
  },
  set atual(n: Numeracao) {
    if (!ehNumeracao(n)) return;
    atual = n;
    try {
      localStorage.setItem(CHAVE_NUMERACAO, n);
    } catch {
      // sem armazenamento: vale só nesta abertura
    }
  },
};
