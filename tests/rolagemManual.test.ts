import { describe, expect, it } from "vitest";
import { eControleDeslizante } from "../src/lib/rolagemManual";

// Alvo falso: `closest` responde a quais seletores "casam" (sem DOM, o ambiente de teste é Node).
const alvo = (casa: (seletor: string) => boolean) => ({ closest: (s: string) => (casa(s) ? {} : null) });

describe("eControleDeslizante", () => {
  it("é verdadeiro para a barra de progresso (input range) e para um role=slider", () => {
    expect(eControleDeslizante(alvo((s) => s.includes("input[type='range']")))).toBe(true);
    expect(eControleDeslizante(alvo((s) => s.includes("[role='slider']")))).toBe(true);
  });
  it("é falso para o resto da página (a letra), para alvo nulo e para alvo sem closest", () => {
    expect(eControleDeslizante(alvo(() => false))).toBe(false);
    expect(eControleDeslizante(null)).toBe(false);
    expect(eControleDeslizante({})).toBe(false);
  });
});
