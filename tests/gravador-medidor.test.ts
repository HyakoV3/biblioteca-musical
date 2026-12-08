import { afterEach, describe, expect, it, vi } from "vitest";
import { DetectorDeSom, Gravador, LIMIAR_SOM, PISO_DB, QUEDA_DA_BARRA, SILENCIO_MS, corrigirDuracao, nivelDeRms, nivelParaBarra, rmsDeAmostras, suavizarBarra } from "../src/lib/gravador";

const navegadorCom = (getUserMedia: (c: MediaStreamConstraints) => Promise<unknown>) => ({ mediaDevices: { getUserMedia } });

describe("duração do WebM gravado ao vivo", () => {
  it("o bitrate é compacto, de voz", async () => {
    const { BITS_POR_SEGUNDO } = await import("../src/lib/gravador");
    expect(BITS_POR_SEGUNDO).toBe(64000);
  });

  // Um <audio> falso: só o que `corrigirDuracao` toca (eventos, `duration` e `currentTime`).
  class AudioFalso extends EventTarget {
    duration = Infinity;
    currentTime = 0;
  }
  const comoAudio = (a: AudioFalso) => a as unknown as HTMLAudioElement;

  it("duração infinita: pula para um ponto absurdo para o navegador descobrir o fim e volta ao começo", () => {
    const a = new AudioFalso();
    corrigirDuracao(comoAudio(a));
    a.dispatchEvent(new Event("loadedmetadata"));
    expect(a.currentTime).toBe(1e101);
    a.duration = 2.2; // o navegador descobriu a duração
    a.dispatchEvent(new Event("timeupdate"));
    expect(a.currentTime).toBe(0);
    a.currentTime = 1.5; // outro timeupdate (a pessoa ouvindo): não pode voltar a zero
    a.dispatchEvent(new Event("timeupdate"));
    expect(a.currentTime).toBe(1.5);
  });

  it("duração já conhecida: não mexe no player", () => {
    const a = new AudioFalso();
    a.duration = 3;
    corrigirDuracao(comoAudio(a));
    a.dispatchEvent(new Event("loadedmetadata"));
    expect(a.currentTime).toBe(0);
  });

  it("a função devolvida desfaz o ouvinte", () => {
    const a = new AudioFalso();
    const desfazer = corrigirDuracao(comoAudio(a));
    desfazer();
    a.dispatchEvent(new Event("loadedmetadata"));
    expect(a.currentTime).toBe(0);
  });
});

describe("medidor de som", () => {
  it("o nível vai de 0 (silêncio) a 1 (fundo de escala), em decibéis", () => {
    expect(nivelDeRms(0)).toBe(0);
    expect(nivelDeRms(1)).toBe(1);
    expect(nivelDeRms(10 ** (PISO_DB / 20))).toBeCloseTo(0, 5); // −60 dBFS: no piso
    expect(nivelDeRms(10 ** (-30 / 20))).toBeCloseTo(0.5, 5); // −30 dBFS: no meio
    expect(nivelDeRms(1e-9)).toBe(0); // abaixo do piso
    expect(nivelDeRms(5)).toBe(1); // acima do fundo de escala
  });
  it("entrada inválida vale 0", () => {
    for (const v of [NaN, -1, Infinity, -Infinity]) expect(nivelDeRms(v), String(v)).toBe(0);
  });
  it("RMS: o valor de uma onda e o de nenhuma amostra", () => {
    expect(rmsDeAmostras([])).toBe(0);
    expect(rmsDeAmostras([0, 0, 0])).toBe(0);
    expect(rmsDeAmostras([0.5, -0.5, 0.5, -0.5])).toBeCloseTo(0.5, 6);
    const seno = Array.from({ length: 1000 }, (_, i) => Math.sin((2 * Math.PI * i) / 100));
    expect(rmsDeAmostras(seno)).toBeCloseTo(Math.SQRT1_2, 3);
  });
  it("o limiar de som fica acima do chiado e abaixo de uma voz baixa", () => {
    expect(nivelDeRms(10 ** (-55 / 20))).toBeLessThan(LIMIAR_SOM); // chiado de microfone parado
    expect(nivelDeRms(10 ** (-35 / 20))).toBeGreaterThan(LIMIAR_SOM); // voz baixa
  });
});

describe("detector de som", () => {
  it("com som, avisa que há som e nunca que falta", () => {
    const d = new DetectorDeSom();
    d.reiniciar(0);
    expect(d.atualizar(0.6, 100)).toEqual({ comSom: true, semSom: false });
    expect(d.atualizar(0.6, 10000)).toEqual({ comSom: true, semSom: false });
  });
  it("sem som por 3 s, avisa que falta; antes disso, não", () => {
    const d = new DetectorDeSom();
    d.reiniciar(1000);
    expect(d.atualizar(0.01, 2000).semSom).toBe(false);
    expect(d.atualizar(0.01, 1000 + SILENCIO_MS - 1).semSom).toBe(false);
    expect(d.atualizar(0.01, 1000 + SILENCIO_MS).semSom).toBe(true);
  });
  it("quando o som volta, o aviso some e a contagem recomeça", () => {
    const d = new DetectorDeSom();
    d.reiniciar(0);
    expect(d.atualizar(0, 5000).semSom).toBe(true);
    expect(d.atualizar(0.5, 5100)).toEqual({ comSom: true, semSom: false });
    expect(d.atualizar(0, 7000).semSom).toBe(false); // só 1,9 s desde o último som
    expect(d.atualizar(0, 8200).semSom).toBe(true);
  });
  it("reiniciar começa uma gravação nova do zero", () => {
    const d = new DetectorDeSom();
    d.reiniciar(0);
    expect(d.atualizar(0, 9000).semSom).toBe(true);
    d.reiniciar(9000);
    expect(d.atualizar(0, 9500).semSom).toBe(false);
  });
});

