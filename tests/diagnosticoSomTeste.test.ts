import { describe, expect, it, vi } from "vitest";
import { rodarDiagnostico, permissaoDoErro, type Controle, type Deps, type Passo } from "../src/lib/diagnosticoSomTeste";
import type { EstadoNativo } from "../src/lib/diagnosticoRelatorio";
import type { Ouviu } from "../src/lib/diagnosticoSom";

// Um mundo falso com RELÓGIO VIRTUAL: `esperar` só avança o tempo. Os tons que o executor agenda ficam registrados, e o "microfone" gera amostras sintéticas (ruído de sala + o tom que estiver tocando,
// se o cenário diz que o microfone ouve): é o Goertzel de verdade que decide cada cenário.
type Cenario = { micOuve: boolean; micMudo: boolean; appGera: boolean; estado: string; relogioParado: boolean; partidaMs: number };
const padrao: Cenario = { micOuve: true, micMudo: false, appGera: true, estado: "running", relogioParado: false, partidaMs: 0 };

function prng(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mundo(cenarios: Partial<Cenario>[] = [{}], opcoes: { modo?: string; rota?: string; nativo?: EstadoNativo | null; ouviu?: Ouviu; negarMicrofone?: boolean; cancelarEm?: Passo } = {}) {
  let agoraMs = 0;
  const ruido = prng(7);
  const log = { microfonePedido: 0, faixasParadas: 0, ctxFechados: 0, perguntas: 0, passos: [] as Passo[] };
  const criados: { cenario: Cenario; tons: { hz: number; ini: number }[] }[] = [];
  let micFonte: unknown = null;

  const novoContexto = (indice: number) => {
    const cenario: Cenario = { ...padrao, ...(cenarios[Math.min(indice, cenarios.length - 1)] ?? {}) };
    const info = { cenario, tons: [] as { hz: number; ini: number }[] };
    criados.push(info);
    const ctx = {
      sampleRate: 48000,
      baseLatency: 0.01,
      outputLatency: 0.04,
      state: "suspended",
      destination: {},
      get currentTime() {
        // `partidaMs`: o relógio fica em 0 por esse tempo depois do início e então anda normal (o atraso de partida de um aparelho real).
        return cenario.relogioParado ? 0 : agoraMs < cenario.partidaMs ? 0 : (agoraMs - cenario.partidaMs) / 1000;
      },
      resume: async () => {
        ctx.state = cenario.estado;
      },
      close: async () => {
        ctx.state = "closed";
        log.ctxFechados++;
      },
      createGain: () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} }),
      createDynamicsCompressor: () => ({ connect() {} }),
      createOscillator: () => {
        const osc = { frequency: { value: 0 }, connect() {}, start(t: number) { info.tons.push({ hz: osc.frequency.value, ini: t }); }, stop() {} };
        return osc;
      },
      createMediaStreamSource: () => ({ connect: (a: { __mic?: boolean }) => { a.__mic = true; micFonte = a; } }),
      createAnalyser: () => ({
        fftSize: 2048,
        __mic: false,
        connect() {},
        getFloatTimeDomainData(buf: Float32Array) {
          const agora = agoraMs / 1000;
          if (!this.__mic) {
            // o fim do grafo do app: tem sinal se algum tom está tocando agora e o app gera som
            const tocando = info.tons.some((t) => agora >= t.ini && agora <= t.ini + 0.5);
            buf.fill(tocando && cenario.appGera ? 0.5 : 0);
            return;
          }
          if (cenario.micMudo) return void buf.fill(0);
          for (let i = 0; i < buf.length; i++) {
            const tt = agora - (buf.length - i) / 48000;
            const tom = info.tons.find((t) => tt >= t.ini && tt <= t.ini + 0.5);
            const r = (ruido() * 2 - 1) * 0.0001 * Math.sqrt(3); // ~-80 dBFS
            buf[i] = r + (tom && cenario.micOuve ? 0.05 * Math.sin(2 * Math.PI * tom.hz * tt) : 0);
          }
        },
      }),
    };
    return ctx as unknown as AudioContext;
  };

  let n = 0;
  const faixa = {
    muted: false,
    readyState: "live",
    getSettings: () => ({ echoCancellation: false, noiseSuppression: false, autoGainControl: false, sampleRate: 48000 }),
    stop: () => void log.faixasParadas++,
  };
  const deps: Deps = {
    criarContexto: () => novoContexto(n++),
    contextoPadrao: () => novoContexto(n++),
    pedirMicrofone: async () => {
      log.microfonePedido++;
      if (opcoes.negarMicrofone) throw Object.assign(new Error("negado"), { name: "NotAllowedError" });
      return { getTracks: () => [faixa], getAudioTracks: () => [faixa] } as unknown as MediaStream;
    },
    agora: () => agoraMs,
    esperar: async (ms) => void (agoraMs += ms),
    nativo: () => (opcoes.nativo === undefined ? { volumeMidia: 7, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["alto-falante"] } : opcoes.nativo),
    userAgent: "Mozilla/5.0 (Linux; Android 13; 23028RN4DG Build/TP1A; wv) Chrome/120.0.6099.230 Mobile Safari/537.36",
    app: { versao: "0.3.26", commit: "abc1234" },
    modo: () => opcoes.modo ?? "automatico",
    rota: () => opcoes.rota ?? "alto-falante",
  };
  const controle: Controle = {
    aoPasso: (p) => {
      log.passos.push(p);
    },
    perguntarOuviu: async () => {
      log.perguntas++;
      return opcoes.ouviu === undefined ? "sim" : opcoes.ouviu;
    },
    cancelado: () => opcoes.cancelarEm !== undefined && log.passos.includes(opcoes.cancelarEm),
  };
  void micFonte;
  return { deps, controle, log, criados };
}

