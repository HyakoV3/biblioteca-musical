import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { criarRetomada } from "../src/lib/retomadaDoHino";

// requestAnimationFrame manual: guarda os quadros e os roda quando o teste manda.
let quadros: Map<number, () => void>;
let proximo: number;
const rodarQuadros = () => {
  const fila = [...quadros.values()];
  quadros.clear();
  fila.forEach((f) => f());
};
const vazio = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  quadros = new Map();
  proximo = 1;
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => {
    quadros.set(proximo, f);
    return proximo++;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => quadros.delete(id));
});
afterEach(() => vi.unstubAllGlobals());

/** Uma retomada nova, já armada (`lembrado`: há lugar lembrado; `daPartitura`: o lugar lembrado é a aba Partitura), com a rolagem espiada. */
const retomadaArmada = (lembrado: boolean, daPartitura: boolean) => {
  const rolar = vi.fn();
  const r = criarRetomada(rolar);
  r.armar(lembrado, daPartitura);
  return { rolar, r };
};

/** O fim de uma navegação: o quadro de rolagem é agendado e depois roda. */
const navegarERodar = async (r: ReturnType<typeof criarRetomada>) => {
  r.aoNavegar();
  await vazio();
  rodarQuadros();
};

/** O desenho da partitura chegou: o quadro de rolagem roda. */
const partituraChegouERodou = (r: ReturnType<typeof criarRetomada>) => {
  r.aoPartituraCarregada();
  rodarQuadros();
};

describe("rolagem de retomada do hino (I-49)", () => {
  it("rola uma vez ao fim da navegação; outra navegação com a página montada não rola de novo", async () => {
    const { rolar, r } = retomadaArmada(true, false);
    await navegarERodar(r);
    expect(rolar).toHaveBeenCalledTimes(1);
    await navegarERodar(r);
    expect(rolar).toHaveBeenCalledTimes(1);
  });

  it("sem lugar lembrado não rola", async () => {
    const { rolar, r } = retomadaArmada(false, false);
    await navegarERodar(r);
    expect(rolar).not.toHaveBeenCalled();
  });

  it("cancelar ao sair descarta a rolagem agendada", async () => {
    const { rolar, r } = retomadaArmada(true, false);
    r.aoNavegar();
    await vazio(); // o quadro já está agendado
    r.cancelar();
    rodarQuadros();
    expect(rolar).not.toHaveBeenCalled();
  });

  it("Partitura: reaplica a rolagem quando o desenho chega, uma vez", () => {
    const { rolar, r } = retomadaArmada(true, true);
    partituraChegouERodou(r);
    expect(rolar).toHaveBeenCalledTimes(1);
    partituraChegouERodou(r);
    expect(rolar).toHaveBeenCalledTimes(1);
  });

  it("Partitura: trocar de aba antes de o desenho chegar descarta a espera; fora da Partitura o desenho não rola nada", () => {
    const { rolar, r } = retomadaArmada(true, true);
    r.largarPartitura();
    r.aoPartituraCarregada();
    r.armar(true, false);
    partituraChegouERodou(r);
    expect(rolar).not.toHaveBeenCalled();
  });
});
