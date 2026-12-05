import { describe, expect, it, vi } from "vitest";

// Idiomas sob demanda (LEVE-05a): o português vem junto do código e é a reserva; o dicionário do idioma escolhido é baixado antes de montar a tela.
async function modulo(salvo: string | null, sistema = "pt-BR") {
  vi.resetModules();
  const guardado = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: () => salvo, setItem: (k: string, v: string) => void guardado.set(k, v) });
  vi.stubGlobal("navigator", { language: sistema });
  return { ...(await import("../src/lib/i18n/index.svelte")), guardado };
}

describe("carga do idioma", () => {
  it("o português não precisa de carga", async () => {
    const { i18n } = await modulo("pt");
    expect(i18n.t("ajustes.conteudo")).toBe("Conteúdo");
  });

  it("idioma salvo que não é português: até o dicionário chegar o texto cai no português; depois, no idioma certo", async () => {
    const { i18n, prepararIdioma } = await modulo("en");
    expect(i18n.idioma).toBe("en");
    const pt = i18n.t("ajustes.conteudo");
    expect(pt).toBe("Conteúdo");
    await prepararIdioma();
    expect(i18n.t("ajustes.conteudo")).not.toBe(pt);
  });

  it("trocar o idioma só vale depois de o dicionário carregar (a tela não passa pelo português no meio)", async () => {
    const { i18n, carregarIdioma, guardado } = await modulo("pt");
    i18n.idioma = "es";
    expect(i18n.idioma).toBe("pt"); // o dicionário ainda vem a caminho
    expect(guardado.has("idioma")).toBe(false);
    await carregarIdioma("es");
    await Promise.resolve();
    expect(i18n.idioma).toBe("es");
    expect(guardado.get("idioma")).toBe("es");
    expect(i18n.t("ajustes.conteudo")).not.toBe("Conteúdo");
  });

  it("duas cargas do mesmo idioma ao mesmo tempo baixam uma vez", async () => {
    const { carregarIdioma } = await modulo("pt");
    const a = carregarIdioma("en");
    const b = carregarIdioma("en");
    expect(a).toBe(b);
    await a;
  });

  it("se o dicionário não carregar, o app segue no português (nenhuma exceção)", async () => {
    vi.resetModules();
    vi.doMock("../src/lib/i18n/es", () => {
      throw new Error("sem rede");
    });
    vi.stubGlobal("localStorage", { getItem: () => "es", setItem: () => {} });
    vi.stubGlobal("navigator", { language: "es-AR" });
    const { i18n, prepararIdioma } = await import("../src/lib/i18n/index.svelte");
    await expect(prepararIdioma()).resolves.toBeUndefined();
    expect(i18n.t("ajustes.conteudo")).toBe("Conteúdo");
    vi.doUnmock("../src/lib/i18n/es");
  });
});
