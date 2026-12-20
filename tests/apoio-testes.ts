import { expect, vi } from "vitest";

/** localStorage simples, em memória: devolve o objeto com o que foi gravado (chave -> texto). Quem chama deve desfazer com `vi.unstubAllGlobals()` num `afterEach`. */
export function instalarArmazenamentoEmMemoria(): Record<string, string> {
  const mem: Record<string, string> = {};
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => (k in mem ? mem[k] : null),
    setItem: (k: string, v: string) => {
      mem[k] = String(v);
    },
    removeItem: (k: string) => {
      delete mem[k];
    },
  });
  return mem;
}

/** Gerador pseudoaleatório fixo (mulberry32). */
export function aleatorio(semente: number): () => number {
  let a = semente;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** O SHA-256 dos bytes, em hex minúsculo (64 dígitos). Escrito à parte do `sha256Hex` do app, para o teste não conferir o código com ele mesmo. */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const resumo = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return [...new Uint8Array(resumo)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** O `replacer` do `JSON.stringify` (ex.: arredondar os números antes do hash). */
type Substituto = (chave: string, v: unknown) => unknown;

/** O SHA-256 em hex do `JSON.stringify(valor, replacer)`: o hash de caracterização de uma saída. */
export function hashDoJson(valor: unknown, replacer?: Substituto): Promise<string> {
  return sha256Hex(new TextEncoder().encode(JSON.stringify(valor, replacer)));
}

/** A lista de escalas é estritamente crescente. */
export function expectCrescente(escalas: readonly number[]): void {
  for (let i = 1; i < escalas.length; i++) expect(escalas[i]).toBeGreaterThan(escalas[i - 1]);
}

/** Um limitador de passo: dentro dos limites passa; fora vira o limite; inválido vira o padrão. Pré-condição: 3 <= ultimo < 99 (usa 2.6 e 99 como entradas). */
export function expectLimitador(opcoes: { limitar: (v: unknown) => number; padrao: number; ultimo: number }): void {
  const { limitar, padrao, ultimo } = opcoes;
  expect(limitar(0)).toBe(0);
  expect(limitar(ultimo)).toBe(ultimo);
  expect(limitar(-3)).toBe(0);
  expect(limitar(99)).toBe(ultimo);
  expect(limitar(2.6)).toBe(3); // arredonda
  for (const ruim of [NaN, Infinity, "2", null, undefined, {}, []]) expect(limitar(ruim)).toBe(padrao);
}

/** As pontas da lista de escalas, o padrão (1 = 100%) no índice certo e a lista crescente. */
export function expectEscalas(opcoes: { escalas: readonly number[]; primeira: number; ultima: number; padrao: number }): void {
  const { escalas, primeira, ultima, padrao } = opcoes;
  expect(escalas[0]).toBe(primeira);
  expect(escalas[escalas.length - 1]).toBe(ultima);
  expect(escalas[padrao]).toBe(1);
  expectCrescente(escalas);
}

/** A escala de um passo: o primeiro, o padrão e, fora dos limites, a escala da ponta mais próxima. Pré-condição: menos de 100 passos (usa 100 como passo fora do limite). */
export function expectEscalaDoPasso(opcoes: { escalaDo: (v: number) => number; primeira: number; ultima: number; padrao: number }): void {
  const { escalaDo, primeira, ultima, padrao } = opcoes;
  expect(escalaDo(0)).toBe(primeira);
  expect(escalaDo(padrao)).toBe(1);
  expect(escalaDo(100)).toBe(ultima);
  expect(escalaDo(-1)).toBe(primeira);
}

/** Confere, caso a caso, que `fn(entrada)` devolve a saída esperada: `[entrada, saída][]`. */
export function esperarSaidas<A, R>(fn: (entrada: A) => R, casos: readonly (readonly [A, R])[]): void {
  for (const [entrada, saida] of casos) expect(fn(entrada), String(entrada)).toBe(saida);
}

/** A lista de recentes: o repetido sobe ao topo sem duplicar e a lista guarda no máximo `max` (o último de `extras` fica no topo). */
export function esperarListaDeRecentes<T>(adicionar: (lista: T[], item: T) => T[], a: T, b: T, extras: readonly T[], max: number): void {
  let l = adicionar([], a);
  l = adicionar(l, b);
  l = adicionar(l, a);
  expect(l).toEqual([a, b]);
  for (const x of extras) l = adicionar(l, x);
  expect(l).toHaveLength(max);
  expect(l[0]).toEqual(extras[extras.length - 1]);
}
