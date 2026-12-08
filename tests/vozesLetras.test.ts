// O resumo do cartão Vozes: uma letra por voz (S C T B; em inglês S A T B) e o nome por extenso com o estado, para o leitor de tela.
import { describe, expect, it } from "vitest";
import { resumoDasVozes } from "../src/lib/vozesLetras";
import { pt } from "../src/lib/i18n/pt";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";

const tr = (d: Record<string, string>) => (c: string, p: Record<string, string | number> = {}) =>
  (d[c] ?? `?${c}`).replace(/\{(\w+)\}/g, (_, k) => String(p[k] ?? `{${k}}`));
// O tipo da chave é estreito no app; aqui o dicionário é um texto qualquer.
const t = (d: Record<string, string>) => tr(d) as never;

const vozes = ["Soprano", "Contralto", "Tenor", "Baixo"].map((nome) => ({ nome }));
const mudas = [false, true, false, true];

describe("resumoDasVozes", () => {
  it("português: S C T B, com o nome por extenso e o estado", () => {
    const r = resumoDasVozes(vozes, mudas, t(pt));
    expect(r.map((x) => x.letra)).toEqual(["S", "C", "T", "B"]);
    expect(r.map((x) => x.nome)).toEqual(["Soprano, ligada", "Contralto, desligada", "Tenor, ligada", "Baixo, desligada"]);
    expect(r.map((x) => x.ligada)).toEqual([true, false, true, false]);
  });
  it("espanhol: S C T B", () => {
    expect(resumoDasVozes(vozes, mudas, t(es)).map((x) => x.letra)).toEqual(["S", "C", "T", "B"]);
  });
  it("inglês: S A T B (alto no lugar de contralto)", () => {
    const r = resumoDasVozes(vozes, mudas, t(en));
    expect(r.map((x) => x.letra)).toEqual(["S", "A", "T", "B"]);
    expect(r[0].nome).toBe("Soprano, on");
  });
  it("nome vazio usa o número da voz; nome fora do BMP não quebra a letra", () => {
    const r = resumoDasVozes([{ nome: "  " }, { nome: "😀 coro" }], [false, false], t(pt));
    expect(r[0]).toEqual({ letra: "1", nome: "1, ligada", ligada: true, frente: false });
    expect(r[1].letra).toBe("😀");
  });
  it("voz com outro nome usa a 1ª letra e o próprio nome", () => {
    const r = resumoDasVozes([{ nome: "parte I" }], [false], t(pt));
    expect(r[0]).toEqual({ letra: "P", nome: "parte I, ligada", ligada: true, frente: false });
  });
  it("com o atalho 'Só a minha voz' (I-67), mostra o que se ouve: à frente, mais baixas, ou a voz tirada desligada", () => {
    const frente = resumoDasVozes(vozes, mudas, t(pt), { voz: 2, modo: "frente" });
    expect(frente.map((x) => x.nome)).toEqual(["Soprano, mais baixa", "Contralto, desligada", "Tenor, à frente", "Baixo, desligada"]);
    expect(frente.map((x) => x.frente)).toEqual([false, false, true, false]);
    const sem = resumoDasVozes(vozes, [false, false, false, false], t(en), { voz: 0, modo: "sem" });
    expect(sem.map((x) => x.ligada)).toEqual([false, true, true, true]);
    expect(sem[1].nome).toBe("Alto, on");
  });
});
