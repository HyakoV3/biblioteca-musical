import { afterEach, describe, expect, it, vi } from "vitest";
import { comQueda, criarAmostrador, faixaDeRam, quedaDaLivre, resumirLeituras, type LeituraDeMemoria } from "../src/lib/diagnosticoMemoria";
import { montarRelatorio, reconstruir, type EntradaDoRelatorio } from "../src/lib/diagnosticoRelatorio";
import { contagem, faixaGb, mb } from "../src/lib/diagnosticoRelatorioCampos";
import { iniciarMonitorDeTrims, lerMemoria, lerMemoriaNativa } from "../src/lib/servicoMemoria";
import { rodarDiagnostico } from "../src/lib/diagnosticoSomTeste";
import { textosDaMemoria } from "../src/lib/diagnosticoSomTextos";
import type { Tr } from "../src/lib/ajustesAcoes";
import { pt } from "../src/lib/i18n/pt";
import { en } from "../src/lib/i18n/en";
import { es } from "../src/lib/i18n/es";
import { mundo } from "./apoio-diagnostico";

const GB = 2 ** 30;
const MB = 2 ** 20;
const vazia: LeituraDeMemoria = { totalBytes: null, livreBytes: null, limiarBytes: null, pouca: null, baixaRam: null, appKb: null, heapBytes: null, deviceGb: null };
const lida = (extra: Partial<LeituraDeMemoria>): LeituraDeMemoria => ({ ...vazia, ...extra });

describe("faixa da RAM e validadores", () => {
  it("o totalMem abaixo do nominal cai na faixa certa", () => {
    expect([2, 3.2, 3.7, 4, 5.6, 7.4, 8, 12].map(faixaDeRam)).toEqual([3, 3, 4, 4, 6, 8, 8, 8]);
    expect([null, NaN, 0, -1].map((x) => faixaDeRam(x))).toEqual([null, null, null, null]);
  });
  it("validadores: faixa só 3/4/6/8, MB em 10 em 10, contagem inteira", () => {
    expect([3, 4, 6, 8, 5, 3.7, "4", null].map(faixaGb)).toEqual([3, 4, 6, 8, null, null, null, null]);
    expect([1234, 1235, 0, -1, NaN, 70000, "9"].map(mb)).toEqual([1230, 1240, 0, null, null, null, null]);
    expect([0, 3, 1000, 1001, 1.5, -1, "2"].map(contagem)).toEqual([0, 3, 1000, null, null, null, null]);
  });
});

describe("amostrador", () => {
  it("guarda o MÍNIMO da RAM livre e o máximo do app, e a contagem de trims", () => {
    const a = criarAmostrador();
    a.somar(lida({ totalBytes: 3.7 * GB, livreBytes: 900 * MB, appKb: 200 * 1024, pouca: false, baixaRam: false }));
    a.somar(null); // leitura que falhou não entra
    a.somar(lida({ totalBytes: 3.7 * GB, livreBytes: 400 * MB, appKb: 260 * 1024, pouca: true, baixaRam: false }));
    a.somar(lida({ totalBytes: 3.7 * GB, livreBytes: 700 * MB, appKb: 230 * 1024, pouca: false, baixaRam: false }));
    expect(a.resumo(2)).toEqual({ ramTotalGb: 4, livreMinMb: 400, appMb: 260, quedaLivreMb: null, heapMb: null, pocaMemoria: true, baixaRam: false, trims: 2, amostras: 3 });
  });
  it("a queda da RAM livre vem da linha de base até o MÍNIMO da música; a base não entra nos mínimos", () => {
    const base = lida({ totalBytes: 3.7 * GB, livreBytes: 1500 * MB, appKb: 900 * 1024 });
    const a = criarAmostrador(base);
    a.somar(lida({ livreBytes: 1200 * MB, appKb: 200 * 1024 }));
    a.somar(lida({ livreBytes: 1100 * MB, appKb: 210 * 1024 }));
    expect(a.resumo(0)).toMatchObject({ livreMinMb: 1100, quedaLivreMb: 400, appMb: 210, ramTotalGb: null });
  });
  it("a queda: RAM livre que SUBIU dá 0 (outro app soltou memória), sem a base ou sem o mínimo, null", () => {
    expect(quedaDaLivre(1000, 700)).toBe(300);
    expect(quedaDaLivre(700, 1000)).toBe(0);
    expect([quedaDaLivre(null, 700), quedaDaLivre(1000, null)]).toEqual([null, null]);
    expect(comQueda(resumirLeituras([lida({ livreBytes: 900 * MB })], null), lida({ livreBytes: null }))?.quedaLivreMb).toBeNull();
    expect(comQueda(null, lida({ livreBytes: 900 * MB }))).toBeNull();
  });
  it("sem leituras, sem resumo; sem a ponte, a faixa vem do deviceMemory de reserva", () => {
    expect(criarAmostrador().resumo(0)).toBeNull();
    expect(resumirLeituras([lida({ deviceGb: 4 })], null)).toMatchObject({ ramTotalGb: 4, livreMinMb: null, pocaMemoria: null, trims: null });
  });
});

