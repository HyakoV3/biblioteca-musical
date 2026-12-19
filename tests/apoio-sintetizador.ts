// O AudioContext falso e os apoios dos testes do `Sintetizador` (`sintetizador.test.ts` e `sintetizadorVida.test.ts`). Importar este módulo já registra o `beforeEach` e o `afterEach` do falso.
import { afterEach, beforeEach, vi } from "vitest";
import { PADRAO } from "../src/lib/instrumentos";
import { Sintetizador, type Nota, type Voz } from "../src/lib/sintetizador";


// AudioContext falso: guarda o que o sintetizador pede, para conferir posição, duração e retomada.
export type Registro = { resume: number; suspend: number; osc: { t0?: number }[]; ctxs: FakeCtx[]; filtros: unknown[]; ondas: number };
export let reg: Registro;

export class FakeCtx {
  currentTime = 0;
  state = "running";
  outputLatency = 0;
  destination = {};
  constructor() {
    reg.ctxs.push(this);
  }
  async resume() {
    reg.resume++;
  }
  async suspend() {
    reg.suspend++;
  }
  async close() {
    this.state = "closed";
  }
  private no() {
    return { connect: (x: unknown) => x, disconnect() {} };
  }
  private param() {
    return { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} };
  }
  createDynamicsCompressor() {
    return this.no();
  }
  createGain() {
    return { ...this.no(), gain: this.param() };
  }
  sampleRate = 44100;
  createPeriodicWave() {
    reg.ondas++;
    return {};
  }
  createBiquadFilter() {
    const frequency = { ...this.param(), exponentialRampToValueAtTime() {} };
    const f = { ...this.no(), type: "", Q: this.param(), frequency };
    reg.filtros.push(f);
    return f;
  }
  createOscillator() {
    const o = {
      ...this.no(),
      frequency: this.param(),
      detune: this.param(),
      setPeriodicWave() {},
      t0: undefined as number | undefined,
      start(t: number) {
        o.t0 = t;
      },
      stop() {},
    };
    reg.osc.push(o);
    return o;
  }
}

beforeEach(() => {
  reg = { resume: 0, suspend: 0, osc: [], ctxs: [], filtros: [], ondas: 0 };
  vi.stubGlobal("AudioContext", FakeCtx);
});
afterEach(() => vi.unstubAllGlobals());

export const notas: Nota[] = [[0, 4, 60], [4, 4, 62], [8, 4, 64]];
export const vozes: Voz[] = [{ nome: "S", notas }];
export type Opcoes = Parameters<Sintetizador["tocar"]>[1];
export const op = (andamento: number, extra: Partial<Opcoes> = {}): Opcoes => ({
  andamento,
  transposicao: 0,
  instrumentos: [PADRAO],
  volumes: [1],
  ...extra,
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const interno = (s: Sintetizador) => s as any;

/** Um sintetizador que já tocou o hino (a 120) e com a contagem de suspensões zerada: o ponto de partida dos testes de pausa e retomada. */
export async function tocandoComSuspensoesZeradas(): Promise<Sintetizador> {
  const s = await tocandoA(120);
  reg.suspend = 0;
  return s;
}

/** Um sintetizador que já começou a tocar o hino no andamento dado. */
export async function tocandoA(andamento: number): Promise<Sintetizador> {
  const s = new Sintetizador();
  await s.tocar(vozes, op(andamento));
  return s;
}
