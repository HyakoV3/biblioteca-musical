import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { linhasDoEstado, textoDoEstado, type DadosDoEstado } from "../src/lib/estadoDoApp";
import { CHAVE_QUALIDADE_SOM } from "../src/lib/modoLeve";
import { escolherNivel, qualidadeSom, ressincronizar } from "../src/lib/qualidadeSom.svelte";

const guardado = new Map<string, string>();

beforeEach(() => {
  guardado.clear();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => void guardado.set(k, v),
  });
});
afterEach(() => vi.unstubAllGlobals());

const t = (c: string) => c;
const dados = (nivel: DadosDoEstado["nivel"]): DadosDoEstado => ({
  versao: "0.0.0", commit: "abc", hinario: null, hinarioDoApk: null, tons: [], extras: [], embutidas: false, sons: { instalados: 0, total: 0 }, nivel, idioma: "pt", erro: null,
});
// As linhas e o texto de "Copiar", montados do espelho reativo como o EstadoDoApp faz.
const ctx = { t: t as never, plural: (b: string) => b };
const linhaDoNivel = () => linhasDoEstado(ctx, dados(qualidadeSom.nivel)).find((l) => l.rotulo === "estado.qualidade_som")?.valor;

describe("qualidadeSom (espelho reativo do nível)", () => {
  // O Vitest roda em Node (Svelte de servidor: sem efeitos), então aqui se confere o que o EstadoDoApp lê: o espelho acompanha a escolha, e a linha e o texto copiado saem dele.
  it("escolher um nível atualiza o espelho, a linha 'Qualidade do som' e o texto copiado", () => {
    ressincronizar();
    expect(qualidadeSom.nivel).toBe("leve");
    expect(linhaDoNivel()).toBe("leve.nivel.leve");
    escolherNivel("medio");
    expect(qualidadeSom.nivel).toBe("medio");
    expect(guardado.get(CHAVE_QUALIDADE_SOM)).toContain("medio");
    expect(linhaDoNivel()).toBe("leve.nivel.medio");
    expect(textoDoEstado(t as never, linhasDoEstado(ctx, dados(qualidadeSom.nivel)))).toContain("leve.nivel.medio");
  });

  it("ressincronizar relê a preferência gravada por fora", () => {
    guardado.set(CHAVE_QUALIDADE_SOM, JSON.stringify({ nivel: "levissimo", dispensado: true }));
    ressincronizar();
    expect(qualidadeSom.nivel).toBe("levissimo");
  });
});