describe("relatório com memória", () => {
  const base = { quando: "2026-12-02T14:00:00.000Z", app: { versao: "1", commit: "a" }, contexto: { estado: "running" }, mic: {}, tons: [], acustico: "detectado", veredito: "tudo_ok", nativo: null };
  it("passa pela lista branca: faixa, MB arredondados, nada de campo a mais", () => {
    const memoria = { ramTotalGb: 4, livreMinMb: 437, appMb: 262, quedaLivreMb: 1234.5, heapMb: null, pocaMemoria: true, baixaRam: false, trims: 2, amostras: 3, totalExatoBytes: 3963617280, modelo: "x" };
    const r = montarRelatorio({ ...base, memoria } as unknown as EntradaDoRelatorio);
    expect(r.memoria).toEqual({ ramTotalGb: 4, livreMinMb: 440, appMb: 260, quedaLivreMb: 1230, heapMb: null, pocaMemoria: true, baixaRam: false, trims: 2, amostras: 3 });
    expect(JSON.stringify(r)).not.toContain("3963617280");
  });
  it("a queda da RAM livre passa pelo validador de MB: negativa, absurda ou texto vira null; relatório sem ela lê null", () => {
    for (const quedaLivreMb of [-10, 70000, "300", NaN]) expect(montarRelatorio({ ...base, memoria: { quedaLivreMb } } as unknown as EntradaDoRelatorio).memoria?.quedaLivreMb).toBeNull();
    expect(reconstruir({ ...base, aparelho: {}, memoria: { livreMinMb: 400 } })?.memoria).toMatchObject({ livreMinMb: 400, quedaLivreMb: null });
  });
  it("RAM total fora das faixas vira null; relatório antigo (sem memoria) segue válido com null", () => {
    expect(montarRelatorio({ ...base, memoria: { ramTotalGb: 3.7 } } as unknown as EntradaDoRelatorio).memoria?.ramTotalGb).toBeNull();
    expect(montarRelatorio(base as unknown as EntradaDoRelatorio).memoria).toBeNull();
    expect(reconstruir({ ...base, aparelho: {} })?.memoria).toBeNull();
    expect(reconstruir({ ...base, aparelho: {}, memoria: [1] })?.memoria).toBeNull();
  });
});

describe("a ponte da memória", () => {
  type P = Record<string, unknown>;
  const g = globalThis as { BmServico?: P };
  afterEach(() => {
    delete g.BmServico;
    vi.restoreAllMocks();
  });

  it("sem a ponte devolve o monitor mudo e a leitura só com o que o navegador dá", () => {
    expect(iniciarMonitorDeTrims().parar()).toBeNull();
    expect(lerMemoriaNativa("[]")).toMatchObject({ totalBytes: null });
    vi.stubGlobal("navigator", { deviceMemory: 4 });
    expect(lerMemoria()).toMatchObject({ totalBytes: null, deviceGb: 4 });
    vi.unstubAllGlobals();
  });
  it("lê o JSON do Android com desconfiança", () => {
    g.BmServico = { memoria: () => JSON.stringify({ totalBytes: 4 * GB, livreBytes: "x", pouca: true, appKb: -3 }) };
    expect(lerMemoria()).toMatchObject({ totalBytes: 4 * GB, livreBytes: null, pouca: true, appKb: null });
  });
  it("leitura que lança ou JSON ruim não derruba: campos nativos null", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    g.BmServico = { memoria: () => "não é json" };
    expect(lerMemoria()?.totalBytes ?? null).toBeNull();
    g.BmServico = { memoria: () => { throw new Error("falhou"); } };
    expect(lerMemoria()?.livreBytes ?? null).toBeNull();
    expect(aviso).toHaveBeenCalledTimes(2);
  });
  it("o monitor liga uma vez, para uma vez e repete a contagem; falha ao ligar ou parar vira null", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const iniciar = vi.fn();
    const parar = vi.fn(() => 3);
    g.BmServico = { iniciarMonitorDeMemoria: iniciar, pararMonitorDeMemoria: parar };
    const m = iniciarMonitorDeTrims();
    expect([m.parar(), m.parar()]).toEqual([3, 3]);
    expect([iniciar.mock.calls.length, parar.mock.calls.length]).toEqual([1, 1]);
    g.BmServico = { iniciarMonitorDeMemoria: () => { throw new Error("x"); }, pararMonitorDeMemoria: parar };
    expect(iniciarMonitorDeTrims().parar()).toBeNull();
    g.BmServico = { iniciarMonitorDeMemoria: iniciar, pararMonitorDeMemoria: () => { throw new Error("y"); } };
    expect(iniciarMonitorDeTrims().parar()).toBeNull();
    expect(aviso).toHaveBeenCalledTimes(2);
  });
});

