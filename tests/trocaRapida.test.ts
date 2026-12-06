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
    expect(destinoDaTroca("hino", { aba: "ouvir", hinoLembradoExiste: false })).toBe("gravador");
    expect(destinoDaTroca("hino", { aba: "gravador", hinoLembradoExiste: true })).toBe("gravador");
  });

  it("na aba Metrônomo leva ao Gravador, haja ou não hino lembrado", () => {
    expect(destinoDaTroca("inicio", { aba: "metronomo", hinoLembradoExiste: false })).toBe("gravador");
    expect(destinoDaTroca("inicio", { aba: "metronomo", hinoLembradoExiste: true })).toBe("gravador");
  });

  it("na tela inicial, fora do Metrônomo, só aparece na aba Gravador e com hino lembrado presente no hinário", () => {
    expect(destinoDaTroca("inicio", { aba: "gravador", hinoLembradoExiste: true })).toBe("hino");
    expect(destinoDaTroca("inicio", { aba: "gravador", hinoLembradoExiste: false })).toBeNull();
    expect(destinoDaTroca("inicio", { aba: "hinos", hinoLembradoExiste: true })).toBeNull();
    expect(destinoDaTroca("inicio", { aba: "afinador", hinoLembradoExiste: true })).toBeNull();
  });

  it("nas outras telas não aparece", () => {
    expect(destinoDaTroca("outra", { aba: "gravador", hinoLembradoExiste: true })).toBeNull();
  });
});

describe("botão de troca rápida (I-49): mostrar e esconder ao rolar", () => {
  const base = TOPO_SEMPRE_VISIVEL + 500;
  it("descendo esconde; subindo mostra", () => {
    expect(visivelAoRolar(true, { atual: base + FOLGA_DESCER, anterior: base })).toBe(false);
    expect(visivelAoRolar(false, { atual: base - FOLGA_SUBIR, anterior: base })).toBe(true);
  });

  it("movimento pequeno mantém o estado (sem piscar)", () => {
    expect(visivelAoRolar(true, { atual: base + 1, anterior: base })).toBe(true);
    expect(visivelAoRolar(false, { atual: base + 1, anterior: base })).toBe(false);
    expect(visivelAoRolar(false, { atual: base - 1, anterior: base })).toBe(false);
  });

  it("no topo fica sempre visível, mesmo descendo", () => {
    expect(visivelAoRolar(false, { atual: 0, anterior: 0 })).toBe(true);
    expect(visivelAoRolar(false, { atual: TOPO_SEMPRE_VISIVEL, anterior: TOPO_SEMPRE_VISIVEL - 100 })).toBe(true);
  });
});

describe("botão de troca rápida (I-49): rolagem feita pelo app", () => {
  it("dentro da janela depois de o app rolar, o evento é ignorado; passada a janela, volta a valer", () => {
    marcarRolagemDoApp(1000);
    expect(rolagemDoApp(1000 + JANELA_ROLAGEM_DO_APP - 1)).toBe(true);
    expect(rolagemDoApp(1000 + JANELA_ROLAGEM_DO_APP)).toBe(false);
  });
});
