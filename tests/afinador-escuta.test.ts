import { describe, expect, it } from "vitest";
import { PERTO_CENTS, erroDeEscuta, palavraDeAfinacao, zonaDeAfinacao } from "../src/lib/afinador";

describe("erroDeEscuta", () => {
  it("permissão negada ou bloqueada", () => {
    expect(erroDeEscuta(new DOMException("x", "NotAllowedError"))).toBe("negada");
    expect(erroDeEscuta(new DOMException("x", "SecurityError"))).toBe("negada");
  });

  it("sem microfone ou sem suporte", () => {
    expect(erroDeEscuta(new DOMException("x", "NotFoundError"))).toBe("sem_microfone");
    expect(erroDeEscuta(new DOMException("x", "NotSupportedError"))).toBe("sem_microfone");
  });

  it("qualquer outra coisa é falha", () => {
    expect(erroDeEscuta(new DOMException("x", "AbortError"))).toBe("falhou");
    expect(erroDeEscuta(new Error("NotAllowedError"))).toBe("falhou");
    expect(erroDeEscuta({ name: "NotAllowedError" })).toBe("falhou");
    expect(erroDeEscuta(undefined)).toBe("falhou");
  });
});

describe("zonaDeAfinacao (I-50)", () => {
  it("sem histerese: dentro até 5, perto até 15, longe além; simétrica", () => {
    expect(zonaDeAfinacao(0)).toBe("dentro");
    expect(zonaDeAfinacao(5)).toBe("dentro");
    expect(zonaDeAfinacao(-5)).toBe("dentro");
    expect(zonaDeAfinacao(5.5)).toBe("perto");
    expect(zonaDeAfinacao(-15)).toBe("perto");
    expect(zonaDeAfinacao(15.5)).toBe("longe");
    expect(zonaDeAfinacao(50)).toBe("longe");
    expect(PERTO_CENTS).toBe(15);
  });
  it("leitura inválida: nulo (sem tinta)", () => {
    expect(zonaDeAfinacao(NaN)).toBeNull();
    expect(zonaDeAfinacao(Infinity, "dentro")).toBeNull();
  });
  it("dentro segue a palavra, sem histerese (cor e palavra não discordam)", () => {
    for (const c of [0, 4, 5, 5.5, 6, -6, 4.5]) {
      for (const a of [null, "dentro", "perto", "longe"] as const) {
        expect(zonaDeAfinacao(c, a) === "dentro").toBe(palavraDeAfinacao(c) === "afinado");
      }
    }
  });
  it("histerese: perto só sai depois de 16 e longe só entra em perto a 14", () => {
    expect(zonaDeAfinacao(16, "perto")).toBe("perto");
    expect(zonaDeAfinacao(16.5, "perto")).toBe("longe");
    expect(zonaDeAfinacao(14.5, "longe")).toBe("longe");
    expect(zonaDeAfinacao(14, "longe")).toBe("perto");
    expect(zonaDeAfinacao(15.5, "dentro")).toBe("longe");
    expect(zonaDeAfinacao(16, "dentro")).toBe("longe");
  });
  it("vibrato em torno do limite não pisca", () => {
    let z = zonaDeAfinacao(10, null);
    const vistas: (string | null)[] = [];
    for (const c of [14.5, 15.5, 14.8, 15.9, 15.2, -15.7, 14.6]) {
      z = zonaDeAfinacao(c, z);
      vistas.push(z);
    }
    expect(new Set(vistas)).toEqual(new Set(["perto"]));
  });
});
