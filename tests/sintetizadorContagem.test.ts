import { describe, expect, it } from "vitest";
import { Sintetizador } from "../src/lib/sintetizador";
import { interno, op, reg, vozes } from "./apoio-sintetizador";

// I-68: a contagem de entrada. O oscilador do clique é criado antes dos das notas.
describe("Sintetizador: contagem de entrada (I-68)", () => {
  it("sem contagem, o hino entra no atraso inicial e não cria cliques", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120));
    const primeiraNota = reg.osc[0].t0 as number;
    expect(primeiraNota).toBeCloseTo(0.1, 9);
    expect(interno(s).inicio).toBeCloseTo(0.1, 9);
  });

  it("com 4 cliques a 120 bpm, o hino entra 2 s depois e os cliques caem uma batida (0,5 s) um do outro", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: 4 });
    const cliques = reg.osc.slice(0, 4).map((o) => o.t0 as number);
    expect(cliques[0]).toBeCloseTo(0.1, 9);
    expect(cliques.map((t, i) => (i ? t - cliques[i - 1] : 0.5))).toEqual([0.5, 0.5, 0.5, 0.5].map((v) => expect.closeTo(v, 9)));
    expect(interno(s).inicio).toBeCloseTo(0.1 + 4 * 0.5, 9);
    expect(reg.osc[4].t0 as number).toBeCloseTo(2.1, 9); // a primeira nota, logo depois do último clique + 1 batida
  });

  it("durante a contagem o tempo decorrido fica em 0 e depois anda", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: 4 });
    reg.ctxs[0].currentTime = 1; // no meio da contagem
    expect(s.decorrido()).toBe(0);
    reg.ctxs[0].currentTime = 3.1; // 1 s depois do início do hino (2,1 s)
    expect(s.decorrido()).toBeCloseTo(1, 9);
  });

  it("os cliques entram em `fontes`: Parar os cala junto", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: 3 });
    const antes = interno(s).fontes.length;
    expect(antes).toBeGreaterThanOrEqual(3);
    s.parar();
    expect(interno(s).fontes).toEqual([]);
  });

  it("contagem negativa ou fracionária é tratada (nunca antes do atraso inicial)", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: -2 });
    expect(interno(s).inicio).toBeCloseTo(0.1, 9);
  });

  it("o timbre não depende de quantos cliques há: só o 1º de uma contagem inteira é forte (6 cliques não viram compasso composto)", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: 6 });
    const hz = reg.osc.slice(0, 6).map((o) => (o as unknown as { frequency: { value: number } }).frequency.value);
    expect(hz[0]).toBe(1600);
    expect(hz.slice(1)).toEqual([1000, 1000, 1000, 1000, 1000]);
  });

  it("na contagem parcial (anacruse) nenhum clique soa forte", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: 3, contagemParcial: true });
    const hz = reg.osc.slice(0, 3).map((o) => (o as unknown as { frequency: { value: number } }).frequency.value);
    expect(hz).toEqual([1000, 1000, 1000]);
  });
});
