import { afterEach, describe, expect, it, vi } from "vitest";
import { andarCurva, type CurvaAcesa } from "../src/lib/partituraCurva";
import { medidasDaLuz } from "../src/lib/partituraFolga";

const caixa = { x: 100, y: 50, width: 200, height: 40 };

describe("medidasDaLuz (a folga da curva em cada zoom)", () => {
  it("em escala 1 e 16 px por rem a folga é 6,8 e o ponto tem raio 5,6", () => {
    const m = medidasDaLuz(caixa, 1, 16);
    expect(m.folga).toBeCloseTo(6.8);
    expect(m.largura).toBeCloseTo(213.6);
    expect(m.x).toBeCloseTo(93.2);
    expect(m.y).toBeCloseTo(36.4);
    expect(m.altura).toBeCloseTo(67.2);
    expect(m.raio).toBeCloseTo(5.6);
  });

  it("zoom maior (escala maior) encolhe a folga em unidades do desenho; zoom menor a estica", () => {
    const [menor, padrao, maior] = [0.5, 1, 2.5].map((e) => medidasDaLuz(caixa, e, 16));
    expect(menor.folga).toBeGreaterThan(padrao.folga);
    expect(padrao.folga).toBeGreaterThan(maior.folga);
    expect(menor.raio).toBeCloseTo(padrao.raio * 2);
  });

  it("a folga na tela (folga x escala) é a mesma em qualquer zoom, do mínimo ao máximo", () => {
    for (const e of [0.25, 0.5, 0.8, 1, 1.25, 4]) expect(medidasDaLuz(caixa, e, 16).folga * e).toBeCloseTo(6.8);
  });

  it("a caixa continua centrada no recorte: sobra a mesma folga dos dois lados (ligadura no começo ou no fim da linha)", () => {
    for (const e of [0.5, 1, 2]) {
      for (const c of [{ x: 0, y: 0, width: 80, height: 20 }, { x: 1900, y: 300, width: 80, height: 20 }]) {
        const m = medidasDaLuz(c, e, 16);
        expect(c.x - m.x).toBeCloseTo(m.x + m.largura - (c.x + c.width));
        expect(c.y - m.y).toBeCloseTo(m.y + m.altura - (c.y + c.height));
        expect(m.largura).toBeCloseTo(c.width + 2 * m.folga);
      }
    }
  });

  it("o rem maior (fonte maior) aumenta a folga e o ponto", () => {
    expect(medidasDaLuz(caixa, 1, 20).folga).toBeGreaterThan(medidasDaLuz(caixa, 1, 16).folga);
    expect(medidasDaLuz(caixa, 1, 20).raio).toBeGreaterThan(medidasDaLuz(caixa, 1, 16).raio);
  });
});

function elemento() {
  const atributos: Record<string, string> = {};
  return { atributos, setAttribute: (k: string, v: string) => { atributos[k] = v; } };
}

const NOTA = { t: 0, f: 2, el: {}, ligadura: true };
const CAIXA = { x: 100, y: 50, width: 200, height: 40 };
const MEIO = [{ x: 100, y: 70 }, { x: 300, y: 70 }];
const originalNaTela = (tela: { a: number }) => ({ getScreenCTM: () => tela });

function curvaFalsa(escalaInicial: number) {
  const tela = { a: escalaInicial };
  const recorte = elemento();
  const ponto = elemento();
  const c = {
    n: NOTA,
    meio: MEIO,
    caixa: CAIXA,
    recorte, ponto,
    original: originalNaTela(tela),
    largura: 0, escala: 0,
  } as unknown as CurvaAcesa;
  return { c, tela, recorte, ponto };
}

describe("andarCurva ao mudar o zoom com a curva acesa", () => {
  afterEach(() => vi.unstubAllGlobals());
  const rem = () => {
    vi.stubGlobal("document", { documentElement: {} });
    vi.stubGlobal("getComputedStyle", () => ({ fontSize: "16px" }));
  };
  /** Com 1 rem = 16 px, devolve a curva falsa (`curvaFalsa`) já na escala `escalaInicial` (o zoom da tela). */
  const comCurva = (escalaInicial: number) => {
    rem();
    return curvaFalsa(escalaInicial);
  };

  it("refaz a folga quando a escala muda mais de 1% e mantém quando não muda", () => {
    const { c, tela, recorte, ponto } = comCurva(1);
    c.escala = 1;
    andarCurva(c, { local: 1, reduzirMovimento: false });
    expect(recorte.atributos.x).toBeUndefined(); // escala igual: nada refeito
    expect(recorte.atributos.width).toBe(String(c.largura * 0.5));
    tela.a = 2; // zoom dobrou
    andarCurva(c, { local: 1, reduzirMovimento: false });
    const m = medidasDaLuz(c.caixa, 2, 16);
    expect(c.escala).toBe(2);
    expect(c.largura).toBeCloseTo(m.largura);
    expect(Number(recorte.atributos.x)).toBeCloseTo(m.x);
    expect(Number(recorte.atributos.height)).toBeCloseTo(m.altura);
    expect(Number(ponto.atributos.r)).toBeCloseTo(m.raio);
    expect(Number(recorte.atributos.width)).toBeCloseTo(m.largura * 0.5);
    tela.a = 2.01; // dentro de 1%: não refaz
    const antes = recorte.atributos.x;
    andarCurva(c, { local: 1, reduzirMovimento: false });
    expect(recorte.atributos.x).toBe(antes);
    expect(c.escala).toBe(2);
  });

  it("nas pontas (começo e fim da nota) o recorte vai de 0 à largura inteira e o ponto fica nas pontas do meio", () => {
    const { c, tela, recorte, ponto } = comCurva(0.5);
    tela.a = 0.5;
    andarCurva(c, { local: 0, reduzirMovimento: false });
    expect(recorte.atributos.width).toBe("0");
    expect(ponto.atributos.cx).toBe("100");
    andarCurva(c, { local: 2, reduzirMovimento: false });
    expect(Number(recorte.atributos.width)).toBeCloseTo(medidasDaLuz(c.caixa, 0.5, 16).largura);
    expect(ponto.atributos.cx).toBe("300");
  });

  it("com pouco movimento a curva aparece inteira, mesmo depois de trocar o zoom", () => {
    const { c, tela, recorte } = comCurva(1);
    c.escala = 1;
    tela.a = 4;
    andarCurva(c, { local: 0, reduzirMovimento: true });
    expect(Number(recorte.atributos.width)).toBeCloseTo(medidasDaLuz(c.caixa, 4, 16).largura);
  });
});
