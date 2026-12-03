import { describe, expect, it } from "vitest";
import { analisarLaco } from "../src/lib/diagnosticoLacoAnalise";
import { lerNoDetector } from "../src/lib/diagnosticoLacoDetector";
import { LACO_HZ, LACO_MIDI } from "../src/lib/diagnosticoLacoTipos";
import { gravacaoSintetica } from "./apoio-laco";

const cents = (c: number) => 880 * 2 ** (c / 1200);
const colher = (g = {}, o: { picoDoAppDb?: number; bytes?: number } = {}) => ({ picoDoAppDb: -6, bytes: 20000, ...gravacaoSintetica(g), ...o });

describe("a nota do laço", () => {
  it("é o Lá5 exato, no alcance da caixinha e do detector", () => {
    expect(LACO_MIDI).toBe(81);
    expect(LACO_HZ).toBeCloseTo(880, 6);
  });
});

describe("analisarLaco: um veredito por passo", () => {
  it("tudo certo: a nota está no arquivo e o detector a acusa", () => {
    const r = analisarLaco(colher());
    expect(r.resultado).toBe("ok");
    expect(r.snrDb).toBeGreaterThan(20);
    expect(r.corretas).toBeGreaterThanOrEqual(3);
    expect(r.midiDetectado).toBe(81);
    expect(Math.abs(r.centsMediana!)).toBeLessThan(5);
  });

  it("a nota com harmônicos (caixinha real) também passa", () => {
    expect(analisarLaco(colher({ harmonicos: [1, 0.4, 0.2] })).resultado).toBe("ok");
  });

  it("não tocou: o app não gerou pico na saída (nada a conferir na gravação)", () => {
    expect(analisarLaco(colher({}, { picoDoAppDb: -90 })).resultado).toBe("nao_tocou");
  });

  it("não gravou: sem arquivo, ou arquivo curto demais", () => {
    expect(analisarLaco(colher({}, { bytes: 0 })).resultado).toBe("nao_gravou");
    expect(analisarLaco(colher({ antesS: 0.1, notaS: 0.3, depoisS: 0.1 })).resultado).toBe("nao_gravou");
  });

  it("gravou mudo: só zeros, ou abaixo do ruído de um microfone", () => {
    const zeros = { picoDoAppDb: -6, bytes: 9000, amostras: new Float32Array(48000 * 2.5), taxa: 48000 };
    expect(analisarLaco(zeros).resultado).toBe("gravou_mudo");
    expect(analisarLaco(colher({ amplitude: 0, ruido: 1e-6 })).resultado).toBe("gravou_mudo");
  });

  it("gravou sem a nota: só o ruído da sala", () => {
    const r = analisarLaco(colher({ amplitude: 0 }));
    expect(r.resultado).toBe("gravou_sem_nota");
  });

  it("gravou sem a nota: outra frequência (ruído de banda estreita que não é o Lá5)", () => {
    expect(analisarLaco(colher({ hz: 1500 })).resultado).toBe("gravou_sem_nota");
  });

  it("gravou com a nota, mas baixa demais para o detector (abaixo do volume mínimo do Afinador): detector não reconheceu", () => {
    const r = analisarLaco(colher({ amplitude: 0.006 }));
    expect(r.resultado).toBe("detector_nao_reconheceu");
    expect(r.snrDb).toBeGreaterThan(10); // a medida do arquivo passou
    expect(r.corretas).toBe(0);
  });

  it("ambiente barulhento demais: inconclusivo", () => {
    expect(analisarLaco(colher({ ruido: 0.4 })).resultado).toBe("inconclusivo");
  });
});

describe("lerNoDetector: a tolerância em cents", () => {
  const ler = (hz: number) => {
    const g = gravacaoSintetica({ hz });
    return lerNoDetector(g.amostras, g.taxa);
  };

  it("acusa o Lá5 exato e com desvios dentro da tolerância", () => {
    for (const c of [0, 12, -12, 25, -25]) expect(ler(cents(c)).ok, `${c} cents`).toBe(true);
  });

  it("nota fora da tolerância: a nota é a mesma (Lá5), mas passa de 30 cents", () => {
    for (const c of [40, -40]) {
      const r = ler(cents(c));
      expect(r.ok, `${c} cents`).toBe(false);
      expect(r.midiDetectado).toBe(81);
      expect(Math.abs(r.centsMediana! - c)).toBeLessThan(6);
    }
  });

  it("outra nota (Dó6) não vale", () => {
    const r = ler(1046.5);
    expect(r.ok).toBe(false);
    expect(r.midiDetectado).toBe(84);
  });

  it("silêncio: nenhuma leitura", () => {
    expect(lerNoDetector(new Float32Array(48000), 48000)).toMatchObject({ leituras: 0, corretas: 0, midiDetectado: null, ok: false });
  });
});
