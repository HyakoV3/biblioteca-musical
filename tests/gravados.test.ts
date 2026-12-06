import { beforeEach, describe, expect, it, vi } from "vitest";

type Opcoes = { notesToLoad?: { notes?: number[]; fallback?: string } };
const criados: { opcoes: Opcoes; dispose: ReturnType<typeof vi.fn>; ready: Promise<unknown> }[] = [];
let falhar = false;
let segurar: Promise<unknown> | null = null; // se definido, o `ready` do próximo instrumento espera por ele

vi.mock("smplr", () => ({
  Soundfont: (_ctx: unknown, opcoes: Opcoes) => {
    const inst = { opcoes, dispose: vi.fn(), ready: falhar ? Promise.reject(new Error("sem arquivo")) : (segurar ?? Promise.resolve()), scheduler: { stop() {} }, stop() {}, start() {} };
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
  segurar = null;
  g = new Gravados();
});

describe("notasDistintas", () => {
  it("arredonda, tira repetidas e ordena", () => {
    expect(notasDistintas([62, 60.2, 60, 64, 62])).toEqual([60, 62, 64]);
    expect(notasDistintas([])).toEqual([]);
    expect(notasDistintas([60, NaN, Infinity, 62])).toEqual([60, 62]); // nota inválida (transposição NaN) não vai ao smplr
  });
});

describe("Gravados: só as notas do hino, e solta o que a voz deixou", () => {
  it("pede ao smplr só as notas do hino, com a mais próxima no lugar das que faltarem", async () => {
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60, 62, 64] });
    expect(criados).toHaveLength(1);
    expect(criados[0]!.opcoes.notesToLoad).toEqual({ notes: [60, 62, 64], fallback: "nearest" });
  });

  it("o mesmo hino de novo reaproveita; um subconjunto de notas também", async () => {
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60, 62, 64] });
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60, 62, 64] });
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [62] });
    expect(criados).toHaveLength(1);
    expect(criados[0]!.dispose).not.toHaveBeenCalled();
  });

  it("nota fora do conjunto (outro hino, outro tom): solta o instrumento e refaz com as notas novas", async () => {
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60, 62] });
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [62, 65] });
    expect(criados).toHaveLength(2);
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1);
    expect(criados[1]!.opcoes.notesToLoad!.notes).toEqual([62, 65]);
  });

  it("a voz trocou de instrumento: solta o antigo dela, e não mexe nas outras vozes", async () => {
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] });
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 1, destino: destino(), notas: [55] });
    await g.carregar({ ctx: ctx(), id: "real_flauta" as never, voz: 0, destino: destino(), notas: [60] });
    expect(criados).toHaveLength(3);
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1); // o da voz 0
    expect(criados[1]!.dispose).not.toHaveBeenCalled(); // o da voz 1 segue
  });

  it("a carga que falha solta o instrumento e deixa tentar de novo", async () => {
    falhar = true;
    await expect(g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] })).rejects.toThrow("sem arquivo");
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1);
    falhar = false;
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] });
    expect(criados).toHaveLength(2);
  });

  it("limpar solta todos", async () => {
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] });
    await g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 1, destino: destino(), notas: [55] });
    g.limpar();
    expect(criados.every((c) => c.dispose.mock.calls.length === 1)).toBe(true);
  });
});

describe("Gravados: chamadas da mesma voz andam uma de cada vez", () => {
  it("a 2ª carga (nota nova) espera a 1ª terminar e só então a solta; a tabela guarda a última", async () => {
    let liberar: () => void = () => {};
    segurar = new Promise<void>((ok) => (liberar = ok));
    const c = ctx();
    const p1 = g.carregar({ ctx: c, id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] });
    await vi.waitFor(() => expect(criados).toHaveLength(1));
    segurar = null;
    const p2 = g.carregar({ ctx: c, id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60, 70] });
    await Promise.resolve();
    expect(criados).toHaveLength(1); // a 2ª ainda espera: nada foi solto nem criado
    expect(criados[0]!.dispose).not.toHaveBeenCalled();
    liberar();
    const [a, b] = await Promise.all([p1, p2]);
    expect(a).not.toBe(b);
    expect(criados).toHaveLength(2);
    expect(criados[0]!.dispose).toHaveBeenCalledTimes(1);
    expect(criados[1]!.dispose).not.toHaveBeenCalled();
    await g.carregar({ ctx: c, id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60, 70] });
    expect(criados).toHaveLength(2);
  });

  it("uma falha numa carga não trava as seguintes da mesma voz, e só solta o que falhou", async () => {
    falhar = true;
    const p1 = g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] });
    await expect(p1).rejects.toThrow("sem arquivo");
    falhar = false;
    await expect(g.carregar({ ctx: ctx(), id: "real_orgao_tirantes" as never, voz: 0, destino: destino(), notas: [60] })).resolves.toBeDefined();
    expect(criados).toHaveLength(2);
    expect(criados[1]!.dispose).not.toHaveBeenCalled();
  });
});

describe("carregarGravados: as notas de cada voz, com a transposição", () => {
  it("pede a cada voz só as notas dela, transpostas; a voz sintetizada não carrega nada", async () => {
    const pedidos: { voz: number; notas: readonly number[] }[] = [];
    const reais = { carregar: async ({ voz, notas }: { voz: number; notas: readonly number[] }) => (pedidos.push({ voz, notas }), {}) } as unknown as Gravados;
    const vozes = [
      { nome: "S", notas: [[0, 1, 60], [1, 1, 62], [2, 1, 60]] },
      { nome: "A", notas: [[0, 1, 55]] },
      { nome: "T", notas: [[0, 1, 50]] },
    ] as never;
    const r = await carregarGravados(reais, ctx(), { vozes, opcoes: { instrumentos: ["real_flauta", "real_orgao_tirantes", "orgao_principal"], transposicao: 2 } as never, ganhos: [{}, {}, {}] as never });
    expect(pedidos).toEqual([{ voz: 0, notas: [62, 64] }, { voz: 1, notas: [57] }]);
    expect(r[2]).toBeNull();
  });

  it("voz sem notas não carrega nada (nem chama o gravado)", async () => {
    const carregar = vi.fn();
    const r = await carregarGravados({ carregar } as unknown as Gravados, ctx(), { vozes: [{ nome: "S", notas: [] }] as never, opcoes: { instrumentos: ["real_flauta"], transposicao: 0 } as never, ganhos: [{}] as never });
    expect(carregar).not.toHaveBeenCalled();
    expect(r).toEqual([null]);
  });
});