describe("medidor do Gravador (com um AudioContext falso)", () => {
  class Trilha extends EventTarget {
    stop() {}
  }
  class RecorderFalso {
    static isTypeSupported = () => true;
    state: "inactive" | "recording" = "inactive";
    mimeType = "audio/webm";
    ondataavailable: ((e: { data: Blob }) => void) | null = null;
    onstop: (() => void) | null = null;
    onerror: (() => void) | null = null;
    start() {
      this.state = "recording";
    }
    stop() {
      this.state = "inactive";
    }
  }
  const criados: ContextoFalso[] = [];
  class ContextoFalso {
    state: "running" | "suspended" = "running";
    resume() {
      return Promise.resolve();
    }
    close() {
      this.fechado = true;
      return Promise.resolve();
    }
    fechado = false;
    createAnalyser() {
      return { fftSize: 0, getFloatTimeDomainData: (a: Float32Array) => a.fill(0.5) };
    }
    createMediaStreamSource() {
      return { connect() {} };
    }
    constructor() {
      criados.push(this);
    }
  }
  /** Um gravador já gravando, no mundo com os `globais` dados (o AudioContext de cada caso). */
  async function gravadorIniciado(globais: Record<string, unknown>) {
    vi.stubGlobal("MediaRecorder", RecorderFalso);
    vi.stubGlobal("navigator", navegadorCom(async () => ({ getTracks: () => [new Trilha()] })));
    for (const [nome, valor] of Object.entries(globais)) vi.stubGlobal(nome, valor);
    const g = new Gravador();
    await g.iniciar();
    return g;
  }
  afterEach(() => {
    vi.unstubAllGlobals();
    criados.length = 0;
  });

  it("com AudioContext rodando o medidor está ativo e mede o nível", async () => {
    const g = await gravadorIniciado({ AudioContext: ContextoFalso });
    expect(g.medidorAtivo).toBe(true);
    expect(g.nivel()).toBeCloseTo(0.9, 2); // amostras em 0,5 (RMS 0,5): −6 dBFS, (−6 + 60) / 60
    g.soltar();
    expect(g.medidorAtivo).toBe(false);
    expect(criados[0].fechado).toBe(true); // o contexto é devolvido ao aparelho
  });

  it("sem AudioContext o medidor não está ativo (nem se deve avisar \"sem som\")", async () => {
    const g = await gravadorIniciado({});
    expect(g.gravando).toBe(true); // a gravação segue igual
    expect(g.medidorAtivo).toBe(false);
    expect(g.nivel()).toBe(0);
    g.soltar();
  });

  it("com o contexto suspenso (o navegador não deixou o áudio iniciar) o medidor não está ativo", async () => {
    class Suspenso extends ContextoFalso {
      override state = "suspended" as const;
    }
    const g = await gravadorIniciado({ AudioContext: Suspenso });
    expect(g.medidorAtivo).toBe(false);
    g.soltar();
  });

  it("usa o nome com prefixo (webkitAudioContext) quando é o único", async () => {
    const g = await gravadorIniciado({ webkitAudioContext: ContextoFalso });
    expect(g.medidorAtivo).toBe(true);
    g.soltar();
  });
});

describe("barra do medidor", () => {
  const daDb = (db: number) => nivelDeRms(10 ** (db / 20));
  it("usa só a faixa de −50 a −8 dBFS", () => {
    expect(nivelParaBarra(daDb(-55))).toBe(0);
    expect(nivelParaBarra(daDb(-50))).toBeCloseTo(0, 5);
    expect(nivelParaBarra(daDb(-29))).toBeCloseTo(0.5, 5);
    expect(nivelParaBarra(daDb(-8))).toBeCloseTo(1, 5);
    expect(nivelParaBarra(1)).toBe(1);
    expect(nivelParaBarra(NaN)).toBe(0);
    expect(nivelParaBarra(daDb(-50 + 42 * 0.25))).toBeCloseTo(0.1464, 3); // cosseno: o quarto da faixa mostra menos de um quarto
    expect(nivelParaBarra(daDb(-50 + 42 * 0.75))).toBeCloseTo(0.8536, 3);
  });
  it("sobe rápido e cai devagar", () => {
    expect(suavizarBarra(0, 1)).toBeCloseTo(0.6, 5);
    expect(suavizarBarra(0.5, 0.5)).toBe(0.5);
    expect(suavizarBarra(1, 0)).toBeCloseTo(QUEDA_DA_BARRA, 5);
    let v = 1;
    for (let i = 0; i < 5; i++) v = suavizarBarra(v, 0); // 0,4 s de silêncio
    expect(v).toBeGreaterThan(0.45);
    expect(v).toBeLessThan(0.6);
    expect(suavizarBarra(0.1, 0.09)).toBeGreaterThanOrEqual(0.09); // nunca abaixo do nível atual
  });
});

