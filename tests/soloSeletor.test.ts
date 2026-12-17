// "Só a minha voz": as regras do seletor Destacar | Desligado | Omitir (o botão marcado é o estado, e Desligado lembra a voz para ser desfeito).
import { describe, expect, it } from "vitest";
import { aposOpcao, aposToqueNaVoz, memoriaInicial, opcaoMarcada, soloMudou, type EstadoSolo } from "../src/lib/soloSeletor";
import type { Solo } from "../src/lib/soloPorHino";

/** O estado de um cartão recém-aberto, com a escolha salva `solo` (ou nenhuma). */
const estado = (solo: Solo | null): EstadoSolo => ({ solo, memoria: memoriaInicial(solo) });

describe("o seletor Destacar | Desligado | Omitir lembra a voz", () => {
  const tenor: Solo = { voz: 2, modo: "frente" };

  it("começa em Desligado, sem voz lembrada, e com o modo de uma voz salva quando há", () => {
    expect(opcaoMarcada(estado(null))).toBe("desligado");
    expect(memoriaInicial(null)).toEqual({ ultimo: "frente", preparado: null, ultimaVoz: null });
    expect(opcaoMarcada(estado(tenor))).toBe("frente");
    expect(memoriaInicial({ voz: 1, modo: "sem" })).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 1 });
  });

  it("Desligado volta ao conjunto e LEMBRA a voz; Destacar ou Omitir depois voltam a ela, no modo tocado", () => {
    const desligado = aposOpcao(estado(tenor), "desligado");
    expect(desligado.solo).toBeNull();
    expect(desligado.memoria.ultimaVoz).toBe(2);
    expect(opcaoMarcada(desligado)).toBe("desligado");

    const omitido = aposOpcao(desligado, "sem");
    expect(omitido.solo).toEqual({ voz: 2, modo: "sem" });
    expect(opcaoMarcada(omitido)).toBe("sem");

    const religado = aposOpcao(aposOpcao(omitido, "desligado"), "frente");
    expect(religado.solo).toEqual({ voz: 2, modo: "frente" });
  });

  it("com uma voz escolhida, Destacar e Omitir só trocam o modo dela", () => {
    const e = aposOpcao(estado(tenor), "sem");
    expect(e.solo).toEqual({ voz: 2, modo: "sem" });
    expect(e.memoria).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 2 });
  });

  it("sem nenhuma voz lembrada, Destacar ou Omitir ficam preparados (marcados), sem mexer no som", () => {
    const e = aposOpcao(estado(null), "sem");
    expect(e.solo).toBeNull();
    expect(opcaoMarcada(e)).toBe("sem");
    // Desligado desfaz o preparo
    const d = aposOpcao(e, "desligado");
    expect(opcaoMarcada(d)).toBe("desligado");
  });

  it("o modo preparado vale na próxima voz tocada; sem preparo, vale o último modo", () => {
    const preparado = aposOpcao(estado(null), "sem");
    const t = aposToqueNaVoz(preparado, 3);
    expect(t.solo).toEqual({ voz: 3, modo: "sem" });
    expect(t.memoria).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 3 });
    // desmarca tocando de novo: Desligado, mas a voz fica lembrada e o último modo também
    const d = aposToqueNaVoz(t, 3);
    expect(d.solo).toBeNull();
    expect(d.memoria).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 3 });
    expect(opcaoMarcada(d)).toBe("desligado");
    // e Destacar volta a ela
    expect(aposOpcao(d, "frente").solo).toEqual({ voz: 3, modo: "frente" });
    // tocar noutra voz usa o último modo
    expect(aposToqueNaVoz(d, 0).solo).toEqual({ voz: 0, modo: "sem" });
  });

  it("trocar de voz com uma já escolhida a substitui e lembra a nova", () => {
    const e = aposToqueNaVoz(estado(tenor), 0);
    expect(e.solo).toEqual({ voz: 0, modo: "frente" });
    expect(e.memoria.ultimaVoz).toBe(0);
  });

  it("soloMudou: só é verdadeiro quando a voz ou o modo mudam (nulo e indefinido contam como 'sem atalho')", () => {
    expect(soloMudou(null, null)).toBe(false);
    expect(soloMudou(undefined, null)).toBe(false);
    expect(soloMudou(tenor, { voz: 2, modo: "frente" })).toBe(false);
    expect(soloMudou(tenor, { voz: 2, modo: "sem" })).toBe(true);
    expect(soloMudou(tenor, { voz: 0, modo: "frente" })).toBe(true);
    expect(soloMudou(tenor, null)).toBe(true);
    expect(soloMudou(null, tenor)).toBe(true);
  });

  it("os toques que só mexem na memória não mudam o atalho (Desligado sem voz, modo só preparado)", () => {
    const e = estado(null);
    expect(soloMudou(e.solo, aposOpcao(e, "desligado").solo)).toBe(false);
    expect(soloMudou(e.solo, aposOpcao(e, "sem").solo)).toBe(false);
    expect(soloMudou(tenor, aposOpcao(estado(tenor), "sem").solo)).toBe(true);
  });
});
