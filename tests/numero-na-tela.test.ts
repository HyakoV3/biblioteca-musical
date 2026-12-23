// O número na tela (docs/FORMATO.md, "Número na tela"): os hinos de coleção sem número não o mostram na busca por número, nos títulos, no nome da gravação nem no contexto.
// O número segue como chave técnica. Só dados FICTÍCIOS.
import { afterEach, describe, expect, it } from "vitest";
import { buscar, indexar, type ItemBusca } from "../src/lib/busca-hinos";
import { linhasDoHino } from "../src/lib/contexto-linhas";
import type { ContextoGravacao } from "../src/lib/contexto";
import { chaveDeBusca, filtrar, nomeDaGravacao } from "../src/lib/organizar";
import { numeroNaTela, registrarRegraDoNumero, tituloComNumero } from "../src/lib/numeroNaTela";

const h = (numero: number, titulo: string): ItemBusca => ({ numero, titulo, letra: [] });
const ind = indexar([h(12, "Fé"), h(120, "Cristo"), h(1001, "Anjos cantam"), h(1201, "Natal feliz")]);
const semNumero = (n: number) => n >= 1000; // a faixa reservada dos pacotes sem número
const nums = (q: string, numerado?: (n: number) => boolean) => buscar(ind, q, { numerado }).resultados.map((r) => r.item.numero);

afterEach(() => registrarRegraDoNumero(() => true));

describe("busca por número", () => {
  it("sem a regra, o número acha qualquer hino (o comportamento de sempre)", () => {
    expect(nums("1001")).toEqual([1001]);
    expect(nums("120")).toEqual([120, 1201]);
  });
  it("com a regra, só os numerados: o número de um hino sem número não acha nada, nem por prefixo", () => {
    const numerado = (n: number) => !semNumero(n);
    expect(nums("1001", numerado)).toEqual([]);
    expect(nums("120", numerado)).toEqual([120]);
    expect(nums("12", numerado)).toEqual([12, 120]);
  });
  it("o texto procura em todas as coleções, numeradas ou não", () => {
    expect(nums("anjos", (n) => !semNumero(n))).toEqual([1001]);
    expect(nums("natal", (n) => !semNumero(n))).toEqual([1201]);
  });
});

describe("títulos e nomes sem o número", () => {
  const t = (c: string, p: Record<string, string | number> = {}) =>
    ({ "gravador.nome_hino": "Hino {numero} · {data}", "gravador.nome_hino_sem_numero": "{titulo} · {data}", "ctx.com_hino": "Com: hino {numero}, \"{titulo}\"", "ctx.com_hino_sem_numero": "Com: hino \"{titulo}\"" } as Record<string, string>)[c]?.replace(/\{(\w+)\}/g, (_, k) => String(p[k])) ?? c;
  const ctx = (numero: number): ContextoGravacao => ({ v: 1, fone: true, origem: "hino", hino: { numero, titulo: "Anjos cantam", transposicao: 0, andamento: 60, parte: "tudo", vozes: [{ nome: "Soprano", tocando: true }] } });
  const meta = (numero: number) => ({ id: "a", criadaEm: new Date(2026, 10, 20, 14, 30).getTime(), segundos: 5, tipo: "audio/webm", bytes: 1, contexto: ctx(numero) });
  const nome = (numero: number) => nomeDaGravacao(meta(numero), { t, idioma: "pt", agora: new Date(2026, 10, 25).getTime() });

  it("sem regra: o número aparece", () => {
    expect(numeroNaTela(1001)).toBe(true);
    expect(tituloComNumero(1001, "Anjos")).toBe("1001 · Anjos");
    expect(nome(1001)).toContain("Hino 1001");
  });
  it("com a regra: o título, o nome da gravação e o contexto vão sem o número", () => {
    registrarRegraDoNumero((n) => !semNumero(n));
    expect(tituloComNumero(1001, "Anjos")).toBe("Anjos");
    expect(tituloComNumero(5, "Fé")).toBe("5 · Fé");
    expect(nome(1001)).toMatch(/^Anjos cantam · 20\/11/);
    expect(nome(5)).toContain("Hino 5");
    const linha = (n: number) => linhasDoHino(ctx(n).hino!, { t, idioma: "pt", notacao: "latina", limpo: (x: string) => x } as never)[0].texto;
    expect(linha(1001)).toBe('Com: hino "Anjos cantam"');
    expect(linha(5)).toBe('Com: hino 5, "Anjos cantam"');
  });

  it("a busca de gravações também esconde o número: nem a chave de busca nem a consulta por número acham o hino sem número", () => {
    const m = meta(1001);
    const chave = () => chaveDeBusca(m, (x) => nome(x.contexto!.hino!.numero), () => "");
    registrarRegraDoNumero((n) => !semNumero(n));
    expect(chave()).not.toContain("1001");
    expect(chave()).toContain("anjos cantam");
    const achou = (busca: string) => filtrar([m], { consulta: { filtro: "todas", busca }, chaveDe: chave }).length;
    expect(achou("1001")).toBe(0);
    expect(achou("hino 1001")).toBe(0);
    expect(achou("anjos")).toBe(1);
    registrarRegraDoNumero(() => true);
    expect(achou("1001")).toBe(1);
  });
});
