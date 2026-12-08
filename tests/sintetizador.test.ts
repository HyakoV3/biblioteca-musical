import { describe, expect, it, vi } from "vitest";
import { PADRAO } from "../src/lib/instrumentos";
import { Sintetizador, notasAPartirDe, type Voz } from "../src/lib/sintetizador";
import { deslocarVozes, vozesEmLaco } from "../src/lib/reproducaoLaco";
import { FakeCtx, interno, notas, op, reg, tocandoComSuspensoesZeradas, vozes } from "./apoio-sintetizador";

// Toca com as contagens de suspensão zeradas, roda `acao` e devolve o sintetizador.
async function tocandoEDepois(acao: (s: Sintetizador) => void) {
  const s = await tocandoComSuspensoesZeradas();
  acao(s);
  return s;
}

describe("notasAPartirDe (função pura)", () => {
  it("posição 0, negativa, NaN e além do fim", () => {
    expect(notasAPartirDe(notas, 0)).toEqual(notas);
    expect(notasAPartirDe(notas, -3)).toEqual(notas);
    expect(notasAPartirDe(notas, NaN)).toEqual(notas);
    expect(notasAPartirDe(notas, 12)).toEqual([]);
    expect(notasAPartirDe(notas, 99)).toEqual([]);
  });
  it("no meio de uma nota ela segue com a duração que sobra", () => {
    expect(notasAPartirDe(notas, 6)).toEqual([[0, 2, 62], [2, 4, 64]]);
    expect(notasAPartirDe(notas, 4)).toEqual([[0, 4, 62], [4, 4, 64]]);
  });
  it("não altera a entrada", () => {
    notasAPartirDe(notas, 6);
    expect(notas).toHaveLength(3);
  });
});

