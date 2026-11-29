import { describe, expect, it } from "vitest";
import { descreverPartitura, nomeAcessivelDaOpcao } from "../src/lib/nomeAcessivel";

describe("nome acessível das opções do Segmentado", () => {
  it("sem aria, não há aria-label: vale o texto visível", () => {
    expect(nomeAcessivelDaOpcao({ rotulo: "4" })).toBeUndefined();
  });

  it("o aria acrescenta ao texto visível, em vez de trocá-lo", () => {
    expect(nomeAcessivelDaOpcao({ rotulo: "Desligado", aria: "até parar" })).toBe("Desligado, até parar");
    expect(nomeAcessivelDaOpcao({ rotulo: "C", aria: "Dó" })).toBe("C, Dó");
  });

  it("se o aria já começa pelo texto visível, não repete", () => {
    expect(nomeAcessivelDaOpcao({ rotulo: "10 s", aria: "10 segundos" })).toBe("10 segundos");
    expect(nomeAcessivelDaOpcao({ rotulo: "6", aria: "6/8, composto" })).toBe("6/8, composto");
  });

  it("ignora maiúsculas ao comparar", () => {
    expect(nomeAcessivelDaOpcao({ rotulo: "Dó", aria: "dó sustenido" })).toBe("dó sustenido");
  });
});

describe("descrição textual da partitura", () => {
  it("junta tom e andamento", () => {
    expect(descreverPartitura("Tom de Dó maior", 96)).toBe("Tom de Dó maior, 96 bpm");
  });
  it("aceita só um dos dois", () => {
    expect(descreverPartitura("Tom de Sol", null)).toBe("Tom de Sol");
    expect(descreverPartitura(null, 80)).toBe("80 bpm");
  });
  it("fica vazia sem nenhum", () => {
    expect(descreverPartitura(null, undefined)).toBe("");
  });
});
