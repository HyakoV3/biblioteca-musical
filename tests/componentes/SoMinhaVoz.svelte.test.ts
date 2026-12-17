// @vitest-environment jsdom
// SoMinhaVoz (I-67, o seletor Destacar | Desligado | Omitir do player): protege, no componente de verdade, o que as regras puras (`soloSeletor`) só garantem de lado. O botão
// MARCADO acompanha o estado do store `reproducao`; tocar numa voz liga o solo no modo marcado; "Desligado" volta ao conjunto e LEMBRA a voz, de modo que Omitir
// depois a retoma (o bug da I-67); e a frase de estado muda junto. Hino fictício, sem som (nada toca: só a configuração é gravada).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SoMinhaVoz from "../../src/lib/SoMinhaVoz.svelte";
import { reproducao } from "../../src/lib/reproducao.svelte";
import { hino } from "../apoio-reproducao";
import { clicar, desmontarTudo, montar } from "./apoio";

const guardado = new Map<string, string>();
beforeEach(() => {
  guardado.clear();
  vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v), removeItem: (k: string) => void guardado.delete(k) });
  reproducao.config(hino).solo = null;
});
afterEach(() => {
  desmontarTudo();
  vi.unstubAllGlobals();
});

const marcado = (raiz: HTMLElement) => raiz.querySelector<HTMLInputElement>("input[type=radio]:checked")!.closest("label")!.textContent!.trim();
const opcao = (raiz: HTMLElement, texto: string) => [...raiz.querySelectorAll<HTMLInputElement>("input[type=radio]")].find((r) => r.closest("label")!.textContent!.trim() === texto)!;
const voz = (raiz: HTMLElement, nome: string) => [...raiz.querySelectorAll<HTMLButtonElement>("button.voz")].find((b) => b.textContent!.trim() === nome)!;
const estado = (raiz: HTMLElement) => raiz.querySelector("[data-solo-status]")!.textContent;

describe("SoMinhaVoz", () => {
  it("começa em Desligado, com as duas vozes do hino como botões não pressionados", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    expect(marcado(raiz)).toBe("Desligado");
    expect([...raiz.querySelectorAll("button.voz")].map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "false"]);
  });

  it("Destacar e tocar numa voz liga o solo: o botão marcado, o store e a frase de estado acompanham", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    clicar(opcao(raiz, "Destacar"));
    clicar(voz(raiz, "Soprano"));
    expect(marcado(raiz)).toBe("Destacar");
    expect(reproducao.config(hino).solo).toEqual({ voz: 0, modo: "frente" });
    expect(voz(raiz, "Soprano").getAttribute("aria-pressed")).toBe("true");
    expect(estado(raiz)).toBe(raiz.querySelector(`#solo-estado-${hino.numero}`)!.textContent);
    expect(estado(raiz)).not.toBe("");
  });

  it("Desligado volta ao conjunto e lembra a voz: Omitir depois a retoma, no modo novo", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    clicar(opcao(raiz, "Destacar"));
    clicar(voz(raiz, "Baixo"));
    const comSolo = estado(raiz);
    clicar(opcao(raiz, "Desligado"));
    expect(marcado(raiz)).toBe("Desligado");
    expect(reproducao.config(hino).solo).toBeNull();
    expect(estado(raiz)).not.toBe(comSolo);
    clicar(opcao(raiz, "Omitir"));
    expect(marcado(raiz)).toBe("Omitir");
    expect(reproducao.config(hino).solo).toEqual({ voz: 1, modo: "sem" });
  });
});
