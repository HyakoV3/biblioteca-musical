import { describe, expect, it } from "vitest";
import { analisarLaco } from "../src/lib/diagnosticoLacoAnalise";
import { lerNoDetector } from "../src/lib/diagnosticoLacoDetector";
import { LACO_HZ, LACO_MIDI, LACO_NOTAS, LACO_TOTAL_MS, inicioDaNotaMs } from "../src/lib/diagnosticoLacoTipos";
import { gravacaoSinteticaNotas, type GravacaoDeNotas } from "./apoio-laco";

const cents = (c: number, hz = 880) => hz * 2 ** (c / 1200);
const colher = (g: GravacaoDeNotas = {}, o: { picoDoAppDb?: number; bytes?: number } = {}) => ({ picoDoAppDb: -6, bytes: 20000, ...gravacaoSinteticaNotas(g), ...o });
/** As 4 notas, com `troca` aplicada à nota de índice `i` (null = silêncio no lugar dela). */
const com = (i: number, troca: GravacaoDeNotas["notas"] extends (infer N)[] | undefined ? N : never): GravacaoDeNotas => ({
  notas: LACO_NOTAS.map((n, k) => (k === i ? troca : { hz: n.hz })),
});

describe("as notas do laço", () => {
  it("são Lá3, Lá4, Lá5 e Lá6 exatos; Lá3 e Lá4 (a caixinha as entrega fracas) são informativos", () => {
    expect(LACO_NOTAS.map((n) => n.midi)).toEqual([57, 69, 81, 93]);
    expect(LACO_NOTAS.map((n) => n.hz)).toEqual([220, 440, 880, 1760].map((h) => expect.closeTo(h, 6)));
    expect(LACO_NOTAS.filter((n) => !n.essencial).map((n) => n.midi)).toEqual([57, 69]);
    expect(LACO_MIDI).toBe(81);
    expect(LACO_HZ).toBeCloseTo(880, 6);
  });

  it("nenhuma é múltiplo de 50/60 Hz e todas cabem no alcance do detector", () => {
    for (const n of LACO_NOTAS) {
      expect(n.hz % 50 === 0 || n.hz % 60 === 0, `${n.hz}`).toBe(false);
      expect(n.hz).toBeGreaterThan(30);
      expect(n.hz).toBeLessThan(2100);
    }
  });

  it("os tempos: cada nota começa depois da anterior, e o total é de ~8,25 s", () => {
    expect(inicioDaNotaMs(0)).toBe(650);
    expect(inicioDaNotaMs(1)).toBe(2550);
    expect(inicioDaNotaMs(3)).toBe(6350);
    expect(LACO_TOTAL_MS).toBe(8250);
  });
});

