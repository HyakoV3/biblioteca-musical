import { describe, expect, it } from "vitest";
import hinarioJson from "../src-tauri/exemplo/hinario.json";
import { medirPiso } from "../src/lib/diagnosticoSom";
import {
  BLOCOS_MINIMOS_POR_NOTA, TRECHO_DO_DIAGNOSTICO, blocosDaNota, frequenciaDaNota, frequenciasDaNota, frequenciasDoTrecho, juntarNotas, medirNota,
  type BlocoDeMusica, type MedidaDaNota,
} from "../src/lib/diagnosticoSomNotas";
import { quadros, ruido, seno, somar } from "./apoio-sinais";

describe("o trecho do diagnóstico (segunda etapa)", () => {
  it("é igual ao começo do soprano do hino 5 do pacote de exemplo (domínio público)", () => {
    const pacote = hinarioJson as unknown as { hinos: { numero: number; vozes: { nome: string; notas: [number, number, number][] }[] }[] };
    const hino = pacote.hinos.find((h) => h.numero === TRECHO_DO_DIAGNOSTICO.numero)!;
    const soprano = hino.vozes.find((x) => x.nome === "Soprano")!;
    expect(TRECHO_DO_DIAGNOSTICO.notas.map((n) => [...n])).toEqual(soprano.notas.slice(0, 8));
    expect(TRECHO_DO_DIAGNOSTICO.notas.map((n) => n[2])).toEqual([71, 71, 72, 74, 74, 72, 71, 69]);
    expect(TRECHO_DO_DIAGNOSTICO.notas.every((n) => n[1] === 1)).toBe(true); // todas de 1 batida: 0,75 s a 80 bpm, 6 s no total
    expect(TRECHO_DO_DIAGNOSTICO).toMatchObject({ instrumento: "orgao_principal", transposicao: 12, andamento: 80 });
  });

  it("frequenciasDoTrecho: 880 a 1175 Hz com os harmônicos dentro de 500 a 4000 Hz e o controle no trítono, sem repetir", () => {
    expect(frequenciaDaNota(69, 0)).toBeCloseTo(440, 6);
    expect(frequenciaDaNota(71, 12)).toBeCloseTo(987.77, 1);
    expect(frequenciaDaNota(74, 12)).toBeCloseTo(1174.66, 1);
    const f = frequenciasDaNota(71, 12);
    expect(f.nota).toHaveLength(3);
    expect(f.nota[1]).toBeCloseTo(2 * f.nota[0]!, 6);
    expect(f.controle[0]).toBeCloseTo(f.nota[0]! * Math.SQRT2, 3);
    const todas = frequenciasDoTrecho();
    expect(new Set(todas).size).toBe(todas.length);
    expect(todas).toEqual([...todas].sort((a, b) => a - b));
    expect(Math.min(...todas)).toBeGreaterThanOrEqual(500);
    expect(Math.max(...todas)).toBeLessThanOrEqual(4000);
    for (const m of [69, 71, 72, 74]) for (const x of [...frequenciasDaNota(m, 12).nota, ...frequenciasDaNota(m, 12).controle]) expect(todas).toContain(x);
  });
});

