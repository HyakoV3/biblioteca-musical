import { describe, expect, it } from "vitest";
import { BLOCO_S, dentroDoLaco, deslocarVozes, dobrarNoLaco, lacoValido, primeiroBloco, voltaNoLaco, voltasPorBloco, vozesEmLaco } from "../src/lib/reproducaoLaco";
import type { Voz } from "../src/lib/sintetizador";

// Dados FICTÍCIOS: uma voz com notas de 2 batidas, uma delas atravessando o começo do trecho (A = 3) e outra passando do fim (B = 7).
const voz: Voz = { nome: "S", notas: [[0, 2, 60], [2, 2, 62], [4, 2, 64], [6, 2, 65], [8, 2, 67]] };
const trecho = { a: 3, b: 7 };

describe("vozesEmLaco (função pura)", () => {
  const [laco] = vozesEmLaco([voz], { ...trecho, n: 3 });

  it("a volta k começa em k·L; a que atravessa A começa em 0 e a que passa de B é recortada", () => {
    const volta = [[0, 1, 62], [1, 2, 64], [3, 1, 65]];
    expect(laco.notas.slice(0, 3)).toEqual(volta);
    expect(laco.notas.slice(3, 6)).toEqual(volta.map(([i, d, m]) => [i + 4, d, m]));
    expect(laco.notas.slice(6, 9)).toEqual(volta.map(([i, d, m]) => [i + 8, d, m]));
    expect(laco.nome).toBe("S");
  });

  it("nenhuma nota fica fora de [0, n·L]", () => {
    for (const [ini, dur] of laco.notas) {
      expect(ini).toBeGreaterThanOrEqual(0);
      expect(ini + dur).toBeLessThanOrEqual(12);
    }
    expect(laco.notas).toHaveLength(9);
  });

  it("não altera a entrada e desloca o bloco inteiro", () => {
    expect(voz.notas).toHaveLength(5);
    expect(deslocarVozes([laco], 3)[0].notas[0]).toEqual([3, 1, 62]);
  });
});

describe("dobrarNoLaco e voltaNoLaco", () => {
  it("dentro do trecho vale o próprio tempo; em A + L volta a A; antes de A não dobra", () => {
    expect(dobrarNoLaco(5, trecho)).toBe(5);
    expect(dobrarNoLaco(7, trecho)).toBe(3);
    expect(dobrarNoLaco(12, trecho)).toBe(4);
    expect(dobrarNoLaco(1, trecho)).toBe(1);
  });

  it("conta as voltas a partir de A", () => {
    expect(voltaNoLaco(1, trecho)).toBe(0);
    expect(voltaNoLaco(6.9, trecho)).toBe(0);
    expect(voltaNoLaco(7, trecho)).toBe(1);
    expect(voltaNoLaco(15.5, trecho)).toBe(3);
  });

  it("dentroDoLaco tolera a ida e volta por segundos no começo", () => {
    expect(dentroDoLaco(3 - 1e-9, trecho)).toBe(true);
    expect(dentroDoLaco(7, trecho)).toBe(false);
  });
});

describe("blocos e validação", () => {
  it("cada bloco cobre BLOCO_S de música, com no mínimo 2 voltas", () => {
    expect(voltasPorBloco(4)).toBe(BLOCO_S / 4);
    expect(voltasPorBloco(500)).toBe(2);
  });

  it("primeiroBloco põe as voltas no lugar do trecho e diz até onde vai", () => {
    const b = primeiroBloco([voz], { ...trecho, andamento: 60 }); // 4 batidas = 4 s: 30 voltas
    expect(b.agendado.passo).toBe(120);
    expect(b.agendado.ate).toBe(123);
    expect(b.vozes[0].notas[0]).toEqual([3, 1, 62]);
    expect(b.agendado.bloco[0].notas[0]).toEqual([0, 1, 62]);
  });

  it("lacoValido prende ao hino, ordena e recusa o trecho curto demais", () => {
    expect(lacoValido({ a: 6, b: -1 }, 10)).toEqual({ a: 0, b: 6 });
    expect(lacoValido({ a: 4, b: 99 }, 10)).toEqual({ a: 4, b: 10 });
    expect(lacoValido({ a: 4, b: 4.1 }, 10)).toBeNull();
    expect(lacoValido({ a: NaN, b: 4 }, 10)).toBeNull();
  });
});

describe("a voz de cliques (I-68) atravessa o laço", () => {
  const vozes = [
    { nome: "S", notas: [[0, 4, 60]] as [number, number, number][] },
    { nome: "clique", clique: true as const, notas: [[0, 0.01, 1], [1, 0.01, 0], [2, 0.01, 0], [3, 0.01, 0]] as [number, number, number][] },
  ];
  it("vozesEmLaco e deslocarVozes mantêm a marca `clique` e só as notas das voltas", () => {
    const emLaco = vozesEmLaco(vozes, { a: 0, b: 2, n: 2 });
    expect(emLaco[0].clique).toBeUndefined();
    expect(emLaco[1].clique).toBe(true);
    expect(emLaco[1].notas.map(([b]) => b)).toEqual([0, 1, 2, 3]); // 2 voltas de 2 batidas
    const adiante = deslocarVozes(emLaco, 10);
    expect(adiante[1].clique).toBe(true);
    expect(adiante[1].notas.map(([b]) => b)).toEqual([10, 11, 12, 13]);
  });
});
