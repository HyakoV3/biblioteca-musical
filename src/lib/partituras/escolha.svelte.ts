// O tom (instrumento) escolhido para mostrar nas partituras, lembrado neste aparelho, e o escolhido ANTES dele (o botão de troca rápida da aba Partitura).
// Só vale se o tom estiver instalado: a tela cai no primeiro instalado (ver `tomAtivo`, em partitura.ts). Ficam `null` até a pessoa escolher.
import { ehTom, type Tom } from "./tipos";

export const CHAVE_TOM_PARTITURA = "partituras.tom";
export const CHAVE_TOM_ANTERIOR = "partituras.tom.anterior";

function ler(chave: string): Tom | null {
  try {
    const salvo = typeof localStorage === "undefined" ? null : localStorage.getItem(chave);
    return ehTom(salvo) ? salvo : null;
  } catch {
    return null; // sem armazenamento: sem escolha
  }
}

function gravar(chave: string, tom: Tom | null) {
  try {
    if (tom === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, tom);
  } catch {
    // sem armazenamento: vale só nesta abertura
  }
}

let atual = $state<Tom | null>(ler(CHAVE_TOM_PARTITURA));
let anterior = $state<Tom | null>(ler(CHAVE_TOM_ANTERIOR));

export const escolhaDoTom = {
  get atual() {
    return atual;
  },
  /** O tom escolhido antes do atual (para a troca rápida entre os dois), ou `null`. */
  get anterior() {
    return anterior;
  },
  set atual(tom: Tom | null) {
    if (tom !== null && !ehTom(tom)) return;
    atual = tom;
    gravar(CHAVE_TOM_PARTITURA, tom);
  },
  /** Escolhe o tom e guarda como anterior o que estava EM USO (que pode ser o primeiro instalado, quando ainda não havia escolha salva). */
  escolher(tom: Tom, emUso: Tom | null) {
    if (!ehTom(tom)) return;
    const antes = emUso ?? atual;
    if (antes !== null && antes !== tom) {
      anterior = antes;
      gravar(CHAVE_TOM_ANTERIOR, antes);
    }
    this.atual = tom;
  },
};
