// `colecoesDe` e `numeroVisivel` sobre o conteúdo instalado de verdade (o estado da biblioteca e dos pacotes extras). Só dados FICTÍCIOS.
import { describe, expect, it, vi } from "vitest";
import type { Hino, Pacote } from "../src/lib/biblioteca.svelte";

const falso = vi.hoisted(() => ({ pacote: null as unknown }));
vi.mock("@tauri-apps/api/core", () => ({ invoke: async () => falso.pacote, Channel: class {} }));

import { biblioteca } from "../src/lib/biblioteca.svelte";
import { comAcordeao } from "../src/lib/hinario/colecoes-modelo";
import { colecoesDe, numeroVisivel } from "../src/lib/hinario/colecoes";
import { extrasInstalados } from "../src/lib/hinario/extras-instalados.svelte";

const hino = (numero: number, titulo: string): Hino => ({ numero, titulo, letra: [], vozes: [] });
const pacote = (id: string, hinos: Hino[], extra: { numerado?: boolean; exemplo?: boolean } = {}): Pacote => ({
  hinario: { versao: 1, hinario: { id, nome: `Nome ${id}`, numerado: extra.numerado }, hinos },
  exemplo: extra.exemplo ?? false,
  partituras: {},
});
const instalar = async (principal: Pacote, extras: Pacote[]) => {
  falso.pacote = principal;
  await biblioteca.importar("{}");
  extrasInstalados.definir(extras.map((p) => ({ id: p.hinario.hinario.id, pacote: p, erro: null })));
};

describe("coleções instaladas", () => {
  it("com o hinário: Hinário numerado e, depois, os extras na ordem; só o número dos numerados aparece", async () => {
    await instalar(pacote("hin", [hino(2, "B"), hino(1, "A")]), [pacote("natal", [hino(2001, "Z"), hino(2002, "A")], { numerado: false }), pacote("tradicionais", [hino(1001, "T")], { numerado: false })]);
    const c = colecoesDe("pt");
    expect(c.map((x) => [x.id, x.numerado, x.hinos.length])).toEqual([["principal", true, 2], ["tradicionais", false, 1], ["natal", false, 2]]);
    expect(c[2].hinos.map((h) => h.numero)).toEqual([2002, 2001]);
    expect([1, 2, 1001, 2002].map(numeroVisivel)).toEqual([true, true, false, false]);
  });

  it("sem o hinário e sem extras (só o exemplo): a coleção Exemplos, sem número; com um extra, os Exemplos somem", async () => {
    await instalar(pacote("exemplo", [hino(1, "Z"), hino(2, "A")], { exemplo: true }), []);
    expect(colecoesDe("pt").map((x) => [x.id, x.tipo, x.abertaPorPadrao])).toEqual([["exemplo", "exemplos", true]]);
    expect(numeroVisivel(1)).toBe(false);
    extrasInstalados.definir([{ id: "natal", pacote: pacote("natal", [hino(2001, "N")], { numerado: false }), erro: null }]);
    expect(colecoesDe("pt").map((x) => x.id)).toEqual(["natal"]);
  });

  it("um pacote extra sem `numerado` é numerado (o padrão do formato)", async () => {
    await instalar(pacote("hin", [hino(1, "A")]), [pacote("outro", [hino(3001, "O")])]);
    expect(numeroVisivel(3001)).toBe(true);
  });

  it("instalar e remover um pacote liga e desliga o accordion (uma coleção só é lista simples)", async () => {
    const natal = pacote("natal", [hino(2001, "N")], { numerado: false });
    await instalar(pacote("hin", [hino(1, "A")]), []);
    expect(comAcordeao(colecoesDe("pt"))).toBe(false);
    extrasInstalados.definir([{ id: "natal", pacote: natal, erro: null }]);
    expect(comAcordeao(colecoesDe("pt"))).toBe(true);
    extrasInstalados.definir([]);
    expect(comAcordeao(colecoesDe("pt"))).toBe(false);
  });
});
