// O estado dos pacotes extras de hinos: a lista (índice + instalados), baixar, atualizar e remover UM pacote sem mexer nos outros.
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as m from "./apoio-pacotes-extras"; // 1º: instala o armazenamento de mentira antes dos módulos do app
vi.mock("../src/lib/hinario/extras-api", async () => (await import("./apoio-pacotes-extras")).tauri);
vi.mock("../src/lib/biblioteca.svelte", async () => ({ biblioteca: { importarPartituras: (await import("./apoio-pacotes-extras")).importarPartituras, pacote: null } }));
vi.mock("../src/lib/reproducao.svelte", () => ({ reproducao: { limpar: vi.fn() } }));
vi.mock("../src/lib/importacao.svelte", async () => ({ criarImportacao: (await import("./apoio-pacotes-extras")).importacaoDeMentira }));

import { versoesDosExtras } from "../src/lib/hinario/extras-versao.svelte";
import { pacotesExtras } from "../src/lib/hinario/extras.svelte";
import { INTERVALO_MS, indice } from "../src/lib/indice/indice.svelte";

const G = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/";
const sha = (c: string) => c.repeat(64);
const arq = (n: string, c: string) => ({ url: `${G}${n}/${n}.json`, arquivo: `${n}.json`, bytes: 1000, sha256: sha(c) });
const item = (id: string, faixa: [number, number], c: string, partituras = false) => ({ id, nome: `Oferta ${id}`, faixa, hinos: 4, hinario: arq(`h-${id}`, c), ...(partituras && { partituras: arq(`p-${id}`, "e") }) });

let relogio = Date.now();
/** Entrega ao estado um índice com estes pacotes (cada chamada vale como a consulta de um dia novo). */
async function oferecer(...pacotes: unknown[]) {
  relogio += 2 * INTERVALO_MS;
  const bytes = new TextEncoder().encode(JSON.stringify({ versao: 1, pacotes }));
  await indice.verificar(async () => bytes, relogio);
}

beforeEach(async () => {
  m.dados.clear();
  m.instalados.length = 0;
  vi.clearAllMocks();
  versoesDosExtras.limpar("um");
  versoesDosExtras.limpar("dois");
  await pacotesExtras.carregar();
});

describe("pacotes extras: lista, baixar, atualizar e remover", () => {
  it("lista o que o índice oferece, sem instalar nada", async () => {
    await oferecer(item("um", [1001, 1999], "a"), item("dois", [2001, 2999], "b"));
    expect(pacotesExtras.lista.map((p) => [p.id, p.instalado, p.nome])).toEqual([["dois", false, "Oferta dois"], ["um", false, "Oferta um"]]);
    expect(pacotesExtras.lista[0].bytes).toBe(1000);
  });

  it("baixar instala só aquele pacote, grava a versão e mostra o nome e o total de hinos do pacote instalado", async () => {
    await oferecer(item("um", [1001, 1999], "a"), item("dois", [2001, 2999], "b"));
    await pacotesExtras.baixar("um");
    expect(m.tauri.importarPacoteExtra).toHaveBeenCalledTimes(1);
    expect(m.tauri.importarPacoteExtra.mock.calls[0][0]).toBe("um");
    const [um, dois] = [pacotesExtras.lista.find((p) => p.id === "um")!, pacotesExtras.lista.find((p) => p.id === "dois")!];
    expect(um).toMatchObject({ instalado: true, nome: "Nome um", hinos: 2, desatualizado: false });
    expect(dois.instalado).toBe(false);
    expect(versoesDosExtras.de("um")).toEqual({ h: sha("a") });
  });

  it("com partituras no índice, baixa o zip para a pasta do pacote (tom Dó) e guarda as duas versões", async () => {
    await oferecer(item("um", [1001, 1999], "a", true));
    await pacotesExtras.baixar("um");
    expect(m.importarPartituras).toHaveBeenCalledTimes(1);
    expect(m.importarPartituras.mock.calls[0]).toMatchObject([expect.anything(), { tom: "do", pacote: "um" }]);
    expect(versoesDosExtras.de("um")).toEqual({ h: sha("a"), p: sha("e") });
  });

  it("um SHA novo no índice marca só aquele pacote como desatualizado", async () => {
    await oferecer(item("um", [1001, 1999], "a"), item("dois", [2001, 2999], "b"));
    await pacotesExtras.baixar("um");
    await pacotesExtras.baixar("dois");
    await oferecer(item("um", [1001, 1999], "c"), item("dois", [2001, 2999], "b"));
    expect(pacotesExtras.lista.map((p) => [p.id, p.desatualizado])).toEqual([["dois", false], ["um", true]]);
  });

  it("remover um não toca o outro nem a versão dele", async () => {
    await oferecer(item("um", [1001, 1999], "a"), item("dois", [2001, 2999], "b"));
    await pacotesExtras.baixar("um");
    await pacotesExtras.baixar("dois");
    await pacotesExtras.remover("um");
    expect(m.tauri.removerPacoteExtra).toHaveBeenCalledWith("um");
    expect(pacotesExtras.lista.map((p) => [p.id, p.instalado])).toEqual([["dois", true], ["um", false]]);
    expect(versoesDosExtras.de("um")).toBeUndefined();
    expect(versoesDosExtras.de("dois")).toEqual({ h: sha("b") });
  });

  it("pacote instalado que o índice já não traz continua listado (para poder ser removido)", async () => {
    await oferecer(item("um", [1001, 1999], "a"));
    await pacotesExtras.baixar("um");
    await oferecer(item("dois", [2001, 2999], "b"));
    const um = pacotesExtras.lista.find((p) => p.id === "um")!;
    expect(um).toMatchObject({ instalado: true, oferecido: false, desatualizado: false });
  });
});
