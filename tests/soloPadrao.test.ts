import { afterEach, describe, expect, it, vi } from "vitest";
import { indiceDaVoz, lembradaDoPadrao, normalizarPadrao, soloDoPadrao } from "../src/lib/soloPadrao";

const SATB = ["Soprano", "Contralto", "Tenor", "Baixo"];

describe("padrão de 'Minha voz' (I-71)", () => {
  it("normaliza: só vale com tipo de voz conhecido; o modo que falta vira desligado", () => {
    expect(normalizarPadrao({ voz: "tenor", modo: "frente" })).toEqual({ voz: "tenor", modo: "frente" });
    expect(normalizarPadrao({ voz: "tenor" })).toEqual({ voz: "tenor", modo: "desligado" });
    expect(normalizarPadrao({ voz: "tenor", modo: "lixo" })).toEqual({ voz: "tenor", modo: "desligado" });
    for (const ruim of [null, undefined, 3, "tenor", {}, { voz: "toString" }, { voz: "barítono" }]) expect(normalizarPadrao(ruim)).toBeNull();
  });

  it("acha a voz do tipo no hino; hino sem essa voz dá nulo", () => {
    expect(indiceDaVoz(SATB, "tenor")).toBe(2);
    expect(indiceDaVoz(["Soprano", "Contralto"], "baixo")).toBeNull();
    expect(indiceDaVoz(["Voz 1", "Voz 2"], "soprano")).toBeNull();
  });

  it("desligado não liga nada, mas deixa a voz lembrada em Destacar (um toque)", () => {
    const p = { voz: "tenor", modo: "desligado" } as const;
    expect(soloDoPadrao(p, SATB)).toBeNull();
    expect(lembradaDoPadrao(p, SATB)).toEqual({ voz: 2, modo: "frente" });
  });

  it("Destacar e Omitir como padrão ligam o atalho no hino que tem a voz", () => {
    expect(soloDoPadrao({ voz: "baixo", modo: "frente" }, SATB)).toEqual({ voz: 3, modo: "frente" });
    expect(soloDoPadrao({ voz: "contralto", modo: "sem" }, SATB)).toEqual({ voz: 1, modo: "sem" });
    expect(soloDoPadrao({ voz: "baixo", modo: "frente" }, ["Soprano", "Contralto"])).toBeNull();
    expect(lembradaDoPadrao({ voz: "baixo", modo: "sem" }, ["Soprano", "Contralto"])).toBeNull();
  });

  it("sem padrão, nada", () => {
    expect(soloDoPadrao(null, SATB)).toBeNull();
    expect(lembradaDoPadrao(null, SATB)).toBeNull();
  });
});

describe("a memória do hino vence o padrão", () => {
  afterEach(() => vi.unstubAllGlobals());
  async function carregar(inicial: Record<string, string>) {
    vi.resetModules();
    const guardado = new Map<string, string>(Object.entries(inicial));
    vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v), removeItem: (k: string) => void guardado.delete(k) });
    return { ...(await import("../src/lib/soloPadrao")), ...(await import("../src/lib/soloPorHino")), guardado };
  }

  it("hino sem memória usa o padrão; hino desligado de propósito não liga de novo", async () => {
    const m = await carregar({ "prefs.solo-padrao": JSON.stringify({ voz: "tenor", modo: "frente" }) });
    expect(m.soloInicial("h#1", SATB)).toEqual({ voz: 2, modo: "frente" });
    // a pessoa desliga o atalho que veio do padrão: fica registrado como desligado e o padrão não volta a ligar
    m.gravarSolo("h#1", { nomes: SATB, solo: null, lembrar: { voz: 2, modo: "frente" } });
    expect(m.temMemoria("h#1", SATB)).toBe(true);
    expect(m.soloInicial("h#1", SATB)).toBeNull();
    expect(m.lembradaInicial("h#1", SATB)).toEqual({ voz: 2, modo: "frente" });
    // outro hino segue com o padrão
    expect(m.soloInicial("h#2", SATB)).toEqual({ voz: 2, modo: "frente" });
  });

  it("a escolha de outra voz no hino vence o padrão", async () => {
    const m = await carregar({ "prefs.solo-padrao": JSON.stringify({ voz: "tenor", modo: "frente" }) });
    m.gravarSolo("h#1", { nomes: SATB, solo: { voz: 0, modo: "sem" } });
    expect(m.soloInicial("h#1", SATB)).toEqual({ voz: 0, modo: "sem" });
  });

  it("sem padrão e sem memória, tudo como antes", async () => {
    const m = await carregar({});
    expect(m.soloInicial("h#1", SATB)).toBeNull();
    expect(m.lembradaInicial("h#1", SATB)).toBeNull();
  });

  it("gravar e ler o padrão; null apaga", async () => {
    const m = await carregar({});
    m.gravarPadrao({ voz: "soprano", modo: "desligado" });
    expect(m.lerPadrao()).toEqual({ voz: "soprano", modo: "desligado" });
    m.gravarPadrao(null);
    expect(m.lerPadrao()).toBeNull();
  });
});
