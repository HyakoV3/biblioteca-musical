// A escolha do tom das partituras e o "anterior" (a troca rápida da aba Partitura).
import { describe, expect, it, vi } from "vitest";

const dados = vi.hoisted(() => {
  const d = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => void d.set(k, v), removeItem: (k: string) => void d.delete(k) });
  return d;
});

import { CHAVE_TOM_ANTERIOR, CHAVE_TOM_PARTITURA, escolhaDoTom } from "../src/lib/partituras/escolha.svelte";

describe("escolhaDoTom", () => {
  it("o anterior é o tom que estava em uso, mesmo sem escolha salva (o primeiro instalado)", () => {
    expect(escolhaDoTom.anterior).toBeNull();
    escolhaDoTom.escolher("sib", "do"); // nada escolhido antes, mas o Dó estava na tela
    expect(escolhaDoTom.anterior).toBe("do");
    expect(escolhaDoTom.atual).toBe("sib");
    escolhaDoTom.escolher("sib", "sib"); // o mesmo: o anterior não muda
    expect(escolhaDoTom.anterior).toBe("do");
    escolhaDoTom.escolher("do", "sib");
    expect(escolhaDoTom.anterior).toBe("sib");
    expect(dados.get(CHAVE_TOM_PARTITURA)).toBe("do");
    expect(dados.get(CHAVE_TOM_ANTERIOR)).toBe("sib");
  });

  it("sem o que estava em uso, vale a escolha salva; tom inválido é ignorado", () => {
    escolhaDoTom.escolher("la", null);
    expect(escolhaDoTom.anterior).toBe("do");
    escolhaDoTom.escolher("xx" as never, null);
    expect(escolhaDoTom.atual).toBe("la");
  });
});
