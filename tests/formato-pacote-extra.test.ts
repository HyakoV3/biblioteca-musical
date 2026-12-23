import { describe, expect, it } from "vitest";
import { faixaValida } from "../src/lib/indice/indice-extras";
import sintetico from "../src-tauri/tests/fixtures/pacote-extra-sintetico.json";

// Contrato dos pacotes extras de hinos (docs/FORMATO.md, "Pacotes extras de hinos"), sobre a fixture SINTÉTICA (o mesmo arquivo que o leitor Rust testa).
type Cred = { letra?: string; musica?: string; traducao?: string; edicao?: string; licenca?: string; risco?: string };
type Pacote = { versao: number; hinario: { id: string; nome: string; faixa?: [number, number]; licenca?: string; numerado?: boolean }; hinos: { numero: number; creditos?: Cred }[] };
const p = sintetico as unknown as Pacote;

describe("contrato do pacote extra (fixture sintética)", () => {
  it("o id é um texto minúsculo permitido e não é reservado", () => {
    expect(p.hinario.id).toMatch(/^[a-z0-9][a-z0-9-]{1,31}$/);
    expect(["exemplo", "principal"]).not.toContain(p.hinario.id);
  });
  it("a faixa fica dentro de um bloco (k*1000+1 até k*1000+999) e todo hino cai nela", () => {
    const [ini, fim] = p.hinario.faixa!;
    expect(ini % 1000).toBe(1);
    expect(ini).toBeGreaterThanOrEqual(1001);
    expect(fim).toBeGreaterThanOrEqual(ini);
    expect(fim).toBeLessThanOrEqual(ini + 998);
    expect(p.hinos.every((h) => h.numero >= ini && h.numero <= fim)).toBe(true);
  });
  it("numerado é opcional e, quando vem, é boolean (a fixture esconde o número na tela)", () => {
    expect(p.hinario.numerado).toBe(false);
  });
  it("licença do pacote e créditos respeitam os limites (300, 200 e 80 caracteres) e o risco é baixo, medio ou alto", () => {
    expect(p.hinario.licenca!.length).toBeLessThanOrEqual(300);
    for (const { creditos: c } of p.hinos) {
      for (const k of ["letra", "musica", "traducao", "edicao"] as const) expect((c?.[k] ?? "").length).toBeLessThanOrEqual(200);
      expect((c?.licenca ?? "").length).toBeLessThanOrEqual(80);
      if (c?.risco !== undefined) expect(["baixo", "medio", "alto"]).toContain(c.risco);
    }
  });
  // O invariante da faixa: 1 a 999 é do hinário principal (o Rust recusa `numero >= 1000` nele: `principal_nao_aceita_numero_reservado`) e cada pacote extra fica
  // num bloco k*1000+1 ... k*1000+999 com k >= 1 (o Rust recusa hino fora da faixa: `fora_da_faixa`). O lado do app (índice) recusa a faixa que invade o principal.
  it("o hinário principal fica abaixo de 1000 e a faixa de um pacote extra nunca invade o principal nem cruza blocos", () => {
    expect(p.hinos.every((h) => h.numero >= 1000)).toBe(true);
    for (const f of [[1, 999], [900, 1100], [1000, 1999], [1001, 2000], [1500, 1999], [1001, 1000]]) expect(faixaValida(f), JSON.stringify(f)).toBe(false);
    for (const f of [[1001, 1999], [1001, 1100], [2001, 2999]]) expect(faixaValida(f), JSON.stringify(f)).toBe(true);
  });
});
