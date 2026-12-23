// O modelo das coleções da lista de hinos (docs/FORMATO.md, "Número na tela"): nome, contagem, `numerado`, ordem e o que começa aberto. Só dados FICTÍCIOS.
import { describe, expect, it } from "vitest";
import type { Hino } from "../src/lib/biblioteca.svelte";
import { comAcordeao, montarColecoes, type EntradaDeColecoes } from "../src/lib/hinario/colecoes-modelo";

const hino = (numero: number, titulo: string, titulos?: Hino["titulos"]): Hino => ({ numero, titulo, titulos, letra: [], vozes: [] });
const principal = (hinos: Hino[], extra: Partial<NonNullable<EntradaDeColecoes["principal"]>> = {}) => ({ id: "Hinário 5 (com espaço)", nome: "Hinário 5", hinos, exemplo: false, ...extra });
const extra = (id: string, hinos: Hino[], numerado?: boolean) => ({ id, nome: `Nome ${id}`, hinos, numerado });
const monta = (e: Partial<EntradaDeColecoes>) => montarColecoes({ principal: null, extras: [], idioma: "pt", ...e });
const ids = (e: Partial<EntradaDeColecoes>) => monta(e).map((c) => c.id);

describe("coleções da lista", () => {
  it("o hinário vem primeiro, é numerado, mantém a ordem do pacote e começa aberto", () => {
    const [c] = monta({ principal: principal([hino(3, "C"), hino(1, "A"), hino(2, "B")]), extras: [extra("natal", [hino(2001, "N")])] });
    expect(c).toMatchObject({ id: "principal", tipo: "principal", nome: "Hinário 5", numerado: true, abertaPorPadrao: true });
    expect(c.hinos.map((h) => h.numero)).toEqual([3, 1, 2]); // a ordem do pacote (o conteúdo real já vem por número)
  });

  it("o id da coleção principal é fixo (`principal`): o id do hinário pode ter espaço ou repetir o de um extra sem quebrar chave nem DOM", () => {
    const c = monta({ principal: principal([hino(1, "A")], { id: "natal" }), extras: [extra("natal", [hino(2001, "N")])] });
    expect(c.map((x) => x.id)).toEqual(["principal", "natal"]);
  });

  it("os extras vêm fechados e, sem `numerado`, são numerados (o padrão do formato)", () => {
    const c = monta({ extras: [extra("a", [hino(1001, "A")]), extra("b", [hino(2001, "B")], true)] });
    expect(c.map((x) => [x.numerado, x.abertaPorPadrao])).toEqual([[true, false], [true, false]]);
  });

  it("`numerado: false` tira o número da tela e ordena pelo título, sem distinguir maiúscula nem acento", () => {
    const [c] = monta({ extras: [extra("natal", [hino(2001, "Zélia"), hino(2002, "árvore"), hino(2003, "Belém"), hino(2004, "Anjos")], false)] });
    expect(c.numerado).toBe(false);
    expect(c.hinos.map((h) => h.titulo)).toEqual(["Anjos", "árvore", "Belém", "Zélia"]);
  });

  it("a ordem alfabética usa o título no idioma da interface", () => {
    const hinos = [hino(2001, "Alfa", { en: "Zulu" }), hino(2002, "Beta", { en: "Echo" })];
    expect(monta({ idioma: "pt", extras: [extra("natal", hinos, false)] })[0].hinos.map((h) => h.numero)).toEqual([2001, 2002]);
    expect(monta({ idioma: "en", extras: [extra("natal", hinos, false)] })[0].hinos.map((h) => h.numero)).toEqual([2002, 2001]);
  });

  it("a ordem é Hinário, tradicionais, Natal e os desconhecidos (ordem do índice); os Exemplos não entram quando há pacote", () => {
    const e = ["natal", "zeta", "tradicionais", "alfa"].map((id) => extra(id, [hino(1, id)]));
    expect(ids({ principal: principal([hino(1, "A")]), extras: e, ordemDoIndice: ["natal", "zeta", "alfa", "tradicionais"] })).toEqual(["principal", "tradicionais", "natal", "zeta", "alfa"]);
    expect(ids({ principal: principal([hino(1, "A")], { exemplo: true }), extras: e, ordemDoIndice: ["natal", "zeta", "alfa", "tradicionais"] })).toEqual(["tradicionais", "natal", "zeta", "alfa"]); // com pacote importado, sem Exemplos
  });

  it("o desconhecido que o índice não traz fica depois dos do índice, por id", () => {
    const e = ["c", "b", "a"].map((id) => extra(id, [hino(1, id)]));
    expect(ids({ extras: e, ordemDoIndice: ["a"] })).toEqual(["a", "b", "c"]);
  });

  it("sem nenhum pacote importado, os hinos de exemplo viram a coleção Exemplos: sem número, em ordem de título e aberta por padrão", () => {
    const c = monta({ principal: principal([hino(1, "Zeta"), hino(2, "Alfa")], { exemplo: true, id: "exemplo", nome: "Hinário de exemplo" }) });
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ id: "exemplo", tipo: "exemplos", nome: "", numerado: false, abertaPorPadrao: true });
    expect(c[0].hinos.map((h) => h.titulo)).toEqual(["Alfa", "Zeta"]);
  });

  it("com só um pacote EXTRA instalado e sem o hinário, os Exemplos somem e fica a lista simples desse pacote", () => {
    const c = monta({ principal: principal([hino(1, "Z")], { exemplo: true, id: "exemplo" }), extras: [extra("natal", [hino(2001, "N")], false)] });
    expect(c.map((x) => x.id)).toEqual(["natal"]);
    expect(comAcordeao(c)).toBe(false);
  });

  it("com o hinário instalado não há Exemplos e só ele começa aberto", () => {
    const c = monta({ principal: principal([hino(1, "A")]), extras: [extra("natal", [hino(2001, "N")], false)] });
    expect(c.map((x) => x.tipo)).toEqual(["principal", "extra"]);
    expect(c.filter((x) => x.abertaPorPadrao).map((x) => x.id)).toEqual(["principal"]);
  });

  it("coleção sem hinos não aparece, e sem nada instalado a lista é vazia", () => {
    expect(ids({ principal: principal([]), extras: [extra("natal", [])] })).toEqual([]);
    expect(ids({})).toEqual([]);
  });

  it("um hinário principal com `numerado: false` respeita o campo", () => {
    expect(monta({ principal: principal([hino(2, "B"), hino(1, "A")], { numerado: false }) })[0]).toMatchObject({ numerado: false });
  });

  it("o accordion só existe com duas ou mais coleções, e volta à lista simples quando sobra uma (pacote removido) ou nenhuma", () => {
    const hin = principal([hino(1, "A")]);
    const natal = extra("natal", [hino(2001, "N")], false);
    const trad = extra("tradicionais", [hino(1001, "T")], false);
    const quantas = (e: Partial<EntradaDeColecoes>) => comAcordeao(monta(e));
    expect(quantas({})).toBe(false); // nenhuma
    expect(quantas({ principal: hin })).toBe(false); // só o Hinário
    expect(quantas({ extras: [natal] })).toBe(false); // só Natal
    expect(quantas({ extras: [trad] })).toBe(false); // só tradicionais
    expect(quantas({ principal: principal([hino(1, "A")], { exemplo: true }) })).toBe(false); // só Exemplos
    expect(quantas({ principal: hin, extras: [natal] })).toBe(true); // 2
    expect(quantas({ principal: hin, extras: [natal, trad] })).toBe(true); // 3
    expect(quantas({ principal: principal([hino(1, "A")], { exemplo: true }), extras: [trad] })).toBe(false); // os Exemplos não contam como pacote
    expect(quantas({ principal: principal([hino(1, "A")], { exemplo: true }), extras: [trad, natal] })).toBe(true);
    expect(quantas({ principal: hin, extras: [extra("natal", [])] })).toBe(false); // o pacote ficou vazio: some
  });
});
