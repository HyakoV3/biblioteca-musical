// Atualização dos pacotes de partituras (I-54): o app guarda o SHA-256 do que foi instalado e avisa quando o manifesto traz outro; o botão único
// baixa os tons marcados e atualiza os desatualizados.
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => {
  const dados = new Map<string, string>();
  // O ambiente de teste é Node: um armazenamento de mentira, no lugar do localStorage do navegador.
  vi.stubGlobal("localStorage", { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v), removeItem: (k: string) => void dados.delete(k), clear: () => dados.clear() });
  const biblioteca = {
    pacote: null as { exemplo: boolean; partituras: Record<string, number[]> } | null,
    importarPartituras: vi.fn(),
    removerPartituras: vi.fn(),
  };
  return { baixarEInstalar: vi.fn(), biblioteca };
});

vi.mock("../src/lib/biblioteca.svelte", () => ({ biblioteca: m.biblioteca }));
vi.mock("../src/lib/partituras/baixar", async (orig) => ({ ...(await orig<object>()), baixarEInstalar: m.baixarEInstalar }));

import { CHAVE_VERSOES, desatualizado, versoes } from "../src/lib/partituras/versoes.svelte";
import { MANIFESTO } from "../src/lib/partituras/manifesto";
import { partituras } from "../src/lib/partituras/partituras.svelte";

const sha = (tom: string) => MANIFESTO.pacotes.find((p) => p.tom === tom)!.sha256;

/** O Rust devolvendo o pacote com estes tons instalados. */
const instalados = (tons: string[], exemplo = false) => (m.biblioteca.pacote = { exemplo, partituras: Object.fromEntries(tons.map((t) => [t, [1, 2]])) });

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  for (const l of partituras.tons) versoes.limpar(l.tom);
  for (const l of partituras.tons) partituras.marcar(l.tom, false);
  instalados([]);
  m.baixarEInstalar.mockImplementation(async (p, { dep }) => {
    await dep.instalar(new Uint8Array([1]));
    m.biblioteca.pacote!.partituras[p.tom] = [1, 2]; // o Rust passa a listar o tom
    return { recusadas: [] };
  });
});

describe("desatualizado", () => {
  it("sem registro conta como desatualizado; igual (sem diferenciar maiúsculas) não; diferente sim", () => {
    expect(desatualizado(undefined, "ABC")).toBe(true);
    expect(desatualizado("abc", "ABC")).toBe(false);
    expect(desatualizado("abc", "def")).toBe(true);
  });
});

describe("versões instaladas", () => {
  it("gravar e limpar valem por tom e ficam no armazenamento", () => {
    versoes.gravar("sib", "ABCD");
    expect(versoes.de("sib")).toBe("abcd");
    expect(versoes.de("la")).toBeUndefined();
    expect(JSON.parse(localStorage.getItem(CHAVE_VERSOES)!)).toEqual({ sib: "abcd" });
    versoes.limpar("sib");
    expect(versoes.de("sib")).toBeUndefined();
  });
});

describe("desatualizada", () => {
  it("só vale com o tom instalado em um hinário completo e o registro diferente do manifesto", () => {
    const sib = partituras.de("sib")!;
    expect(sib.desatualizada).toBe(false); // não instalado
    instalados(["sib"]);
    expect(sib.desatualizada).toBe(true); // instalado sem registro (de uma versão antiga do app)
    versoes.gravar("sib", sha("sib"));
    expect(sib.desatualizada).toBe(false);
    versoes.gravar("sib", "outro");
    expect(sib.desatualizada).toBe(true);
    instalados(["sib"], true); // embutidas do exemplo: são do app, não há o que atualizar
    expect(sib.desatualizada).toBe(false);
  });

  it("baixar grava a versão do manifesto; remover apaga o registro", async () => {
    const sib = partituras.de("sib")!;
    await sib.baixar();
    expect(versoes.de("sib")).toBe(sha("sib").toLowerCase());
    expect(sib.desatualizada).toBe(false);
    await sib.remover();
    expect(versoes.de("sib")).toBeUndefined();
  });

  it("baixar que falha não grava versão", async () => {
    m.baixarEInstalar.mockRejectedValue(new Error("rede"));
    await partituras.de("sib")!.baixar();
    expect(versoes.de("sib")).toBeUndefined();
  });
});

describe("as guardas do download", () => {
  it("sem hinário instalado ou só com o exemplo, não baixa nada", async () => {
    m.biblioteca.pacote = null;
    await partituras.de("sib")!.baixar();
    instalados([], true);
    await partituras.de("sib")!.baixar();
    expect(m.baixarEInstalar).not.toHaveBeenCalled();
    expect(versoes.de("sib")).toBeUndefined();
  });
});

describe("a ação única", () => {
  it("marcar e desmarcar; instalados não contam como a baixar", () => {
    partituras.marcar("re", true);
    partituras.marcar("sol", true);
    expect(partituras.aBaixar.map((l) => l.tom)).toEqual(["re", "sol"]);
    partituras.marcar("re", false);
    expect(partituras.aBaixar.map((l) => l.tom)).toEqual(["sol"]);
    instalados(["sol"]);
    expect(partituras.aBaixar).toEqual([]);
  });

  it("baixa os marcados e atualiza os desatualizados, na ordem dos tons, e desmarca o que concluiu", async () => {
    instalados(["do"]); // Dó instalado sem registro: desatualizado
    partituras.marcar("sib", true);
    partituras.marcar("re", true);
    expect(partituras.aAtualizar.map((l) => l.tom)).toEqual(["do"]);
    await partituras.baixarPendentes();
    expect(m.biblioteca.importarPartituras.mock.calls.map((c) => c[1].tom)).toEqual(["do", "re", "sib"]);
    expect(partituras.aBaixar).toEqual([]);
    expect(partituras.aAtualizar).toEqual([]);
    expect(partituras.marcado("re")).toBe(false);
  });

  it("para no primeiro erro e deixa o resto marcado", async () => {
    m.baixarEInstalar.mockRejectedValueOnce(new Error("rede"));
    partituras.marcar("re", true);
    partituras.marcar("sib", true);
    await partituras.baixarPendentes();
    expect(m.baixarEInstalar).toHaveBeenCalledTimes(1);
    expect(partituras.marcado("re")).toBe(true);
    expect(partituras.marcado("sib")).toBe(true);
  });
});
