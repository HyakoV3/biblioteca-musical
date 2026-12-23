// @vitest-environment jsdom
// ColecaoDaLista (o cabeçalho de cada coleção da lista de hinos): botão com `aria-expanded` e `aria-controls` SEMPRE apontando para o painel, que só monta o conteúdo aberto.
import { createRawSnippet } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import ColecaoDaLista from "../../src/lib/ColecaoDaLista.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

afterEach(desmontarTudo);
const filho = createRawSnippet(() => ({ render: () => `<ul><li>um hino</li></ul>` }));
const props = (aberta: boolean, aoAlternar = (_: boolean) => {}) => ({ id: "natal", nome: "Natal", contagem: "3 hinos", aberta, aoAlternar, children: filho });

describe("ColecaoDaLista", () => {
  it("fechada: botão com o nome e a contagem, aria-expanded=false, painel oculto e vazio, mas com o id que o aria-controls aponta", () => {
    const r = montar(ColecaoDaLista, props(false));
    const b = r.querySelector("h2 > button")!;
    expect(b.textContent).toContain("Natal");
    expect(b.textContent).toContain("3 hinos");
    expect(b.getAttribute("aria-expanded")).toBe("false");
    const painel = r.querySelector(`#${b.getAttribute("aria-controls")}`)!;
    expect(painel).not.toBeNull();
    expect(painel.hasAttribute("hidden")).toBe(true);
    expect(painel.querySelector("li")).toBeNull();
  });

  it("aberta: aria-expanded=true e o conteúdo montado no painel visível", () => {
    const r = montar(ColecaoDaLista, props(true));
    const b = r.querySelector("button")!;
    expect(b.getAttribute("aria-expanded")).toBe("true");
    const painel = r.querySelector(`#${b.getAttribute("aria-controls")}`)!;
    expect(painel.hasAttribute("hidden")).toBe(false);
    expect(painel.querySelector("li")?.textContent).toBe("um hino");
    expect(painel.getAttribute("aria-labelledby")).toBe(b.id);
  });

  it("o clique pede o estado contrário a quem usa; o estado é de quem usa", () => {
    const pedidos: boolean[] = [];
    const r = montar(ColecaoDaLista, props(false, (a) => pedidos.push(a)));
    clicar(r.querySelector("button")!);
    expect(pedidos).toEqual([true]);
    expect(r.querySelector("button")!.getAttribute("aria-expanded")).toBe("false");
  });
});
