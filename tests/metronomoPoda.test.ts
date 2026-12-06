import { describe, expect, it, vi } from "vitest";
import type { Clique } from "../src/lib/metronomoAgenda";
import { aoPerderAudio, devolverContexto, podar } from "../src/lib/metronomoPoda";

const clique = (tempo: number): Clique => ({ tempo }) as Clique;
const agendado = (tempo: number) => ({ tempo }) as never;

describe("podar", () => {
  it("descarta os agendados de mais de 2 s atrás e mantém o resto", () => {
    const r = podar({ agendados: [agendado(1), agendado(3), agendado(5)], fila: [] }, 4);
    expect(r.agendados.map((a) => (a as { tempo: number }).tempo)).toEqual([3, 5]);
  });
  it("a fila fica com as últimas 16 batidas", () => {
    const fila = Array.from({ length: 20 }, (_, i) => clique(i));
    expect(podar({ agendados: [], fila }, 0).fila.map((c) => c.tempo)).toEqual(fila.slice(-16).map((c) => c.tempo));
    expect(podar({ agendados: [], fila: fila.slice(0, 16) }, 0).fila).toHaveLength(16);
  });
});

describe("devolverContexto", () => {
  it("sem contexto, não faz nada", () => {
    expect(() => devolverContexto(null)).not.toThrow();
  });
  it("solta o ouvinte e fecha o contexto depois de 150 ms", () => {
    vi.useFakeTimers();
    const close = vi.fn(() => Promise.resolve());
    const ctx = { state: "running", onstatechange: () => {}, close } as unknown as AudioContext;
    devolverContexto(ctx);
    expect(ctx.onstatechange).toBeNull();
    expect(close).not.toHaveBeenCalled();
    vi.advanceTimersByTime(150);
    expect(close).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
  it("um contexto já fechado não é fechado de novo", () => {
    vi.useFakeTimers();
    const close = vi.fn(() => Promise.resolve());
    devolverContexto({ state: "closed", close } as unknown as AudioContext);
    vi.advanceTimersByTime(500);
    expect(close).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("aoPerderAudio", () => {
  it("avisa só se o áudio saiu de 'running' e o contexto ainda vale", () => {
    const aviso = vi.fn();
    const ctx = { state: "running", onstatechange: null } as unknown as AudioContext & { state: string };
    let vale = true;
    aoPerderAudio(ctx, () => vale, aviso);
    ctx.onstatechange?.(new Event("statechange"));
    expect(aviso).not.toHaveBeenCalled();
    ctx.state = "interrupted";
    vale = false;
    ctx.onstatechange?.(new Event("statechange"));
    expect(aviso).not.toHaveBeenCalled();
    vale = true;
    ctx.onstatechange?.(new Event("statechange"));
    expect(aviso).toHaveBeenCalledOnce();
  });
});
