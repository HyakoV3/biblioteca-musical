import { describe, expect, it } from "vitest";
import type { Compassos } from "../src/lib/biblioteca.svelte";
import { CONTAGEM_PADRAO, ehComposto, planoDaContagem, temposDaContagem } from "../src/lib/contagemDeEntrada";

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

  it("com a fórmula composta, conta tempos de semínima pontuada: 6/8 → 2, 9/8 → 3, 12/8 → 4", () => {
    expect(temposDaContagem(normal([0, 3, 6, 9]), [6, 8])).toBe(2);
    expect(temposDaContagem(normal([0, 4.5, 9, 13.5]), [9, 8])).toBe(3);
    expect(temposDaContagem(normal([0, 6, 12, 18]), [12, 8])).toBe(4);
  });

  it("6/8 com anacruse: a contagem é parcial e só traz o que falta", () => {
    const p = planoDaContagem(normal([0, 0.5, 3.5, 6.5, 9.5]), [6, 8]);
    expect(p).toMatchObject({ cliques: 2, parcial: true });
    expect(planoDaContagem(normal([0, 1.5, 4.5, 7.5]), [6, 8]).parcial).toBe(true);
  });

  it("3/4 e 4/4 não mudam com a fórmula simples, e 6/8 sem fórmula segue 3", () => {
    expect(temposDaContagem(normal([0, 3, 6, 9]), [3, 4])).toBe(3);
    expect(temposDaContagem(normal([0, 4, 8, 12]), [4, 4])).toBe(4);
    expect(temposDaContagem(normal([0, 3, 6, 9]), null)).toBe(3);
  });

  it("sem fórmula composta, o caminho antigo com anacruse fica igual", () => {
    expect(temposDaContagem(normal([0, 1, 9, 17]))).toBe(5); // 4/2, anacruse 1
    expect(temposDaContagem(normal([0, 1, 8, 15]), [7, 4])).toBe(5); // 7/4 (limitado a 6), anacruse 1
    expect(temposDaContagem(normal([0, 0.5, 3, 5.5]), [5, 8])).toBe(3); // 5/8
  });

  it("o passo é 1 nos simples e 1,5 nos compostos", () => {
    expect(planoDaContagem(normal([0, 3, 6, 9]), [6, 8]).passo).toBe(1.5);
    expect(planoDaContagem(normal([0, 3, 6, 9])).passo).toBe(1);
  });

  it("ehComposto: só denominador >= 8 e numerador múltiplo de 3 e >= 6", () => {
    expect([[6, 8], [9, 8], [12, 8]].every(([n, d]) => ehComposto([n, d]))).toBe(true);
    expect([[3, 8], [3, 4], [6, 4], [4, 4], [5, 8], [7, 8], [12, 16], [6, 16]].some(([n, d]) => ehComposto([n, d]))).toBe(false);
    expect(ehComposto(null)).toBe(false);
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
    expect(planoDaContagem(normal([0, 1, 5, 9, 13]))).toMatchObject({ cliques: 3, parcial: true });
    expect(planoDaContagem(normal([0, 4, 8, 12]))).toMatchObject({ cliques: 4, parcial: false, passo: 1 });
    expect(planoDaContagem(null)).toMatchObject({ cliques: 4, parcial: false, passo: 1 });
  });
});
