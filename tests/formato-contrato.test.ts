import { describe, expect, it } from "vitest";
import exemplo from "../src-tauri/exemplo/hinario.json";
import conversor from "../src-tauri/tests/fixtures/hinario-conversor.json";

// Contrato do formato (docs/FORMATO.md, seção "Contrato"): o que o app lê de um hinário. Vale para o pacote de exemplo embutido e para a fixture
// congelada da saída do conversor mscx2json (a mesma que o teste Rust `saida_do_conversor_mscx2json_e_aceita` lê).
type Par = [number, number];
type Nota = [number, number, number];
type Voz = { nome: string; notas: Nota[] };
type Hino = {
  numero: number; titulo: string; titulos?: Record<string, string>; autoria?: string; tonalidade?: string; andamento: number; letra?: string[];
  vozes: Voz[]; formula?: Par; final?: { vozes: Voz[] }; introducao?: { vozes: Voz[] };
  compassos?: { normal: [number, number][]; final?: [number, number][]; introducao?: [number, number][] };
  sincronia?: { normal?: { estrofe: number; linhas: [number, number, number][][] }[]; final?: unknown[] };
};
type Pacote = { versao: number; hinario: { id: string; nome: string; idioma?: string }; hinos: Hino[] };

const crescente = (xs: number[]) => xs.every((x, i) => Number.isFinite(x) && x >= 0 && (i === 0 || x > xs[i - 1]!));

const todasAsVozes = (h: Hino) => [...h.vozes, ...(h.final?.vozes ?? []), ...(h.introducao?.vozes ?? [])];
const listasDeCompassos = (h: Hino) => [h.compassos?.normal, h.compassos?.final, h.compassos?.introducao].filter((l): l is [number, number][] => !!l);
const trechosDaSincronia = (h: Hino) => (h.sincronia?.normal ?? []).flatMap((e) => e.linhas.flat());

function cabecalho(p: Pacote) {
  expect(p.versao).toBe(1);
  expect(p.hinario.id).toMatch(/\S/);
  expect(p.hinario.nome).toMatch(/\S/);
  if (p.hinario.idioma !== undefined) expect(p.hinario.idioma).toMatch(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/);
}

function numeros(p: Pacote) {
  expect(p.hinos.length).toBeGreaterThan(0);
  const nums = p.hinos.map((h) => h.numero);
  expect(nums.every((n) => Number.isInteger(n) && n > 0)).toBe(true);
  expect(new Set(nums).size).toBe(nums.length);
}

function notas(h: Hino) {
  expect(h.titulo, `hino ${h.numero}`).toMatch(/\S/);
  expect(h.andamento).toBeGreaterThan(0);
  expect(h.vozes.length).toBeGreaterThan(0);
  for (const v of todasAsVozes(h)) {
    expect(v.nome).toMatch(/\S/);
    for (const [i, d, m] of v.notas) expect(i >= 0 && d > 0 && Number.isInteger(m) && m >= 0 && m <= 127, `hino ${h.numero}`).toBe(true);
  }
}

function vozesIguais(h: Hino) {
  const nomes = h.vozes.map((v) => v.nome);
  if (h.final) expect(h.final.vozes.map((v) => v.nome)).toEqual(nomes);
  if (h.introducao) expect(h.introducao.vozes.map((v) => v.nome)).toEqual(nomes);
}

function compassos(h: Hino) {
  for (const lista of listasDeCompassos(h)) {
    expect(lista.length).toBeGreaterThan(0);
    expect(crescente(lista.map(([t]) => t)), `hino ${h.numero}`).toBe(true);
    expect(lista.every(([, c]) => Number.isInteger(c) && c >= 0)).toBe(true);
  }
}

function formula(h: Hino) {
  if (!h.formula) return;
  const [n, d] = h.formula;
  expect(n >= 1 && n <= 32 && Number.isInteger(n)).toBe(true);
  expect([1, 2, 4, 8, 16]).toContain(d);
}

function sincronia(h: Hino) {
  for (const e of h.sincronia?.normal ?? []) expect(Number.isInteger(e.estrofe) && e.estrofe > 0).toBe(true);
  for (const [t, a, b] of trechosDaSincronia(h)) expect(t >= 0 && a >= 0 && b >= a, `hino ${h.numero}`).toBe(true);
}

function confere(nome: string, p: Pacote) {
  describe(`contrato do formato: ${nome}`, () => {
    it("cabeçalho: versao 1, hinario.id e hinario.nome em texto", () => cabecalho(p));
    it("ao menos um hino, com números inteiros positivos sem repetição", () => numeros(p));
    it("cada hino traz titulo, andamento e vozes com notas [início, duração, midi] válidas", () => p.hinos.forEach(notas));
    it("final e introdução têm as mesmas vozes (nomes) do hino", () => p.hinos.forEach(vozesIguais));
    it("compassos: listas não vazias com tempos estritamente crescentes e índices inteiros", () => p.hinos.forEach(compassos));
    it("formula, quando presente: numerador até 32 e denominador potência de 2 até 16", () => p.hinos.forEach(formula));
    it("sincronia, quando presente: estrofes numeradas e trechos [tempo, início, fim] com início <= fim", () => p.hinos.forEach(sincronia));
  });
}

confere("pacote de exemplo embutido (src-tauri/exemplo/hinario.json)", exemplo as unknown as Pacote);
confere("saída congelada do conversor mscx2json", conversor as unknown as Pacote);
