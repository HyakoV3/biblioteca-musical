import { afterEach, describe, expect, it, vi } from "vitest";
import { CLIQUE_FORTE, CLIQUE_FRACO, CLIQUE_MEDIO, COMPASSOS, Metronomo, ehComposto, perfilDoClique } from "../src/lib/metronomo";

describe("Metronomo (casca): só os tempos", () => {
  afterEach(() => vi.useRealTimers());

  it("com 6/8 por tempo agenda um clique a cada 3 colcheias, sem o clique médio, e a leitura mostra 2 marcas", async () => {
    vi.useFakeTimers();
    const { ctx, oscs } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never, escondida: () => true });
    m.definirBpm(120);
    m.definirCompasso(6);
    expect(m.cliquesPorCompasso).toBe(6);
    m.definirPorTempo(true);
    expect(m.cliquesPorCompasso).toBe(2);
    await m.iniciar();
    expect(oscs.length).toBe(2); // a janela escondida de 2 s a 120 bpm: o 1º clique (0,1 s) e o 2º, 3 colcheias depois (1,6 s)
    expect(oscs[0].frequency.value).toBe(CLIQUE_FORTE.hz);
    expect(oscs[1].frequency.value).toBe(CLIQUE_FRACO.hz);
    expect(oscs.map((o) => o.frequency.value)).not.toContain(CLIQUE_MEDIO.hz);
    m.fechar();
  });

  it("ligado num compasso simples, mudar a opção não reinicia a contagem nem cancela cliques", async () => {
    vi.useFakeTimers();
    const { ctx, oscs } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never, escondida: () => true });
    m.definirBpm(120);
    m.definirCompasso(4);
    await m.iniciar();
    m.definirPorTempo(true);
    expect(oscs.every((o) => !o.desconectado)).toBe(true);
    m.fechar();
  });

  it("nos compassos simples a opção não tem efeito", () => {
    const m = new Metronomo({ contexto: (() => {}) as never });
    m.definirCompasso(4);
    m.definirPorTempo(true);
    expect(m.cliquesPorCompasso).toBe(4);
  });
});

