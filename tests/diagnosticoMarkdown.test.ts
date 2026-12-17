import { describe, expect, it } from "vitest";
import { itensDoResultado, resultadoEmMarkdown } from "../src/lib/diagnosticoMarkdown";
import { montarRelatorio, type EntradaDoRelatorio } from "../src/lib/diagnosticoRelatorio";

// O tradutor de teste devolve a chave e os parâmetros, para conferir o que foi pedido sem depender do idioma.
const t = ((c: string, p?: Record<string, string | number>) => (p ? `${c}${JSON.stringify(p)}` : c)) as never;

const relatorio = (extra: Record<string, unknown> = {}) =>
  montarRelatorio({
    quando: "2026-12-17T10:00:00.000Z",
    app: { versao: "0.3.45", commit: "abc1234" },
    userAgent: "Mozilla/5.0 (Linux; Android 13; 23028RN4DG Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36",
    contexto: { modo: "automatico", rota: "alto-falante", estado: "running", sampleRate: 48000, baseLatencyMs: 10, outputLatencyMs: 40, razaoRelogio: 1 },
    ouviu: "sim",
    mic: { estado: "ok", permissao: "granted", muted: false, readyState: "live", echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    tons: [{ hz: 1000, nivelDb: -30, snrDb: 31, resultado: "detectado" }],
    acustico: "detectado",
    veredito: "tudo_ok",
    nativo: { volumeMidia: 7, volumeMaximo: 15, mudo: true, modo: 0, tocandoMidia: false, saidas: ["alto-falante"] },
    ...extra,
  } as unknown as EntradaDoRelatorio);

describe("resultado do diagnóstico em Markdown", () => {
  it("o volume, o mudo e as saídas viram itens, na ordem da tela", () => {
    const itens = itensDoResultado(t, relatorio());
    expect(itens[0]).toContain("diag.det_volume");
    expect(itens[1]).toBe("diag.det_mudo");
    expect(itens[2]).toContain("diag.det_saidas");
  });

  it("sem dados nativos, não há item de volume, de mudo nem de saídas", () => {
    const itens = itensDoResultado(t, relatorio({ nativo: null }));
    expect(itens.some((x) => x.startsWith("diag.det_volume") || x === "diag.det_mudo" || x.startsWith("diag.det_saidas"))).toBe(false);
  });

  it("o texto tem o veredito como título (###), a explicação e uma lista com '- ' por item, sem HTML", () => {
    const md = resultadoEmMarkdown(t, relatorio());
    const linhas = md.split("\n");
    expect(linhas[0]).toBe("### diag.veredito.tudo_ok");
    expect(md).toContain("\n\n- diag.det_volume");
    expect(linhas.filter((l) => l.startsWith("- ")).length).toBe(itensDoResultado(t, relatorio()).length);
    expect(md).not.toMatch(/<\/?(ul|li|h3|p)\b/);
  });

  it("sem nenhum item, fica só o título e a explicação (sem lista vazia)", () => {
    // Um relatório sem nada para listar: sem dados do Android, sem música, sem laço, sem memória e sem repetição.
    const vazio = { ...relatorio(), nativo: null, musica: null, laco: null, memoria: null, contexto: { ...relatorio().contexto, repeticaoPadrao: null } } as never;
    expect(itensDoResultado(t, vazio)).toEqual([]);
    const md = resultadoEmMarkdown(t, vazio);
    expect(md.startsWith("### diag.veredito.tudo_ok")).toBe(true);
    expect(md.split("\n").some((l) => l.startsWith("- "))).toBe(false);
  });
});
