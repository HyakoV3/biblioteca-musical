import { describe, expect, it } from "vitest";
import type { Hino, InicioDeCompasso } from "../src/lib/biblioteca.svelte";
import { cliquesDaParte, vozDeCliques } from "../src/lib/cliqueDoHino";
import { planejar } from "../src/lib/reproducaoPlano";

const lista = (inicios: number[]): InicioDeCompasso[] => inicios.map((b, i) => [b, i]);
const batidas = (n: ReturnType<typeof cliquesDaParte>) => n.map(([b]) => b);
const fortes = (n: ReturnType<typeof cliquesDaParte>) => n.filter(([, , f]) => f === 1).map(([b]) => b);

describe("cliquesDaParte (I-68, etapa 2)", () => {
  it("um clique por batida, o 1º de cada compasso forte (4/4)", () => {
    const n = cliquesDaParte(lista([0, 4, 8]), 12);
    expect(batidas(n)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(fortes(n)).toEqual([0, 4, 8]);
  });
  it("3/4: três cliques por compasso", () => {
    const n = cliquesDaParte(lista([0, 3, 6]), 9);
    expect(batidas(n)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(fortes(n)).toEqual([0, 3, 6]);
  });
  it("com anacruse, os cliques dela são fracos e o 1º compasso inteiro é forte", () => {
    const n = cliquesDaParte(lista([0, 1, 5, 9]), 13);
    expect(fortes(n)).toEqual([1, 5, 9]);
    expect(batidas(n)[0]).toBe(0);
    expect(n[0][2]).toBe(0);
  });
  it("o último compasso termina na duração da parte", () => {
    expect(batidas(cliquesDaParte(lista([0, 4, 8]), 10))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
  it("sem compassos suficientes, nada", () => {
    expect(cliquesDaParte([], 4)).toEqual([]);
    expect(cliquesDaParte(lista([0]), 4)).toEqual([]);
  });
});

const hino = (extra: Partial<Hino> = {}): Hino =>
  ({
    numero: 1,
    vozes: [{ nome: "S", notas: [[0, 4, 60], [4, 4, 62], [8, 4, 64]] }],
    letra: ["1. Primeira estrofe"],
    compassos: { normal: lista([0, 4, 8]) },
    ...extra,
  }) as unknown as Hino;

describe("vozDeCliques", () => {
  it("é nula sem compassos no hinário", () => {
    const h = hino({ compassos: null });
    expect(vozDeCliques(h, { plano: planejar(h, { parte: 1, andamento: 90 }), parte: 1 })).toBeNull();
  });
  it("uma parte pedida sozinha começa em 0 e marca a voz como de cliques", () => {
    const h = hino();
    const v = vozDeCliques(h, { plano: planejar(h, { parte: 1, andamento: 90 }), parte: 1 })!;
    expect(v.clique).toBe(true);
    expect(v.notas[0][0]).toBe(0);
    expect(v.notas.filter(([, , f]) => f === 1).map(([b]) => b)).toEqual([0, 4, 8]);
  });
  it("no hino todo, a 2ª parte entra deslocada pelo início dela (com a pausa)", () => {
    const h = hino({ letra: ["1. Primeira", "", "2. Segunda"] });
    const plano = planejar(h, { parte: "tudo", andamento: 90 });
    const v = vozDeCliques(h, { plano, parte: "tudo" })!;
    const inicioDaSegunda = plano.partes[1]?.inicio;
    expect(plano.partes.length).toBe(2);
    expect(v.notas.some(([b, , f]) => f === 1 && b === inicioDaSegunda)).toBe(true);
    expect(v.notas.length).toBeGreaterThan(0);
  });
});
