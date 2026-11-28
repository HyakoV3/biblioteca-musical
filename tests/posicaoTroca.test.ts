import { describe, expect, it } from "vitest";
import {
  FOLGA_BORDA,
  TAMANHO_BOTAO,
  TOLERANCIA_TOQUE,
  TOQUE_LONGO_MS,
  faseDoToque,
  maisProxima,
  mesmaPosicao,
  normalizarPosicao,
  pontoDa,
  posicoes,
  type EspacoLivre,
} from "../src/lib/posicaoTroca";

// Celular em pé a 20 rem: 20 x 40, barra de abas de 4 rem embaixo, cabeçalho reservado de 3,5 rem.
const retrato: EspacoLivre = { largura: 20, altura: 40, esquerda: 0, direita: 0, topo: 3.5, baixo: 4 };

describe("posições de encaixe (I-49, fase 3)", () => {
  it("são 6, sem repetir", () => {
    const ps = posicoes(retrato);
    expect(ps).toHaveLength(6);
    expect(new Set(ps.map((p) => `${p.lado}-${p.altura}`)).size).toBe(6);
  });

  it("ficam dentro do espaço livre, com a folga das bordas", () => {
    for (const p of posicoes(retrato)) {
      expect(p.x).toBeGreaterThanOrEqual(FOLGA_BORDA);
      expect(p.x + TAMANHO_BOTAO).toBeLessThanOrEqual(20 - FOLGA_BORDA);
      expect(p.y).toBeGreaterThanOrEqual(3.5 + FOLGA_BORDA);
      expect(p.y + TAMANHO_BOTAO).toBeLessThanOrEqual(40 - 4 - FOLGA_BORDA);
    }
  });

  it("as alturas vão de cima para baixo, com a média no meio", () => {
    const a = pontoDa({ lado: "direita", altura: "alta" }, retrato);
    const m = pontoDa({ lado: "direita", altura: "media" }, retrato);
    const b = pontoDa({ lado: "direita", altura: "baixa" }, retrato);
    expect(a.y).toBeLessThan(m.y);
    expect(m.y).toBeLessThan(b.y);
    expect(m.y).toBeCloseTo((a.y + b.y) / 2);
  });

  it("a posição baixa sobe acima do miniplayer e da barra (espaço de baixo maior)", () => {
    const comMini = { ...retrato, baixo: 4 + 4.5 };
    expect(pontoDa({ lado: "direita", altura: "baixa" }, comMini).y).toBeCloseTo(pontoDa({ lado: "direita", altura: "baixa" }, retrato).y - 4.5);
  });

  it("no celular deitado o lado esquerdo desconta o trilho lateral", () => {
    const deitado: EspacoLivre = { largura: 40, altura: 20, esquerda: 5, direita: 0, topo: 3.5, baixo: 0 };
    const esq = pontoDa({ lado: "esquerda", altura: "baixa" }, deitado);
    expect(esq.x).toBeCloseTo(5 + FOLGA_BORDA);
    const dir = pontoDa({ lado: "direita", altura: "baixa" }, deitado);
    expect(dir.x).toBeCloseTo(40 - FOLGA_BORDA - TAMANHO_BOTAO);
  });

  it("com pouquíssimo espaço as alturas colapsam, sem inverter", () => {
    const apertado: EspacoLivre = { ...retrato, altura: 10, baixo: 4 };
    const ys = posicoes(apertado).map((p) => p.y);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(3.5 + FOLGA_BORDA);
    const a = pontoDa({ lado: "direita", altura: "alta" }, apertado);
    const b = pontoDa({ lado: "direita", altura: "baixa" }, apertado);
    expect(b.y).toBeGreaterThanOrEqual(a.y);
  });
});

describe("posição mais próxima", () => {
  const alvos = posicoes(retrato);
  it("um ponto sobre um alvo devolve esse alvo", () => {
    for (const a of alvos) expect(mesmaPosicao(maisProxima({ x: a.x, y: a.y }, alvos), a)).toBe(true);
  });
  it("escolhe pelo lado e pela altura mais perto", () => {
    expect(maisProxima({ x: 1, y: 5 }, alvos)).toMatchObject({ lado: "esquerda", altura: "alta" });
    expect(maisProxima({ x: 18, y: 30 }, alvos)).toMatchObject({ lado: "direita", altura: "baixa" });
    expect(maisProxima({ x: 2, y: 20 }, alvos)).toMatchObject({ lado: "esquerda", altura: "media" });
  });
  it("fora da tela ainda encaixa no canto mais perto", () => {
    expect(maisProxima({ x: -50, y: 500 }, alvos)).toMatchObject({ lado: "esquerda", altura: "baixa" });
  });
});

describe("valor guardado", () => {
  it("aceita um valor válido (objeto ou JSON)", () => {
    expect(normalizarPosicao({ lado: "esquerda", altura: "alta" })).toEqual({ lado: "esquerda", altura: "alta" });
    expect(normalizarPosicao('{"lado":"esquerda","altura":"media"}')).toEqual({ lado: "esquerda", altura: "media" });
  });
  it("valor inválido vira o padrão (direita, baixa)", () => {
    const padrao = { lado: "direita", altura: "baixa" };
    for (const ruim of [null, undefined, 42, "lixo", "{", [], {}, { lado: "meio", altura: 3 }]) expect(normalizarPosicao(ruim)).toEqual(padrao);
  });
  it("campo inválido não estraga o válido", () => {
    expect(normalizarPosicao({ lado: "esquerda", altura: "x" })).toEqual({ lado: "esquerda", altura: "baixa" });
  });
});

describe("regra do toque longo", () => {
  it("parado até o tempo vira arrasto; antes disso ainda espera", () => {
    expect(faseDoToque(TOQUE_LONGO_MS - 1, 0)).toBe("esperando");
    expect(faseDoToque(TOQUE_LONGO_MS, 0)).toBe("arrasto");
  });
  it("tremer dentro da tolerância não cancela", () => {
    expect(faseDoToque(100, TOLERANCIA_TOQUE)).toBe("esperando");
    expect(faseDoToque(TOQUE_LONGO_MS, TOLERANCIA_TOQUE)).toBe("arrasto");
  });
  it("andar além da tolerância antes do tempo cancela (é rolagem)", () => {
    expect(faseDoToque(100, TOLERANCIA_TOQUE + 0.1)).toBe("cancelado");
  });
});
