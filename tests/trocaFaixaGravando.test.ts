import { describe, expect, it } from "vitest";
import { FOLGA_BORDA, TAMANHO_BOTAO, pontoDa } from "#lib/posicaoTroca";
import { limitarPosicaoDaTroca, pontoComFaixa } from "#lib/trocaFaixaGravando";

describe("limitarPosicaoDaTroca (colisão com a faixa Gravando)", () => {
  const tela = { minY: 4.25, maxY: 40 };
  const faixa = { topo: 3.5, baixo: 7 };
  const botao = { altura: TAMANHO_BOTAO, ...tela };

  it("sem faixa, a posição fica como está", () => {
    expect(limitarPosicaoDaTroca({ y: 4.25, faixaGravando: null, ...botao })).toBe(4.25);
    expect(limitarPosicaoDaTroca({ y: 40, faixaGravando: null, ...botao })).toBe(40);
  });
  it("com a faixa longe do botão, nada muda", () => {
    expect(limitarPosicaoDaTroca({ y: 40, faixaGravando: faixa, ...botao })).toBe(40);
    expect(limitarPosicaoDaTroca({ y: 7 + FOLGA_BORDA, faixaGravando: faixa, ...botao })).toBe(7 + FOLGA_BORDA);
  });
  it("a faixa que aparece com o botão por baixo empurra o botão para depois dela, com a folga", () => {
    expect(limitarPosicaoDaTroca({ y: 4.25, faixaGravando: faixa, ...botao })).toBe(7 + FOLGA_BORDA);
    expect(limitarPosicaoDaTroca({ y: 22, faixaGravando: { topo: 20, baixo: 24 }, ...botao })).toBe(24 + FOLGA_BORDA);
  });
  it("sem espaço depois da faixa, o botão passa para antes dela", () => {
    const y = limitarPosicaoDaTroca({ y: 36, faixaGravando: { topo: 30, baixo: 40 }, ...botao });
    expect(y).toBe(30 - FOLGA_BORDA - TAMANHO_BOTAO);
  });
  it("tela pequena em que não cabe: fica dentro dos limites, do lado com mais espaço", () => {
    const y = limitarPosicaoDaTroca({ y: 5, faixaGravando: { topo: 3.5, baixo: 7 }, ...botao, maxY: 7 });
    expect(y).toBe(7);
    const dentro = limitarPosicaoDaTroca({ y: 5, faixaGravando: { topo: 3.5, baixo: 30 }, ...botao, maxY: 8 });
    expect(dentro).toBeGreaterThanOrEqual(4.25);
    expect(dentro).toBeLessThanOrEqual(8);
  });
});

describe("pontoComFaixa", () => {
  const e = { largura: 22.5, altura: 40, esquerda: 0, direita: 0, topo: 3.5, baixo: 4 };
  it("sem faixa é o ponto de encaixe; com a faixa por cima da posição alta, desce; a baixa não muda", () => {
    expect(pontoComFaixa({ lado: "direita", altura: "alta" }, { espaco: e, faixaGravando: null })).toEqual(pontoDa({ lado: "direita", altura: "alta" }, e));
    const alta = pontoComFaixa({ lado: "direita", altura: "alta" }, { espaco: e, faixaGravando: { topo: 3.5, baixo: 7 } });
    expect(alta.y).toBe(7 + FOLGA_BORDA);
    expect(alta.x).toBe(pontoDa({ lado: "direita", altura: "alta" }, e).x);
    expect(pontoComFaixa({ lado: "esquerda", altura: "baixa" }, { espaco: e, faixaGravando: { topo: 3.5, baixo: 7 } })).toEqual(pontoDa({ lado: "esquerda", altura: "baixa" }, e));
  });
});
