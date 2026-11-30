import { describe, expect, it } from "vitest";
import { destinoDaTroca, FOLGA_DESCER, FOLGA_SUBIR, JANELA_ROLAGEM_DO_APP, marcarRolagemDoApp, rolagemDoApp, rotaDaTroca, TOPO_SEMPRE_VISIVEL, visivelAoRolar } from "../src/lib/trocaRapida";

describe("botão de troca rápida (I-49): destino", () => {
  it("reconhece a tela pelo caminho", () => {
    expect(rotaDaTroca("/")).toBe("inicio");
    expect(rotaDaTroca("/hino/12")).toBe("hino");
    expect(rotaDaTroca("/hino/12/")).toBe("hino");
    expect(rotaDaTroca("/ajustes")).toBe("outra");
    expect(rotaDaTroca("/hino")).toBe("outra");
  });

  it("no hino leva sempre ao Gravador", () => {
    expect(destinoDaTroca("hino", "ouvir", false)).toBe("gravador");
    expect(destinoDaTroca("hino", "gravador", true)).toBe("gravador");
  });

  it("na aba Metrônomo leva ao Gravador, haja ou não hino lembrado", () => {
    expect(destinoDaTroca("inicio", "metronomo", false)).toBe("gravador");
    expect(destinoDaTroca("inicio", "metronomo", true)).toBe("gravador");
  });

  it("na tela inicial, fora do Metrônomo, só aparece na aba Gravador e com hino lembrado presente no hinário", () => {
    expect(destinoDaTroca("inicio", "gravador", true)).toBe("hino");
    expect(destinoDaTroca("inicio", "gravador", false)).toBeNull();
    expect(destinoDaTroca("inicio", "hinos", true)).toBeNull();
    expect(destinoDaTroca("inicio", "afinador", true)).toBeNull();
  });

  it("nas outras telas não aparece", () => {
    expect(destinoDaTroca("outra", "gravador", true)).toBeNull();
  });
});

describe("botão de troca rápida (I-49): mostrar e esconder ao rolar", () => {
  const base = TOPO_SEMPRE_VISIVEL + 500;
  it("descendo esconde; subindo mostra", () => {
    expect(visivelAoRolar(true, base + FOLGA_DESCER, base)).toBe(false);
    expect(visivelAoRolar(false, base - FOLGA_SUBIR, base)).toBe(true);
  });

  it("movimento pequeno mantém o estado (sem piscar)", () => {
    expect(visivelAoRolar(true, base + 1, base)).toBe(true);
    expect(visivelAoRolar(false, base + 1, base)).toBe(false);
    expect(visivelAoRolar(false, base - 1, base)).toBe(false);
  });

  it("no topo fica sempre visível, mesmo descendo", () => {
    expect(visivelAoRolar(false, 0, 0)).toBe(true);
    expect(visivelAoRolar(false, TOPO_SEMPRE_VISIVEL, TOPO_SEMPRE_VISIVEL - 100)).toBe(true);
  });
});

describe("botão de troca rápida (I-49): rolagem feita pelo app", () => {
  it("dentro da janela depois de o app rolar, o evento é ignorado; passada a janela, volta a valer", () => {
    marcarRolagemDoApp(1000);
    expect(rolagemDoApp(1000 + JANELA_ROLAGEM_DO_APP - 1)).toBe(true);
    expect(rolagemDoApp(1000 + JANELA_ROLAGEM_DO_APP)).toBe(false);
  });
});
