// O tom (instrumento) escolhido para mostrar nas partituras, lembrado neste aparelho. Só vale se esse tom estiver instalado: a tela cai no primeiro instalado
// (ver `tomAtivo`, em partitura.ts). Fica `null` até a pessoa escolher.
import { ehTom, type Tom } from "./tipos";

export const CHAVE_TOM_PARTITURA = "partituras.tom";

function inicial(): Tom | null {
  try {
    const salvo = typeof localStorage === "undefined" ? null : localStorage.getItem(CHAVE_TOM_PARTITURA);
    return ehTom(salvo) ? salvo : null;
  } catch {
    return null; // sem armazenamento: sem escolha
  }
}

let atual = $state<Tom | null>(inicial());

export const escolhaDoTom = {
  get atual() {
    return atual;
  },
  set atual(tom: Tom | null) {
    if (tom !== null && !ehTom(tom)) return;
    atual = tom;
    try {
      if (tom === null) localStorage.removeItem(CHAVE_TOM_PARTITURA);
      else localStorage.setItem(CHAVE_TOM_PARTITURA, tom);
    } catch {
      // sem armazenamento: vale só nesta abertura
    }
  },
};
