// @vitest-environment jsdom
// PrimeiroUsoExtras (3º passo do primeiro uso): os pacotes extras do índice, um por linha, nada marcado. O estado dos extras e o índice são trocados por objetos simples,
// com dados sintéticos (o nome e a licença vêm do pacote fictício das fixtures).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clicar, desmontarTudo, montar } from "./apoio";

type Vista = { id: string; nome: string; hinos: number | null; bytes: number; instalado: boolean; oferecido: boolean; erro: string | null; desatualizado: boolean; faixa: [number, number] | null };
const sintetico: Vista = { id: "sintetico", nome: "Pacote sintético de teste", hinos: 4, bytes: 1_500_000, instalado: false, oferecido: true, erro: null, desatualizado: false, faixa: [1001, 1999] };
const m = vi.hoisted(() => ({
  lista: [] as Vista[],
  fase: "ocioso" as string,
  erro: undefined as { codigo: string } | undefined,
  ocupado: false,
  indice: { pacotes: [{ id: "sintetico", licenca: "Conteúdo fictício de teste, sem direitos a conferir." }] } as { pacotes?: { id: string; licenca?: string }[] } | null,
  baixar: vi.fn<(id: string) => Promise<void>>(),
  remover: vi.fn<(id: string) => Promise<void>>(),
}));
vi.mock("../../src/lib/hinario/extras.svelte", () => ({
  pacotesExtras: {
    get lista() { return m.lista; },
    andamento: () => ({ fase: m.fase, progresso: 0.5, erro: m.erro }),
    baixar: (id: string) => m.baixar(id),
    remover: (id: string) => m.remover(id),
  },
}));
vi.mock("../../src/lib/indice/indice.svelte", () => ({ indice: { get atual() { return m.indice; } } }));
vi.mock("../../src/lib/instalando.svelte", () => ({ instalando: { get ocupado() { return m.ocupado; } } }));

import PrimeiroUsoExtras from "../../src/lib/PrimeiroUsoExtras.svelte";

beforeEach(() => {
  m.lista = [{ ...sintetico }];
  m.fase = "ocioso";
  m.erro = undefined;
  m.ocupado = false;
  m.indice = { pacotes: [{ id: "sintetico", licenca: "Conteúdo fictício de teste, sem direitos a conferir." }] };
  m.baixar.mockReset().mockResolvedValue(undefined);
  m.remover.mockReset().mockResolvedValue(undefined);
});
afterEach(desmontarTudo);

const montarExtras = (ocupado = false) => montar(PrimeiroUsoExtras, { ocupado });

describe("PrimeiroUsoExtras", () => {
  it("lista o pacote com nome, hinos, tamanho e o botão Baixar, sem nada marcado", () => {
    const raiz = montarExtras();
    expect(raiz.querySelector("h3")!.textContent).toBe("Hinos extras (opcional)");
    expect(raiz.textContent).toContain("Pacote sintético de teste");
    expect(raiz.textContent).toContain("4 hinos");
    const baixar = raiz.querySelector<HTMLButtonElement>(".botao.primario")!;
    expect(baixar.textContent).toContain("1.5 MB");
    expect(baixar.disabled).toBe(false);
    expect(raiz.querySelector("input[type=checkbox]")).toBeNull();
  });

  it("a frase curta tem o ⓘ, que abre o texto completo com a licença e o aviso de direitos", () => {
    const raiz = montarExtras();
    expect(raiz.querySelector(".curto")!.textContent).toBe("Hinos a mais, opcional.");
    clicar(raiz.querySelector(".linha-info button")!);
    const completo = raiz.querySelector("#primeiro-uso-extra-sintetico")!.textContent!;
    expect(completo).toContain("Conteúdo fictício de teste");
    expect(completo).toContain("risco de direitos");
  });

  it("baixar chama só o pacote escolhido", () => {
    const raiz = montarExtras();
    clicar(raiz.querySelector(".botao.primario")!);
    expect(m.baixar).toHaveBeenCalledExactlyOnceWith("sintetico");
  });

  it("durante outro download (ou com o passo ocupado), o botão fica desabilitado", () => {
    m.ocupado = true;
    expect(montarExtras().querySelector<HTMLButtonElement>(".botao.primario")!.disabled).toBe(true);
    desmontarTudo();
    m.ocupado = false;
    expect(montarExtras(true).querySelector<HTMLButtonElement>(".botao.primario")!.disabled).toBe(true);
  });

  it("falha de rede no download: mostra o erro traduzido e o botão continua disponível", () => {
    m.fase = "erro";
    m.erro = { codigo: "rede" };
    const raiz = montarExtras();
    expect(raiz.querySelector("[role=alert], .aviso")).not.toBeNull();
    expect(raiz.querySelector(".botao.primario")).not.toBeNull();
  });

  it("instalado: mostra Remover (com confirmação) e remove só este pacote", async () => {
    m.lista = [{ ...sintetico, instalado: true }];
    const raiz = montarExtras();
    expect(raiz.querySelector(".botao.primario")).toBeNull();
    clicar([...raiz.querySelectorAll("button")].find((b) => b.textContent === "Remover")!);
    clicar(raiz.querySelector(".botao.perigo")!);
    await Promise.resolve();
    expect(m.remover).toHaveBeenCalledExactlyOnceWith("sintetico");
  });

  it("índice sem `pacotes[]` ou lista vazia: a seção some, sem erro", () => {
    m.lista = [];
    m.indice = {};
    const raiz = montarExtras();
    expect(raiz.querySelector("h3")).toBeNull();
    expect(raiz.textContent).toBe("");
  });

  it("sem rede e sem índice: nada aparece", () => {
    m.lista = [];
    m.indice = null;
    expect(montarExtras().textContent).toBe("");
  });
});
