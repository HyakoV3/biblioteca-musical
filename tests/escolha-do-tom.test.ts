// A escolha do tom das partituras e o "anterior" (a troca rápida da aba Partitura).
import { describe, expect, it, vi } from "vitest";

const dados = vi.hoisted(() => {
  const d = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => void d.set(k, v), removeItem: (k: string) => void d.delete(k) });
  return d;
});

import { CHAVE_TOM_ANTERIOR, CHAVE_TOM_PARTITURA, escolhaDoTom } from "../src/lib/partituras/escolha.svelte";

describe("escolhaDoTom", () => {
  it("o anterior é o tom que estava escolhido; escolher o mesmo ou o primeiro não o muda", () => {
    expect(escolhaDoTom.anterior).toBeNull();
    escolhaDoTom.atual = "do"; // sem escolha antes: nada a guardar
    expect(escolhaDoTom.anterior).toBeNull();
    escolhaDoTom.atual = "sib";
    expect(escolhaDoTom.anterior).toBe("do");
    escolhaDoTom.atual = "sib";
    expect(escolhaDoTom.anterior).toBe("do");
    escolhaDoTom.atual = "do";
    expect(escolhaDoTom.anterior).toBe("sib");
    expect(dados.get(CHAVE_TOM_PARTITURA)).toBe("do");
    expect(dados.get(CHAVE_TOM_ANTERIOR)).toBe("sib");
  });

  it("tom inválido é ignorado", () => {
    escolhaDoTom.atual = "xx" as never;
    expect(escolhaDoTom.atual).toBe("do");
  });
});
