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

  it("6/8: 2 cliques a 1,5 batida um do outro e o hino entra 3 batidas depois", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { contagem: 2, contagemPasso: 1.5 });
    const cliques = reg.osc.slice(0, 2).map((o) => o.t0 as number);
    expect(cliques[1] - cliques[0]).toBeCloseTo(0.75, 9);
    expect(interno(s).inicio).toBeCloseTo(0.1 + 3 * 0.5, 9);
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

describe("Sintetizador: voz de cliques durante o hino (I-68, etapa 2)", () => {
  const cliqueVoz = { nome: "clique", clique: true as const, notas: [[0, 0.01, 1], [1, 0.01, 0], [2, 0.01, 0]] as [number, number, number][] };

  it("agenda um clique por nota, no relógio do hino: o forte mais agudo, cada batida a 0,5 s a 120 bpm", async () => {
    const s = new Sintetizador();
    await s.tocar([...vozes, cliqueVoz], op(120));
    const osc = reg.osc as unknown as { t0: number; frequency: { value: number } }[];
    const cliques = osc.filter((o) => o.frequency.value === 1600 || o.frequency.value === 1000);
    expect(cliques.map((o) => o.frequency.value)).toEqual([1600, 1000, 1000]);
    expect(cliques.map((o) => o.t0)).toEqual([expect.closeTo(0.1, 9), expect.closeTo(0.6, 9), expect.closeTo(1.1, 9)]);
  });

  it("buscar no meio (a partir da batida 1) só agenda os cliques dali em diante", async () => {
    const s = new Sintetizador();
    await s.tocar([...vozes, cliqueVoz], op(120), { aPartirDe: 1 });
    const osc = reg.osc as unknown as { frequency: { value: number } }[];
    expect(osc.filter((o) => o.frequency.value === 1000)).toHaveLength(2);
    expect(osc.filter((o) => o.frequency.value === 1600)).toHaveLength(0);
  });

  it("Parar cala os cliques junto", async () => {
    const s = new Sintetizador();
    await s.tocar([...vozes, cliqueVoz], op(120));
    s.parar();
    expect(interno(s).fontes).toEqual([]);
  });
});
