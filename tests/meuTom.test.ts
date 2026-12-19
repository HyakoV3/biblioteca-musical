import { afterEach, describe, expect, it, vi } from "vitest";
import { CLASSE_DO_TOM, deslocamentoDoTom, tomDaClasse, tomDoDeslocamento } from "../src/lib/meuTom";
import { TONS } from "../src/lib/partituras/tipos";

describe("meu tom (I-71)", () => {
  it("cada um dos 7 tons com pacote tem uma tonalidade e volta ao mesmo tom", () => {
    for (const tom of TONS) {
      expect(tomDaClasse(CLASSE_DO_TOM[tom])).toBe(tom);
      expect(tomDoDeslocamento(deslocamentoDoTom(tom))).toBe(tom);
    }
  });

  it("os deslocamentos do Afinador: Dó 0, Si♭ 2, Mi♭ 9, Fá 7, Ré 10, Sol 5, Lá 3", () => {
    expect(deslocamentoDoTom("do")).toBe(0);
    expect(deslocamentoDoTom("sib")).toBe(2);
    expect(deslocamentoDoTom("mib-2s")).toBe(9);
    expect(deslocamentoDoTom("fa")).toBe(7);
    expect(deslocamentoDoTom("re")).toBe(10);
    expect(deslocamentoDoTom("sol")).toBe(5);
    expect(deslocamentoDoTom("la")).toBe(3);
  });

  it("as 5 tonalidades sem pacote (Dó♯, Mi, Fá♯, Lá♭, Si) dão nulo", () => {
    for (const classe of [1, 4, 6, 8, 11]) expect(tomDaClasse(classe)).toBeNull();
    expect(tomDoDeslocamento(11)).toBeNull(); // o instrumento em Dó♯
  });
});

describe("escolherMeuTom grava as duas escolhas", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("Si♭ grava o tom das partituras e o deslocamento 2 do Afinador", async () => {
    vi.resetModules();
    const guardado = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v), removeItem: (k: string) => void guardado.delete(k) });
    const { escolherMeuTom, limparMeuTom } = await import("../src/lib/meuTom");
    escolherMeuTom("sib");
    expect(guardado.get("partituras.tom")).toBe("sib");
    expect(guardado.get("prefs.afinador.instrumento")).toBe("2");
    limparMeuTom();
    expect(guardado.has("partituras.tom")).toBe(false);
  });
});
