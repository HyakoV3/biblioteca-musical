import { describe, expect, it } from "vitest";
import type { Compassos } from "../src/lib/biblioteca.svelte";
import { ajustarTrecho, batidaNoHino, divisasDoHino, trechoEmSegundos, type Regua } from "../src/lib/lacoMarcar";

// I-16, parte 2: marcar o trecho do laço. O hino todo de teste tem introdução (0 a 4), a 1ª vez (6 a 16, depois de 2 batidas de pausa) e a 2ª, o
// final (18 a 28); compassos de 4 batidas na vez normal e no final, e de 2 na introdução.
const tudo: Regua = {
  parte: "tudo",
  comFinal: true,
  total: 2,
  marcos: [
    { parte: "intro", inicio: 0, fim: 4 },
    { parte: 1, inicio: 6, fim: 16 },
    { parte: 2, inicio: 18, fim: 28 },
  ],
};
const compassos: Compassos = { introducao: [[0, 0], [2, 1]], normal: [[0, 0], [4, 1], [8, 2]], final: [[0, 0], [4, 1], [8, 3]] };

describe("batidaNoHino: o ponto ouvido na régua do laço", () => {
  it("no hino todo soma o início da parte", () => {
    expect(batidaNoHino(tudo, { parte: 1, batida: 3 })).toBe(9);
    expect(batidaNoHino(tudo, { parte: "intro", batida: 1.5 })).toBe(1.5);
  });

  it("numa parte tocada sozinha é a própria batida", () => {
    expect(batidaNoHino({ ...tudo, parte: 2 }, { parte: 2, batida: 3 })).toBe(3);
  });
});

describe("divisasDoHino: as divisas de compasso da parte", () => {
  it("no hino todo, as da parte em que a batida cai, com o fim da parte", () => {
    expect(divisasDoHino(tudo, compassos)(9)).toEqual([6, 10, 14, 16]);
    expect(divisasDoHino(tudo, compassos)(1)).toEqual([0, 2, 4]);
    expect(divisasDoHino(tudo, compassos)(20)).toEqual([18, 22, 26, 28]);
  });

  it("na pausa entre as partes vale a parte que acabou", () => {
    expect(divisasDoHino(tudo, compassos)(5)).toEqual([0, 2, 4]);
  });

  it("numa parte sozinha, a partir de 0", () => {
    expect(divisasDoHino({ ...tudo, parte: 1 }, compassos)(3)).toEqual([0, 4, 8, 10]);
  });

  it("sem compassos, ou sem a lista da parte, é nulo", () => {
    expect(divisasDoHino(tudo, null)(9)).toBeNull();
    expect(divisasDoHino(tudo, undefined)(9)).toBeNull();
    expect(divisasDoHino(tudo, { normal: [[0, 0]] })(1)).toBeNull(); // a introdução sem lista
  });
});

describe("ajustarTrecho: o início e o fim marcados viram o trecho do laço", () => {
  const comCompassos = divisasDoHino(tudo, compassos);
  const semCompassos = () => null;

  it("com compassos, cada ponta vai à divisa mais próxima", () => {
    expect(ajustarTrecho({ a: 10.6, b: 13.5 }, comCompassos)).toEqual({ a: 10, b: 14 });
    expect(ajustarTrecho({ a: 9.2, b: 15.1 }, comCompassos)).toEqual({ a: 10, b: 16 }); // o fim no fim da parte
  });

  it("o trecho pode passar de uma parte à outra", () => {
    expect(ajustarTrecho({ a: 14.5, b: 21 }, comCompassos)).toEqual({ a: 14, b: 22 });
  });

  it("início e fim no mesmo compasso: vale esse compasso (um compasso no mínimo)", () => {
    expect(ajustarTrecho({ a: 10.2, b: 11 }, comCompassos)).toEqual({ a: 10, b: 14 }); // as duas iriam a 10
    expect(ajustarTrecho({ a: 12.1, b: 13 }, comCompassos)).toEqual({ a: 10, b: 14 }); // as duas iriam a 14: não pula para o compasso seguinte
    expect(ajustarTrecho({ a: 11.9, b: 12.1 }, comCompassos)).toEqual({ a: 10, b: 14 });
  });

  it("sem compassos, vale o instante exato", () => {
    expect(ajustarTrecho({ a: 2.3, b: 6.7 }, semCompassos)).toEqual({ a: 2.3, b: 6.7 });
  });

  it("fim antes do início, igual a ele ou trecho curtíssimo: não liga", () => {
    expect(ajustarTrecho({ a: 6, b: 4 }, comCompassos)).toBeNull();
    expect(ajustarTrecho({ a: 6, b: 6 }, semCompassos)).toBeNull();
    expect(ajustarTrecho({ a: 6, b: 6.2 }, semCompassos)).toBeNull();
    expect(ajustarTrecho({ a: Number.NaN, b: 6 }, semCompassos)).toBeNull();
  });

  it("no fim do hino, as duas pontas no último compasso: vale o último compasso", () => {
    expect(ajustarTrecho({ a: 27.8, b: 27.9 }, comCompassos)).toEqual({ a: 26, b: 28 }); // as duas iriam a 28, o fim do hino
  });
});

describe("trechoEmSegundos: na régua da barra", () => {
  it("converte pelo andamento", () => {
    expect(trechoEmSegundos({ a: 4, b: 8 }, 120)).toEqual({ inicio: 2, fim: 4 });
    expect(trechoEmSegundos({ a: 3, b: 6 }, 60)).toEqual({ inicio: 3, fim: 6 });
  });
});
