import { CONSULTA_PAISAGEM, varianteDaTela, type Variante } from "./partitura";

/** Qual versão da partitura cabe na tela de agora (a estreita, em retrato, ou a larga, em paisagem); segue a janela: ao virar o celular a outra entra. Chamar na inicialização do componente. */
export function usarVarianteDaTela(): { readonly valor: Variante } {
  let larga = $state(false);
  $effect(() => {
    const consulta = matchMedia(CONSULTA_PAISAGEM);
    larga = consulta.matches;
    const mudou = (e: MediaQueryListEvent) => (larga = e.matches);
    consulta.addEventListener("change", mudou);
    return () => consulta.removeEventListener("change", mudou);
  });
  return {
    get valor() {
      return varianteDaTela(larga);
    },
  };
}
