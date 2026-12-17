// Um mundo falso para testar o executor do diagnóstico de som (`rodarDiagnostico`), sem áudio nem navegador de verdade.
import { expect } from "vitest";
import type { EstadoNativo } from "../src/lib/diagnosticoRelatorio";
import type { Ouviu } from "../src/lib/diagnosticoSom";
import type { Opcoes, Voz } from "../src/lib/agendamento";
import { rodarDiagnostico, type Controle, type Deps, type Passo } from "../src/lib/diagnosticoSomTeste";
import { gravacaoSinteticaNotas, type GravacaoDeNotas } from "./apoio-laco";
// O `prng` dos sinais (não o `aleatorio` de apoio-testes: é outra variante do mulberry32 e mudaria o ruído do microfone).
import { prng } from "./apoio-sinais";

// Um mundo falso com RELÓGIO VIRTUAL: `esperar` só avança o tempo. Os tons que o executor agenda ficam registrados, e o "microfone" gera amostras sintéticas (ruído de sala + o tom que estiver tocando,
// se o cenário diz que o microfone ouve): é o Goertzel de verdade que decide cada cenário.
// A música: o player falso agenda as notas pelo relógio virtual e o "microfone" soma 3 harmônicos da nota que estiver soando (se `ouve`), só nas primeiras `notasOuvidas`.
export type CenarioMusica = { ouve?: boolean; notasOuvidas?: number; tocarLanca?: boolean; pararEmS?: number; semitons?: number; origem?: "sintetizado" | "gravado" };
/** O laço de gravação (I-58): `gravacao` é o que o arquivo decodificado tem (veja `gravacaoSinteticaNotas`); as flags quebram um passo. `semSom`: o app não toca a nota (a saída do grafo fica muda a partir do 7º tom). */
export type CenarioLaco = { gravacao?: GravacaoDeNotas; semSom?: boolean; gravadorFalha?: boolean; semArquivo?: boolean; decodificarFalha?: boolean; decodificarLixo?: boolean; interrompe?: boolean; sessao?: string | null };
export type Cenario = { micOuve: boolean; micMudo: boolean; appGera: boolean; estado: string; relogioParado: boolean; partidaMs: number };
const padrao: Cenario = { micOuve: true, micMudo: false, appGera: true, estado: "running", relogioParado: false, partidaMs: 0 };

