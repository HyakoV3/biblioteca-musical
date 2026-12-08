import type { i18n } from "./i18n/index.svelte";
import { tipoDaVoz } from "./instrumentos";
import { mudaComSolo, type Solo } from "./soloPorHino";

type Chave = Parameters<typeof i18n.t>[0];
type Traduz = (chave: Chave, params?: Record<string, string | number>) => string;

export interface ItemResumo {
  letra: string;
  /** O texto para o leitor de tela: "Soprano, ligada". */
  nome: string;
  ligada: boolean;
  /** É a voz posta à frente pelo atalho "Só a minha voz" (I-67). */
  frente: boolean;
}

/** O estado da voz como se ouve, para o leitor de tela: à frente, mais baixa (as outras, no modo "à frente"), ligada ou desligada. */
function chaveDoEstado({ ligada, frente, solo }: { ligada: boolean; frente: boolean; solo: Solo | null }): Chave {
  if (frente) return "voz.frente";
  if (!ligada) return "voz.desligada";
  return solo?.modo === "frente" ? "voz.baixa" : "voz.ligada";
}

/**
 * O resumo do cartão Vozes: uma letra por voz (S, C, T, B; em inglês S, A, T, B) e o nome por extenso com o estado.
 * Voz com outro nome ("Parte I") usa a 1ª letra dele. `mudas` são os do cartão Vozes; `solo`, o atalho do hino, que muda o que se ouve.
 */
export function resumoDasVozes(vozes: { nome: string }[], mudas: boolean[], t: Traduz, solo: Solo | null = null): ItemResumo[] {
  return vozes.map((v, i) => {
    const tipo = tipoDaVoz(v.nome);
    const ligada = !mudaComSolo(solo, { i, muda: mudas[i] ?? false });
    const frente = solo?.modo === "frente" && solo.voz === i;
    const nomeVoz = tipo ? t(`voz.${tipo}`) : v.nome.trim() || String(i + 1);
    // Array.from pega o caractere inteiro (emoji e alfabetos fora do BMP); toUpperCase não depende do idioma do navegador.
    return {
      letra: tipo ? t(`voz.letra_${tipo}`) : (Array.from(nomeVoz)[0] ?? "?").toUpperCase(),
      nome: t(chaveDoEstado({ ligada, frente, solo }), { voz: nomeVoz }),
      ligada,
      frente,
    };
  });
}
