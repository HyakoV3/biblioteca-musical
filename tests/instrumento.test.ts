import { afterEach, describe, expect, it, vi } from "vitest";
import { CHAVE_INSTRUMENTO, ehInstrumento, lerDeslocamento, lerInstrumento, salvarInstrumento } from "../src/lib/afinadorInstrumento";

function armazenamento(inicial: Record<string, string> = {}) {
  const m = new Map(Object.entries(inicial));
  vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) });
  return m;
}
afterEach(() => vi.unstubAllGlobals());

describe("instrumento do 'Qual nota é essa?'", () => {
  it("sem nada guardado ou com lixo, é 0 (concerto: a nota que soa)", () => {
    armazenamento();
    expect(lerInstrumento()).toBe(0);
    for (const lixo of ["trompete", "12", "-1", "2.5", "02", "", " 2", "constructor", "__proto__", "NaN"]) {
      armazenamento({ [CHAVE_INSTRUMENTO]: lixo });
      expect(lerInstrumento(), lixo).toBe(0);
    }
  });
  it("lembra as 12 tonalidades (ida e volta)", () => {
    const m = armazenamento();
    for (let d = 0; d < 12; d++) {
      salvarInstrumento(d);
      expect(m.get(CHAVE_INSTRUMENTO)).toBe(String(d));
      expect(lerInstrumento()).toBe(d);
    }
  });
  it("converte os quatro nomes de antes: quem tinha Si♭, Mi♭ ou Fá continua com o mesmo instrumento", () => {
    const esperado: Record<string, number> = { concerto: 0, si_bemol: 2, mi_bemol: 9, fa: 7 };
    for (const [nome, d] of Object.entries(esperado)) {
      armazenamento({ [CHAVE_INSTRUMENTO]: nome });
      expect(lerInstrumento(), nome).toBe(d);
      expect(lerDeslocamento(nome)).toBe(d);
    }
  });
  it("não grava valor inválido", () => {
    const m = armazenamento();
    salvarInstrumento(12);
    salvarInstrumento(-1);
    salvarInstrumento(1.5);
    expect(m.has(CHAVE_INSTRUMENTO)).toBe(false);
  });
  it("sem armazenamento, não quebra", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } });
    expect(lerInstrumento()).toBe(0);
    expect(() => salvarInstrumento(7)).not.toThrow();
  });
  it("só os inteiros de 0 a 11 valem", () => {
    expect([0, 1, 5, 11].every(ehInstrumento)).toBe(true);
    for (const v of [12, -1, 2.5, "2", "si_bemol", null, undefined, NaN]) expect(ehInstrumento(v), String(v)).toBe(false);
  });
});

describe("aoSalvarInstrumento (o Afinador aberto acompanha Ajustes)", () => {
  it("avisa a cada instrumento válido salvo, e deixa de avisar ao cancelar", async () => {
    const { aoSalvarInstrumento } = await import("../src/lib/afinadorInstrumento");
    const visto: number[] = [];
    const cancelar = aoSalvarInstrumento((v) => visto.push(v));
    salvarInstrumento(2);
    salvarInstrumento(12); // inválido: não grava nem avisa
    cancelar();
    salvarInstrumento(9);
    expect(visto).toEqual([2]);
  });
});
