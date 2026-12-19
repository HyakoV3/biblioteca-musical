// I-71, "Meu tom": o tom em que a pessoa lê a partitura. Uma escolha só grava as duas coisas que dependem dela: o tom das partituras (`partituras.tom`) e a tonalidade do instrumento do
// Afinador ("Qual nota é essa?", em semitons). Os 7 tons com pacote são as tonalidades de Dó, Ré, Mi♭, Fá, Sol, Lá e Si♭; as outras 5 tonalidades do Afinador não têm pacote.
// A tabela instrumento -> tom NÃO está aqui (depende de um músico, ver a I-71): a pergunta é pelo TOM, com os instrumentos de exemplo que o app já lista em Ajustes.
import { deslocamentoDaTonalidade, tonalidadeDoDeslocamento } from "./afinadorTransposicao";
import { salvarInstrumento } from "./afinadorInstrumento";
import { escolhaDoTom } from "./partituras/escolha.svelte";
import { TONS, type Tom } from "./partituras/tipos";

/** A classe (0 = Dó a 11 = Si) da tonalidade de cada tom com pacote. */
export const CLASSE_DO_TOM: Record<Tom, number> = { do: 0, re: 2, "mib-2s": 3, fa: 5, sol: 7, la: 9, sib: 10 };

/** O tom com pacote da tonalidade de classe `classe`, ou `null` se a tonalidade não tem pacote (ex.: Mi, Sol♭, Lá♭). */
export const tomDaClasse = (classe: number): Tom | null => TONS.find((t) => CLASSE_DO_TOM[t] === classe) ?? null;

/** O tom com pacote de um instrumento do Afinador com este deslocamento (0 a 11), ou `null`. */
export const tomDoDeslocamento = (deslocamento: number): Tom | null => tomDaClasse(tonalidadeDoDeslocamento(deslocamento));

/** O deslocamento do Afinador (semitons) de um tom com pacote. */
export const deslocamentoDoTom = (tom: Tom): number => deslocamentoDaTonalidade(CLASSE_DO_TOM[tom]);

/** Escolhe o tom em que a pessoa lê: o tom das partituras e o instrumento do Afinador. */
export function escolherMeuTom(tom: Tom): void {
  salvarInstrumento(deslocamentoDoTom(tom));
  escolhaDoTom.atual = tom;
}

/** Volta ao "não escolhi": apaga a escolha das partituras (o Afinador fica como está, em concerto até a pessoa mexer lá). */
export function limparMeuTom(): void {
  escolhaDoTom.atual = null;
}