// ---- a casca, com um AudioContext falso ----
class OscFalso {
  frequency = { value: 0 };
  inicio: number | null = null;
  fim: number | null = null;
  desconectado = false;
  connect(n: unknown) {
    return n;
  }
  disconnect() {
    this.desconectado = true;
  }
  start(t: number) {
    this.inicio = t;
  }
  stop(t: number) {
    this.fim = t;
  }
}
function parametroFalso() {
  return { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
}
function ganhoFalso() {
  return { gain: parametroFalso(), connect: (n: unknown) => n, disconnect() {} };
}
function contextoFalso() {
  const oscs: OscFalso[] = [];
  const ctx = {
    currentTime: 0,
    state: "suspended" as string,
    outputLatency: 0,
    destination: {},
    onstatechange: null as (() => void) | null,
    resume: vi.fn(async () => {
      ctx.state = "running";
    }),
    suspend: vi.fn(async () => {
      ctx.state = "suspended";
    }),
    close: vi.fn(async () => {
      ctx.state = "closed";
    }),
    createOscillator: () => {
      const o = new OscFalso();
      oscs.push(o);
      return o;
    },
    createGain: ganhoFalso,
  };
  return { ctx, oscs };
}

describe("Metronomo (casca)", () => {
  afterEach(() => vi.useRealTimers());

  it("não cria o áudio antes de iniciar (o gesto da pessoa)", () => {
    const criar = vi.fn();
    new Metronomo({ contexto: criar as never });
    expect(criar).not.toHaveBeenCalled();
  });

  it("iniciar agenda o 1º clique forte e parar cancela os que ainda não soaram", async () => {
    vi.useFakeTimers();
    const { ctx, oscs } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never, escondida: () => true });
    m.definirBpm(120);
    await m.iniciar();
    expect(m.ligado).toBe(true);
    expect(oscs.length).toBe(4); // janela escondida de 2 s a 120 bpm
    expect(oscs[0].frequency.value).toBeGreaterThan(oscs[1].frequency.value); // o forte é mais agudo
    m.parar();
    expect(m.ligado).toBe(false);
    expect(oscs.every((o) => o.fim === 0 && o.desconectado)).toBe(true); // nenhum clique agendado sobra
    m.fechar();
  });

  it("mudar o compasso ligado recomeça no 1º tempo e cancela os cliques com o acento antigo", async () => {
    vi.useFakeTimers();
    const { ctx, oscs } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never, escondida: () => false });
    m.definirBpm(120);
    await m.iniciar();
    const antes = oscs.length;
    ctx.currentTime = 0.02;
    m.definirCompasso(3);
    expect(oscs.slice(0, antes).every((o) => o.desconectado)).toBe(true);
    ctx.currentTime = 0.05;
    vi.advanceTimersByTime(25);
    const novo = oscs[oscs.length - 1];
    expect(oscs.length).toBe(antes + 1);
    expect(novo.frequency.value).toBe(1600); // recomeçou no 1º tempo (forte)
    expect(m.compasso).toBe(3);
    m.fechar();
  });

  it("parar antes de o áudio acordar descarta o iniciar que esperava", async () => {
    const { ctx, oscs } = contextoFalso();
    let liberar: () => void = () => {};
    ctx.resume = vi.fn(() => new Promise<void>((ok) => (liberar = () => ((ctx.state = "running"), ok()))));
    const m = new Metronomo({ contexto: () => ctx as never });
    const p = m.iniciar();
    m.parar();
    liberar();
    await p;
    expect(m.ligado).toBe(false);
    expect(oscs).toHaveLength(0);
    expect(ctx.suspend).toHaveBeenCalledTimes(1); // o contexto acordou depois do Parar: não fica rodando à toa
    expect(ctx.state).toBe("suspended");
  });

  it("parar suspende o contexto (a thread de áudio não calcula silêncio parada), e iniciar de novo o retoma e liga", async () => {
    const { ctx } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never });
    const interrompeu = vi.fn();
    m.aoInterromper = interrompeu;
    await m.iniciar();
    m.parar();
    expect(ctx.suspend).toHaveBeenCalledTimes(1);
    expect(ctx.state).toBe("suspended");
    ctx.onstatechange?.(); // a suspensão própria não é "o sistema tirou o áudio"
    expect(interrompeu).not.toHaveBeenCalled();
    await m.iniciar();
    expect(ctx.resume).toHaveBeenCalledTimes(2);
    expect(m.ligado).toBe(true);
    m.parar();
    m.parar(); // já suspenso: não suspende de novo
    expect(ctx.suspend).toHaveBeenCalledTimes(2);
  });

  it("parar e iniciar de novo antes de o 1º áudio acordar: o iniciar mais novo é o dono do contexto (não é suspenso)", async () => {
    const { ctx } = contextoFalso();
    const liberar: (() => void)[] = [];
    ctx.resume = vi.fn(() => new Promise<void>((ok) => liberar.push(() => ((ctx.state = "running"), ok()))));
    const m = new Metronomo({ contexto: () => ctx as never });
    const velho = m.iniciar();
    m.parar();
    const novo = m.iniciar();
    liberar.forEach((l) => l());
    await Promise.all([velho, novo]);
    expect(ctx.suspend).not.toHaveBeenCalled();
    expect(m.ligado).toBe(true);
  });

  it("o sistema tirar o áudio com o metrônomo ligado para e avisa", async () => {
    vi.useFakeTimers();
    const { ctx } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never });
    const avisou = vi.fn();
    m.aoInterromper = avisou;
    await m.iniciar();
    ctx.state = "suspended";
    ctx.onstatechange?.();
    expect(m.ligado).toBe(false);
    expect(avisou).toHaveBeenCalledTimes(1);
    m.fechar();
  });

  it("fechar devolve o áudio (fecha o contexto)", async () => {
    vi.useFakeTimers();
    const { ctx } = contextoFalso();
    const m = new Metronomo({ contexto: () => ctx as never });
    await m.iniciar();
    m.fechar();
    vi.advanceTimersByTime(200);
    expect(ctx.close).toHaveBeenCalled();
  });

  it("se o resume() volta com o contexto ainda suspenso, não liga e avisa (WebKit)", async () => {
    const { ctx, oscs } = contextoFalso();
    ctx.resume = vi.fn(async () => {});
    const m = new Metronomo({ contexto: () => ctx as never });
    const avisou = vi.fn();
    m.aoInterromper = avisou;
    await m.iniciar();
    expect(m.ligado).toBe(false);
    expect(avisou).toHaveBeenCalledTimes(1);
    expect(oscs).toHaveLength(0);
  });

  it("o andamento fica entre 30 e 240 e só avisa a tela quando muda", () => {
    const m = new Metronomo();
    const mudou = vi.fn();
    m.aoMudar = mudou;
    m.definirBpm(240);
    m.definirBpm(500);
    m.definirBpm(240);
    expect(mudou).toHaveBeenCalledTimes(1);
    expect(m.bpm).toBe(240);
    m.definirBpm(5);
    expect(m.bpm).toBe(30);
  });
});

describe("timbre do clique nos compassos compostos (MET-001)", () => {
  it("só 6, 9 e 12 são compostos", () => {
    expect(COMPASSOS.filter(ehComposto)).toEqual([6, 9, 12]);
  });

  it("6/8: forte no 1º, médio no 4º (início do 2º grupo) e fracos nos demais", () => {
    const perfis = Array.from({ length: 6 }, (_, i) => perfilDoClique(i, 6));
    expect(perfis).toEqual([CLIQUE_FORTE, CLIQUE_FRACO, CLIQUE_FRACO, CLIQUE_MEDIO, CLIQUE_FRACO, CLIQUE_FRACO]);
  });

  it("12/8: um médio no início de cada grupo de 3 (índices 3, 6 e 9)", () => {
    const medios = Array.from({ length: 12 }, (_, i) => i).filter((i) => perfilDoClique(i, 12) === CLIQUE_MEDIO);
    expect(medios).toEqual([3, 6, 9]);
  });

  it("nos simples não há médio: 4/4 é um forte e três fracos", () => {
    const perfis = Array.from({ length: 4 }, (_, i) => perfilDoClique(i, 4));
    expect(perfis).toEqual([CLIQUE_FORTE, CLIQUE_FRACO, CLIQUE_FRACO, CLIQUE_FRACO]);
  });

  it("o médio fica entre o forte e o fraco em altura e em volume", () => {
    expect(CLIQUE_MEDIO.hz).toBeGreaterThan(CLIQUE_FRACO.hz);
    expect(CLIQUE_MEDIO.hz).toBeLessThan(CLIQUE_FORTE.hz);
    expect(CLIQUE_MEDIO.ganho).toBeGreaterThan(CLIQUE_FRACO.ganho);
    expect(CLIQUE_MEDIO.ganho).toBeLessThan(CLIQUE_FORTE.ganho);
  });
});
