import { beforeEach, describe, expect, it } from "vitest";
import { esperarListaDeRecentes } from "./apoio-testes";
import { CHAVE_METRONOMO, RECENTES_MAX, adicionarRecente, lerMetronomo, normalizarPref, prefPadrao, salvarMetronomo } from "../src/lib/metronomoPrefs";

function armazenamento() {
  const m = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
  return m;
}

describe("preferências do metrônomo", () => {
  beforeEach(() => void armazenamento());

  it("sem nada guardado, devolve o padrão", () => {
    expect(lerMetronomo()).toEqual(prefPadrao());
  });

  it("guarda e lê de volta", () => {
    salvarMetronomo({ bpm: 90, compasso: 3, porTempo: false, recentes: [{ bpm: 90, compasso: 3 }, { bpm: 120, compasso: 4 }] });
    expect(lerMetronomo()).toEqual({ bpm: 90, compasso: 3, porTempo: false, recentes: [{ bpm: 90, compasso: 3 }, { bpm: 120, compasso: 4 }] });
  });

  it("valida na leitura: andamento limitado, compasso inválido volta ao padrão, itens ruins são descartados", () => {
    const p = normalizarPref({ bpm: 9999, compasso: 5, recentes: [{ bpm: 100, compasso: 4 }, { bpm: "x", compasso: 4 }, { bpm: 80, compasso: 7 }, { bpm: 70, compasso: 1 }, null, 3] });
    expect(p.bpm).toBe(240);
    expect(p.compasso).toBe(4);
    expect(p.recentes).toEqual([{ bpm: 100, compasso: 4 }]);
  });

  it("JSON quebrado ou de outro tipo volta ao padrão", () => {
    armazenamento().set(CHAVE_METRONOMO, "{nao e json");
    expect(lerMetronomo()).toEqual(prefPadrao());
    expect(normalizarPref([1, 2])).toEqual(prefPadrao());
    expect(normalizarPref("x")).toEqual(prefPadrao());
  });

  it("a lista não repete (o item sobe ao topo) e guarda no máximo 10", () => {
    const extras = Array.from({ length: 30 }, (_, i) => ({ bpm: 100 + i, compasso: 2 }));
    esperarListaDeRecentes(adicionarRecente, { bpm: 60, compasso: 4 }, { bpm: 90, compasso: 3 }, extras, RECENTES_MAX);
  });

  it("a ordem da lista guardada é mantida ao ler", () => {
    const p = normalizarPref({ recentes: [{ bpm: 50, compasso: 2 }, { bpm: 60, compasso: 3 }, { bpm: 70, compasso: 4 }] });
    expect(p.recentes.map((r) => r.bpm)).toEqual([50, 60, 70]);
  });

  it("sem localStorage, não falha", () => {
    delete (globalThis as { localStorage?: unknown }).localStorage;
    expect(lerMetronomo()).toEqual(prefPadrao());
    expect(() => salvarMetronomo(prefPadrao())).not.toThrow();
  });
});

describe("metrônomo: marcar só os tempos dos compostos (preferência)", () => {
  it("o padrão é marcar toda colcheia, e só um booleano de verdade vale (lixo volta ao padrão)", () => {
    expect(prefPadrao().porTempo).toBe(false);
    expect(normalizarPref({ porTempo: true }).porTempo).toBe(true);
    expect(normalizarPref({ porTempo: "sim" }).porTempo).toBe(false);
    expect(normalizarPref({ porTempo: 1 }).porTempo).toBe(false);
  });
});

