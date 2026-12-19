import { afterEach, describe, expect, it, vi } from "vitest";

// Os globais falsos não podem vazar para os outros testes do arquivo, mesmo que uma asserção falhe.
afterEach(() => vi.unstubAllGlobals());

// O idioma salvo vem do localStorage, que qualquer coisa pode ter escrito: um nome que existe em `Object.prototype` ("toString", "constructor")
// não é um idioma, e o app tem de abrir no do sistema em vez de quebrar na primeira tradução.
async function idiomaCom(salvo: string | null, sistema = "pt-BR") {
  vi.resetModules();
  vi.stubGlobal("localStorage", { getItem: () => salvo, setItem: () => {} });
  vi.stubGlobal("navigator", { language: sistema });
  const { i18n } = await import("../src/lib/i18n/index.svelte");
  return i18n;
}

describe("idioma inicial", () => {
  it.each(["toString", "constructor", "__proto__", "hasOwnProperty"])("o salvo '%s' não é idioma: vale o do sistema", async (nome) => {
    const i18n = await idiomaCom(nome, "en-US");
    expect(i18n.idioma).toBe("en");
    expect(typeof i18n.t("ajustes.conteudo")).toBe("string");
  });

  it("um idioma salvo de verdade vale", async () => {
    expect((await idiomaCom("es")).idioma).toBe("es");
  });
});

describe("idioma do aparelho e Automático (I-71)", () => {
  it.each(["fr-FR", "de", "ja-JP", ""])("o aparelho em '%s' (não é pt, es nem en): o app abre em inglês", async (sistema) => {
    expect((await idiomaCom(null, sistema)).idioma).toBe("en");
  });

  it.each([
    ["pt-BR", "pt"],
    ["es-419", "es"],
    ["en-GB", "en"],
  ])("o aparelho em '%s' abre em '%s'", async (sistema, esperado) => {
    expect((await idiomaCom(null, sistema)).idioma).toBe(esperado);
  });

  it("sem escolha salva é automático; com escolha salva, não", async () => {
    expect((await idiomaCom(null, "en-US")).automatico).toBe(true);
    expect((await idiomaCom("es", "en-US")).automatico).toBe(false);
  });

  it("seguirAparelho apaga a escolha salva e volta ao idioma do aparelho", async () => {
    vi.resetModules();
    const guardado = new Map<string, string>([["idioma", "es"]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => guardado.get(k) ?? null,
      setItem: (k: string, v: string) => void guardado.set(k, v),
      removeItem: (k: string) => void guardado.delete(k),
    });
    vi.stubGlobal("navigator", { language: "pt-BR" });
    const { i18n, carregarIdioma } = await import("../src/lib/i18n/index.svelte");
    expect(i18n.idioma).toBe("es");
    expect(i18n.automatico).toBe(false);
    i18n.seguirAparelho();
    await carregarIdioma("pt");
    await Promise.resolve();
    expect(i18n.idioma).toBe("pt");
    expect(i18n.automatico).toBe(true);
    expect(guardado.has("idioma")).toBe(false);
    // escolher de novo grava de novo
    i18n.idioma = "en";
    await carregarIdioma("en");
    await Promise.resolve();
    expect(guardado.get("idioma")).toBe("en");
    expect(i18n.automatico).toBe(false);
  });
});
