// @vitest-environment jsdom
// BotaoInfo (o ⓘ que mostra e esconde uma explicação): protege a acessibilidade do botão. `aria-expanded` sempre acompanha o estado, e `aria-controls` só existe
// ENQUANTO o texto existe (apontar para um id ausente é erro para leitor de tela). O `aberto` é `$bindable`: o clique alterna e o pai enxerga a mudança.
import { afterEach, describe, expect, it } from "vitest";
import BotaoInfo from "../../src/lib/BotaoInfo.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

afterEach(desmontarTudo);

describe("BotaoInfo", () => {
  it("fechado: aria-expanded=false, sem aria-controls, com o nome acessível pedido", () => {
    const b = montar(BotaoInfo, { controla: "ajuda", rotulo: "Mostrar a explicação" }).querySelector("button")!;
    expect(b.getAttribute("aria-expanded")).toBe("false");
    expect(b.hasAttribute("aria-controls")).toBe(false);
    expect(b.getAttribute("aria-label")).toBe("Mostrar a explicação");
  });

  it("um clique abre (aria-expanded=true e aria-controls no id do texto); outro fecha e tira o aria-controls", () => {
    const b = montar(BotaoInfo, { controla: "ajuda", rotulo: "x" }).querySelector("button")!;
    clicar(b);
    expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(b.getAttribute("aria-controls")).toBe("ajuda");
    clicar(b);
    expect(b.getAttribute("aria-expanded")).toBe("false");
    expect(b.hasAttribute("aria-controls")).toBe(false);
  });

  it("começa aberto quando `aberto` vem verdadeiro", () => {
    const b = montar(BotaoInfo, { controla: "ajuda", rotulo: "x", aberto: true }).querySelector("button")!;
    expect(b.getAttribute("aria-expanded")).toBe("true");
  });
});
