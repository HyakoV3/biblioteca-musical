import { describe, expect, it } from "vitest";
// @ts-expect-error o projeto não instala @types/node (mesma solução do estilos.test.ts)
import { readFileSync } from "node:fs";
import { pt } from "../src/lib/i18n/pt";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";

// I-43: as explicações do Gravador (Reduzir ruído) e do Afinador (temporizador, som real) ficam atrás do ⓘ (BotaoInfo),
// e o texto só existe na página enquanto o ⓘ está aberto (o aria-controls aponta para ele).
const ler = (c: string): string => readFileSync(new URL(`../src/lib/${c}`, import.meta.url), "utf8");

describe("BotaoInfo (I-43)", () => {
  const botao = ler("BotaoInfo.svelte");

  it("alterna aria-expanded e só põe aria-controls com o texto aberto", () => {
    expect(botao).toContain("aria-expanded={aberto}");
    expect(botao).toContain("aria-controls={aberto ? controla : undefined}");
    expect(botao).toContain("aria-label={rotulo}");
    expect(botao).toContain("onclick={() => (aberto = !aberto)}");
  });

  it("o Gravador e o Afinador usam o botão, com o id do texto igual ao de aria-controls", () => {
    const ruido = ler("RuidoGravador.svelte");
    expect(ruido).toContain('controla="ruido-info"');
    expect(ruido).toMatch(/{#if info}\s*<div id="ruido-info"/);
    const afinador = ler("Afinador.svelte");
    expect(afinador).toContain('controla="temporizador-vale"');
    expect(afinador).toMatch(/{#if infoTemporizador}<p [^>]*id="temporizador-vale"/);
    expect(afinador).toContain('controla="som-real"');
    expect(afinador).toMatch(/{#if infoSomReal}<p [^>]*id="som-real"/);
  });

  it("o rótulo do ⓘ e o título da linha do som real existem nas três línguas", () => {
    for (const l of [pt, en, es]) {
      expect(l["ajustes.explicacao"]).toContain("{secao}");
      expect(l["afinador.som_real_rotulo"]).toBeTruthy();
    }
  });
});
