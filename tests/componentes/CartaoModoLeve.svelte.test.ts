// @vitest-environment jsdom
// CartaoModoLeve (cartão "Qualidade do som" de Ajustes, I-69): protege a reatividade que só um e2e provava. Escolher um nível troca, na hora, o NOME na linha de cima,
// o RESUMO do cartão e o botão marcado, e grava a escolha (que o EstadoDoApp lê pelo espelho `qualidadeSom`). A descrição e a ajuda ficam atrás do ⓘ, que as mostra e esconde.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CartaoModoLeve from "../../src/lib/CartaoModoLeve.svelte";
import { CHAVE_QUALIDADE_SOM } from "../../src/lib/modoLeve";
import { qualidadeSom } from "../../src/lib/qualidadeSom.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

const guardado = new Map<string, string>();
beforeEach(() => {
  guardado.clear();
  vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v) });
});
afterEach(() => {
  desmontarTudo();
  vi.unstubAllGlobals();
});

const montarCartao = () => montar(CartaoModoLeve, { aoAlternar: () => {} });
const rotuloDoGrupo = (raiz: HTMLElement) => raiz.querySelector(".rotulo-grupo")!.textContent;
const botao = (raiz: HTMLElement, nome: string) => raiz.querySelector<HTMLInputElement>(`input[aria-label="${nome}"]`)!;

describe("CartaoModoLeve", () => {
  it("começa no padrão (Leve): nome na linha de cima, botão marcado e resumo", () => {
    const raiz = montarCartao();
    expect(rotuloDoGrupo(raiz)).toBe("Qualidade do som do hino: Leve");
    expect(botao(raiz, "24 kHz, Leve").checked).toBe(true);
    expect(raiz.querySelector("#cartao-leve summary")!.textContent).toContain("Qualidade do som: Leve");
  });

  it("escolher um nível atualiza o nome, o resumo, o botão marcado, o espelho e a preferência gravada", () => {
    const raiz = montarCartao();
    clicar(botao(raiz, "32 kHz, Médio"));
    expect(rotuloDoGrupo(raiz)).toBe("Qualidade do som do hino: Médio");
    expect(raiz.querySelector("#cartao-leve summary")!.textContent).toContain("Qualidade do som: Médio");
    expect(botao(raiz, "32 kHz, Médio").checked).toBe(true);
    expect(botao(raiz, "24 kHz, Leve").checked).toBe(false);
    expect(qualidadeSom.nivel).toBe("medio");
    expect(guardado.get(CHAVE_QUALIDADE_SOM)).toContain("medio");
  });

  it("o ⓘ mostra e esconde a descrição e a ajuda (e a descrição acompanha o nível)", () => {
    const raiz = montarCartao();
    expect(raiz.querySelector("#leve-info")).toBeNull();
    const info = raiz.querySelector<HTMLButtonElement>("button.info")!;
    clicar(info);
    expect(raiz.querySelector("#leve-info")).not.toBeNull();
    expect(info.getAttribute("aria-controls")).toBe("leve-info");
    clicar(botao(raiz, "16 kHz, Levíssimo"));
    expect(raiz.querySelector("#leve-descricao")!.textContent).toMatch(/\S/);
    clicar(info);
    expect(raiz.querySelector("#leve-info")).toBeNull();
  });
});
