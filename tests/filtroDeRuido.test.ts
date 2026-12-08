import { describe, expect, it } from "vitest";
import {
  ATRASO_DO_FILTRO,
  FILTROS_DE_RUIDO,
  FILTRO_PADRAO,
  NIVEIS_DO_BUILD,
  NIVEL_PADRAO,
  TAXA_NEURAL,
  atenuacaoDoNivel,
  ehFiltroDeRuido,
  ehNeural,
  lerFiltro,
  lerNivel,
  misturaDaAtenuacao,
  misturaDoFiltro,
} from "../src/lib/filtroDeRuido";

describe("filtro de ruído", () => {
  it("são quatro: desligado, android, rnnoise e gtcrn; o padrão é desligado", () => {
    expect([...FILTROS_DE_RUIDO]).toEqual(["desligado", "android", "rnnoise", "gtcrn"]);
    expect(FILTRO_PADRAO).toBe("desligado");
    expect(FILTROS_DE_RUIDO.every(ehFiltroDeRuido)).toBe(true);
    expect(ehFiltroDeRuido("deepfilternet3")).toBe(false);
    expect(ehFiltroDeRuido(1)).toBe(false);
  });
  it("só rnnoise e gtcrn são neurais (pedem 48 kHz e AudioWorklet)", () => {
    expect(FILTROS_DE_RUIDO.filter(ehNeural)).toEqual(["rnnoise", "gtcrn"]);
    expect(TAXA_NEURAL).toBe(48000);
  });
  it("lerFiltro valida: o formato antigo '1' vale android, e o resto que não vale volta ao padrão", () => {
    expect(lerFiltro("1")).toBe("android");
    expect(lerFiltro("0")).toBe("desligado");
    expect(lerFiltro("gtcrn")).toBe("gtcrn");
    for (const ruim of [null, undefined, "", "RNNOISE", 2, {}, "deepfilternet3"]) expect(lerFiltro(ruim)).toBe("desligado");
  });
});

// Quanto o som gravado perde onde a rede zera tudo (o ruído, o silêncio): sobra só o original, no peso 1 − m.
const corteEmDb = (m: number): number => -20 * Math.log10(1 - m);

describe("intensidade interna dos filtros (I-51)", () => {
  it("padrões: Médio (RNNoise) em 6 e Alto (GTCRN) em 10; fora do Vite valem os padrões", () => {
    expect(NIVEL_PADRAO).toEqual({ rnnoise: 6, gtcrn: 10 });
    expect(NIVEIS_DO_BUILD).toEqual(NIVEL_PADRAO);
  });
  it("lerNivel aceita só inteiros de 1 a 12; ausente, vazio, fora da faixa ou não inteiro volta ao padrão", () => {
    expect(lerNivel("1", 6)).toBe(1);
    expect(lerNivel("12", 6)).toBe(12);
    expect(lerNivel(" 8 ", 6)).toBe(8);
    for (const ruim of [undefined, null, "", "0", "13", "-3", "7.5", "6,5", "1e1", "dez", "0x5", 9, {}]) expect(lerNivel(ruim, 6)).toBe(6);
  });
  it("cada nível tira até n × 1,8 dB; o 12 é só filtrado", () => {
    expect(atenuacaoDoNivel(6)).toBeCloseTo(10.8, 9);
    expect(atenuacaoDoNivel(10)).toBeCloseTo(18, 9);
    expect(atenuacaoDoNivel(12)).toBe(Infinity);
    expect(corteEmDb(misturaDoFiltro("rnnoise"))).toBeCloseTo(10.8, 9);
    expect(corteEmDb(misturaDoFiltro("gtcrn"))).toBeCloseTo(18, 9);
    expect(misturaDoFiltro("gtcrn", { rnnoise: 6, gtcrn: 12 })).toBe(1);
  });
  it("a mistura cresce com o nível e nunca sai de 0 a 1", () => {
    const ms = Array.from({ length: 12 }, (_, i) => misturaDoFiltro("rnnoise", { rnnoise: i + 1, gtcrn: 10 }));
    ms.forEach((m, i) => {
      expect(m).toBeGreaterThan(0);
      expect(m).toBeLessThanOrEqual(1);
      if (i > 0) expect(m).toBeGreaterThan(ms[i - 1]!);
    });
    for (const db of [-5, 0, 1e9, Infinity, Number.NaN]) {
      const m = misturaDaAtenuacao(db);
      expect(m >= 0 && m <= 1).toBe(true);
    }
    expect(misturaDaAtenuacao(-5)).toBe(0);
    expect(misturaDaAtenuacao(Infinity)).toBe(1);
  });
  it("o Desligado e o Baixo (Android) não misturam (1); os atrasos medidos ficam na casa de 20 a 32 ms", () => {
    expect(misturaDoFiltro("desligado")).toBe(1);
    expect(misturaDoFiltro("android")).toBe(1);
    expect(ATRASO_DO_FILTRO).toEqual({ rnnoise: 992, gtcrn: 1530 });
  });
});
