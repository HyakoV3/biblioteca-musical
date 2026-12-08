import { describe, expect, it, vi } from "vitest";
import { ligarMistura } from "../src/lib/misturaDoFiltroNoGravador";

// A mistura do filtro com o original (I-51), com nós falsos que só anotam as ligações.
type Falso = { tipo: string; connect: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn>; gain: { value: number }; delayTime: { value: number } };
const no = (tipo: string): Falso => ({ tipo, connect: vi.fn(), disconnect: vi.fn(), gain: { value: 1 }, delayTime: { value: 0 } });
const contexto = () => ({ createGain: () => no("ganho"), createDelay: vi.fn(() => no("atraso")) });
const montar = (m: number, qual: "rnnoise" | "gtcrn" = "rnnoise") => {
  const ctx = contexto();
  const fonte = no("fonte");
  const filtro = no("filtro");
  const r = ligarMistura(ctx as unknown as BaseAudioContext, { fonte: fonte as unknown as AudioNode, filtro: filtro as unknown as AudioNode, qual }, m);
  return { ctx, fonte, filtro, soma: r.soma as unknown as Falso, nos: r.nos as unknown as Falso[] };
};

describe("ligarMistura", () => {
  it("no nível 12 (m = 1, só filtrado) não cria o caminho do original: o som é o filtrado de antes", () => {
    const { ctx, fonte, filtro, soma, nos } = montar(1);
    expect(ctx.createDelay).not.toHaveBeenCalled();
    expect(fonte.connect.mock.calls).toEqual([[filtro]]);
    expect(nos.map((n) => n.tipo)).toEqual(["ganho", "ganho"]);
    expect(nos[0]!.gain.value).toBe(1);
    expect(nos[0]!.connect).toHaveBeenCalledWith(soma);
  });

  it("com m < 1, o original passa atrasado como o filtro (RNNoise: 992 amostras) e com peso 1 − m", () => {
    const { fonte, nos } = montar(0.75);
    const [molhado, , atraso, seco] = nos;
    expect(fonte.connect).toHaveBeenCalledWith(atraso);
    expect(atraso!.delayTime.value).toBeCloseTo(992 / 48000, 9);
    expect(molhado!.gain.value).toBe(0.75);
    expect(seco!.gain.value).toBeCloseTo(0.25, 9);
  });
});
