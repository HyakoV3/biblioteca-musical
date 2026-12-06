// A memória do lugar no hino (I-49, fase 1): o último hino que a pessoa deixou, a aba em que estava e a rolagem de cada aba. Fica fora do componente
// porque a página do hino é desmontada ao ir ao Gravador; o botão de troca rápida a reabre no mesmo ponto. Vale durante o uso do app: ao abri-lo de
// novo, começa limpa (e o botão de troca não aparece no Gravador). Mesmo molde de `inicio.svelte.ts`.
export type AbaDoHino = "ouvir" | "letra" | "partitura";
export type RolagemDasAbas = Partial<Record<AbaDoHino, number>>;
export type LugarRetomado = { aba: AbaDoHino; rolagem: RolagemDasAbas };

export const lugarDoHino = $state<{ numero: number | null; aba: AbaDoHino; rolagem: RolagemDasAbas; retomar: boolean }>({
  numero: null,
  aba: "ouvir",
  rolagem: {},
  retomar: false,
});

/** Guarda onde a pessoa estava ao deixar o hino. */
export function guardarLugar({ numero, aba, rolagem }: { numero: number; aba: AbaDoHino; rolagem: RolagemDasAbas }) {
  lugarDoHino.numero = numero;
  lugarDoHino.aba = aba;
  lugarDoHino.rolagem = { ...rolagem };
}

/** O botão de troca pediu para reabrir o hino lembrado no mesmo lugar (abrir um hino pela lista começa do zero). */
export function pedirRetomada() {
  if (lugarDoHino.numero !== null) lugarDoHino.retomar = true;
}

/**
 * Usa o pedido de retomada: devolve o lugar se ele é deste hino e a aba ainda existe nele (nunca uma aba que o hino não tem, como a Partitura sem
 * pacote importado; nesse caso cai na primeira aba do hino, e só as rolagens das abas que existem são devolvidas). O pedido vale uma vez.
 */
export function retomarLugar(numero: number, abasDoHino: AbaDoHino[]): LugarRetomado | null {
  const pedido = lugarDoHino.retomar;
  lugarDoHino.retomar = false;
  if (!pedido || lugarDoHino.numero !== numero || abasDoHino.length === 0) return null;
  const aba = abasDoHino.includes(lugarDoHino.aba) ? lugarDoHino.aba : abasDoHino[0];
  const rolagem: RolagemDasAbas = {};
  for (const a of abasDoHino) if (lugarDoHino.rolagem[a] !== undefined) rolagem[a] = lugarDoHino.rolagem[a];
  return { aba, rolagem };
}

/** Esquece tudo (o app começa limpo; usado também nos testes). */
export function limparLugar() {
  lugarDoHino.numero = null;
  lugarDoHino.aba = "ouvir";
  lugarDoHino.rolagem = {};
  lugarDoHino.retomar = false;
}
