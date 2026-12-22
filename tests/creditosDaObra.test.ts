// A atribuição por obra (`hino.creditos`): os campos que a obra traz, em ordem de leitura; sem créditos, nada.
import { describe, expect, it } from "vitest";
import { camposDaObra } from "../src/lib/creditosDaObra";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";
import { pt } from "../src/lib/i18n/pt";

describe("camposDaObra", () => {
  it("devolve só os campos preenchidos, na ordem letra, música, tradução, edição, licença", () => {
    const campos = camposDaObra({ licenca: "Domínio público", letra: " Autor Fictício ", edicao: "Edição de 1908", musica: "  ", risco: "alto" });
    expect(campos).toEqual([
      { rotulo: "creditos.obra_letra", texto: "Autor Fictício" },
      { rotulo: "creditos.obra_edicao", texto: "Edição de 1908" },
      { rotulo: "creditos.obra_licenca", texto: "Domínio público" },
    ]);
  });
  it("sem créditos, nada", () => {
    expect(camposDaObra(null)).toEqual([]);
    expect(camposDaObra(undefined)).toEqual([]);
    expect(camposDaObra({})).toEqual([]);
  });
  it("todo rótulo e todo risco têm texto em pt, en e es", () => {
    const chaves = ["creditos.obra_titulo", "creditos.obra_letra", "creditos.obra_musica", "creditos.obra_traducao", "creditos.obra_edicao", "creditos.obra_licenca", "creditos.obra_risco", "creditos.risco_baixo", "creditos.risco_medio", "creditos.risco_alto", "creditos.risco_alto_aviso"];
    for (const d of [pt, en, es]) for (const c of chaves) expect((d as Record<string, string>)[c], c).toMatch(/\S/);
  });
});
