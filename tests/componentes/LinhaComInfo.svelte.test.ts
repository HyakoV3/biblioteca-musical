// @vitest-environment jsdom
// LinhaComInfo (frase curta + ⓘ + texto completo ao tocar): o texto completo só existe com o ⓘ aberto, e o ⓘ aponta para ele (aria-expanded/aria-controls).
import { afterEach, describe, expect, it } from "vitest";
import LinhaComInfo from "../../src/lib/LinhaComInfo.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

afterEach(desmontarTudo);

const props = { curto: "Frase curta", completo: "O texto completo da explicação.", id: "ajuda-x" };

describe("LinhaComInfo", () => {
  it("fechada: só a frase curta, sem o texto completo e sem aria-controls", () => {
    const alvo = montar(LinhaComInfo, props);
    const b = alvo.querySelector("button")!;
    expect(alvo.querySelector(".curto")!.textContent).toBe("Frase curta");
    expect(alvo.querySelector(".curto")!.id).toBe("ajuda-x-curto");
    expect(alvo.querySelector("#ajuda-x")).toBeNull();
    expect(b.getAttribute("aria-expanded")).toBe("false");
    expect(b.hasAttribute("aria-controls")).toBe(false);
    expect(b.getAttribute("aria-label")).toContain("Frase curta");
  });

  it("um toque mostra o texto completo (id ligado ao aria-controls); outro esconde", () => {
    const alvo = montar(LinhaComInfo, props);
    const b = alvo.querySelector("button")!;
    clicar(b);
    expect(alvo.querySelector("#ajuda-x")!.textContent).toBe(props.completo);
    expect(b.getAttribute("aria-expanded")).toBe("true");
    expect(b.getAttribute("aria-controls")).toBe("ajuda-x");
    clicar(b);
    expect(alvo.querySelector("#ajuda-x")).toBeNull();
    expect(b.hasAttribute("aria-controls")).toBe(false);
  });
});
