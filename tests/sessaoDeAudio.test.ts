import { describe, expect, it } from "vitest";
import { entrarEmGravacao } from "../src/lib/sessaoDeAudio";

describe("sessaoDeAudio (iOS)", () => {
  it("põe play-and-record e restaura o tipo de antes, uma vez só", () => {
    const sessao = { type: "playback" };
    const { antes, restaurar } = entrarEmGravacao(sessao);
    expect(antes).toBe("playback");
    expect(sessao.type).toBe("play-and-record");
    restaurar();
    expect(sessao.type).toBe("playback");
    sessao.type = "ambient"; // outro código mexeu depois: restaurar de novo não desfaz
    restaurar();
    expect(sessao.type).toBe("ambient");
  });

  it("sem a API (Android, desktop): nada acontece", () => {
    const { antes, restaurar } = entrarEmGravacao(null);
    expect(antes).toBeNull();
    expect(() => restaurar()).not.toThrow();
  });

  it("a sessão que recusa a troca não é restaurada nem lança", () => {
    const sessao = {
      get type() {
        return "auto";
      },
      set type(_v: string) {
        throw new Error("recusado");
      },
    };
    const { antes, restaurar } = entrarEmGravacao(sessao);
    expect(antes).toBe("auto");
    expect(() => restaurar()).not.toThrow();
  });
});