export function mundo(cenarios: Partial<Cenario>[] = [{}], opcoes: { modo?: string; rota?: string; nativo?: EstadoNativo | null; ouviu?: Ouviu; negarMicrofone?: boolean; cancelarEm?: Passo; musica?: CenarioMusica; laco?: CenarioLaco; memoria?: Deps["memoria"]; iniciarTrims?: Deps["iniciarTrims"] } = {}) {
  let agoraMs = 0;
  const ruido = prng(7);
  const log = { playersCriados: 0, playersFechados: 0, gravadorIniciado: 0, gravadorSolto: 0, sessaoEntrou: 0, sessaoRestaurada: 0, liberacao: [] as string[], playersParados: 0, microfonePedido: 0, faixasParadas: 0, ctxFechados: 0, perguntas: 0, passos: [] as Passo[] };
  const criados: { cenario: Cenario; tons: { hz: number; ini: number }[] }[] = [];
  let micFonte: unknown = null;
  const cm = opcoes.musica ?? {};
  const cl = opcoes.laco ?? {};
  let tocando: { t0: number; notas: { ini: number; fim: number; f: number }[] } | null = null;

  /** Soma ao `x` os 3 harmônicos da nota que estiver soando em `tt` (se a música é ouvida e a nota está entre as `notasOuvidas`). */
  const somarMusica = (x: number, tt: number): number => {
    if (!tocando || cm.ouve === false) return x;
    const t = tocando;
    const k = t.notas.findIndex((n) => tt >= t.t0 + n.ini && tt <= t.t0 + n.fim);
    if (k < 0 || k >= (cm.notasOuvidas ?? 99)) return x;
    const f = t.notas[k]!.f * 2 ** ((cm.semitons ?? 0) / 12);
    for (let h = 1; h <= 3; h++) x += (0.01 / h) * Math.sin(2 * Math.PI * h * f * tt);
    return x;
  };

  /** A amostra do microfone no instante `tt` (s): ruído de sala, mais o tom do bipe (se o microfone o ouve) e a música. */
  const amostraDoMicrofone = (info: { tons: { hz: number; ini: number }[] }, cenario: Cenario, tt: number): number => {
    const tom = info.tons.find((t) => tt >= t.ini && tt <= t.ini + 0.5);
    const r = (ruido() * 2 - 1) * 0.0001 * Math.sqrt(3); // ~-80 dBFS
    return somarMusica(r + (tom && cenario.micOuve ? 0.05 * Math.sin(2 * Math.PI * tom.hz * tt) : 0), tt);
  };

  /** O analisador falso: o do fim do grafo do app (`__mic` falso) ou o do microfone. */
  const criarAnalisador = (info: { tons: { hz: number; ini: number }[] }, cenario: Cenario) => ({
    fftSize: 2048,
    __mic: false,
    connect() {},
    getFloatTimeDomainData(buf: Float32Array) {
      const agora = agoraMs / 1000;
      if (!this.__mic) {
        // o fim do grafo do app: tem sinal se algum tom está tocando agora e o app gera som
        const tocando = info.tons.some((t) => agora >= t.ini && agora <= t.ini + 0.5);
        buf.fill(tocando && cenario.appGera && !(cl.semSom && info.tons.length >= 7) ? 0.5 : 0);
        return;
      }
      if (cenario.micMudo) return void buf.fill(0);
      for (let i = 0; i < buf.length; i++) buf[i] = amostraDoMicrofone(info, cenario, agora - (buf.length - i) / 48000);
    },
  });

  /** Um oscilador falso que registra o início de cada tom agendado. */
  const criarOscilador = (info: { tons: { hz: number; ini: number }[] }) => {
    const osc = { frequency: { value: 0 }, connect() {}, start(t: number) { info.tons.push({ hz: osc.frequency.value, ini: t }); }, stop() {} };
    return osc;
  };

  const ganhoFalso = () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} });
  const ligarMicrofone = (a: { __mic?: boolean }) => {
    a.__mic = true;
    micFonte = a;
  };
  /** O relógio do contexto falso. `partidaMs`: fica em 0 por esse tempo depois do início e então anda normal (o atraso de partida de um aparelho real). */
  const relogioDoContexto = (c: Cenario): number => (c.relogioParado || agoraMs < c.partidaMs ? 0 : (agoraMs - c.partidaMs) / 1000);

  const contextoFalso = (info: { cenario: Cenario; tons: { hz: number; ini: number }[] }) => {
    const { cenario } = info;
    const ctx = {
      sampleRate: 48000,
      baseLatency: 0.01,
      outputLatency: 0.04,
      state: "suspended",
      destination: {},
      resume: async () => void (ctx.state = cenario.estado),
      close: async () => void ((ctx.state = "closed"), log.ctxFechados++),
      createGain: ganhoFalso,
      createDynamicsCompressor: () => ({ connect() {} }),
      createOscillator: () => criarOscilador(info),
      createMediaStreamSource: () => ({ connect: ligarMicrofone }),
      createAnalyser: () => criarAnalisador(info, cenario),
    };
    Object.defineProperty(ctx, "currentTime", { get: () => relogioDoContexto(cenario) });
    return ctx as unknown as AudioContext;
  };

  const novoContexto = (indice: number) => {
    const cenario: Cenario = { ...padrao, ...(cenarios[Math.min(indice, cenarios.length - 1)] ?? {}) };
    const info = { cenario, tons: [] as { hz: number; ini: number }[] };
    criados.push(info);
    return contextoFalso(info);
  };

  let n = 0;
  const faixa = {
    muted: false,
    readyState: "live",
    getSettings: () => ({ echoCancellation: false, noiseSuppression: false, autoGainControl: false, sampleRate: 48000 }),
    stop: () => void log.faixasParadas++,
  };
  const deps: Deps = {
    criarPlayer: () => {
      log.playersCriados++;
      let t0Ms = 0;
      return {
        tocar: async (vozes: Voz[], op: Opcoes) => {
          if (cm.tocarLanca) throw new Error("o contexto de áudio não está rodando");
          const seg = 60 / op.andamento;
          t0Ms = agoraMs;
          tocando = { t0: agoraMs / 1000, notas: vozes[0]!.notas.map(([ini, dur, midi]) => ({ ini: ini * seg, fim: (ini + dur) * seg, f: 440 * 2 ** ((midi + op.transposicao - 69) / 12) })) };
          return 6;
        },
        audivel: () => (tocando ? Math.max(0, Math.min((agoraMs - t0Ms) / 1000, cm.pararEmS ?? Infinity)) : 0),
        parar: () => void log.playersParados++,
        fechar: () => void log.playersFechados++,
        origens: () => [cm.origem ?? "sintetizado"],
      };
    },
    criarContexto: () => novoContexto(n++),
    contextoPadrao: () => novoContexto(n++),
    captacao: () => {
      const gravador = {
        aoInterromper: null as (() => void) | null,
        iniciar: async () => {
          if (cl.gravadorFalha) throw Object.assign(new Error("sem gravação"), { name: "NotSupportedError" });
          log.gravadorIniciado++;
        },
        parar: async () => {
          if (cl.interrompe) gravador.aoInterromper?.();
          return cl.semArquivo ? null : { blob: new Blob([new Uint8Array(64)]), tipo: "audio/webm;codecs=opus", bytes: 64, segundos: 2.5 };
        },
        soltar: () => void (log.gravadorSolto++, log.liberacao.push("gravador")),
      };
      return {
        gravador,
        decodificar: async () => {
          if (cl.decodificarFalha) throw new Error("não decodifica");
          if (cl.decodificarLixo) return { amostras: null as unknown as Float32Array, taxa: 48000 };
          return gravacaoSinteticaNotas(cl.gravacao);
        },
        sessao: { entrar: () => (log.sessaoEntrou++, { antes: cl.sessao === undefined ? "auto" : cl.sessao, restaurar: () => void (log.sessaoRestaurada++, log.liberacao.push("sessao")) }) },
      };
    },
    pedirMicrofone: async () => {
      log.microfonePedido++;
      if (opcoes.negarMicrofone) throw Object.assign(new Error("negado"), { name: "NotAllowedError" });
      return { getTracks: () => [faixa], getAudioTracks: () => [faixa] } as unknown as MediaStream;
    },
    agora: () => agoraMs,
    esperar: async (ms) => void (agoraMs += ms),
    nativo: () => (opcoes.nativo === undefined ? { volumeMidia: 7, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["alto-falante"] } : opcoes.nativo),
    memoria: opcoes.memoria ?? (() => null),
    iniciarTrims: opcoes.iniciarTrims ?? (() => ({ parar: () => null })),
    userAgent: "Mozilla/5.0 (Linux; Android 13; 23028RN4DG Build/TP1A; wv) Chrome/120.0.6099.230 Mobile Safari/537.36",
    app: { versao: "0.3.26", commit: "abc1234" },
    modo: () => opcoes.modo ?? "automatico",
    rota: () => opcoes.rota ?? "alto-falante",
    nivel: () => "leve",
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

/** Faz o microfone do mundo passar por `mexer` (que recebe a trilha de áudio) antes de ser entregue ao diagnóstico. */
export function mexerNoMicrofone(deps: ReturnType<typeof mundo>["deps"], mexer: (s: MediaStream) => void): void {
  const pedir = deps.pedirMicrofone;
  deps.pedirMicrofone = async () => {
    const s = await pedir();
    mexer(s);
    return s;
  };
}

/** Roda o diagnóstico num mundo em que a pessoa cancela no passo dado. */
export async function rodarCancelandoEm(passo: Passo) {
  const m = mundo([{}], { cancelarEm: passo });
  return { m, r: await rodarDiagnostico(m.deps, m.controle) };
}

/** Confere que o diagnóstico soltou o que abriu: a faixa do microfone parada e o contexto fechado (uma vez cada) e, com `players`, o player fechado. */
export function esperarRecursosLiberados(m: ReturnType<typeof mundo>, opcoes: { players?: boolean } = {}): void {
  if (opcoes.players) expect(m.log.playersFechados).toBe(1);
  expect(m.log.faixasParadas).toBe(1);
  expect(m.log.ctxFechados).toBe(1);
}