describe("medirNota e juntarNotas (taxa 48 kHz)", () => {
  const taxa = 48000;
  const TAMANHO = 4096;
  const TRANSP = 12;
  const piso = medirPiso(quadros(taxa, 17, (i) => ruido(TAMANHO, { db: -80, sem: 100 + i })), { taxa, freqs: frequenciasDoTrecho() });
  /** Um bloco com a nota (até 3 harmônicos), mais ruído de -80 dBFS; `semitons` desloca a nota e `harmonicos` escolhe quais soam. */
  const bloco = (midi: number, i: number, opcoes: { semitons?: number; harmonicos?: number[]; db?: number; extra?: number[] } = {}): BlocoDeMusica => {
    const f0 = frequenciaDaNota(midi, TRANSP) * 2 ** ((opcoes.semitons ?? 0) / 12);
    let x = ruido(TAMANHO, { db: -80, sem: 300 + i });
    for (const k of opcoes.harmonicos ?? [1, 2, 3]) x = somar(x, seno(TAMANHO, taxa, k * f0, (opcoes.db ?? -40) - 6 * (k - 1), i));
    for (const f of opcoes.extra ?? []) x = somar(x, seno(TAMANHO, taxa, f, -40, i));
    return { amostras: x, ini: i * 0.06, fim: i * 0.06 + TAMANHO / taxa };
  };
  const blocosDe = (midi: number, opcoes = {}) => Array.from({ length: 6 }, (_, i) => bloco(midi, i, opcoes));

  it("a soma dos 3 harmônicos com ruído de -80 dBFS: detectada, com SNR alta", () => {
    const m = medirNota({ blocos: blocosDe(71), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso });
    expect(m.resultado).toBe("detectada");
    expect(m.snrDb!).toBeGreaterThan(30);
    expect(m.controle).toBe(false);
  });
  it("sem a fundamental (caixinha que não reproduz o grave) continua detectada pelos outros harmônicos", () => {
    expect(medirNota({ blocos: blocosDe(71, { harmonicos: [2, 3] }), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso }).resultado).toBe("detectada");
    expect(medirNota({ blocos: blocosDe(71, { harmonicos: [3] }), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso }).resultado).toBe("detectada");
  });
  it("a nota deslocada de um semitom NÃO conta (a vizinhança relativa e o piso por frequência a recusam)", () => {
    for (const semitons of [1, -1]) expect(medirNota({ blocos: blocosDe(71, { semitons }), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso }).resultado, `${semitons}`).toBe("nao");
  });
  it("só ruído, ou um tom fraco demais, não é nota", () => {
    expect(medirNota({ blocos: blocosDe(71, { harmonicos: [] }), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso }).resultado).toBe("nao");
    expect(medirNota({ blocos: blocosDe(71, { db: -85 }), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso }).resultado).toBe("nao"); // abaixo de -75 dBFS
  });
  it("o controle no trítono que também volta marca a nota (o que passou pode ser ruído)", () => {
    const f0 = frequenciaDaNota(71, TRANSP);
    const m = medirNota({ blocos: blocosDe(71, { extra: [f0 * Math.SQRT2] }), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso });
    expect(m.resultado).toBe("detectada");
    expect(m.controle).toBe(true);
  });
  it("sem piso medido nenhuma nota é dada como ouvida", () => {
    const semPiso = medirPiso([], { taxa, freqs: frequenciasDoTrecho() });
    expect(medirNota({ blocos: blocosDe(71), taxa: taxa, midi: 71, transposicao: TRANSP, piso: semPiso }).resultado).toBe("nao");
  });
  it("com menos de 2 blocos a nota fica sem_janela", () => {
    expect(BLOCOS_MINIMOS_POR_NOTA).toBe(2);
    expect(medirNota({ blocos: blocosDe(71).slice(0, 1), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso })).toMatchObject({ resultado: "sem_janela", nivelDb: null, snrDb: null });
  });

  it("blocosDaNota descarta os blocos que atravessam a borda (ataque, eco da anterior e solta)", () => {
    const b = (ini: number, fim: number): BlocoDeMusica => ({ amostras: [], ini, fim });
    // a nota vai de 0,75 a 1,5 s: a janela útil é [0,90; 1,42]
    expect(blocosDaNota([b(0.8, 0.885)], { ini: 0.75, fim: 1.5 })).toEqual([]); // começa antes de ini + 0,15 (atravessa o ataque e o eco da anterior)
    expect(blocosDaNota([b(0.89, 0.975)], { ini: 0.75, fim: 1.5 })).toEqual([]);
    expect(blocosDaNota([b(0.9, 0.985)], { ini: 0.75, fim: 1.5 })).toHaveLength(1);
    expect(blocosDaNota([b(1.3, 1.42)], { ini: 0.75, fim: 1.5 })).toHaveLength(1);
    expect(blocosDaNota([b(1.35, 1.44)], { ini: 0.75, fim: 1.5 })).toEqual([]); // termina depois de fim − 0,08 (a solta do órgão)
    expect(blocosDaNota([b(1.4, 1.485)], { ini: 0.75, fim: 1.5 })).toEqual([]); // já na nota seguinte
    expect(blocosDaNota([b(0.2, 0.285), b(0.9, 0.985), b(1.0, 1.085), b(1.5, 1.585)], { ini: 0.75, fim: 1.5 })).toHaveLength(2);
  });

  const notasCom = (resultados: MedidaDaNota["resultado"][], controles = 0): MedidaDaNota[] =>
    resultados.map((resultado, i) => ({ midi: 70 + i, nivelDb: -40, snrDb: 30, resultado, controle: i < controles }));
  const D = "detectada" as const, F = "fraca" as const, N = "nao" as const, S = "sem_janela" as const;
  it("6 de 8 detectadas: detectada; 5 de 8: parcial; 3 de 8: nao", () => {
    expect(juntarNotas(notasCom([D, D, D, D, D, D, N, N]), piso)).toEqual({ resultado: "detectada", detectadas: 6, validas: 8 });
    expect(juntarNotas(notasCom([D, D, D, D, D, N, N, N]), piso)).toEqual({ resultado: "parcial", detectadas: 5, validas: 8 });
    expect(juntarNotas(notasCom([D, D, D, N, N, N, N, N]), piso)).toEqual({ resultado: "nao", detectadas: 3, validas: 8 });
  });
  it("detectadas + fracas ≥ metade vale parcial", () => {
    expect(juntarNotas(notasCom([D, D, F, F, N, N, N, N]), piso).resultado).toBe("parcial");
    expect(juntarNotas(notasCom([D, D, F, N, N, N, N, N]), piso).resultado).toBe("nao");
  });
  it("sem_janela sai do denominador (⌈0,75·y⌉): 5 de 6 válidas é detectada; menos de 5 válidas é inconclusivo", () => {
    expect(juntarNotas(notasCom([D, D, D, D, D, N, S, S]), piso)).toEqual({ resultado: "detectada", detectadas: 5, validas: 6 });
    expect(juntarNotas(notasCom([D, D, D, D, S, S, S, S]), piso).resultado).toBe("inconclusivo");
  });
  it("o controle em 2 ou mais notas, o piso alto ou sem piso: inconclusivo; 1 controle só não atrapalha", () => {
    expect(juntarNotas(notasCom([D, D, D, D, D, D, D, D], 2), piso).resultado).toBe("inconclusivo");
    expect(juntarNotas(notasCom([D, D, D, D, D, D, D, D], 1), piso).resultado).toBe("detectada");
    expect(juntarNotas(notasCom([D, D, D, D, D, D, D, D]), { ...piso, rmsDb: -30 }).resultado).toBe("detectada"); // piso alto: a detecção vale
    expect(juntarNotas(notasCom([N, N, N, N, N, N, N, N]), { ...piso, rmsDb: -30 }).resultado).toBe("inconclusivo"); // piso alto: o negativo não
    expect(juntarNotas(notasCom([D, D, D, D, D, D, D, D]), medirPiso([], { taxa, freqs: [] })).resultado).toBe("inconclusivo");
  });
});