describe("a etapa da música amostra a memória", () => {
  it("lê no começo, no meio e no fim, guarda o mínimo e a contagem, e para o monitor", async () => {
    const livres = [900, 300, 600, 800];
    let lidas = 0;
    const parar = vi.fn(() => 4);
    const m = mundo([{}], { memoria: () => lida({ totalBytes: 3.8 * GB, livreBytes: livres[Math.min(lidas++, 3)]! * MB }), iniciarTrims: () => ({ parar }) });
    const r = await rodarDiagnostico(m.deps, m.controle);
    // A 1.ª leitura (900) é a linha de base, no começo do teste: ela não entra nas amostras da música, mas dá a queda (900 - 300).
    expect(r!.memoria).toMatchObject({ ramTotalGb: 4, livreMinMb: 300, quedaLivreMb: 600, trims: 4, amostras: 3 });
    expect(parar).toHaveBeenCalled();
  });
  it("memória que lança ou monitor que não liga não derrubam o teste", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const m = mundo([{}], { memoria: () => { throw new Error("x"); }, iniciarTrims: () => { throw new Error("y"); } });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("tudo_ok");
    expect(r!.memoria).toBeNull();
  });
  it("cancelado no meio da música: o monitor é parado mesmo assim", async () => {
    const parar = vi.fn(() => 0);
    const m = mundo([{}], { cancelarEm: "musica", iniciarTrims: () => ({ parar }) });
    expect(await rodarDiagnostico(m.deps, m.controle)).toBeNull();
    expect(parar).toHaveBeenCalled();
  });
});

describe("a tela mostra a queda da RAM livre com a ressalva", () => {
  const preencher = (dic: Record<string, string>): Tr => ((chave: string, p: Record<string, string | number> = {}) => dic[chave]!.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k]))) as Tr;
  const memoria = { ramTotalGb: 4, livreMinMb: 400, appMb: 90, quedaLivreMb: 350, heapMb: 10, pocaMemoria: false, baixaRam: false, trims: 0, amostras: 3 };
  const relatorio = (m: typeof memoria | null) =>
    reconstruir({ quando: "2026-12-02T14:00:00.000Z", app: { versao: "1", commit: "a" }, contexto: { estado: "running", razaoRelogio: 1, baseLatencyMs: 10 }, mic: {}, tons: [], acustico: "detectado", veredito: "tudo_ok", aparelho: {}, memoria: m })!;
  for (const [idioma, dic, trecho] of [["pt", pt, "não é só do app"], ["en", en, "not only the app"], ["es", es, "no es solo de la app"]] as const) {
    it(`${idioma}: a linha da queda vem depois da RAM livre, com o número e o aviso de que não é só do app`, () => {
      const linhas = textosDaMemoria(preencher(dic), relatorio(memoria));
      const i = linhas.findIndex((l) => l.includes("350"));
      expect(i).toBe(linhas.findIndex((l) => l.includes("400")) + 1);
      expect(linhas[i]).toContain(trecho);
    });
  }
  it("sem a queda (relatório antigo ou sem a linha de base), a linha não aparece", () => {
    const linhas = textosDaMemoria(preencher(pt), relatorio({ ...memoria, quedaLivreMb: null as unknown as number }));
    expect(linhas.some((l) => l.startsWith("Queda"))).toBe(false);
    expect(linhas.length).toBeGreaterThan(0);
  });
});
