import { describe, expect, it } from "vitest";
import { alvoDoAlternar, hinoPausadoDeveParar } from "../src/lib/alvoDoAlternar";

describe("alvo do botão Tocar ou Pausar da notificação (I-47)", () => {
  it("o metrônomo tocando vence", () => {
    expect(alvoDoAlternar("parado", { ligado: true, pausado: false })).toBe("metronomo");
    expect(alvoDoAlternar("pausado", { ligado: true, pausado: false })).toBe("metronomo");
  });

  it("o hino, tocando ou pausado, é o alvo quando o metrônomo está calado", () => {
    expect(alvoDoAlternar("tocando", { ligado: false, pausado: false })).toBe("hino");
    expect(alvoDoAlternar("pausado", { ligado: false, pausado: true })).toBe("hino");
  });

  it("o metrônomo pausado volta a tocar quando não há hino", () => {
    expect(alvoDoAlternar("parado", { ligado: false, pausado: true })).toBe("metronomo-pausado");
  });

  it("hino pausado, metrônomo ligado e pausado: Tocar retoma o metrônomo, não o hino", () => {
    let hino: "parado" | "tocando" | "pausado" = "pausado";
    let ligado = false;
    let pausado = false;
    ligado = true; // liga o metrônomo com o hino pausado
    if (hinoPausadoDeveParar(hino, ligado)) hino = "parado"; // o efeito do layout
    expect(alvoDoAlternar(hino, { ligado: ligado, pausado: pausado })).toBe("metronomo");
    ligado = false; // Pausar pela notificação
    pausado = true;
    expect(alvoDoAlternar(hino, { ligado: ligado, pausado: pausado })).toBe("metronomo-pausado");
  });

  it("só para o hino pausado quando o metrônomo liga", () => {
    expect(hinoPausadoDeveParar("pausado", true)).toBe(true);
    expect(hinoPausadoDeveParar("pausado", false)).toBe(false);
    expect(hinoPausadoDeveParar("tocando", true)).toBe(false);
  });

  it("sem nada a alternar, devolve nulo", () => {
    expect(alvoDoAlternar("parado", { ligado: false, pausado: false })).toBeNull();
  });
});
