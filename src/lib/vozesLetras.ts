import type { i18n } from "./i18n/index.svelte";
import { tipoDaVoz } from "./instrumentos";

type Chave = Parameters<typeof i18n.t>[0];
type Traduz = (chave: Chave, params?: Record<string, string | number>) => string;

export interface ItemResumo {
  letra: string;
  /** O texto para o leitor de tela: "Soprano, ligada". */
  nome: string;
  ligada: boolean;
}

/**
 * O resumo do cartão Vozes: uma letra por voz (S, C, T, B; em inglês S, A, T, B) e o nome por extenso com o estado.
 * Voz com outro nome ("Parte I") usa a 1ª letra dele.
 */
export function resumoDasVozes(vozes: { nome: string }[], mudas: boolean[], t: Traduz): ItemResumo[] {
  return vozes.map((v, i) => {
    const tipo = tipoDaVoz(v.nome);
    const ligada = !mudas[i];
    const nomeVoz = tipo ? t(`voz.${tipo}`) : v.nome.trim() || String(i + 1);
    // Array.from pega o caractere inteiro (emoji e alfabetos fora do BMP); toUpperCase não depende do idioma do navegador.
    return {
      letra: tipo ? t(`voz.letra_${tipo}`) : (Array.from(nomeVoz)[0] ?? "?").toUpperCase(),
      nome: t(ligada ? "voz.ligada" : "voz.desligada", { voz: nomeVoz }),
      ligada,
    };
  });
}
