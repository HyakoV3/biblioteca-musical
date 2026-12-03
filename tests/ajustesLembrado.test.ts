import { beforeEach, describe, expect, it, vi } from "vitest";

const salvar = vi.hoisted(() => vi.fn());
vi.mock("../src/lib/preferencias", () => ({ salvarAjustes: salvar }));

import { aplicarAcordeao, ouvintesDoAcordeao } from "../src/lib/ajustesLembrado";

const abertos = (aparencia: boolean, idioma: boolean, conteudo: boolean) => ({ aparencia, idioma, conteudo });

beforeEach(() => salvar.mockClear());

describe("aplicarAcordeao", () => {
  it("de vários abertos, fica só o primeiro (Aparência, depois Idioma, depois Conteúdo)", () => {
    expect(aplicarAcordeao(abertos(true, true, true))).toEqual(abertos(true, false, false));
    expect(aplicarAcordeao(abertos(false, true, true))).toEqual(abertos(false, true, false));
    expect(aplicarAcordeao(abertos(false, false, true))).toEqual(abertos(false, false, true));
    expect(aplicarAcordeao(abertos(true, false, true))).toEqual(abertos(true, false, false));
  });
  it("tudo fechado continua fechado", () => {
    expect(aplicarAcordeao(abertos(false, false, false))).toEqual(abertos(false, false, false));
  });
});

describe("ouvintesDoAcordeao", () => {
  it("lembrar: abrir um cartão fecha os outros e grava", () => {
    const l = abertos(true, false, false);
    ouvintesDoAcordeao(l).lembrar("conteudo")(true);
    expect(l).toEqual(abertos(false, false, true));
    expect(salvar).toHaveBeenCalledWith(l);
  });
  it("lembrar: fechar só fecha o próprio cartão e grava", () => {
    const l = abertos(false, true, false);
    ouvintesDoAcordeao(l).lembrar("idioma")(false);
    expect(l).toEqual(abertos(false, false, false));
    expect(salvar).toHaveBeenCalledOnce();
  });
  it("esquecerOsLembrados: abrir apaga a lembrança de quem estava aberto e grava; fechar não mexe em nada", () => {
    const l = abertos(true, false, true);
    const { esquecerOsLembrados } = ouvintesDoAcordeao(l);
    esquecerOsLembrados(false);
    expect(l).toEqual(abertos(true, false, true));
    expect(salvar).not.toHaveBeenCalled();
    esquecerOsLembrados(true);
    expect(l).toEqual(abertos(false, false, false));
    expect(salvar).toHaveBeenCalledOnce();
  });
});
