import { describe, expect, it } from "vitest";
import type { Hino, InicioDeCompasso } from "../src/lib/biblioteca.svelte";
import { cliquesDaParte, vozDeCliques } from "../src/lib/cliqueDoHino";
import { planejar } from "../src/lib/reproducaoPlano";

const lista = (inicios: number[]): InicioDeCompasso[] => inicios.map((b, i) => [b, i]);
const batidas = (n: ReturnType<typeof cliquesDaParte>) => n.map(([b]) => b);
const fortes = (n: ReturnType<typeof cliquesDaParte>) => n.filter(([, , f]) => f === 1).map(([b]) => b);

describe("cliquesDaParte (I-68, etapa 2)", () => {
  it("um clique por batida, o 1º de cada compasso forte (4/4)", () => {
    const n = cliquesDaParte(lista([0, 4, 8]), { duracao: 12 });
    expect(batidas(n)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(fortes(n)).toEqual([0, 4, 8]);
  });
  it("3/4: três cliques por compasso", () => {
    const n = cliquesDaParte(lista([0, 3, 6]), { duracao: 9 });
    expect(batidas(n)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(fortes(n)).toEqual([0, 3, 6]);
  });
  it("com anacruse, os cliques dela são fracos e o 1º compasso inteiro é forte", () => {
    const n = cliquesDaParte(lista([0, 1, 5, 9]), { duracao: 13 });
    expect(fortes(n)).toEqual([1, 5, 9]);
    expect(batidas(n)[0]).toBe(0);
    expect(n[0][2]).toBe(0);
  });
  it("o último compasso termina na duração da parte", () => {
    expect(batidas(cliquesDaParte(lista([0, 4, 8]), { duracao: 10 }))).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
  it("sem compassos suficientes, nada", () => {
    expect(cliquesDaParte([], { duracao: 4 })).toEqual([]);
    expect(cliquesDaParte(lista([0]), { duracao: 4 })).toEqual([]);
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

describe("cliquesDaParte, compassos compostos (I-68, etapa 3)", () => {
  it("6/8: um clique a cada 1,5 batida, o 1º forte", () => {
    const n = cliquesDaParte(lista([0, 3, 6]), { duracao: 9, composto: true });
    expect(batidas(n)).toEqual([0, 1.5, 3, 4.5, 6, 7.5]);
    expect(fortes(n)).toEqual([0, 3, 6]);
  });
  it("6/8 com anacruse: os cliques dela são fracos", () => {
    const n = cliquesDaParte(lista([0, 1.5, 4.5, 7.5]), { duracao: 10.5, composto: true });
    expect(batidas(n)).toEqual([0, 1.5, 3, 4.5, 6, 7.5, 9]);
    expect(fortes(n)).toEqual([1.5, 4.5, 7.5]);
  });
  it("6/8 com anacruse de 0,5 e de 2 batidas: os pulsos caem para trás a partir do compasso 1", () => {
    expect(batidas(cliquesDaParte(lista([0, 0.5, 3.5, 6.5]), { duracao: 9.5, composto: true }))).toEqual([0.5, 2, 3.5, 5, 6.5, 8]);
    expect(fortes(cliquesDaParte(lista([0, 0.5, 3.5, 6.5]), { duracao: 9.5, composto: true }))).toEqual([0.5, 3.5, 6.5]);
    const n = cliquesDaParte(lista([0, 2, 5, 8]), { duracao: 11, composto: true });
    expect(batidas(n).slice(0, 2)).toEqual([0.5, 2]);
  });
  it("9/8 e 12/8: três e quatro cliques por compasso", () => {
    expect(batidas(cliquesDaParte(lista([0, 4.5]), { duracao: 9, composto: true }))).toEqual([0, 1.5, 3, 4.5, 6, 7.5]);
    expect(batidas(cliquesDaParte(lista([0, 6]), { duracao: 12, composto: true }))).toEqual([0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5]);
  });
  it("3/4 (composto falso) e sem fórmula seguem por batida", () => {
    expect(batidas(cliquesDaParte(lista([0, 3]), { duracao: 6 }))).toEqual([0, 1, 2, 3, 4, 5]);
  });
  it("vozDeCliques usa a fórmula do hino", () => {
    const h = { numero: 1, vozes: [{ nome: "S", notas: [[0, 6, 60]] }], letra: ["1. a"], compassos: { normal: lista([0, 3]) }, formula: [6, 8] } as unknown as Hino;
    const v = vozDeCliques(h, { plano: planejar(h, { parte: 1, andamento: 90 }), parte: 1 })!;
    expect(v.notas.map(([b]) => b)).toEqual([0, 1.5, 3, 4.5]);
  });
});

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
