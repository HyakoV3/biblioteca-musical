import { afterEach, describe, expect, it, vi } from "vitest";
import { estadoDoAudio } from "../src/lib/servico";

type Ponte = { iniciar: () => void; parar: () => void; estadoDoAudio?: () => unknown };
const g = globalThis as { BmServico?: Ponte };
const ponte = (estadoDoAudio?: () => unknown) => (g.BmServico = { iniciar: () => {}, parar: () => {}, estadoDoAudio });

describe("estadoDoAudio (a ponte nativa do diagnóstico de som)", () => {
  afterEach(() => {
    delete g.BmServico;
    vi.restoreAllMocks();
  });

  it("sem a ponte (navegador, computador) devolve null", () => {
    expect(estadoDoAudio()).toBeNull();
  });
  it("APK antigo (a ponte existe, mas sem o método) devolve null", () => {
    ponte(undefined);
    expect(estadoDoAudio()).toBeNull();
  });
  it("lê o JSON do Android", () => {
    ponte(() => JSON.stringify({ volumeMidia: 7, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["alto-falante", "bluetooth"] }));
    expect(estadoDoAudio()).toEqual({ volumeMidia: 7, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["alto-falante", "bluetooth"] });
  });
  it("campos que o Android não conseguiu ler ficam null/vazio, sem derrubar o resto", () => {
    ponte(() => JSON.stringify({ volumeMidia: 3, volumeMaximo: 15 }));
    expect(estadoDoAudio()).toEqual({ volumeMidia: 3, volumeMaximo: 15, mudo: null, modo: null, tocandoMidia: null, saidas: [] });
  });
  it("tipos errados não passam (texto no lugar de número, número no lugar de booleano, saídas que não são texto)", () => {
    ponte(() => JSON.stringify({ volumeMidia: "7", volumeMaximo: null, mudo: 1, modo: "x", tocandoMidia: "sim", saidas: ["usb", 5, null, { a: 1 }] }));
    expect(estadoDoAudio()).toEqual({ volumeMidia: null, volumeMaximo: null, mudo: null, modo: null, tocandoMidia: null, saidas: ["usb"] });
  });
  it("JSON quebrado, vazio, de outro tipo ou não-texto devolve null", () => {
    for (const bruto of ["{quebrado", "", "[1,2]", "null", "42", undefined, 7, {}]) {
      ponte(() => bruto);
      expect(estadoDoAudio(), String(bruto)).toBeNull();
    }
  });
  it("se a ponte lança, devolve null (e avisa no console, sem estourar)", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    ponte(() => {
      throw new Error("falhou");
    });
    expect(estadoDoAudio()).toBeNull();
    expect(aviso).toHaveBeenCalled();
  });
});
