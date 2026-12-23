// O que se lembra das coleções abertas da lista de hinos: validação ao ler, padrão por coleção e gravação só do que a pessoa escolheu.
import { beforeEach, describe, expect, it, vi } from "vitest";

const dados = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v), removeItem: (k: string) => void dados.delete(k) });

import { CHAVE_COLECOES, normalizarColecoes } from "../src/lib/preferencias-colecoes";

beforeEach(() => {
  dados.clear();
  vi.resetModules();
});

describe("normalizarColecoes", () => {
  it("fica só com { id: boolean }; lixo vira nada guardado", () => {
    expect(normalizarColecoes({ a: true, b: false, c: "sim", d: 1, e: null })).toEqual({ a: true, b: false });
    for (const ruim of [null, undefined, "x", 3, [true], true]) expect(normalizarColecoes(ruim)).toEqual({});
  });
  it("descarta id vazio ou grande demais e limita a quantidade", () => {
    expect(normalizarColecoes({ "": true, ["x".repeat(65)]: true, ok: true })).toEqual({ ok: true });
    const muitas = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`c${i}`, true]));
    const lidas = Object.keys(normalizarColecoes(muitas));
    expect(lidas).toHaveLength(64);
    expect(lidas.at(-1)).toBe("c199"); // ficam as mais novas
  });
});

describe("colecoesAbertas", () => {
  it("sem escolha vale o padrão da coleção; a escolha da pessoa vale mais e fica guardada", async () => {
    const { colecoesAbertas } = await import("../src/lib/colecoesAbertas.svelte");
    expect(colecoesAbertas.esta("natal", false)).toBe(false);
    expect(colecoesAbertas.esta("p1", true)).toBe(true);
    colecoesAbertas.definir("natal", true);
    colecoesAbertas.definir("p1", false);
    expect(colecoesAbertas.esta("natal", false)).toBe(true);
    expect(colecoesAbertas.esta("p1", true)).toBe(false);
    expect(JSON.parse(dados.get(CHAVE_COLECOES)!)).toEqual({ natal: true, p1: false });
  });
  it("um id como `constructor` não lê o do objeto: vale o padrão", async () => {
    const { colecoesAbertas } = await import("../src/lib/colecoesAbertas.svelte");
    expect(colecoesAbertas.esta("constructor", false)).toBe(false);
    expect(colecoesAbertas.esta("toString", true)).toBe(true);
  });
  it("ao gravar, passando de 64 coleções saem as mais antigas, e a escolha nova fica", async () => {
    const { colecoesAbertas } = await import("../src/lib/colecoesAbertas.svelte");
    for (let i = 0; i < 70; i++) colecoesAbertas.definir(`c${i}`, true);
    const guardado = JSON.parse(dados.get(CHAVE_COLECOES)!);
    expect(Object.keys(guardado)).toHaveLength(64);
    expect(guardado.c69).toBe(true);
    expect(guardado.c0).toBeUndefined();
    colecoesAbertas.definir("c10", false); // mexer de novo numa antiga a traz para o fim
    expect(Object.keys(JSON.parse(dados.get(CHAVE_COLECOES)!)).at(-1)).toBe("c10");
  });
  it("na abertura seguinte lê o que foi guardado, e um valor inválido volta ao padrão", async () => {
    dados.set(CHAVE_COLECOES, JSON.stringify({ natal: true, p1: "x" }));
    const { colecoesAbertas } = await import("../src/lib/colecoesAbertas.svelte");
    expect(colecoesAbertas.esta("natal", false)).toBe(true);
    expect(colecoesAbertas.esta("p1", true)).toBe(true);
    vi.resetModules();
    dados.set(CHAVE_COLECOES, "{quebrado");
    const outra = await import("../src/lib/colecoesAbertas.svelte");
    expect(outra.colecoesAbertas.esta("natal", false)).toBe(false);
  });
});
