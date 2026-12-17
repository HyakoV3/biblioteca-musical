import { describe, expect, it } from "vitest";
import { NIVEIS } from "../src/lib/modoLeve";
import { carregarGravados, vozesComGravado } from "../src/lib/sintetizadorApoio";
import { op } from "./apoio-sintetizador";

describe("o limite de vozes com instrumento gravado", () => {
  const pedidos = ["real_orgao_tirantes", "real_orgao_tirantes", "real_orgao_tirantes", "real_orgao_tirantes"];
  it("sem limite (Alto), todas as vozes gravadas valem, inclusive as mudas", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4 })]).toEqual([0, 1, 2, 3]);
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, audivel: (i) => i !== 1 })]).toEqual([0, 1, 2, 3]);
  });
  it("cada nível limita as primeiras vozes que pedem um gravado", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: NIVEIS.leve.limite })]).toEqual([0, 1]);
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: NIVEIS.medio.limite })]).toEqual([0, 1, 2]);
    expect(vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: NIVEIS.levissimo.limite }).size).toBe(0);
  });
  it("vozes sintetizadas não gastam o limite", () => {
    const mistos = ["orgao", "real_orgao_tirantes", "orgao", "real_orgao_tirantes"];
    expect([...vozesComGravado({ instrumentos: mistos, quantas: 4, limite: 1 })]).toEqual([1]);
  });
  it("a voz vazia não gasta o limite: vale a próxima que tem notas", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: 2, comNotas: (i) => i !== 0 })]).toEqual([1, 2]);
  });
  it("a voz MUDA não gasta o limite: vale a próxima audível", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: 2, audivel: (i) => i !== 0 })]).toEqual([1, 2]);
  });
  it("com solo (só uma voz audível), só ela leva o gravado", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: 3, audivel: (i) => i === 2 })]).toEqual([2]);
  });
  it("limite 0 e instrumentos ausentes não quebram", () => {
    expect(vozesComGravado({ instrumentos: [], quantas: 3, limite: 0 }).size).toBe(0);
    expect(vozesComGravado({ instrumentos: [undefined], quantas: 1 }).size).toBe(0);
  });

  describe("em `carregarGravados`, pelo volume das vozes", () => {
    const quatro = ["S", "C", "T", "B"].map((nome) => ({ nome, notas: [[0, 4, 60]] as [number, number, number][] }));
    const carregadas = async (volumes: number[], limite?: number) => {
      const chamadas: number[] = [];
      const reais = { carregar: async ({ voz }: { voz: number }) => (chamadas.push(voz), { voz }) } as never;
      const opcoes = op(60, { instrumentos: pedidos as never, volumes });
      const ganhos = quatro.map(() => ({})) as GainNode[];
      await carregarGravados(reais, {} as AudioContext, { vozes: quatro, opcoes, ganhos, limite });
      return chamadas.sort();
    };
    it("volume 0 (muda, ou todas menos a minha voz) não ocupa vaga", async () => {
      expect(await carregadas([0, 1, 1, 1], 2)).toEqual([1, 2]);
      expect(await carregadas([0, 0, 1, 0], 2)).toEqual([2]); // "só a minha voz"
    });
    it("sem limite (Alto), as mudas também carregam", async () => {
      expect(await carregadas([0, 1, 0, 1])).toEqual([0, 1, 2, 3]);
    });
  });
});
