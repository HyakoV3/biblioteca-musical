import { describe, expect, it } from "vitest";
import { FOLGA_BORDA, TAMANHO_BOTAO, pontoDa } from "#lib/posicaoTroca";
import { limitarPosicaoDaTroca, pontoComFaixa } from "#lib/trocaFaixaGravando";

describe("limitarPosicaoDaTroca (colisão com a faixa Gravando)", () => {
  const tela = { minY: 4.25, maxY: 40 };
  const faixa = { topo: 3.5, baixo: 7, esquerda: 0, direita: 22.5 };
  const quadro = (topo: number, baixo: number) => ({ topo, baixo, esquerda: 0, direita: 22.5 });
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
    expect(limitarPosicaoDaTroca({ y: 22, faixaGravando: quadro(20, 24), ...botao })).toBe(24 + FOLGA_BORDA);
  });
  it("sem espaço depois da faixa, o botão passa para antes dela", () => {
    const y = limitarPosicaoDaTroca({ y: 36, faixaGravando: quadro(30, 40), ...botao });
    expect(y).toBe(30 - FOLGA_BORDA - TAMANHO_BOTAO);
  });
  it("tela pequena em que não cabe: fica dentro dos limites, do lado com mais espaço", () => {
    const y = limitarPosicaoDaTroca({ y: 5, faixaGravando: quadro(3.5, 7), ...botao, maxY: 7 });
    expect(y).toBe(7);
    const dentro = limitarPosicaoDaTroca({ y: 5, faixaGravando: quadro(3.5, 30), ...botao, maxY: 8 });
    expect(dentro).toBe(4.25);
  });
  it("o limite exato: encostar na folga mantém o y; um pouco além desvia", () => {
    expect(limitarPosicaoDaTroca({ y: 16.5, faixaGravando: quadro(20, 24), ...botao })).toBe(16.5);
    expect(limitarPosicaoDaTroca({ y: 16.6, faixaGravando: quadro(20, 24), ...botao })).not.toBe(16.6);
  });
  it("empate de espaço (nenhum lado cabe) escolhe depois da faixa", () => {
    expect(limitarPosicaoDaTroca({ y: 5, faixaGravando: quadro(7, 9.75), altura: TAMANHO_BOTAO, minY: 4, maxY: 10 })).toBe(10);
  });
  it("empate de distância (os dois lados cabem) escolhe depois da faixa", () => {
    expect(limitarPosicaoDaTroca({ y: 20.625, faixaGravando: quadro(20, 24), ...botao })).toBe(24 + FOLGA_BORDA);
  });
});

describe("pontoComFaixa", () => {
  const e = { largura: 22.5, altura: 40, esquerda: 0, direita: 0, topo: 3.5, baixo: 4 };
  it("sem faixa é o ponto de encaixe; com a faixa por cima da posição alta, desce; a baixa não muda", () => {
    expect(pontoComFaixa({ lado: "direita", altura: "alta" }, { espaco: e, faixaGravando: null })).toEqual(pontoDa({ lado: "direita", altura: "alta" }, e));
    const alta = pontoComFaixa({ lado: "direita", altura: "alta" }, { espaco: e, faixaGravando: { topo: 3.5, baixo: 7, esquerda: 0, direita: 22.5 } });
    expect(alta.y).toBe(7 + FOLGA_BORDA);
    expect(alta.x).toBe(pontoDa({ lado: "direita", altura: "alta" }, e).x);
    expect(pontoComFaixa({ lado: "esquerda", altura: "baixa" }, { espaco: e, faixaGravando: { topo: 3.5, baixo: 7, esquerda: 0, direita: 22.5 } })).toEqual(pontoDa({ lado: "esquerda", altura: "baixa" }, e));
  });
  it("em tela larga, com a faixa na coluna central e o botão na borda, o botão não sai do lugar", () => {
    const larga = { largura: 57, altura: 25.75, esquerda: 0, direita: 0, topo: 3.5, baixo: 4 };
    const faixaCentral = { topo: 3.5, baixo: 7, esquerda: 8.5, direita: 48.5 };
    const alta = { lado: "direita", altura: "alta" } as const;
    expect(pontoComFaixa(alta, { espaco: larga, faixaGravando: faixaCentral })).toEqual(pontoDa(alta, larga));
    expect(pontoComFaixa({ lado: "direita", altura: "alta" }, { espaco: { ...larga, largura: 22.5 }, faixaGravando: { ...faixaCentral, esquerda: 0, direita: 22.5 } }).y).toBe(7 + FOLGA_BORDA);
  });
});
