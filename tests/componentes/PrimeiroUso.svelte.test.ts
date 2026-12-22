// @vitest-environment jsdom
// PrimeiroUso, passos do tom e da voz: texto curto e a explicação completa só ao tocar no ⓘ (aria-expanded), sem repetir o texto longo na tela.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clicar, desmontarTudo, montar } from "./apoio";

vi.mock("../../src/lib/biblioteca.svelte", () => ({ biblioteca: { pacote: { exemplo: true } } }));
vi.mock("../../src/lib/hinario/hinario.svelte", () => ({ hinario: { disponivel: true, andamento: { fase: "ocioso" } } }));
vi.mock("../../src/lib/partituras/partituras.svelte", () => ({ partituras: { ocupado: false, de: () => undefined } }));
vi.mock("../../src/lib/instalando.svelte", () => ({ instalando: { ocupado: false } }));
vi.mock("../../src/lib/reproducao.svelte", () => ({ reproducao: { reaplicarPadraoDeVoz: () => {} } }));

import PrimeiroUso from "../../src/lib/PrimeiroUso.svelte";
import { i18n } from "../../src/lib/i18n/index.svelte";

beforeEach(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); };
  localStorage.clear();
});
afterEach(desmontarTudo);

const info = (c: HTMLElement) => c.querySelector<HTMLButtonElement>("button.info")!;

const abrirTexto = (c: HTMLElement, chave: "tom_ajuda" | "voz_ajuda") => {
  clicar(info(c));
  return c.textContent!.includes(i18n.t(`primeirouso.${chave}`));
};

describe("PrimeiroUso: texto curto e ⓘ", () => {
  it("no passo do tom, só o texto curto aparece e o ⓘ nomeia o texto curto", () => {
    const c = montar(PrimeiroUso);
    expect(c.textContent).toContain(i18n.t("primeirouso.tom_curto"));
    expect(c.textContent).not.toContain(i18n.t("primeirouso.tom_ajuda"));
    expect(info(c).getAttribute("aria-expanded")).toBe("false");
    expect(info(c).getAttribute("aria-label")).toContain(i18n.t("primeirouso.tom_curto"));
  });

  it("o ⓘ mostra e esconde o texto completo", () => {
    const c = montar(PrimeiroUso);
    expect(abrirTexto(c, "tom_ajuda")).toBe(true);
    expect(info(c).getAttribute("aria-expanded")).toBe("true");
    expect(abrirTexto(c, "tom_ajuda")).toBe(false);
  });

  it("no passo da voz, o mesmo, e o ⓘ volta fechado ao trocar de passo", async () => {
    const c = montar(PrimeiroUso);
    clicar(info(c));
    clicar(c.querySelector<HTMLButtonElement>("#primeiro-uso-continuar")!);
    await Promise.resolve();
    expect(c.textContent).toContain(i18n.t("primeirouso.voz_curto"));
    expect(info(c).getAttribute("aria-expanded")).toBe("false");
    expect(abrirTexto(c, "voz_ajuda")).toBe(true);
  });
});
