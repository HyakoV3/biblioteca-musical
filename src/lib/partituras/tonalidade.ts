// A tonalidade ESCRITA na partitura de cada instrumento (I-53). O hinário guarda a tonalidade em Dó ("Mi♭ maior"); a partitura de um instrumento transpositor
// é desenhada com outra armadura (o Si♭ escreve esse hino em "Fá maior"). `armaduras.json` guarda, por tom e por hino (índice = número - 1), a armadura
// desenhada (de -7 bemóis a +7 sustenidos), tirada dos livros do transcritor. O nome sai da armadura, mantendo o MODO do hino em Dó: o modo dos outros livros não é confiável.
import dados from "./armaduras.json";
import { TOM_PADRAO, type Tom } from "./tipos";

const MAIOR = ["Dó♭", "Sol♭", "Ré♭", "Lá♭", "Mi♭", "Si♭", "Fá", "Dó", "Sol", "Ré", "Lá", "Mi", "Si", "Fá♯", "Dó♯"];
const MENOR = ["Lá♭", "Mi♭", "Si♭", "Fá", "Dó", "Sol", "Ré", "Lá", "Mi", "Si", "Fá♯", "Dó♯", "Sol♯", "Ré♯", "Lá♯"];
const ARMADURAS = dados as Record<string, number[]>;

/**
 * A tonalidade do hino escrita para o instrumento ("Fá maior"), no mesmo formato do hinário, ou a própria `tonalidade` quando não há o que trocar
 * (tom Dó, hino fora da tabela, armadura fora de -7..7 ou texto que não se reconhece).
 */
export function tonalidadeNoTom(tonalidade: string, { tom, numero }: { tom: Tom | null; numero: number }): string {
  if (tom === null || tom === TOM_PADRAO) return tonalidade;
  const armadura = ARMADURAS[tom]?.[numero - 1];
  const modo = /\b(maior|major|mayor)$/.test(tonalidade.trim()) ? "maior" : /\b(menor|minor)$/.test(tonalidade.trim()) ? "menor" : null;
  if (armadura === undefined || !Number.isInteger(armadura) || armadura < -7 || armadura > 7 || modo === null) return tonalidade;
  return `${(modo === "maior" ? MAIOR : MENOR)[armadura + 7]} ${modo}`;
}
