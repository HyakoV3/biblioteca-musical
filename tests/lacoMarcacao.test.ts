import { describe, expect, it } from "vitest";
import { MarcacaoDoLaco } from "../src/lib/lacoMarcacao.svelte";
import { ajustarTrecho } from "../src/lib/lacoMarcar";
import type { Laco } from "../src/lib/reproducaoLaco";

// I-16, parte 2: o botão de 3 estados ("Marcar início" → "Marcar fim" → "Desligar repetição") com um motor falso.
function montar(o: { definirOk?: boolean } = {}) {
  const motor = { trecho: null as Laco | null, agora: 2 as number | null, definidos: [] as Laco[], limpezas: 0 };
  const m = new MarcacaoDoLaco({
    trecho: () => motor.trecho,
    agora: () => motor.agora,
    ajustar: (a, b) => ajustarTrecho({ a, b }, () => null),
    definir: async (a, b) => {
      motor.definidos.push({ a, b });
      if (o.definirOk === false) return false;
      motor.trecho = { a, b };
      return true;
    },
    limpar: async () => {
      motor.limpezas++;
      motor.trecho = null;
    },
  });
  /** Aperta o botão com a música em `ponto` (segundos). */
  const apertarEm = async (ponto: number) => {
    motor.agora = ponto;
    await m.apertar();
  };
  /** Marca o início agora e o fim em `fim` (dois toques no botão). */
  const marcar = async (fim: number) => {
    await m.apertar();
    await apertarEm(fim);
  };
  return { m, motor, marcar, apertarEm };
}

describe("MarcacaoDoLaco: o botão de 3 estados", () => {
  it("marcar início, marcar fim (liga) e desligar", async () => {
    const { m, motor, apertarEm } = montar();
    expect(m.estado).toBe("inicio");
    await m.apertar();
    expect(m.estado).toBe("fim");
    expect(m.inicio).toBe(2);
    expect(m.aviso).toBe("inicio");
    await apertarEm(6);
    expect(motor.definidos).toEqual([{ a: 2, b: 6 }]);
    expect(m.estado).toBe("desligar");
    expect(m.inicio).toBeNull();
    expect(m.aviso).toBe("ligado");
    await m.apertar();
    expect(motor.limpezas).toBe(1);
    expect(m.estado).toBe("inicio");
    expect(m.aviso).toBe(""); // desligar à mão não avisa
  });

  it("fim antes do início (ou trecho curtíssimo) não liga, avisa e fica em 'Marcar fim' com o início guardado", async () => {
    const { m, motor, apertarEm } = montar();
    await apertarEm(5);
    await apertarEm(3);
    expect(motor.definidos).toEqual([]);
    expect(m.estado).toBe("fim");
    expect(m.inicio).toBe(5);
    expect(m.aviso).toBe("fim_antes");
    await apertarEm(5.1); // curtíssimo
    expect(m.aviso).toBe("fim_antes");
    await apertarEm(8); // agora sim
    expect(motor.definidos).toEqual([{ a: 5, b: 8 }]);
    expect(m.estado).toBe("desligar");
  });

  it("o motor recusou (som sendo reagendado): avisa e deixa tentar de novo", async () => {
    const { m, marcar } = montar({ definirOk: false });
    await marcar(6);
    expect(m.aviso).toBe("nao_ligou");
    expect(m.estado).toBe("fim");
  });

  it("sem nada tocando, o toque não marca", async () => {
    const { m, motor } = montar();
    motor.agora = null;
    await m.apertar();
    expect(m.estado).toBe("inicio");
  });

  it("o laço desligado por fora (busca fora do trecho) volta o botão a 'Marcar início'; esquecer limpa o início marcado", async () => {
    const { m, motor, marcar } = montar();
    await marcar(6);
    motor.trecho = null; // a busca desligou
    expect(m.estado).toBe("inicio");
    await m.apertar();
    expect(m.estado).toBe("fim");
    m.esquecer();
    expect(m.estado).toBe("inicio");
    expect(m.aviso).toBe("");
  });
});
