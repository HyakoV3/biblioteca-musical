// @vitest-environment jsdom
// "Meu instrumento": a linha do que o instrumento lê é curta (uma linha, com a nota de exemplo) e a explicação completa vem no ⓘ.
import { afterEach, describe, expect, it } from "vitest";
import TonalidadeDoInstrumento from "../../src/lib/TonalidadeDoInstrumento.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

afterEach(desmontarTudo);

describe("TonalidadeDoInstrumento", () => {
  it("a linha curta traz o exemplo; o texto completo só aparece ao tocar no ⓘ", () => {
    const alvo = montar(TonalidadeDoInstrumento, { instrumento: 2 });
    const curto = alvo.querySelector(".le .curto")!.textContent!;
    expect(curto.length).toBeLessThanOrEqual(40);
    expect(curto).toMatch(/[CD]/);
    expect(alvo.querySelector("#afinador-le-ajuda")).toBeNull();
    const b = alvo.querySelector(".le button")!;
    clicar(b);
    const completo = alvo.querySelector("#afinador-le-ajuda")!.textContent!;
    expect(completo.length).toBeGreaterThan(curto.length);
    expect(b.getAttribute("aria-controls")).toBe("afinador-le-ajuda");
  });
});
