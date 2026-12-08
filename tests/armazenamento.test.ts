// O módulo único de leitura e gravação no localStorage: padrão quando falta, quando não vale ou quando o armazenamento falha.
import { afterEach, describe, expect, it, vi } from "vitest";
import { gravarJson, gravarTexto, lerJson, lerJsonOu, lerTexto } from "../src/lib/armazenamento";

const ehCor = (x: unknown): x is "azul" | "verde" => x === "azul" || x === "verde";

function armazenamentoFalso() {
  const d = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => void d.set(k, v), removeItem: (k: string) => void d.delete(k) });
  return d;
}

function armazenamentoQueFalha() {
  const falha = () => {
    throw new Error("cota");
  };
  vi.stubGlobal("localStorage", { getItem: falha, setItem: falha, removeItem: falha });
}

afterEach(() => vi.unstubAllGlobals());

describe("armazenamento", () => {
  it("lê o texto que vale e cai no padrão com lixo ou sem nada", () => {
    const d = armazenamentoFalso();
    expect(lerTexto("cor", ehCor, "azul")).toBe("azul");
    d.set("cor", "verde");
    expect(lerTexto("cor", ehCor, "azul")).toBe("verde");
    d.set("cor", "roxo");
    expect(lerTexto("cor", ehCor, null)).toBeNull();
  });

  it("grava texto e JSON; null apaga a chave", () => {
    const d = armazenamentoFalso();
    gravarTexto("cor", "verde");
    gravarJson("pref", { a: 1 });
    expect(d.get("cor")).toBe("verde");
    expect(lerJson("pref")).toEqual({ a: 1 });
    gravarTexto("cor", null);
    expect(d.has("cor")).toBe(false);
    expect(lerJson("cor")).toBeNull();
  });

  it("lerJson lança com JSON inválido; lerJsonOu devolve o padrão", () => {
    const d = armazenamentoFalso();
    d.set("pref", "{quebrado");
    expect(() => lerJson("pref")).toThrow();
    expect(lerJsonOu("pref", () => "lido", () => "padrao")).toBe("padrao");
    d.set("pref", "[1]");
    expect(lerJsonOu("pref", (b) => JSON.stringify(b), () => "padrao")).toBe("[1]");
  });

  it("sem armazenamento (ou com falha), lê o padrão e grava sem lançar", () => {
    armazenamentoQueFalha();
    expect(lerTexto("cor", ehCor, "azul")).toBe("azul");
    expect(lerJsonOu("pref", () => 1, () => 0)).toBe(0);
    expect(() => gravarTexto("cor", "verde")).not.toThrow();
    expect(() => gravarJson("pref", {})).not.toThrow();
    vi.unstubAllGlobals();
    vi.stubGlobal("localStorage", undefined);
    expect(lerTexto("cor", ehCor, "verde")).toBe("verde");
  });
});
