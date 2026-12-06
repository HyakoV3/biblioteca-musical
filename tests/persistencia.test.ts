import { afterEach, describe, expect, it, vi } from "vitest";
import { estimarEspaco, pedirPersistencia } from "../src/lib/persistencia";

const usar = (storage: unknown) => vi.stubGlobal("navigator", { storage });
afterEach(() => vi.unstubAllGlobals());

describe("pedirPersistencia", () => {
  it("pede quando ainda não foi concedido e devolve a resposta", async () => {
    const persist = vi.fn(async () => true);
    usar({ persist, persisted: async () => false });
    expect(await pedirPersistencia()).toBe(true);
    expect(persist).toHaveBeenCalledOnce();
  });
  it("não pede de novo quando já está concedido", async () => {
    const persist = vi.fn(async () => true);
    usar({ persist, persisted: async () => true });
    expect(await pedirPersistencia()).toBe(true);
    expect(persist).not.toHaveBeenCalled();
  });
  it("sem a API ou com erro, devolve falso sem lançar", async () => {
    usar(undefined);
    expect(await pedirPersistencia()).toBe(false);
    usar({
      persist: async () => {
        throw new Error("x");
      },
    });
    expect(await pedirPersistencia()).toBe(false);
  });
});

describe("estimarEspaco", () => {
  it("devolve usado e cota, ou nulo quando o aparelho não informa", async () => {
    usar({ estimate: async () => ({ usage: 10, quota: 100 }) });
    expect(await estimarEspaco()).toEqual({ usado: 10, cota: 100 });
    usar({ estimate: async () => ({}) });
    expect(await estimarEspaco()).toBeNull();
    usar({});
    expect(await estimarEspaco()).toBeNull();
  });
});
