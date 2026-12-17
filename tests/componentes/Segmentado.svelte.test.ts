// @vitest-environment jsdom
// Segmentado (a escolha única de pílula): protege o contrato que as telas de Ajustes e o "Só a minha voz" assumem. Os botões são rádios de verdade com o MESMO `name`
// (setas e leitor de tela funcionam como grupo); o marcado vem de `valor` (controlado: o componente não guarda estado próprio); `aoEscolher` leva o valor da opção
// tocada; e o nome acessível (`aria-label`) CONTÉM o texto visível (A11Y-003), com o `aria` só acrescentando.
import { afterEach, describe, expect, it, vi } from "vitest";
import Segmentado from "../../src/lib/Segmentado.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

afterEach(desmontarTudo);

const opcoes = [
  { valor: "a", rotulo: "16 kHz", aria: "Levíssimo" },
  { valor: "b", rotulo: "24 kHz", aria: "Leve" },
  { valor: "c", rotulo: "Aparelho" },
];
const radios = (raiz: HTMLElement) => [...raiz.querySelectorAll<HTMLInputElement>("input[type=radio]")];

describe("Segmentado", () => {
  it("marca só a opção de `valor`, num grupo de rádio com um nome só", () => {
    const raiz = montar(Segmentado, { nome: "nivel", valor: "b", opcoes, aoEscolher: () => {} });
    expect(radios(raiz).map((r) => r.checked)).toEqual([false, true, false]);
    expect(new Set(radios(raiz).map((r) => r.name))).toEqual(new Set(["nivel"]));
    expect(raiz.querySelector("label.ativo")?.textContent).toContain("24 kHz");
  });

  it("o aria-label contém o texto visível e o aria acrescenta; sem aria, vale o texto visível", () => {
    const raiz = montar(Segmentado, { nome: "nivel", valor: "a", opcoes, aoEscolher: () => {} });
    expect(radios(raiz).map((r) => r.getAttribute("aria-label"))).toEqual(["16 kHz, Levíssimo", "24 kHz, Leve", null]);
  });

  it("tocar numa opção chama aoEscolher com o valor dela, e quem controla é o `valor` (sem ele mudar, a marca fica)", () => {
    const aoEscolher = vi.fn();
    const raiz = montar(Segmentado, { nome: "nivel", valor: "a", opcoes, aoEscolher });
    clicar(radios(raiz)[2]);
    expect(aoEscolher).toHaveBeenCalledExactlyOnceWith("c");
    // O pai não atualizou `valor`: a marca da opção antiga continua valendo na tela (a que o pai controla).
    expect(raiz.querySelector("label.ativo")?.textContent).toContain("16 kHz");
  });
});
