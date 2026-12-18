// O seletor de 3 botões da linha "Só a minha voz" (Destacar | Desligado | Omitir): o botão marcado é o ESTADO, mas o cartão também LEMBRA o que a pessoa tinha, para voltar a ele. As regras ficam aqui,
// puras (a tela só chama). Separado de `soloPorHino.ts` (o estado por hino e o som), que já tem funções demais.
import type { ModoSolo, Solo } from "./soloPorHino";

/** Os botões do seletor. */
export type OpcaoSolo = ModoSolo | "desligado";
/** O que o cartão lembra além do `solo` salvo: `ultimo` é o modo da próxima voz tocada com tudo desligado (Destacar na primeira vez); `preparado` é o modo marcado ainda sem voz; `ultimaVoz` é a voz que estava escolhida antes de desligar (ou de ser desmarcada). */
export type MemoriaSolo = { ultimo: ModoSolo; preparado: ModoSolo | null; ultimaVoz: number | null };
/** O atalho (o `solo` que vale no som) e o que o cartão lembra. */
export type EstadoSolo = { solo: Solo | null; memoria: MemoriaSolo };

/** A memória ao abrir o hino: do atalho ligado ou, em "Desligado", da voz e do modo que ficaram guardados no aparelho (`lembrada`). */
export const memoriaInicial = (solo: Solo | null | undefined, lembrada?: Solo | null): MemoriaSolo => {
  const base = solo ?? lembrada;
  return { ultimo: base?.modo ?? "frente", preparado: null, ultimaVoz: base?.voz ?? null };
};

/** O botão marcado: o modo da voz escolhida; sem voz, o modo preparado; senão, "Desligado". */
export const opcaoMarcada = ({ solo, memoria }: EstadoSolo): OpcaoSolo => solo?.modo ?? memoria.preparado ?? "desligado";

/** "Desligado": volta ao conjunto, mas LEMBRA a voz que estava escolhida. */
function desligar({ solo, memoria }: EstadoSolo): EstadoSolo {
  const lembrada = solo?.voz ?? memoria.ultimaVoz;
  return { solo: null, memoria: { ...memoria, preparado: null, ultimaVoz: lembrada } };
}

/** Destacar ou Omitir: com uma voz escolhida, trocam o modo dela; sem voz, VOLTAM À ÚLTIMA voz lembrada (nesse modo); só sem nenhuma voz lembrada ficam como modo preparado para a próxima voz tocada. */
function usarModo({ solo, memoria }: EstadoSolo, modo: ModoSolo): EstadoSolo {
  const voz = solo?.voz ?? memoria.ultimaVoz;
  if (voz === null) return { solo: null, memoria: { ...memoria, ultimo: modo, preparado: modo } };
  const novoSolo: Solo = { voz, modo };
  return { solo: novoSolo, memoria: { ultimo: modo, preparado: null, ultimaVoz: voz } };
}

/** Um toque num botão do seletor. */
export const aposOpcao = (estado: EstadoSolo, opcao: OpcaoSolo): EstadoSolo => (opcao === "desligado" ? desligar(estado) : usarModo(estado, opcao));

/** A modal precisa abrir? Destacar ou Omitir sem nenhuma voz escolhida nem lembrada: sem voz não há o que destacar ou omitir, então a pessoa escolhe uma. */
export const pedeVoz = ({ solo, memoria }: EstadoSolo, opcao: OpcaoSolo): boolean => opcao !== "desligado" && solo === null && memoria.ultimaVoz === null;

/** A voz `voz` escolhida na modal: vale no modo da voz atual, ou no preparado ou no último; escolher a que já está escolhida não a desmarca. A voz fica lembrada. */
export function aposEscolherVoz({ solo, memoria }: EstadoSolo, voz: number): EstadoSolo {
  const modo = solo?.modo ?? memoria.preparado ?? memoria.ultimo;
  return { solo: { voz, modo }, memoria: { ultimo: modo, preparado: null, ultimaVoz: voz } };
}

/** A voz que o botão da linha mostra: a escolhida ou, em Desligado, a lembrada (nula se nunca houve). */
export const vozLembrada = ({ solo, memoria }: EstadoSolo): number | null => solo?.voz ?? memoria.ultimaVoz;

/** A inicial (maiúscula) do nome da voz já traduzido: "Soprano" vira "S", "Bajo" vira "B". */
export const inicialDaVoz = (nome: string): string => nome.trim().charAt(0).toLocaleUpperCase();

/** O atalho mudou de verdade (voz ou modo)? Sem mudança, não há o que gravar nem reaplicar no som: um toque que só atualiza a memória (Desligado sem voz, um modo só preparado) não chama `definirSolo`. */
export const soloMudou = (antes: Solo | null | undefined, depois: Solo | null | undefined): boolean => antes?.voz !== depois?.voz || antes?.modo !== depois?.modo;
