import { afterEach, describe, expect, it, vi } from "vitest";
import type { PacoteSom } from "../src/lib/sons/tipos";

// LEVE-05b: o fflate é carregado sob demanda. Se esse carregamento falhar, o erro NÃO pode virar "zip inválido" (ErroPacote "zip"):
// o pacote baixado pode estar bom, e quem falhou foi o código.
afterEach(() => {
  vi.doUnmock("fflate");
  vi.resetModules();
});

describe("extrairEConferir quando o fflate não carrega", () => {
  it("não rotula a falha de carga como zip inválido", async () => {
    vi.resetModules();
    vi.doMock("fflate", () => {
      throw new Error("chunk não carregou");
    });
    const { ErroPacote, extrairEConferir } = await import("../src/lib/sons/extrair");
    const pacote = { arquivos: [{ instrumento: "x", arquivo: "x-mp3.js", bytes: 1, sha256: "0" }] } as unknown as PacoteSom;
    const erro = await extrairEConferir(new Uint8Array([1, 2, 3]), pacote).then(
      () => null,
      (e: unknown) => e,
    );
    expect(erro).toBeInstanceOf(Error);
    expect(erro).not.toBeInstanceOf(ErroPacote);
  });
});
