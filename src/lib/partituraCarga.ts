// A leitura de uma versão (retrato ou paisagem) da partitura de um hino: o SVG limpo que o Rust entrega, ou o erro já traduzido.

import { biblioteca } from "./biblioteca.svelte";
import { traduzirErro } from "./erros";
import type { Variante } from "./partitura";
import type { Tom } from "./partituras/tipos";

export type Carga = { svg: string } | { erro: string };

/** Lê a partitura do hino `numero` no `tom` e na `variante`; nunca lança (o erro volta como `{ erro }`, para o painel avisar). `tom` nulo é "sem partitura". */
export async function lerCarga({ numero, tom, variante, t }: { numero: number; tom: Tom | null; variante: Variante; t: Parameters<typeof traduzirErro>[1] }): Promise<Carga> {
  if (tom === null) return { erro: traduzirErro(JSON.stringify(["sem_partitura", String(numero)]), t) };
  try {
    return { svg: await biblioteca.lerPartitura(numero, { paisagem: variante === "paisagem", tom }) };
  } catch (e) {
    return { erro: traduzirErro(String(e), t) };
  }
}
