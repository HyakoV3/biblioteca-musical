// "Só a minha voz": as regras do seletor Destacar | Desligado | Omitir (o botão marcado é o estado, e Desligado lembra a voz para ser desfeito).
import { describe, expect, it } from "vitest";
import { aposEscolherVoz, aposOpcao, inicialDaVoz, memoriaInicial, opcaoMarcada, pedeVoz, soloMudou, vozLembrada, type EstadoSolo } from "../src/lib/soloSeletor";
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

  it("o modo preparado vale na voz escolhida na modal; sem preparo, vale o último modo", () => {
    const preparado = aposOpcao(estado(null), "sem");
    const t = aposEscolherVoz(preparado, 3);
    expect(t.solo).toEqual({ voz: 3, modo: "sem" });
    expect(t.memoria).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 3 });
    // escolher de novo a mesma voz NÃO a desmarca
    expect(aposEscolherVoz(t, 3).solo).toEqual({ voz: 3, modo: "sem" });
    // Desligado lembra a voz e o último modo; Destacar volta a ela
    const d = aposOpcao(t, "desligado");
    expect(d.memoria).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 3 });
    expect(aposOpcao(d, "frente").solo).toEqual({ voz: 3, modo: "frente" });
    // escolher outra voz em Desligado usa o último modo
    expect(aposEscolherVoz(d, 0).solo).toEqual({ voz: 0, modo: "sem" });
  });

  it("trocar de voz com uma já escolhida a substitui, no modo dela, e lembra a nova", () => {
    const e = aposEscolherVoz(estado({ voz: 2, modo: "sem" }), 0);
    expect(e.solo).toEqual({ voz: 0, modo: "sem" });
    expect(e.memoria.ultimaVoz).toBe(0);
  });

  it("pedeVoz: Destacar e Omitir sem voz escolhida nem lembrada abrem a modal; Desligado e os com voz, não", () => {
    expect(pedeVoz(estado(null), "frente")).toBe(true);
    expect(pedeVoz(estado(null), "sem")).toBe(true);
    expect(pedeVoz(estado(null), "desligado")).toBe(false);
    expect(pedeVoz(estado(tenor), "sem")).toBe(false);
    expect(pedeVoz(aposOpcao(estado(tenor), "desligado"), "frente")).toBe(false);
  });

  it("vozLembrada: a escolhida ou, em Desligado, a última; nula se nunca houve", () => {
    expect(vozLembrada(estado(null))).toBeNull();
    expect(vozLembrada(estado(tenor))).toBe(2);
    expect(vozLembrada(aposOpcao(estado(tenor), "desligado"))).toBe(2);
  });

  it("inicialDaVoz: a primeira letra do nome já traduzido, em maiúscula", () => {
    expect(["Soprano", "Contralto", "Tenor", "Bajo", "alto"].map(inicialDaVoz)).toEqual(["S", "C", "T", "B", "A"]);
    expect(inicialDaVoz("")).toBe("");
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
