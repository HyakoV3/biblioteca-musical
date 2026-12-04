import { beforeEach, describe, expect, it, vi } from "vitest";

type Opcoes = { notesToLoad?: { notes?: number[]; fallback?: string } };
const criados: { opcoes: Opcoes; dispose: ReturnType<typeof vi.fn>; ready: Promise<unknown> }[] = [];
let falhar = false;

vi.mock("smplr", () => ({
  Soundfont: (_ctx: unknown, opcoes: Opcoes) => {
    const inst = { opcoes, dispose: vi.fn(), ready: falhar ? Promise.reject(new Error("sem arquivo")) : Promise.resolve(), scheduler: { stop() {} }, stop() {}, start() {} };
    criados.push(inst);
    return inst;
  },
}));
vi.mock("../src/lib/sons/armazenamento", () => ({ armazenamentoDoSmplr: {} }));

import { Gravados, notasDistintas } from "../src/lib/gravados";
import { carregarGravados } from "../src/lib/sintetizadorApoio";

const ctx = () => ({ createGain: () => ({ gain: { value: 0 }, connect() {}, disconnect: vi.fn() }) }) as unknown as AudioContext;
const destino = () => ({}) as GainNode;
let g: Gravados;
beforeEach(() => {
  criados.length = 0;
  falhar = false;
  g = new Gravados();
});

describe("notasDistintas", () => {
  it("arredonda, tira repetidas e ordena", () => {
    expect(notasDistintas([62, 60.2, 60, 64, 62])).toEqual([60, 62, 64]);
    expect(notasDistintas([])).toEqual([]);
  });
});

describe("Gravados: só as notas do hino, e solta o que a voz deixou", () => {
  it("pede ao smplr só as notas do hino, com a mais próxima no lugar das que faltarem", async () => {
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60, 62, 64]);
    expect(criados).toHaveLength(1);
    expect(criados[0]!.opcoes.notesToLoad).toEqual({ notes: [60, 62, 64], fallback: "nearest" });
  });

  it("o mesmo hino de novo reaproveita; um subconjunto de notas também", async () => {
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60, 62, 64]);
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60, 62, 64]);
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [62]);
    expect(criados).toHaveLength(1);
    expect(criados[0]!.dispose).not.toHaveBeenCalled();
  });

  it("nota fora do conjunto (outro hino, outro tom): solta o instrumento e refaz com as notas novas", async () => {
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60, 62]);
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [62, 65]);
    expect(criados).toHaveLength(2);
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1);
    expect(criados[1]!.opcoes.notesToLoad!.notes).toEqual([62, 65]);
  });

  it("a voz trocou de instrumento: solta o antigo dela, e não mexe nas outras vozes", async () => {
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60]);
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 1, destino(), [55]);
    await g.carregar(ctx(), "real_flauta" as never, 0, destino(), [60]);
    expect(criados).toHaveLength(3);
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1); // o da voz 0
    expect(criados[1]!.dispose).not.toHaveBeenCalled(); // o da voz 1 segue
  });

  it("a carga que falha solta o instrumento e deixa tentar de novo", async () => {
    falhar = true;
    await expect(g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60])).rejects.toThrow("sem arquivo");
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1);
    falhar = false;
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60]);
    expect(criados).toHaveLength(2);
  });

  it("limpar solta todos", async () => {
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 0, destino(), [60]);
    await g.carregar(ctx(), "real_orgao_tirantes" as never, 1, destino(), [55]);
    g.limpar();
    expect(criados.every((c) => c.dispose.mock.calls.length === 1)).toBe(true);
  });
});

describe("carregarGravados: as notas de cada voz, com a transposição", () => {
  it("pede a cada voz só as notas dela, transpostas; a voz sintetizada não carrega nada", async () => {
    const pedidos: { voz: number; notas: readonly number[] }[] = [];
    const reais = { carregar: async (_c: unknown, _id: string, voz: number, _d: unknown, notas: readonly number[]) => (pedidos.push({ voz, notas }), {}) } as unknown as Gravados;
    const vozes = [
      { nome: "S", notas: [[0, 1, 60], [1, 1, 62], [2, 1, 60]] },
      { nome: "A", notas: [[0, 1, 55]] },
      { nome: "T", notas: [[0, 1, 50]] },
    ] as never;
    const r = await carregarGravados(reais, ctx(), { vozes, opcoes: { instrumentos: ["real_flauta", "real_orgao_tirantes", "orgao_principal"], transposicao: 2 } as never, ganhos: [{}, {}, {}] as never });
    expect(pedidos).toEqual([{ voz: 0, notas: [62, 64] }, { voz: 1, notas: [57] }]);
    expect(r[2]).toBeNull();
  });
});