describe("analisarLaco: um veredito por passo", () => {
  it("tudo certo: as 4 notas estão no arquivo e o detector as acusa", () => {
    const r = analisarLaco(colher());
    expect(r.resultado).toBe("ok");
    expect(r.snrDb).toBeGreaterThan(20);
    expect(r.corretas).toBeGreaterThanOrEqual(3);
    expect(r.midiDetectado).toBe(81);
    expect(Math.abs(r.centsMediana!)).toBeLessThan(5);
    expect(r.notas!.map((n) => [n.midi, n.resultado])).toEqual([[57, "ok"], [69, "ok"], [81, "ok"], [93, "ok"]]);
  });

  it("as notas com harmônicos (caixinha real) também passam", () => {
    const g = { notas: LACO_NOTAS.map((n) => ({ hz: n.hz, harmonicos: [1, 0.4, 0.2] })) };
    expect(analisarLaco(colher(g)).resultado).toBe("ok");
  });

  it("o grave (Lá3) ausente só avisa: ok_sem_grave", () => {
    const r = analisarLaco(colher(com(0, null)));
    expect(r.resultado).toBe("ok_sem_grave");
    expect(r.notas![0]).toMatchObject({ midi: 57, resultado: "sem_nota" });
  });

  it("o Lá4 ausente também só avisa (informativo)", () => {
    expect(analisarLaco(colher(com(1, null))).resultado).toBe("ok_sem_grave");
  });

  it("uma nota essencial ausente reprova: gravou_sem_nota", () => {
    for (const i of [2, 3]) {
      const r = analisarLaco(colher(com(i, null)));
      expect(r.resultado, `nota ${i}`).toBe("gravou_sem_nota");
      expect(r.notas![i]!.resultado).toBe("sem_nota");
    }
  });

  it("uma essencial baixa demais para o detector: detector_nao_reconheceu", () => {
    const r = analisarLaco(colher(com(3, { amplitude: 0.006 })));
    expect(r.resultado).toBe("detector_nao_reconheceu");
    expect(r.notas![3]).toMatchObject({ midi: 93, resultado: "detector_nao_reconheceu" });
  });

  it("o Lá4 fraco como na caixinha do Redmi 12C (no arquivo, abaixo do corte do detector): nota_fraca, e o laço segue ok_sem_grave", () => {
    const r = analisarLaco(colher(com(1, { amplitude: 0.006 })));
    expect(r.resultado).toBe("ok_sem_grave");
    expect(r.notas![1]).toMatchObject({ midi: 69, resultado: "nota_fraca", corretas: 0 });
    expect(r.notas![1]!.snrDb).toBeGreaterThan(20); // a nota está no arquivo
  });

  it("o Lá4 acima do corte que o detector não reconhece (fora do tom) segue sendo só informativo, mas não é \"fraca\"", () => {
    const r = analisarLaco(colher(com(1, { hz: 440 * 2 ** (80 / 1200), amplitude: 0.2 })));
    expect(r.resultado).toBe("ok_sem_grave");
    expect(r.notas![1]!.resultado).toBe("detector_nao_reconheceu");
  });

  it("o Lá5 fraco (essencial) continua reprovando: detector_nao_reconheceu, nunca nota_fraca", () => {
    const r = analisarLaco(colher(com(2, { amplitude: 0.006 })));
    expect(r.resultado).toBe("detector_nao_reconheceu");
    expect(r.notas![2]!.resultado).toBe("detector_nao_reconheceu");
  });

  it("sem nota vence detector que falhou", () => {
    const g = { notas: [{ hz: 220 }, { hz: 440 }, { hz: 880, amplitude: 0.006 }, null] };
    expect(analisarLaco(colher(g)).resultado).toBe("gravou_sem_nota");
  });

  it("aguenta o deslocamento de partida do gravador (±0,2 s)", () => {
    for (const atrasoS of [-0.2, -0.1, 0.1, 0.2]) {
      expect(analisarLaco(colher({ atrasoS })).resultado, `${atrasoS} s`).toBe("ok");
    }
  });

  it("arquivo truncado: falta a última nota, e isso reprova", () => {
    expect(analisarLaco(colher({ corteS: 6.5 })).resultado).toBe("nao_gravou");
    expect(analisarLaco(colher({ corteS: 3 })).resultado).toBe("nao_gravou");
  });

  it("não tocou: o app não gerou pico na saída (nada a conferir na gravação)", () => {
    expect(analisarLaco(colher({}, { picoDoAppDb: -90 })).resultado).toBe("nao_tocou");
  });

  it("não gravou: sem arquivo, ou arquivo curto demais", () => {
    expect(analisarLaco(colher({}, { bytes: 0 })).resultado).toBe("nao_gravou");
    expect(analisarLaco(colher({ corteS: 0.8 })).resultado).toBe("nao_gravou");
  });

  it("gravou mudo: só zeros, ou abaixo do ruído de um microfone", () => {
    const zeros = { picoDoAppDb: -6, bytes: 9000, amostras: new Float32Array(48000 * 8.2), taxa: 48000 };
    expect(analisarLaco(zeros).resultado).toBe("gravou_mudo");
    expect(analisarLaco(colher({ notas: [null, null, null, null], ruido: 1e-6 })).resultado).toBe("gravou_mudo");
  });

  it("gravou sem notas: só o ruído da sala", () => {
    expect(analisarLaco(colher({ notas: [null, null, null, null] })).resultado).toBe("gravou_sem_nota");
  });

  it("gravou sem a nota: outra frequência no lugar do Lá5", () => {
    expect(analisarLaco(colher(com(2, { hz: 1500 }))).resultado).toBe("gravou_sem_nota");
  });

  it("ambiente barulhento demais: inconclusivo", () => {
    expect(analisarLaco(colher({ ruido: 0.4 })).resultado).toBe("inconclusivo");
  });
});

describe("lerNoDetector: a tolerância em cents", () => {
  const ler = (hz: number, alvo?: number) => {
    const g = gravacaoSinteticaNotas({ notas: [null, null, { hz }, null] });
    const ini = Math.round((inicioDaNotaMs(2) / 1000) * g.taxa);
    return lerNoDetector(g.amostras.subarray(ini, ini + Math.round(1.5 * g.taxa)), { taxa: g.taxa, alvoMidi: alvo });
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

  it("alvoMidi: o Lá6 vale quando o alvo é ele, e o Lá5 deixa de valer", () => {
    expect(ler(1760, 93).ok).toBe(true);
    expect(ler(880, 93).ok).toBe(false);
  });

  it("outra nota (Dó6) não vale", () => {
    const r = ler(1046.5);
    expect(r.ok).toBe(false);
    expect(r.midiDetectado).toBe(84);
  });

  it("silêncio: nenhuma leitura", () => {
    expect(lerNoDetector(new Float32Array(48000), { taxa: 48000 })).toMatchObject({ leituras: 0, corretas: 0, midiDetectado: null, ok: false });
  });
});
