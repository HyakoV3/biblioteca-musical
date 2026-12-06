import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MetaGravacao } from "../src/lib/gravacoes";

// As ações em lote da lista (selecionar, apagar, favoritar) com o banco e o foco trocados por falsos.
const banco = vi.hoisted(() => ({ listarTodas: vi.fn(), apagarVarias: vi.fn(), atualizarVarias: vi.fn(), apagarTodas: vi.fn() }));
vi.mock("../src/lib/compartilhar", () => ({ apagarCopiasEnviadas: () => true }));
vi.mock("../src/lib/gravacoes", async (original) => ({ ...(await original<typeof import("../src/lib/gravacoes")>()), gravacoes: banco }));
vi.mock("../src/lib/gravadorFoco", async (original) => ({ ...(await original<typeof import("../src/lib/gravadorFoco")>()), focarVizinhoOuTitulo: vi.fn() }));

import { gravacaoTocando } from "../src/lib/gravacaoTocando.svelte";
import { ListaDeGravacoes } from "../src/lib/gravadorLista.svelte";

const meta = (id: string, criadaEm = 1): MetaGravacao => ({ id, criadaEm, segundos: 2, tipo: "audio/webm", bytes: 3 });
const ids = (l: ListaDeGravacoes) => l.todas.map((m) => m.id);

describe("LoteDeGravacoes", () => {
  let lista: ListaDeGravacoes;
  let lote: ListaDeGravacoes["lote"];
  beforeEach(async () => {
    vi.resetAllMocks();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    banco.listarTodas.mockResolvedValue([meta("a", 3), meta("b", 2), meta("c", 1)]);
    lista = new ListaDeGravacoes(() => []);
    lote = lista.lote;
    await lista.carregarTudo();
  });

  it("seleciona, desmarca, marca várias e sai limpando a seleção", () => {
    lote.entrar();
    lote.alternar("a");
    lote.alternar("b");
    lote.alternar("a");
    expect([...lote.selecionadas]).toEqual(["b"]);
    lote.marcar(["a", "c"]);
    expect([...lote.selecionadas]).toEqual(["a", "c"]);
    lote.sair();
    expect(lote.selecionando).toBe(false);
    expect(lote.selecionadas.size).toBe(0);
  });

  it("Esc sai da seleção, menos com um diálogo aberto", () => {
    lote.entrar();
    lote.confirmando = true;
    lote.aoTeclar({ key: "Escape" } as KeyboardEvent);
    expect(lote.selecionando).toBe(true);
    lote.confirmando = false;
    lote.aoTeclar({ key: "Escape" } as KeyboardEvent);
    expect(lote.selecionando).toBe(false);
  });

  it("Esc dentro de um campo (limpar a busca) não sai da seleção", () => {
    lote.entrar();
    const campo = { closest: () => ({}) };
    lote.aoTeclar({ key: "Escape", target: campo } as unknown as KeyboardEvent);
    expect(lote.selecionando).toBe(true);
  });

  it("favoritar ignora um segundo pedido enquanto o primeiro grava", async () => {
    let entregar!: (v: MetaGravacao[]) => void;
    banco.atualizarVarias.mockReturnValue(new Promise((r) => (entregar = r)));
    const primeiro = lote.favoritar(["a"], true);
    await lote.favoritar(["a"], false);
    expect(banco.atualizarVarias).toHaveBeenCalledTimes(1);
    entregar([{ ...meta("a", 3), favorita: true }]);
    await primeiro;
    expect(lote.ocupado).toBe(false);
  });

  it("Apagar todas sai da seleção", async () => {
    lista.lote.entrar();
    lista.lote.marcar(["a"]);
    await lista.apagarTodas();
    await lista.apagarTodas();
    expect(lista.lote.selecionando).toBe(false);
  });

  it("apagar tira da lista e do que toca, numa chamada só", async () => {
    const parar = vi.spyOn(gravacaoTocando, "pararSeFor").mockImplementation(() => {});
    expect(await lote.apagar(["a", "b"])).toBe(true);
    expect(banco.apagarVarias).toHaveBeenCalledWith(["a", "b"]);
    expect(ids(lista)).toEqual(["c"]);
    expect(parar).toHaveBeenCalledWith(["a", "b"]);
    expect(lote.ocupado).toBe(false);
  });

  it("apagar que falha mantém tudo e mostra o erro", async () => {
    banco.apagarVarias.mockRejectedValue(new Error("x"));
    expect(await lote.apagar(["a"])).toBe(false);
    expect(ids(lista)).toEqual(["a", "b", "c"]);
    expect(lista.erroAcao).toBe(true);
  });

  it("apagarMarcadas fecha o diálogo e sai da seleção só se deu certo", async () => {
    lote.entrar();
    lote.confirmando = true;
    banco.apagarVarias.mockRejectedValueOnce(new Error("x"));
    await lote.apagarMarcadas(["a"]);
    expect(lote.confirmando).toBe(true);
    await lote.apagarMarcadas(["a"]);
    expect(lote.confirmando).toBe(false);
    expect(lote.selecionando).toBe(false);
  });

  it("favoritar aplica as versões novas e tira da lista quem já não existia", async () => {
    banco.atualizarVarias.mockResolvedValue([{ ...meta("a", 3), favorita: true }, { ...meta("b", 2), favorita: true }]);
    lote.entrar();
    expect(await lote.favoritar(["a", "b", "c"], true)).toBe(true);
    expect(lista.todas.map((m) => [m.id, m.favorita === true])).toEqual([
      ["a", true],
      ["b", true],
    ]);
    expect(lote.selecionando).toBe(false);
  });
});
