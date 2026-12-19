import { describe, expect, it } from "vitest";
import type { Compassos } from "../src/lib/biblioteca.svelte";
import { CONTAGEM_PADRAO, planoDaContagem, temposDaContagem } from "../src/lib/contagemDeEntrada";

const normal = (inicios: number[]): Compassos => ({ normal: inicios.map((b, i) => [b, i]) });

describe("temposDaContagem (I-68)", () => {
  it("sem compassos no hinário, conta 4", () => {
    expect(temposDaContagem(null)).toBe(CONTAGEM_PADRAO);
    expect(temposDaContagem(undefined)).toBe(CONTAGEM_PADRAO);
    expect(temposDaContagem({ normal: [] })).toBe(CONTAGEM_PADRAO);
    expect(temposDaContagem(normal([0, 4]))).toBe(CONTAGEM_PADRAO);
  });

  it("conta um compasso inteiro: 4 em 4/4 e 3 em 3/4", () => {
    expect(temposDaContagem(normal([0, 4, 8, 12, 16]))).toBe(4);
    expect(temposDaContagem(normal([0, 3, 6, 9, 12]))).toBe(3);
  });

  it("6/8 vale 3 batidas (semínimas do hinário)", () => {
    expect(temposDaContagem(normal([0, 3, 6, 9]))).toBe(3);
  });

  it("com anacruse, conta só o que falta até ela", () => {
    // 4/4 com 1 batida de anacruse: o 1º compasso tem 1 batida, os demais 4 → contam 3.
    expect(temposDaContagem(normal([0, 1, 5, 9, 13]))).toBe(3);
    // 3/4 com 1 batida de anacruse → contam 2.
    expect(temposDaContagem(normal([0, 1, 4, 7, 10]))).toBe(2);
  });

  it("limita a contagem a 2..6 batidas", () => {
    expect(temposDaContagem(normal([0, 12, 24, 36]))).toBe(6);
    expect(temposDaContagem(normal([0, 1, 2, 3, 4]))).toBe(2);
  });

  it("sem a lista normal, usa a da introdução", () => {
    expect(temposDaContagem({ normal: undefined as never, introducao: [[0, 0], [3, 1], [6, 2], [9, 3]] })).toBe(3);
  });

  it("a contagem é parcial só com anacruse (sem acento forte)", () => {
    expect(planoDaContagem(normal([0, 1, 5, 9, 13]))).toEqual({ cliques: 3, parcial: true });
    expect(planoDaContagem(normal([0, 4, 8, 12]))).toEqual({ cliques: 4, parcial: false });
    expect(planoDaContagem(null)).toEqual({ cliques: 4, parcial: false });
  });
});
