import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAVE_MODO_LEVE, LIMITE_GRAVADOS_LEVE, TAXA_LEVE, definirModoLeve, deveSugerir, dispensarSugestao, lerModoLeve, memoriaDoAparelho, modoLeveLigado } from "../src/lib/modoLeve";
import { criarContexto, opcoesDoContexto } from "../src/lib/saidaAudio";
import { vozesComGravado } from "../src/lib/sintetizadorApoio";
import { Sintetizador } from "../src/lib/sintetizador";
import { FakeCtx, op, reg, vozes } from "./apoio-sintetizador";

const guardado = new Map<string, string>();
let falharArmazenamento = false;
let opcoesRecebidas: unknown[] = [];

beforeEach(() => {
  guardado.clear();
  falharArmazenamento = false;
  opcoesRecebidas = [];
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => {
      if (falharArmazenamento) throw new Error("sem armazenamento");
      return guardado.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (falharArmazenamento) throw new Error("cheio");
      guardado.set(k, v);
    },
  });
  definirModoLeve(false); // uma gravação bem-sucedida solta a escolha da sessão que um teste anterior deixou em memória (armazenamento falho)
  guardado.clear();
  // O falso do sintetizador, agora guardando as opções que o app passa ao construtor.
  vi.stubGlobal(
    "AudioContext",
    class extends FakeCtx {
      constructor(opcoes?: unknown) {
        super();
        opcoesRecebidas.push(opcoes);
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("a preferência do modo leve", () => {
  it("sem nada guardado, tudo desligado (o padrão)", () => {
    expect(lerModoLeve()).toEqual({ ligado: false, dispensado: false });
    expect(modoLeveLigado()).toBe(false);
  });
  it("lixo guardado vira desligado, e só `true` liga", () => {
    for (const lixo of ["não é json", "42", "null", '{"ligado":"sim"}', '{"ligado":1,"dispensado":"x"}']) {
      guardado.set(CHAVE_MODO_LEVE, lixo);
      expect(lerModoLeve()).toEqual({ ligado: false, dispensado: false });
    }
  });
  it("ligar guarda e encerra a sugestão; desligar de novo mantém a sugestão encerrada", () => {
    definirModoLeve(true);
    expect(lerModoLeve()).toEqual({ ligado: true, dispensado: true });
    definirModoLeve(false);
    expect(lerModoLeve()).toEqual({ ligado: false, dispensado: true });
  });
  it("dispensar guarda só o `dispensado`, sem ligar", () => {
    dispensarSugestao();
    expect(lerModoLeve()).toEqual({ ligado: false, dispensado: true });
  });
  it("sem armazenamento (ler e gravar falham), nada lança e a escolha vale na sessão", () => {
    falharArmazenamento = true;
    expect(() => definirModoLeve(true)).not.toThrow();
    expect(lerModoLeve()).toEqual({ ligado: true, dispensado: true });
    expect(modoLeveLigado()).toBe(true);
    expect(() => dispensarSugestao()).not.toThrow();
    expect(lerModoLeve()).toEqual({ ligado: true, dispensado: true });
  });
  it("sem armazenamento e sem escolha, o modo fica desligado", () => {
    falharArmazenamento = true;
    expect(lerModoLeve()).toEqual({ ligado: false, dispensado: false });
  });
});

describe("quando sugerir", () => {
  const pref = { ligado: false, dispensado: false };
  it("sugere com até 4 GB de RAM", () => {
    for (const memoria of [0.25, 1, 2, 3, 4]) expect(deveSugerir({ memoria, pref })).toBe(true);
  });
  it("não sugere com mais de 4 GB, nem quando o WebView não informa", () => {
    for (const memoria of [6, 8]) expect(deveSugerir({ memoria, pref })).toBe(false);
    expect(deveSugerir({ memoria: null, pref })).toBe(false);
  });
  it("não sugere depois de ligado ou dispensado", () => {
    expect(deveSugerir({ memoria: 2, pref: { ligado: true, dispensado: false } })).toBe(false);
    expect(deveSugerir({ memoria: 2, pref: { ligado: false, dispensado: true } })).toBe(false);
  });
  it("lê a RAM do `navigator.deviceMemory` e ignora o que não é número válido", () => {
    vi.stubGlobal("navigator", { deviceMemory: 2 });
    expect(memoriaDoAparelho()).toBe(2);
    for (const lixo of [undefined, "4", 0, -1, NaN, Infinity]) {
      vi.stubGlobal("navigator", { deviceMemory: lixo });
      expect(memoriaDoAparelho()).toBeNull();
    }
    vi.stubGlobal("navigator", undefined);
    expect(memoriaDoAparelho()).toBeNull();
  });
});

describe("o que o modo leve muda no contexto de áudio", () => {
  it("desligado, as opções são as de sempre (automático: nenhuma)", () => {
    expect(opcoesDoContexto({ modo: "automatico", leve: false })).toEqual({});
    expect(opcoesDoContexto({ modo: "atraso", leve: false })).toEqual({ latencyHint: "interactive" });
  });
  it("ligado: 24 kHz e buffer alto; uma escolha explícita da rota continua valendo", () => {
    expect(opcoesDoContexto({ modo: "automatico", leve: true })).toEqual({ latencyHint: "playback", sampleRate: TAXA_LEVE });
    expect(opcoesDoContexto({ modo: "atraso", leve: true })).toEqual({ latencyHint: "interactive", sampleRate: TAXA_LEVE });
  });
  it("criarContexto() sem argumento não pede nada (o afinador e o metrônomo não mudam); com `leve`, pede 24 kHz", () => {
    criarContexto();
    criarContexto({ leve: true });
    expect(opcoesRecebidas).toEqual([{}, { latencyHint: "playback", sampleRate: 24000 }]);
  });
  it("se o navegador recusar a taxa, cai no contexto padrão e o som toca", () => {
    vi.stubGlobal(
      "AudioContext",
      class extends FakeCtx {
        constructor(opcoes?: unknown) {
          super();
          if (opcoes) throw new Error("taxa não suportada");
        }
      },
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => criarContexto({ leve: true })).not.toThrow();
  });
});

describe("o Sintetizador e o modo leve", () => {
  it("desligado, o contexto nasce sem opções de taxa", async () => {
    await new Sintetizador().tocar(vozes, op(60));
    expect(opcoesRecebidas).toEqual([{}]);
  });
  it("ligado, o contexto nasce a 24 kHz", async () => {
    definirModoLeve(true);
    await new Sintetizador().tocar(vozes, op(60));
    expect(opcoesRecebidas).toEqual([{ latencyHint: "playback", sampleRate: 24000 }]);
  });
  it("ligar ou desligar entre dois hinos fecha o contexto velho e cria outro (sem vazar AudioContext)", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(60));
    definirModoLeve(true);
    await s.tocar(vozes, op(60));
    expect(reg.ctxs).toHaveLength(2);
    expect(reg.ctxs[0]!.state).toBe("closed");
    definirModoLeve(false);
    await s.tocar(vozes, op(60));
    expect(reg.ctxs).toHaveLength(3);
    expect(reg.ctxs[1]!.state).toBe("closed");
    expect(opcoesRecebidas[2]).toEqual({});
  });
  it("sem mudar o modo, o contexto é reaproveitado", async () => {
    definirModoLeve(true);
    const s = new Sintetizador();
    await s.tocar(vozes, op(60));
    await s.tocar(vozes, op(60));
    expect(reg.ctxs).toHaveLength(1);
  });
});

describe("o limite de vozes com instrumento gravado", () => {
  const pedidos = ["real_orgao_tirantes", "real_orgao_tirantes", "real_orgao_tirantes", "real_orgao_tirantes"];
  it("sem limite, todas as vozes gravadas valem", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4 })]).toEqual([0, 1, 2, 3]);
  });
  it("com o limite do modo leve, só as primeiras que pedem um gravado", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: LIMITE_GRAVADOS_LEVE })]).toEqual([0, 1]);
  });
  it("vozes sintetizadas não gastam o limite", () => {
    const mistos = ["orgao", "real_orgao_tirantes", "orgao", "real_orgao_tirantes"];
    expect([...vozesComGravado({ instrumentos: mistos, quantas: 4, limite: 1 })]).toEqual([1]);
  });
  it("a voz vazia não gasta o limite: vale a próxima que tem notas", () => {
    expect([...vozesComGravado({ instrumentos: pedidos, quantas: 4, limite: 2, comNotas: (i) => i !== 0 })]).toEqual([1, 2]);
  });
  it("limite 0 e instrumentos ausentes não quebram", () => {
    expect(vozesComGravado({ instrumentos: [], quantas: 3, limite: 0 }).size).toBe(0);
    expect(vozesComGravado({ instrumentos: [undefined], quantas: 1 }).size).toBe(0);
  });
});
