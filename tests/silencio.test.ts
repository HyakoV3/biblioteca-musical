import { afterEach, describe, expect, it, vi } from "vitest";
import { escolherSilencio, estadoDoSilencio, pedirAcessoAoSilencio, precisaPerguntarSobreOSilencio } from "../src/lib/silencio";

const ponte = (permitido: boolean) => ({ ligado: vi.fn(() => false), perguntado: vi.fn(() => false), definir: vi.fn(), permitido: vi.fn(() => permitido), pedirAcesso: vi.fn(() => true) });

describe("silêncio enquanto o Gravador grava", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  it("não existe fora do Android", () => {
    expect(estadoDoSilencio()).toBeNull();
    expect(escolherSilencio(true)).toBe(true);
    expect(pedirAcessoAoSilencio()).toBe(true);
  });
  it("esconde a opção se a ponte falhar", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("BmSilencio", { ...ponte(true), ligado: () => { throw new Error("falhou"); } });
    expect(estadoDoSilencio()).toBeNull();
  });
  it("não deixa o erro da ponte subir ao escolher nem ao pedir o acesso", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const quebra = () => { throw new Error("falhou"); };
    vi.stubGlobal("BmSilencio", { ...ponte(false), definir: quebra, pedirAcesso: quebra });
    expect(escolherSilencio(true)).toBe(false);
    expect(pedirAcessoAoSilencio()).toBe(false);
  });
  it("só pergunta no Android e enquanto a pessoa não respondeu", () => {
    expect(precisaPerguntarSobreOSilencio()).toBe(false);
    vi.stubGlobal("BmSilencio", ponte(true));
    expect(precisaPerguntarSobreOSilencio()).toBe(true);
    vi.stubGlobal("BmSilencio", { ...ponte(true), perguntado: () => true });
    expect(precisaPerguntarSobreOSilencio()).toBe(false);
  });
  it("lê o estado da ponte", () => {
    vi.stubGlobal("BmSilencio", ponte(true));
    expect(estadoDoSilencio()).toEqual({ ligado: false, permitido: true, perguntado: false });
  });
  it("avisa quando o aparelho não tem a tela de acesso", () => {
    vi.stubGlobal("BmSilencio", { ...ponte(false), pedirAcesso: () => false });
    expect(escolherSilencio(true)).toBe(false);
    expect(pedirAcessoAoSilencio()).toBe(false);
    expect(escolherSilencio(false)).toBe(true);
  });
  it("só pede o acesso ao ligar sem ele", () => {
    const semAcesso = ponte(false);
    vi.stubGlobal("BmSilencio", semAcesso);
    escolherSilencio(false);
    expect(semAcesso.pedirAcesso).not.toHaveBeenCalled();
    escolherSilencio(true);
    expect(semAcesso.definir).toHaveBeenLastCalledWith(true);
    expect(semAcesso.pedirAcesso).toHaveBeenCalledOnce();
    const comAcesso = ponte(true);
    vi.stubGlobal("BmSilencio", comAcesso);
    escolherSilencio(true);
    expect(comAcesso.pedirAcesso).not.toHaveBeenCalled();
  });
});
