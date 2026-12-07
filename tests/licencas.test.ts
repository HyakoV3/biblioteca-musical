// @ts-expect-error o projeto não instala @types/node (mesma solução do autorizacao.test.ts)
import { readFileSync } from "node:fs";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";
import { describe, expect, it } from "vitest";
import { pt } from "../src/lib/i18n/pt";
import { CREDITOS, dominioPublico, semLicenca, textoDaLicenca } from "../src/lib/licencas";
import { TEXTO_APACHE_2, TEXTO_GENERALUSER, TEXTO_MIT, TEXTO_OFL } from "../src/lib/licencas-textos";

/** O texto da licença (o primeiro) do crédito `id`. */
const textoDoCredito = (id: string): string => textoDaLicenca(CREDITOS.find((c) => c.id === id)!.textos[0]);
const expectContem = (texto: string, trechos: string[]): void => {
  for (const trecho of trechos) expect(texto).toContain(trecho);
};

describe("créditos e licenças", () => {
  it("ids únicos e cada crédito tem nome, autoria, licença e ao menos um texto", () => {
    const ids = CREDITOS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CREDITOS) {
      expect(c.nome, c.id).not.toBe("");
      expect(c.autoria, c.id).not.toBe("");
      expect(c.licenca, c.id).not.toBe("");
      expect(c.textos.length, c.id).toBeGreaterThan(0);
      if (c.url) expect(c.url, c.id).toMatch(/^https:\/\//);
    }
  });

  it("todo crédito tem a descrição de uso traduzida", () => {
    for (const c of CREDITOS) expect(pt, c.id).toHaveProperty(`creditos.uso.${c.id}`);
  });

  it("cobre o que o app usa: banco dos sons gravados, biblioteca de áudio e ícones", () => {
    const ids = CREDITOS.map((c) => c.id);
    for (const esperado of ["eneias", "generaluser", "smplr", "icones", "leipzig"]) expect(ids).toContain(esperado);
  });

  it("o MIT leva a linha de direitos e o texto padrão; a Apache 2.0 vem inteira", () => {
    const mit = textoDoCredito("fflate");
    expectContem(mit, ["Arjun Barrett", "Permission is hereby granted, free of charge", "The above copyright notice and this permission notice shall be included", TEXTO_MIT]);
    expect(textoDoCredito("icones")).toBe(TEXTO_APACHE_2);
    expectContem(TEXTO_APACHE_2, ["Apache License", "Version 2.0, January 2004", "END OF TERMS AND CONDITIONS"]);
  });

  it("o GeneralUser GS mostra a licença do autor, sem alteração", () => {
    expect(textoDoCredito("generaluser")).toBe(TEXTO_GENERALUSER);
    expectContem(TEXTO_GENERALUSER, ["GeneralUser GS v2.0.3", "Please feel free to use it in your software projects"]);
  });

  it("a Leipzig (fonte da partitura) leva a linha de direitos, o nome reservado e a OFL 1.1 inteira", () => {
    const l = CREDITOS.find((c) => c.id === "leipzig")!;
    expectContem(textoDoCredito("leipzig"), ["Copyright (c) 2014", "Laurent Pugin", 'with Reserved Font Name "Leipzig"', TEXTO_OFL]);
    // a OFL em si, do começo ao fim
    expect(TEXTO_OFL.startsWith("SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007")).toBe(true);
    for (const parte of ["PREAMBLE", "DEFINITIONS", "PERMISSION & CONDITIONS", "TERMINATION", "DISCLAIMER"]) expect(TEXTO_OFL).toContain(parte);
    expect(TEXTO_OFL.endsWith("OTHER DEALINGS IN THE FONT SOFTWARE.")).toBe(true);
    expect(l.licenca).toContain("1.1");
  });

  it("o FluidR3 não aparece mais: nenhuma amostra dele está no app nem no pacote de sons", () => {
    const todos = JSON.stringify(CREDITOS).toLowerCase();
    expect(todos).not.toContain("fluidr3");
    expect(todos).not.toContain("gleitzman");
    expect(todos).not.toContain("midi-js-soundfonts");
    expect(todos).not.toContain("cc by");
  });

  it("o crédito do Enéias reconhece a autoria sem afirmar que há licença ou autorização", () => {
    const e = CREDITOS.find((c) => c.id === "eneias")!;
    expect(e.autoria).toBe("Enéias Ramos");
    expect(e.url).toBe("https://github.com/eneiasramos");
    expect(e.licenca).toBe("Todos os direitos reservados");
    const texto = textoDaLicenca(e.textos[0]);
    expect(texto).toContain("Enéias Ramos");
    expect(texto).toContain("não trazem licença");
    expect(texto.toLowerCase()).not.toContain("autorizad");
  });

  it("só o crédito sem licença usa os rótulos de 'direitos reservados', traduzidos nos três idiomas", () => {
    expect(CREDITOS.filter(semLicenca).map((c) => c.id)).toEqual(["eneias"]);
    expect(pt["creditos.reservado"]).toBe("Todos os direitos reservados");
    expect(pt["creditos.ver_direitos"]).not.toBe(pt["creditos.ver"]);
  });
});

describe("créditos do pacote de exemplo (I-46)", () => {
  const registro = readFileSync(new URL("../docs/licencas-de-terceiros.md", import.meta.url), "utf-8") as string;
  const exemplo = CREDITOS.filter((c) => c.paginas);

  it("os créditos do Mutopia e das letras existem, são de domínio público e só têm links https", () => {
    expect(exemplo.map((c) => c.id)).toEqual(["mutopia", "letras-exemplo"]);
    for (const c of exemplo) {
      expect(dominioPublico(c), c.id).toBe(true);
      expect(semLicenca(c), c.id).toBe(false);
      expect(c.paginas!.length, c.id).toBe(5);
      for (const p of c.paginas!) expect(p, c.id).toMatch(/^https:\/\//);
    }
  });

  it("cada página e cada digitador citados estão em docs/licencas-de-terceiros.md (a fonte)", () => {
    for (const c of exemplo) for (const p of c.paginas!) expect(registro, p).toContain(p);
    for (const nome of ["Steve Dunlop", "Peter Chubb"]) expect(registro).toContain(nome);
  });

  it("não atribui a harmonização a ninguém e diz que não é confirmada", () => {
    const m = textoDaLicenca(CREDITOS.find((c) => c.id === "mutopia")!.textos[0]);
    expect(m).toContain("not confirmed");
    expect(m).toContain("Steve Dunlop");
    expect(m).toContain("Peter Chubb");
  });

  it("os rótulos novos existem nos três idiomas", () => {
    for (const l of [pt, en, es]) {
      expect(l["creditos.dominio"]).toBeTruthy();
      expect(l["creditos.uso.mutopia"]).toBeTruthy();
      expect(l["creditos.uso.letras-exemplo"]).toBeTruthy();
    }
  });
});