describe("rodarDiagnostico", () => {
  it("caminho feliz: a pessoa ouviu e o microfone ouviu os 3 tons → tudo_ok, e tudo é fechado", async () => {
    const m = mundo();
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).not.toBeNull();
    expect(r!.veredito).toBe("tudo_ok");
    expect(r!.acustico).toBe("detectado");
    expect(r!.tons.map((t) => t.resultado)).toEqual(["detectado", "detectado", "detectado"]);
    expect(r!.contexto.estado).toBe("running");
    expect(r!.contexto.razaoRelogio).toBeCloseTo(1, 1);
    expect(r!.contexto.picoDoAppDb).toBeGreaterThan(-10);
    expect(r!.mic).toMatchObject({ estado: "ok", permissao: "concedida", echoCancellation: false });
    expect(m.log.passos).toEqual(["preparando", "bipe", "pergunta", "silencio", "tons", "pronto"]);
    expect(m.log.faixasParadas).toBe(1);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("a pergunta vem ANTES de o microfone abrir", async () => {
    const m = mundo();
    const ordem: string[] = [];
    const pedir = m.deps.pedirMicrofone;
    m.deps.pedirMicrofone = async () => (ordem.push("microfone"), pedir());
    const ouviu = m.controle.perguntarOuviu;
    m.controle.perguntarOuviu = async () => (ordem.push("pergunta"), ouviu());
    await rodarDiagnostico(m.deps, m.controle);
    expect(ordem).toEqual(["pergunta", "microfone"]);
  });

  it("microfone entregando só zeros → mic_mudo", async () => {
    const m = mundo([{ micMudo: true, micOuve: false }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.mic.estado).toBe("mudo");
    expect(r!.veredito).toBe("mic_mudo");
  });

  it("a pessoa NÃO ouviu e o microfone também não: pessoa_nao_ouviu (volume, rota ou hardware)", async () => {
    const m = mundo([{ micOuve: false }], { ouviu: "nao" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.ouviu).toBe("nao");
    expect(r!.veredito).toBe("pessoa_nao_ouviu");
  });

  it("a pessoa ouviu e o microfone não ouve o tom: mic_nao_ouve", async () => {
    const m = mundo([{ micOuve: false }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.acustico).toBe("nao");
    expect(r!.veredito).toBe("mic_nao_ouve");
  });

  it("o contexto não sobe: veredito contexto_nao_sobe, sem pergunta e sem abrir o microfone", async () => {
    const m = mundo([{ estado: "suspended" }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("contexto_nao_sobe");
    expect(m.log.perguntas).toBe(0);
    expect(m.log.microfonePedido).toBe(0);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("o resume() que nunca resolve: desiste no prazo e diz contexto_nao_sobe", async () => {
    vi.useFakeTimers();
    try {
      const m = mundo();
      const criar = m.deps.criarContexto;
      m.deps.criarContexto = () => {
        const c = criar();
        (c as unknown as { resume: () => Promise<void> }).resume = () => new Promise(() => {});
        return c;
      };
      const p = rodarDiagnostico(m.deps, m.controle);
      await vi.advanceTimersByTimeAsync(2000);
      const r = await p;
      expect(r!.veredito).toBe("contexto_nao_sobe");
    } finally {
      vi.useRealTimers();
    }
  });

  it("atraso de partida do relógio (~250 ms em 0) NÃO vira relogio_parado: mede depois que ele parte (o caso do Motorola edge 30 pro, razão 0,6)", async () => {
    const m = mundo([{ partidaMs: 250 }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).not.toBe("relogio_parado");
    expect(r!.contexto.razaoRelogio).toBeGreaterThan(0.9); // o relógio falso anda exato depois de partir
    expect(r!.contexto.razaoRelogio).toBeLessThan(1.1);
    expect(m.log.perguntas).toBe(1);
  });

  it("cancelar enquanto espera o relógio partir é percebido na hora (sem esperar o prazo todo) e fecha tudo", async () => {
    const m = mundo([{ relogioParado: true }]);
    let esperas = 0;
    const esperar = m.deps.esperar;
    m.deps.esperar = async (ms) => {
      esperas++;
      await esperar(ms);
    };
    m.controle.cancelado = () => esperas >= 2;
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).toBeNull();
    expect(esperas).toBeLessThanOrEqual(3);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("relógio do contexto parado (saída falsa): relogio_parado, sem tocar nada", async () => {
    const m = mundo([{ relogioParado: true }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("relogio_parado");
    expect(r!.contexto.razaoRelogio).toBe(0);
    expect(m.log.perguntas).toBe(0);
  });

  it("o app não gerou sinal (pico baixo no fim do grafo): app_nao_gerou", async () => {
    const m = mundo([{ appGera: false }]);
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.veredito).toBe("app_nao_gerou");
  });

  it("com Bluetooth (ou fone) a etapa acústica é pulada e vale a palavra da pessoa", async () => {
    const m = mundo([{}], { rota: "bluetooth", nativo: { volumeMidia: 5, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["bluetooth", "alto-falante"] } });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(m.log.microfonePedido).toBe(0);
    expect(r!.acustico).toBe("pulado");
    expect(r!.mic.estado).toBe("pulado");
    expect(r!.veredito).toBe("tudo_ok");
  });

  it("permissão do microfone negada: guarda o motivo em uma palavra e segue sem o microfone", async () => {
    const m = mundo([{}], { negarMicrofone: true });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.mic.permissao).toBe("negada");
    expect(r!.mic.estado).toBe("sem_dados");
    expect(m.log.faixasParadas).toBe(0);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("se o tom não volta no modo escolhido mas volta no contexto padrão, registra a repetição (achou a causa)", async () => {
    const m = mundo([{ micOuve: false }, { micOuve: true }], { modo: "atraso" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.acustico).toBe("nao");
    expect(r!.contexto.repeticaoPadrao).toBe("detectado");
    expect(m.log.passos).toContain("repetindo");
    expect(m.log.ctxFechados).toBe(2); // o do app e o padrão
  });

  it("no modo automático não há repetição (já é o contexto padrão)", async () => {
    const m = mundo([{ micOuve: false }], { modo: "automatico" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r!.contexto.repeticaoPadrao ?? null).toBeNull();
    expect(m.log.passos).not.toContain("repetindo");
  });

  it("cancelado no meio: devolve null e FECHA o contexto e as faixas do microfone", async () => {
    const m = mundo([{}], { cancelarEm: "tons" });
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).toBeNull();
    expect(m.log.faixasParadas).toBe(1);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("cancelar ENQUANTO o diálogo de permissão está aberto não deixa o microfone ligado (as faixas são paradas)", async () => {
    const m = mundo();
    let cancelou = false;
    m.controle.cancelado = () => cancelou;
    const pedir = m.deps.pedirMicrofone;
    m.deps.pedirMicrofone = async () => {
      const s = await pedir();
      cancelou = true; // a pessoa tocou em Cancelar (ou o app foi para o fundo) enquanto o getUserMedia estava pendente
      return s;
    };
    const r = await rodarDiagnostico(m.deps, m.controle);
    expect(r).toBeNull();
    expect(m.log.faixasParadas).toBe(1);
    expect(m.log.ctxFechados).toBe(1);
  });

  it("se a repetição com o contexto padrão falha, o resultado principal NÃO se perde", async () => {
    const m = mundo([{ micOuve: false }], { modo: "atraso" });
    m.deps.contextoPadrao = () => {
      throw new Error("AudioContext recusado");
    };
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await rodarDiagnostico(m.deps, m.controle);
    aviso.mockRestore();
    expect(r).not.toBeNull();
    expect(r!.acustico).toBe("nao");
    expect(r!.tons).toHaveLength(3);
    expect(r!.mic.pisoRmsDb).not.toBeNull();
    expect(r!.contexto.repeticaoPadrao ?? null).toBeNull();
    expect(r!.veredito).toBe("mic_nao_ouve");
    expect(m.log.faixasParadas).toBe(1);
  });

  it("cancelado antes de começar: null, e nada foi aberto", async () => {
    const m = mundo();
    m.controle.cancelado = () => true;
    expect(await rodarDiagnostico(m.deps, m.controle)).toBeNull();
    expect(m.log.microfonePedido).toBe(0);
    expect(m.log.ctxFechados).toBe(0);
  });

  it("o relatório sai pela lista branca: nada do userAgent além de modelo, Android e WebView", async () => {
    const m = mundo();
    const r = await rodarDiagnostico(m.deps, m.controle);
    const { montarRelatorio } = await import("../src/lib/diagnosticoRelatorio");
    const texto = JSON.stringify(montarRelatorio(r!));
    expect(texto).not.toContain("Mozilla");
    expect(texto).not.toContain("Build/");
    expect(JSON.parse(texto).aparelho).toEqual({ modelo: "23028RN4DG", android: "13", webview: "120.0.6099.230" });
  });
});

describe("permissaoDoErro", () => {
  it("traduz o erro do navegador numa palavra curta", () => {
    expect(permissaoDoErro({ name: "NotAllowedError" })).toBe("negada");
    expect(permissaoDoErro({ name: "NotFoundError" })).toBe("sem-microfone");
    expect(permissaoDoErro({ name: "NotSupportedError" })).toBe("indisponivel");
    expect(permissaoDoErro({ name: "AbortError" })).toBe("falhou");
    expect(permissaoDoErro(null)).toBe("falhou");
  });
});
