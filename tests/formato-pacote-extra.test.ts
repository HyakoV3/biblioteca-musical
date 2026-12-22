import { describe, expect, it } from "vitest";
import sintetico from "../src-tauri/tests/fixtures/pacote-extra-sintetico.json";

// Contrato dos pacotes extras de hinos (docs/FORMATO.md, "Pacotes extras de hinos"), sobre a fixture SINTÉTICA (o mesmo arquivo que o leitor Rust testa).
type Cred = { letra?: string; musica?: string; traducao?: string; edicao?: string; licenca?: string; risco?: string };
type Pacote = { versao: number; hinario: { id: string; nome: string; faixa?: [number, number]; licenca?: string }; hinos: { numero: number; creditos?: Cred }[] };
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
  it("licença do pacote e créditos respeitam os limites (300, 200 e 80 caracteres) e o risco é baixo, medio ou alto", () => {
    expect(p.hinario.licenca!.length).toBeLessThanOrEqual(300);
    for (const { creditos: c } of p.hinos) {
      for (const k of ["letra", "musica", "traducao", "edicao"] as const) expect((c?.[k] ?? "").length).toBeLessThanOrEqual(200);
      expect((c?.licenca ?? "").length).toBeLessThanOrEqual(80);
      if (c?.risco !== undefined) expect(["baixo", "medio", "alto"]).toContain(c.risco);
    }
  });
});
