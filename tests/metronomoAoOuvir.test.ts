import { describe, expect, it } from "vitest";
import { devePararMetronomoAoOuvir } from "../src/lib/metronomoAoOuvir";

describe("devePararMetronomoAoOuvir (I-32)", () => {
  it("sem fone, o metrônomo tocando para", () => {
    expect(devePararMetronomoAoOuvir({ metronomoLigado: true, temFone: false })).toBe(true);
  });
  it("com fone, o metrônomo segue", () => {
    expect(devePararMetronomoAoOuvir({ metronomoLigado: true, temFone: true })).toBe(false);
  });
  it("metrônomo desligado: nada a parar, com ou sem fone", () => {
    expect(devePararMetronomoAoOuvir({ metronomoLigado: false, temFone: false })).toBe(false);
    expect(devePararMetronomoAoOuvir({ metronomoLigado: false, temFone: true })).toBe(false);
  });
  it("rota desconhecida (null ou indefinida) conta como sem fone", () => {
    expect(devePararMetronomoAoOuvir({ metronomoLigado: true, temFone: null })).toBe(true);
    expect(devePararMetronomoAoOuvir({ metronomoLigado: true, temFone: undefined })).toBe(true);
    expect(devePararMetronomoAoOuvir({ metronomoLigado: false, temFone: null })).toBe(false);
  });
});