describe("Sintetizador", () => {
  it("se o resume() nunca resolve, desiste no prazo e avisa (rejeita) em vez de deixar o hino mudo em silêncio", async () => {
    vi.useFakeTimers();
    try {
      const s = new Sintetizador();
      const antes = vi.spyOn(FakeCtx.prototype, "resume").mockImplementation(function (this: FakeCtx) {
        this.state = "suspended"; // o contexto fica suspenso e o resume() nunca volta
        return new Promise(() => {});
      });
      const r = s.tocar(vozes, op(120));
      const falhou = expect(r).rejects.toThrow("não está rodando");
      await vi.advanceTimersByTimeAsync(1600);
      await falhou;
      expect(reg.ctxs[0].state).toBe("closed"); // o contexto que não subiu é fechado
      antes.mockRestore();
    } finally {
      vi.useRealTimers();
    }
  });
  it("no caso normal (resume rápido) não deixa temporizador do prazo pendurado", async () => {
    vi.useFakeTimers();
    try {
      const s = new Sintetizador();
      await s.tocar(vozes, op(120));
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
  it("a falha do resume() vai como causa do erro (o diagnóstico não perde o motivo real)", async () => {
    const s = new Sintetizador();
    const motivo = new Error("NotAllowedError: bloqueado");
    const antes = vi.spyOn(FakeCtx.prototype, "resume").mockImplementation(function (this: FakeCtx) {
      this.state = "suspended";
      return Promise.reject(motivo);
    });
    const erro = await s.tocar(vozes, op(120)).catch((e: Error) => e);
    antes.mockRestore();
    expect((erro as Error).message).toContain("não está rodando");
    expect((erro as Error).cause).toBe(motivo);
  });
  it("se o resume() resolve com o contexto ainda suspenso, rejeita; e o próximo Tocar cria outro contexto e funciona", async () => {
    const s = new Sintetizador();
    const antes = vi.spyOn(FakeCtx.prototype, "resume").mockImplementation(async function (this: FakeCtx) {
      this.state = "suspended";
    });
    await expect(s.tocar(vozes, op(120))).rejects.toThrow("não está rodando");
    antes.mockRestore();
    await s.tocar(vozes, op(120)); // o falso nasce rodando
    expect(reg.ctxs).toHaveLength(2);
    expect(reg.ctxs[1].state).toBe("running");
  });
  it("pedir um ponto com o hino pausado num contexto que nasceu rodando o suspende (a tela diz pausado)", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120), { aPartirDe: 4, pausado: true });
    expect(reg.suspend).toBe(1);
    expect(reg.resume).toBe(0);
    expect(reg.ctxs[0].state).toBe("running"); // o falso não muda o estado: o que importa é que o pedido de suspensão foi feito
  });
  it("pedir um ponto com o hino pausado num contexto já suspenso não suspende de novo", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(120));
    reg.ctxs[0].state = "suspended";
    reg.suspend = 0;
    await s.tocar(vozes, op(120), { aPartirDe: 4, pausado: true });
    expect(reg.suspend).toBe(0);
  });
  it("parar suspende o contexto (parado, a thread de áudio não deve calcular silêncio); tocar de novo o retoma", async () => {
    const s = await tocandoEDepois((x) => x.parar());
    expect(reg.suspend).toBe(1);
    reg.ctxs[0].state = "suspended"; // o falso não muda o estado sozinho
    s.parar();
    expect(reg.suspend).toBe(1); // já suspenso: não suspende de novo
    reg.resume = 0;
    const antes = vi.spyOn(FakeCtx.prototype, "resume").mockImplementation(async function (this: FakeCtx) {
      reg.resume++;
      this.state = "running"; // o contexto de verdade volta a rodar com o resume()
    });
    await s.tocar(vozes, op(120));
    antes.mockRestore();
    expect(reg.resume).toBe(1);
  });
  it("tocar sobre um hino que toca (salto na barra, troca de andamento) não suspende: só o Parar suspende", async () => {
    const s = await tocandoComSuspensoesZeradas();
    await s.tocar(vozes, op(100), { aPartirDe: 4 });
    await s.tocar(vozes, op(90), { aPartirDe: 8 });
    expect(reg.suspend).toBe(0);
  });
  it("fechar não suspende (fecha o contexto)", async () => {
    await tocandoEDepois((x) => x.fechar());
    expect(reg.suspend).toBe(0);
    expect(reg.ctxs[0].state).toBe("closed");
  });
  it("o contexto vale enquanto a saída e o modo são os mesmos, e é refeito (o velho fechado) quando a pessoa troca de saída", async () => {
    const guardado = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v) });
    let rota = "alto-falante";
    vi.stubGlobal("BmServico", { rotaDeSaida: () => rota });
    const s = new Sintetizador();
    await s.tocar(vozes, op(120));
    await s.tocar(vozes, op(120));
    expect(reg.ctxs.length).toBe(1);
    rota = "usb";
    await s.tocar(vozes, op(120));
    expect(reg.ctxs.length).toBe(2);
    expect((reg.ctxs[0] as unknown as { state: string }).state).toBe("closed");
    await s.tocar(vozes, op(120));
    expect(reg.ctxs.length).toBe(2);
    guardado.set("prefs.saida-audio", JSON.stringify({ usb: "estavel" }));
    await s.tocar(vozes, op(120));
    expect(reg.ctxs.length).toBe(3);
    s.parar();
  });

  it("toca do começo: duração, retomada do relógio e notas agendadas", async () => {
    const s = new Sintetizador();
    const dur = await s.tocar(vozes, op(60));
    expect(dur).toBeCloseTo(12, 9); // 12 batidas a 60 bpm
    expect(reg.resume).toBe(1);
    expect(reg.osc).toHaveLength(3);
  });

  it("metais passam por um filtro de abertura; órgão e palhetas, não", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(60, { instrumentos: ["trombone"] }));
    expect(reg.filtros).toHaveLength(3);
    // O Q do lowpass do Web Audio é em dB: o Butterworth (1/√2) é -3,01 dB; passar 0,707 daria um pico de ressonância.
    const q = (reg.filtros[0] as { Q: { value: number } }).Q.value;
    expect(q).toBeCloseTo(-3.0103, 3);
    reg.filtros.length = 0;
    await s.tocar(vozes, op(60, { instrumentos: ["fagote"] }));
    await s.tocar(vozes, op(60, { instrumentos: ["orgao_principal"] }));
    expect(reg.filtros).toHaveLength(0);
  });

  it("cria uma onda por (instrumento, altura), não por nota", async () => {
    const s = new Sintetizador();
    const repetidas: Voz[] = [{ nome: "S", notas: [[0, 1, 60], [1, 1, 60], [2, 1, 62], [3, 1, 60]] }];
    await s.tocar(repetidas, op(60, { instrumentos: ["oboe"] }));
    expect(reg.ondas).toBe(2); // 60 e 62
    await s.tocar(repetidas, op(60, { instrumentos: ["oboe"] })); // reagendar reaproveita
    expect(reg.ondas).toBe(2);
    await s.tocar(repetidas, op(60, { instrumentos: ["oboe"], transposicao: 2 })); // 62 e 64: só o 64 é novo
    expect(reg.ondas).toBe(3);
  });

  it("reagenda na pausa com outro andamento, a partir da posição", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(60));
    reg.osc.length = 0;
    const dur = await s.tocar(vozes, op(120), { aPartirDe: 6, pausado: true });
    expect(reg.resume).toBe(1); // reagendar na pausa NÃO retoma o relógio sozinho
    expect(dur).toBeCloseTo(6, 9); // 12 batidas a 120 bpm
    expect(s.decorrido()).toBeCloseTo(3, 9); // 6 batidas a 120 bpm
    expect(reg.osc).toHaveLength(2); // a nota que atravessa o ponto e a última

    reg.ctxs[0].currentTime = 1.1; // 1 s depois do início agendado (0 + 0,1 de atraso)
    expect(s.decorrido()).toBeCloseTo(4, 9);
  });

  it("reagendar no começo vale como tocar do começo; além do fim não sobra nada", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(60));
    let dur = await s.tocar(vozes, op(60, { transposicao: 2 }), { aPartirDe: 0, pausado: true });
    expect(dur).toBeCloseTo(12, 9);
    expect(s.decorrido()).toBeCloseTo(0, 9);
    reg.osc.length = 0;
    dur = await s.tocar(vozes, op(60), { aPartirDe: 12, pausado: true });
    expect(reg.osc).toHaveLength(0);
    expect(dur).toBeCloseTo(12, 9);
  });

  it("audivel() desconta a latência da saída, só enquanto o relógio roda", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(60));
    const ctx = reg.ctxs[0];
    ctx.currentTime = 2.1; // 2 s depois do início
    expect(s.audivel()).toBeCloseTo(2, 9);
    ctx.outputLatency = 0.15;
    expect(s.audivel()).toBeCloseTo(1.85, 9);
    ctx.outputLatency = Number.NaN;
    expect(s.audivel()).toBeCloseTo(2, 9);
    ctx.outputLatency = 0.15;
    ctx.state = "suspended"; // na pausa vale o decorrido
    expect(s.audivel()).toBeCloseTo(2, 9);
  });
});


