import { CONSULTA_PAISAGEM, varianteDaTela, type Variante } from "./partitura";
import { acompanharConsulta } from "./consultaDeMidia.svelte";

/** Qual versão da partitura cabe na tela de agora (a estreita, em retrato, ou a larga, em paisagem); segue a janela: ao virar o celular a outra entra. Chamar na inicialização do componente. */
export function usarVarianteDaTela(): { readonly valor: Variante } {
  const paisagem = acompanharConsulta(CONSULTA_PAISAGEM);
  return {
    get valor() {
      return varianteDaTela(paisagem.casa);
    },
  };
}
