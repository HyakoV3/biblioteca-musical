import { describe, expect, it, vi } from "vitest";
import type { Cena } from "../src/lib/agendamento";
import type { InstrumentoGravado } from "../src/lib/gravados";
import { agendarVozes, calarFontes } from "../src/lib/sintetizadorApoio";

const cena = { ctx: {}, opcoes: { instrumentos: [], transposicao: 0 }, aPartirDe: 0, seg: 0.5, inicio: 0, ondas: new Map() } as unknown as Cena;
const voz = { nome: "S", notas: [[0, 1, 60]] as [number, number, number][] };
const gravado = (start = vi.fn()) => ({ start, stop: vi.fn(), scheduler: { stop: vi.fn() } }) as unknown as InstrumentoGravado & { stop: ReturnType<typeof vi.fn> };

describe("agendarVozes (falha no meio)", () => {
  it("registra cada voz ao agendar: se a voz k lança, as anteriores ainda podem ser paradas", () => {
    const a = gravado();
    const b = gravado();
    const falha = gravado(
      vi.fn(() => {
        throw new Error("falhou");
      }),
    );
    const registro = { fontes: [], reaisAtivos: [] as InstrumentoGravado[] };
    expect(() => agendarVozes({ cena, vozes: [voz, voz, voz], reais: [a, b, falha], ganhos: [], registro })).toThrow("falhou");
    expect(registro.reaisAtivos).toEqual([a, b]);
    calarFontes(registro.fontes, registro.reaisAtivos);
    expect(a.stop).toHaveBeenCalled();
    expect(b.stop).toHaveBeenCalled();
  });
});
