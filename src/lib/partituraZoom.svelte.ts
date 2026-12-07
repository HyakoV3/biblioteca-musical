import { ZOOM_PADRAO, escalaDoZoom, limitarZoom } from "./partitura";
import { lerZoomPartitura, salvarZoomPartitura } from "./preferencias";

/** O zoom da partitura: lembrado no aparelho e igual em todos os hinos. Chamar na inicialização do componente. */
export function usarZoomDaPartitura(): { readonly passo: number; readonly escala: number; mudar: (acao: "menos" | "padrao" | "mais") => void } {
  let passo = $state(lerZoomPartitura());
  return {
    get passo() {
      return passo;
    },
    get escala() {
      return escalaDoZoom(passo);
    },
    mudar(acao) {
      passo = acao === "padrao" ? ZOOM_PADRAO : limitarZoom(passo + (acao === "mais" ? 1 : -1));
      salvarZoomPartitura(passo);
    },
  };
}