// I-16: o laço agenda as voltas à frente, no MESMO relógio do áudio. Trecho de 4 a 12 (L = 8 batidas = 4 s a 120 bpm), 2 voltas por bloco.
describe("Sintetizador.acrescentar (laço)", () => {
  const trecho = { a: 4, b: 12 };
  const tocarBloco = async () => {
    const s = new Sintetizador();
    const bloco = vozesEmLaco(vozes, { ...trecho, n: 2 });
    await s.tocar(deslocarVozes(bloco, trecho.a), op(120), { aPartirDe: trecho.a });
    return { s, bloco };
  };
  const inicios = (de: number) => reg.osc.slice(de).map((o) => o.t0 ?? NaN);

  it("o primeiro som do bloco seguinte cai exatamente em início + 2·L, sem lacuna nem reagendar", async () => {
    const { s, bloco } = await tocarBloco();
    const antes = reg.osc.length;
    expect(Math.min(...inicios(0))).toBeCloseTo(0.1); // ATRASO_INICIAL
    s.acrescentar(bloco, trecho.a + 2 * 8);
    expect(Math.min(...inicios(antes))).toBeCloseTo(0.1 + 2 * 8 * 0.5);
    const segundo = reg.osc.length;
    s.acrescentar(bloco, trecho.a + 4 * 8);
    expect(Math.min(...inicios(segundo))).toBeCloseTo(0.1 + 4 * 8 * 0.5);
    expect(reg.ctxs).toHaveLength(1);
  });

  it("só guarda as fontes dos dois últimos blocos, e depois de parar não agenda nada", async () => {
    const { s, bloco } = await tocarBloco();
    const porBloco = interno(s).fontes.length;
    for (let k = 1; k <= 4; k++) s.acrescentar(bloco, trecho.a + 2 * 8 * k);
    expect(interno(s).fontes).toHaveLength(2 * porBloco);
    s.parar();
    const antes = reg.osc.length;
    s.acrescentar(bloco, 100);
    expect(reg.osc.length).toBe(antes);
  });
});
