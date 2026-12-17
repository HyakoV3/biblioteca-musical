// Instrumentos que transpõem (I-61), puros: o deslocamento em semitons de cada tonalidade e a nota que o músico lê. Sem som e sem tela, para se testar no Vitest.
import { classeDe } from "./afinador";

/**
 * Instrumento que transpõe (I-61): quantos semitons (0 a 11) a nota ESCRITA fica acima da que SOA (em concerto). É o complemento da tonalidade do instrumento:
 * em Si♭ (a nota que soa quando ele lê Dó é o Si♭) são +2, em Mi♭ +9, em Fá +7, em Dó 0. Vale para as 12 tonalidades: o deslocamento é `(12 − classe da tonalidade) mod 12`.
 * A conta soma sempre para cima, sem voltar de oitava (o Si♭4 que soa vira Dó5 escrito em Si♭); a oitava real da partitura varia de um instrumento para outro.
 */
export type Transposicao = number;
export const TRANSPOSICAO_MIN = 0;
export const TRANSPOSICAO_MAX = 11;
/** Os quatro nomes de antes da I-61, como ATALHOS (e como o que ficou guardado no aparelho): `concerto`, `si_bemol`, `mi_bemol` e `fa`. */
export const DESLOCAMENTO_ESCRITO = { concerto: 0, si_bemol: 2, mi_bemol: 9, fa: 7 } as const;
/** O deslocamento de um instrumento na tonalidade de classe 0 (Dó) a 11 (Si). */
export const deslocamentoDaTonalidade = (classe: number): Transposicao => (12 - classeDe(classe)) % 12;
/** A tonalidade (classe 0 a 11) de um instrumento com este deslocamento: a inversa de `deslocamentoDaTonalidade`. */
export const tonalidadeDoDeslocamento = (deslocamento: Transposicao): number => (12 - classeDe(deslocamento)) % 12;
/** A nota (MIDI) que o músico lê na partitura dele, a partir da que soa. */
export const notaEscrita = (midiQueSoa: number, deslocamento: Transposicao): number => midiQueSoa + deslocamento;
