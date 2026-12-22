// `pacotes[]` do índice remoto (pacotes extras de hinos): campo opcional, `versao` continua 1, item ruim é descartado sozinho e o índice antigo segue válido.
import { describe, expect, it } from "vitest";
import { faixaValida } from "../src/lib/indice/indice-extras";
import { validar } from "../src/lib/indice/indice";

const G = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/";
const sha = (c: string) => c.repeat(64);
const arq = (nome: string, c = "a") => ({ url: `${G}${nome}/${nome}.json`, arquivo: `${nome}.json`, bytes: 1000, sha256: sha(c) });
const extra = (sobra: Record<string, unknown> = {}) => ({ id: "sintetico", nome: "Pacote sintético", faixa: [1001, 1999], hinos: 4, licenca: "Domínio público", hinario: arq("hinario-sintetico-1a2b3c4d"), partituras: arq("partituras-sintetico-1a2b3c4d", "b"), ...sobra });
const indice = (...pacotes: unknown[]) => ({ versao: 1, pacotes });
const ids = (i: unknown) => validar(i, "1.4.0")?.pacotes?.map((p) => p.id);

describe("pacotes[] do índice", () => {
  it("aceita um pacote extra íntegro, com os campos opcionais", () => {
    const p = validar(indice(extra()), "1.4.0")!.pacotes![0];
    expect(p).toMatchObject({ id: "sintetico", nome: "Pacote sintético", faixa: [1001, 1999], hinos: 4, licenca: "Domínio público" });
    expect(p.hinario.sha256).toBe(sha("a"));
    expect(p.partituras?.sha256).toBe(sha("b"));
  });
  it("só o necessário basta: sem partituras, hinos nem licença", () => {
    const { partituras, hinos, licenca, ...minimo } = extra();
    void partituras; void hinos; void licenca;
    const p = validar(indice(minimo), "1.4.0")!.pacotes![0];
    expect(p.partituras).toBeUndefined();
    expect(p.hinos).toBeUndefined();
  });
  it("índice antigo, sem o campo, continua válido e sem pacotes extras; a versão do índice segue 1", () => {
    const i = validar({ versao: 1, hinario: { pacote: arq("hinario-0b228d0e") } }, "1.4.0")!;
    expect(i.hinario).toBeDefined();
    expect(i.pacotes).toBeUndefined();
    expect(validar({ versao: 2, pacotes: [extra()] }, "1.4.0")).toBeNull(); // outra versão continua recusada: nunca se sobe `versao` por isto
  });
  it("campo `pacotes` que não é lista, ou vazio, é ignorado sem derrubar o resto", () => {
    expect(validar({ versao: 1, hinario: { pacote: arq("h") }, pacotes: "x" }, "1.4.0")!.hinario).toBeDefined();
    expect(ids({ versao: 1, pacotes: {} })).toBeUndefined();
    expect(ids(indice())).toBeUndefined();
  });
  it("item ruim é descartado sozinho: id inválido ou reservado, nome vazio, faixa fora do bloco, endereço de outro servidor, SHA curto", () => {
    const ruins = [
      extra({ id: "Maiúscula" }), extra({ id: "exemplo" }), extra({ id: "a" }), extra({ nome: "  " }), extra({ nome: "x".repeat(61) }),
      extra({ faixa: [1000, 1999] }), extra({ faixa: [1500, 1999] }), extra({ faixa: [1, 999] }), extra({ faixa: [1001, 2000] }), extra({ faixa: [1999, 1001] }), extra({ faixa: [1001.5, 1999] }), extra({ faixa: "x" }),
      extra({ hinario: { ...arq("h"), url: "https://outro.exemplo/h.json" } }), extra({ hinario: { ...arq("h"), sha256: "abc" } }), extra({ hinario: undefined }),
      extra({ partituras: { ...arq("p"), bytes: 10 ** 12 } }), extra({ hinos: 0 }), extra({ hinos: 1000 }), extra({ licenca: "x".repeat(301) }), extra({ licenca: 3 }),
    ];
    for (const r of ruins) expect(ids(indice(r, extra({ id: "bom", faixa: [2001, 2999] })))).toEqual(["bom"]);
  });
  it("id repetido ou faixa já ocupada: vale o primeiro", () => {
    expect(ids(indice(extra(), extra({ faixa: [2001, 2999] })))).toEqual(["sintetico"]);
    expect(ids(indice(extra(), extra({ id: "outro", faixa: [1001, 1500] })))).toEqual(["sintetico"]);
    expect(ids(indice(extra(), extra({ id: "outro", faixa: [2001, 2500] })))).toEqual(["sintetico", "outro"]);
  });
  it("appMinimo do item acima do app descarta só aquele pacote", () => {
    expect(ids(indice(extra({ appMinimo: "9.0.0" }), extra({ id: "bom", faixa: [2001, 2999], appMinimo: "1.4.0" })))).toEqual(["bom"]);
  });
  it("faixaValida: só dentro de um bloco", () => {
    expect(faixaValida([1001, 1999])).toBe(true);
    expect(faixaValida([2001, 2001])).toBe(true);
    expect(faixaValida([1001, 2000])).toBe(false);
    expect(faixaValida([1002, 1500])).toBe(false);
    expect(faixaValida([1001])).toBe(false);
  });
});
