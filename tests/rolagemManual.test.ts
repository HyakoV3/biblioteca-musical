import { afterEach, describe, expect, it, vi } from "vitest";
import { ESPERA_ROLAGEM_MANUAL_MS, eControleDeslizante, instalar, marcar, pausaAcabou, ultimaEm, zerar } from "../src/lib/rolagemManual";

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

describe("a rolagem manual (carimbo e ouvintes)", () => {
  type Ouvinte = (e: unknown) => void;
  const ouvintes = new Map<string, Ouvinte>();
  const instalado = () => {
    ouvintes.clear();
    vi.stubGlobal("window", { addEventListener: (n: string, f: Ouvinte) => ouvintes.set(n, f), removeEventListener: (n: string) => ouvintes.delete(n) });
    return instalar();
  };
  afterEach(() => {
    vi.unstubAllGlobals();
    zerar();
  });

  it("começa sem rolagem manual, e a pausa vale pelos 4 s", () => {
    expect(ultimaEm()).toBe(-Infinity);
    expect(pausaAcabou(0)).toBe(true);
    expect(ESPERA_ROLAGEM_MANUAL_MS).toBe(4000);
    expect(pausaAcabou(3999, { em: 0 })).toBe(false);
    expect(pausaAcabou(4000, { em: 0 })).toBe(true);
  });
  it("marcar guarda o instante e zerar esquece", () => {
    marcar(1234);
    expect(ultimaEm()).toBe(1234);
    expect(pausaAcabou(2000)).toBe(false);
    zerar();
    expect(ultimaEm()).toBe(-Infinity);
  });
  it("o touchmove numa barra de progresso (input range) não marca; num div marca", () => {
    const tira = instalado();
    ouvintes.get("touchmove")!({ target: alvo((s) => s.includes("input[type='range']")) });
    expect(ultimaEm()).toBe(-Infinity);
    ouvintes.get("touchmove")!({ target: alvo(() => false) });
    expect(ultimaEm()).toBeGreaterThan(-Infinity);
    tira();
    expect(ouvintes.size).toBe(0);
  });
  it("a roda marca; a tecla de rolar marca, exceto em botão, campo ou controle deslizante", () => {
    instalado();
    ouvintes.get("wheel")!({});
    expect(ultimaEm()).toBeGreaterThan(-Infinity);
    zerar();
    ouvintes.get("keydown")!({ key: "ArrowDown", target: alvo((s) => s.includes("input")) });
    ouvintes.get("keydown")!({ key: "ArrowDown", target: alvo((s) => s.includes("[role='slider']")) });
    ouvintes.get("keydown")!({ key: "a", target: alvo(() => false) });
    expect(ultimaEm()).toBe(-Infinity);
    ouvintes.get("keydown")!({ key: "PageDown", target: alvo(() => false) });
    expect(ultimaEm()).toBeGreaterThan(-Infinity);
  });
});
