// Caracterização dos estados de "baixar pacote" (hinário e partituras): andamento, erro, trava `instalando` e limpeza ao remover.
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  baixarEInstalar: vi.fn(),
  biblioteca: {
    pacote: { exemplo: false, partituras: {} } as { exemplo: boolean; partituras: Record<string, number[]> } | null,
    importar: vi.fn(),
    remover: vi.fn(),
    importarPartituras: vi.fn(),
    removerPartituras: vi.fn(),
  },
  reproducao: { limpar: vi.fn() },
}));

vi.mock("../src/lib/biblioteca.svelte", () => ({ biblioteca: m.biblioteca }));
vi.mock("../src/lib/reproducao.svelte", () => ({ reproducao: m.reproducao }));
vi.mock("../src/lib/sons/baixar", async (orig) => ({ ...(await orig<object>()), baixarZip: vi.fn() }));
vi.mock("../src/lib/sons/extrair", async (orig) => ({ ...(await orig<object>()), sha256Hex: vi.fn() }));
vi.mock("../src/lib/partituras/baixar", async (orig) => ({
  ...(await orig<typeof import("../src/lib/partituras/baixar")>()),
  baixarEInstalar: m.baixarEInstalar,
}));

import { instalando } from "../src/lib/instalando.svelte";
import { hinario } from "../src/lib/hinario/hinario.svelte";
import { partituras } from "../src/lib/partituras/partituras.svelte";

const OCIOSO = { fase: "ocioso", progresso: 0, erro: null };

beforeEach(() => {
  vi.clearAllMocks();
  m.biblioteca.pacote = { exemplo: false, partituras: {} };
});

const casos = [
  { nome: "hinario", loja: hinario, remover: () => m.biblioteca.remover },
  { nome: "partituras (tom Dó)", loja: partituras.de("do")!, remover: () => m.biblioteca.removerPartituras },
];

/** Baixar com a trava ocupada (outro download em curso) não chega a baixar nada. */
async function baixarComATravaOcupada(baixar: () => Promise<unknown>) {
  instalando.ocupar();
  await baixar();
  instalando.liberar();
  expect(m.baixarEInstalar).not.toHaveBeenCalled();
}

describe.each(casos)("$nome", ({ loja, remover }) => {
  it("começa ocioso", () => {
    expect(loja.andamento).toEqual(OCIOSO);
  });

  it("baixar: relata o andamento, volta a ocioso e libera a trava", async () => {
    const vistos: unknown[] = [];
    m.baixarEInstalar.mockImplementation(async (_p, { aoMudar }) => {
      aoMudar("baixando", 0.5);
      vistos.push({ ...loja.andamento }, instalando.ocupado);
      return { recusadas: [] };
    });
    await loja.baixar();
    expect(vistos).toEqual([{ fase: "baixando", progresso: 0.5, erro: null }, true]);
    expect(loja.andamento).toEqual(OCIOSO);
    expect(instalando.ocupado).toBe(false);
  });

  it("baixar: um erro qualquer vira texto bruto e a trava é liberada", async () => {
    m.baixarEInstalar.mockRejectedValueOnce(new Error("boom"));
    await loja.baixar();
    expect(loja.andamento).toEqual({ fase: "erro", progresso: 0, erro: { bruto: "Error: boom" } });
    expect(instalando.ocupado).toBe(false);
  });

  it("baixar: não faz nada com a trava ocupada", async () => {
    await baixarComATravaOcupada(() => loja.baixar());
  });

  it("remover: fica ocioso; se falhar, guarda o texto bruto", async () => {
    m.baixarEInstalar.mockRejectedValueOnce(new Error("x"));
    await loja.baixar();
    await loja.remover();
    expect(loja.andamento).toEqual(OCIOSO);
    remover().mockRejectedValueOnce("falhou");
    await loja.remover();
    expect(loja.andamento).toEqual({ fase: "erro", progresso: 0, erro: { bruto: "falhou" } });
  });
});

describe("hinario", () => {
  it("instalar importa o texto e limpa a reprodução; remover também limpa", async () => {
    m.baixarEInstalar.mockImplementation(async (_p, { dep }) => dep.instalar(new TextEncoder().encode("{}")));
    m.biblioteca.importar.mockResolvedValue("ok");
    await hinario.baixar();
    expect(m.biblioteca.importar).toHaveBeenCalledOnce();
    expect(m.reproducao.limpar).toHaveBeenCalledOnce();
    await hinario.remover();
    expect(m.reproducao.limpar).toHaveBeenCalledTimes(2);
  });
});

describe("partituras", () => {
  const sib = partituras.de("sib")!;
  const la = partituras.de("la")!;

  it("cada tom tem a sua loja, na ordem dos tons", () => {
    expect(partituras.tons.map((l) => l.tom)).toEqual(["do", "re", "mib-2s", "fa", "sol", "la", "sib"]);
    expect(partituras.de("do")).not.toBe(sib);
  });

  it("baixar instala no tom certo e guarda as recusadas só desse tom; remover zera", async () => {
    m.baixarEInstalar.mockImplementation(async (_p, { dep }) => {
      await dep.instalar(new Uint8Array([1]));
      return { recusadas: [{ numero: 1 }] };
    });
    await sib.baixar();
    expect(m.biblioteca.importarPartituras).toHaveBeenCalledWith(expect.anything(), { tom: "sib", aoProgredir: undefined });
    expect(sib.recusadas).toEqual([{ numero: 1 }]);
    expect(la.recusadas).toEqual([]);
    await sib.remover();
    expect(m.biblioteca.removerPartituras).toHaveBeenCalledWith("sib");
    expect(sib.recusadas).toEqual([]);
  });

  it("o andamento de um tom não aparece nos outros, e `ocupado` vale enquanto algum baixa", async () => {
    let durante: { sib: string; la: string; ocupado: boolean } | null = null;
    m.baixarEInstalar.mockImplementation(async (_p, { aoMudar }) => {
      aoMudar("baixando", 0.3);
      durante = { sib: sib.andamento.fase, la: la.andamento.fase, ocupado: partituras.ocupado };
      return { recusadas: [] };
    });
    await sib.baixar();
    expect(durante).toEqual({ sib: "baixando", la: "ocioso", ocupado: true });
    expect(partituras.ocupado).toBe(false);
  });

  it("um download de cada vez: com outro tom baixando (trava ocupada), não baixa", async () => {
    await baixarComATravaOcupada(() => la.baixar());
  });

  it("sem hinário instalado (ou só o exemplo), não baixa", async () => {
    m.biblioteca.pacote = null;
    await sib.baixar();
    m.biblioteca.pacote = { exemplo: true, partituras: {} };
    await sib.baixar();
    expect(m.baixarEInstalar).not.toHaveBeenCalled();
  });

  it("instalados e ativo seguem o que o Rust diz e a escolha", () => {
    m.biblioteca.pacote = { exemplo: false, partituras: { sib: [1, 2], la: [1] } };
    expect(partituras.instalados).toEqual(["la", "sib"]);
    expect(partituras.ativo).toBe("la"); // sem escolha: o primeiro instalado, na ordem dos tons
    expect(sib.instalado && la.instalado && !partituras.de("fa")!.instalado).toBe(true);
    expect(sib.numeros).toEqual([1, 2]);
    partituras.escolher("sib");
    expect(partituras.ativo).toBe("sib");
    partituras.escolher("fa"); // escolhido, mas não instalado: cai no primeiro instalado
    expect(partituras.ativo).toBe("la");
  });
});
