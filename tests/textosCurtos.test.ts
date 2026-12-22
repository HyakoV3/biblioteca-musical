import { describe, expect, it } from "vitest";
import { pt } from "../src/lib/i18n/pt";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";

// Guarda da "uma linha" (LinhaComInfo): toda chave com sufixo `_curto` (a frase que fica visível ao lado do ⓘ) tem no máximo 40 caracteres em pt, en e es.
// A frase é reescrita por idioma (não traduzida literalmente) e leva o essencial no começo; `app.nome_curto` é o nome do app, não uma frase de ajuda.
const LIMITE = 40;
const FORA = new Set(["app.nome_curto"]);
// As frases do assistente de primeiro uso ficam ao lado do ⓘ numa janela de 22,5 rem (medido no Chrome: 33 caracteres já estouram com a letra um pouco maior), então o limite é menor.
const LIMITE_ASSISTENTE = 30;
const limiteDe = (chave: string) => (chave.startsWith("primeirouso.") ? LIMITE_ASSISTENTE : LIMITE);

describe("textos curtos (`_curto`) cabem em uma linha", () => {
  const dicionarios = { pt, en, es } as Record<string, Record<string, string>>;
  for (const [idioma, dic] of Object.entries(dicionarios)) {
    it(`${idioma}: no máximo ${LIMITE} caracteres (${LIMITE_ASSISTENTE} no assistente)`, () => {
      const longas = Object.entries(dic).filter(([k, v]) => k.endsWith("_curto") && !FORA.has(k) && v.length > limiteDe(k)).map(([k, v]) => `${k} (${v.length})`);
      expect(longas).toEqual([]);
    });
  }
});
