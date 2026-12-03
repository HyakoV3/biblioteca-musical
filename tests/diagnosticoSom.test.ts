import { describe, expect, it } from "vitest";
import hinarioJson from "../src-tauri/exemplo/hinario.json";
import {
  CONTROLE_HZ, PICO_DO_APP_MIN_DBFS, TONS_HZ, goertzelDbfs, juntarTons, medirPiso, medirTom, percentil, picoDbfs, razaoDoRelogio, rmsDbfs, silencioDigital, veredito,
  type EntradaDoVeredito, type MedidaDoTom,
} from "../src/lib/diagnosticoSom";
import {
  BLOCOS_MINIMOS_POR_NOTA, TRECHO_DO_DIAGNOSTICO, blocosDaNota, frequenciaDaNota, frequenciasDaNota, frequenciasDoTrecho, juntarNotas, medirNota,
  type BlocoDeMusica, type MedidaDaNota, type ResultadoDaMusica,
} from "../src/lib/diagnosticoSomNotas";

// Sinais sintéticos e determinísticos (PRNG com semente): nenhum teste depende de áudio real.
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
const dbParaAmp = (db: number) => 10 ** (db / 20);
const ruido = (n: number, db: number, sem = 1) => {
  const r = prng(sem);
  const a = dbParaAmp(db) * Math.sqrt(3); // branco uniforme: RMS = a/√3
  return Float32Array.from({ length: n }, () => (r() * 2 - 1) * a);
};
const seno = (n: number, taxa: number, hz: number, db: number, fase = 0) => Float32Array.from({ length: n }, (_, i) => dbParaAmp(db) * Math.sin(2 * Math.PI * hz * (i / taxa) + fase));
const somar = (a: Float32Array, b: Float32Array) => Float32Array.from(a, (v, i) => v + b[i]!);
const quadros = (taxa: number, k: number, fazer: (i: number) => Float32Array) => Array.from({ length: k }, (_, i) => fazer(i));
const N = (taxa: number) => Math.round(taxa * 0.1); // quadro de 100 ms

describe.each([44100, 48000])("goertzel a %i Hz", (taxa) => {
  it("lê a amplitude de um seno em dBFS (erro de até 0,5 dB), em qualquer fase", () => {
    for (const [hz, db, fase] of [[1000, -6, 0], [2000, -20, 1.3], [3150, -40, 2.7]] as const) {
      const x = seno(N(taxa), taxa, hz, db, fase);
      expect(Math.abs(goertzelDbfs(x, taxa, hz) - db)).toBeLessThan(0.5);
    }
  });
  it("tolera um desvio de poucos Hz do relógio (tom a +5 Hz ainda é lido perto do nível)", () => {
    const x = seno(N(taxa), taxa, 1005, -10);
    expect(goertzelDbfs(x, taxa, 1000)).toBeGreaterThan(-12);
  });
  it("não vê um tom em outra frequência (o de 2 kHz some quando se pergunta por 1370 Hz)", () => {
    const x = seno(N(taxa), taxa, 2000, -10);
    expect(goertzelDbfs(x, taxa, CONTROLE_HZ)).toBeLessThan(-45);
  });
  it("nível DC e saturação (clipping) não quebram a conta: continua achando o tom", () => {
    const x = seno(N(taxa), taxa, 1000, 6).map((v) => Math.max(-1, Math.min(1, v + 0.3)));
    expect(Number.isFinite(goertzelDbfs(x, taxa, 1000))).toBe(true);
    expect(goertzelDbfs(x, taxa, 1000)).toBeGreaterThan(-6);
  });
});

describe("entradas ruins", () => {
  it("janela curta, taxa ou frequência inválidas dão o piso, sem NaN", () => {
    for (const v of [goertzelDbfs([], 48000, 1000), goertzelDbfs([1], 48000, 1000), goertzelDbfs([0, 1, 0], 0, 1000), goertzelDbfs([0, 1, 0], 48000, 30000), rmsDbfs([]), picoDbfs([])]) {
      expect(Number.isFinite(v) && v < -200).toBe(true);
    }
  });
  it("o percentil de lista vazia não estoura", () => expect(percentil([], 0.9)).toBeLessThan(-200));
});

describe("silêncio digital", () => {
  it("zeros são digital; vazio é vazio", () => {
    expect(silencioDigital(new Float32Array(4800))).toBe("digital");
    expect(silencioDigital([])).toBe("vazio");
  });
  it("ruído de sala quieta (-90 dBFS) NÃO é digital", () => {
    expect(silencioDigital(ruido(4800, -90))).toBe("nao");
  });
  it("±1 LSB de 16 bits em poucos valores é 'quase' digital", () => {
    const lsb = 1 / 32768;
    expect(silencioDigital(Float32Array.from({ length: 4800 }, (_, i) => (i % 2 ? lsb : -lsb)))).toBe("quase");
  });
});

describe("medirTom e juntarTons (taxa 48 kHz)", () => {
  const taxa = 48000;
  const piso = (db = -80) => medirPiso(quadros(taxa, 10, (i) => ruido(N(taxa), db, 10 + i)), taxa, [...TONS_HZ, CONTROLE_HZ]);
  const comTom = (hz: number, dbTom: number, dbRuido = -80) => quadros(taxa, 8, (i) => somar(seno(N(taxa), taxa, hz, dbTom, i), ruido(N(taxa), dbRuido, 50 + i)));

  it("o piso de ruído sai perto do nível do ruído gerado", () => {
    expect(Math.abs(piso(-60).rmsDb + 60)).toBeLessThan(1);
  });
  it.each([
    [-6, "nao"],
    [6, "fraco"],
    [10, "detectado"],
    [15, "detectado"],
  ] as const)("tom a %i dB sobre o piso por frequência → %s", (sobre, esperado) => {
    // ambiente de -45 dBFS (RMS): o piso por frequência fica na faixa mensurável (acima do nível absoluto mínimo) e abaixo do limite de ambiente barulhento
    const p = piso(-45);
    // o piso por frequência é o p90 do ruído: medimos o tom em relação a ele
    const alvo = p.porFreqDb[2000]! + sobre;
    const m = medirTom(comTom(2000, alvo, -45), taxa, 2000, p);
    expect(m.resultado).toBe(esperado);
  });
  it("um tom exatamente no nível do piso soma com o próprio ruído: no máximo 'fraco', nunca 'detectado'", () => {
    const p = piso(-45);
    const m = medirTom(comTom(2000, p.porFreqDb[2000]!, -45), taxa, 2000, p);
    expect(m.resultado).not.toBe("detectado");
  });
  it("um tom abaixo do nível absoluto mínimo não conta, mesmo bem acima de um piso minúsculo", () => {
    const p = piso(-120);
    expect(medirTom(comTom(1000, -90, -120), taxa, 1000, p).resultado).toBe("nao");
  });
  it("2 de 3 tons ouvidos → detectado; só 1 → nao; 1 forte e 1 fraco → fraco", () => {
    const p = piso(-70);
    const t = (hz: number, r: MedidaDoTom["resultado"]): MedidaDoTom => ({ hz, nivelDb: -30, snrDb: 30, resultado: r });
    expect(juntarTons([t(1000, "detectado"), t(2000, "detectado"), t(3150, "nao")], p, null)).toBe("detectado");
    expect(juntarTons([t(1000, "detectado"), t(2000, "nao"), t(3150, "nao")], p, null)).toBe("nao");
    expect(juntarTons([t(1000, "detectado"), t(2000, "fraco"), t(3150, "nao")], p, null)).toBe("fraco");
  });
  it("palma/fala: o impulso faz a frequência de CONTROLE subir junto → inconclusivo", () => {
    const p = piso(-70);
    const bons: MedidaDoTom[] = TONS_HZ.map((hz) => ({ hz, nivelDb: -30, snrDb: 30, resultado: "detectado" as const }));
    const controle: MedidaDoTom = { hz: CONTROLE_HZ, nivelDb: -30, snrDb: 30, resultado: "detectado" };
    expect(juntarTons(bons, p, controle)).toBe("inconclusivo");
  });
  it("ambiente barulhento (piso de RMS acima de -35 dBFS) → inconclusivo", () => {
    const barulho = medirPiso(quadros(taxa, 6, (i) => ruido(N(taxa), -25, 90 + i)), taxa, [1000]);
    expect(juntarTons([], barulho, null)).toBe("inconclusivo");
  });
  it("sem nenhum quadro de silêncio o piso não vale: nenhum tom é dado como ouvido, e o conjunto é inconclusivo (nada de piso fabricado de -240 dB)", () => {
    const semPiso = medirPiso([], taxa, [...TONS_HZ]);
    expect(semPiso.quadros).toBe(0);
    const m = medirTom(comTom(1000, -30, -80), taxa, 1000, semPiso);
    expect(m.resultado).toBe("nao");
    expect(m.snrDb).toBeNull();
    expect(juntarTons([{ hz: 1000, nivelDb: -30, snrDb: 30, resultado: "detectado" }, { hz: 2000, nivelDb: -30, snrDb: 30, resultado: "detectado" }], semPiso, null)).toBe("inconclusivo");
  });
  it("tom de uma frequência cujo piso não foi medido: conservador ('nao'), não 'detectado'", () => {
    const so1000 = medirPiso(quadros(taxa, 10, (i) => ruido(N(taxa), -80, 10 + i)), taxa, [1000]);
    expect(medirTom(comTom(2000, -30, -80), taxa, 2000, so1000).resultado).toBe("nao");
  });
  it("ruído de banda larga forte NÃO passa por tom (a margem sobre a vizinhança barra)", () => {
    const p = piso(-80);
    const m = medirTom(quadros(taxa, 8, (i) => ruido(N(taxa), -30, 70 + i)), taxa, 1000, p);
    expect(m.resultado).not.toBe("detectado");
  });
});

describe("razaoDoRelogio", () => {
  it("0,9 a 1,1 é ok; parado (0), lento ou inválido não", () => {
    expect(razaoDoRelogio(0.5, 0.5).ok).toBe(true);
    expect(razaoDoRelogio(0.55, 0.5).ok).toBe(true);
    expect(razaoDoRelogio(0, 0.5)).toEqual({ razao: 0, ok: false });
    expect(razaoDoRelogio(0.1, 0.5).ok).toBe(false); // 0,2: praticamente parado
    // Os quatro valores de um celular de som normal (rc27 e rc28) precisam passar; o relógio parado, não.
    for (const r of [0.592, 0.624, 0.816, 0.847]) expect(razaoDoRelogio(r, 1).ok).toBe(true);
    expect(razaoDoRelogio(0.3, 1).ok).toBe(false);
    expect(razaoDoRelogio(1.7, 1).ok).toBe(false);
    expect(razaoDoRelogio(NaN, 0.5).ok).toBe(false);
    expect(razaoDoRelogio(0.5, 0).ok).toBe(false);
  });
});

describe("veredito (tabela de verdade)", () => {
  const base: EntradaDoVeredito = { estado: "running", relogioOk: true, picoDoApp: -6, ouviu: "sim", acustico: "detectado", mic: "ok", ecoAplicado: false };
  const v = (o: Partial<EntradaDoVeredito>) => veredito({ ...base, ...o });
  it("tudo bem: contexto roda, a pessoa ouviu, o microfone ouviu", () => expect(v({})).toBe("tudo_ok"));
  it("o contexto não sobe (suspenso, interrompido, fechado) vem antes de tudo", () => {
    for (const estado of ["suspended", "interrupted", "closed", "desconhecido"] as const) expect(v({ estado, ouviu: "sim" })).toBe("contexto_nao_sobe");
  });
  it("relógio parado ou de saída falsa", () => expect(v({ relogioOk: false })).toBe("relogio_parado"));
  it("o app não gerou o sinal (pico baixo no fim do grafo)", () => expect(v({ picoDoApp: PICO_DO_APP_MIN_DBFS - 10 })).toBe("app_nao_gerou"));
  it("o app gerou mas a pessoa não ouviu (volume, rota ou hardware)", () => {
    expect(v({ ouviu: "nao", acustico: "nao" })).toBe("pessoa_nao_ouviu");
    expect(v({ ouviu: "nao", acustico: "detectado" })).toBe("pessoa_nao_ouviu_mic_ouviu");
  });
  it("a pessoa ouviu e o microfone é só silêncio digital → microfone mudo", () => {
    expect(v({ mic: "mudo", acustico: "nao" })).toBe("mic_mudo");
    expect(v({ mic: "quase_mudo", acustico: "nao" })).toBe("mic_mudo");
  });
  it("a pessoa ouviu e o microfone não ouve o tom → microfone não ouve; com eco aplicado fica inconclusivo", () => {
    expect(v({ acustico: "nao" })).toBe("mic_nao_ouve");
    expect(v({ acustico: "fraco" })).toBe("mic_nao_ouve");
    expect(v({ acustico: "nao", ecoAplicado: true })).toBe("inconclusivo_eco");
  });
  it("etapa acústica pulada (Bluetooth): vale a palavra da pessoa", () => {
    expect(v({ acustico: "pulado", mic: "pulado" })).toBe("tudo_ok");
    expect(v({ acustico: "pulado", mic: "pulado", ouviu: null })).toBe("inconclusivo");
  });
  it("ambiente barulhento ou sem resposta da pessoa → inconclusivo", () => {
    expect(v({ acustico: "inconclusivo" })).toBe("inconclusivo");
    expect(v({ ouviu: null, acustico: "nao" })).toBe("inconclusivo");
  });
  it("a música (segunda etapa), só com os bipes detectados e a pessoa tendo ouvido", () => {
    const esperado: Record<ResultadoDaMusica, string> = { detectada: "tudo_ok", parcial: "musica_parcial", nao: "musica_nao_chega", inconclusivo: "tudo_ok", pulado: "tudo_ok", erro: "musica_nao_chega" };
    for (const [musica, codigo] of Object.entries(esperado)) expect(v({ musica: musica as ResultadoDaMusica }), musica).toBe(codigo);
    expect(v({ musica: null })).toBe("tudo_ok");
    expect(v({ musica: "nao", ecoAplicado: true })).toBe("inconclusivo_eco");
    expect(v({ musica: "erro", ecoAplicado: true })).toBe("musica_nao_chega");
  });
  it("a música não muda o que vem antes: nada dela vale sem os bipes ou sem a pessoa ter ouvido", () => {
    expect(v({ musica: "nao", ouviu: "nao" })).toBe("pessoa_nao_ouviu_mic_ouviu");
    expect(v({ musica: "nao", ouviu: null })).toBe("inconclusivo");
    expect(v({ musica: "nao", acustico: "nao" })).toBe("mic_nao_ouve");
    expect(v({ musica: "nao", acustico: "pulado", mic: "pulado" })).toBe("tudo_ok");
    expect(v({ musica: "nao", mic: "mudo" })).toBe("mic_mudo");
    expect(v({ musica: "nao", estado: "suspended" })).toBe("contexto_nao_sobe");
  });
});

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
  const piso = medirPiso(quadros(taxa, 17, (i) => ruido(TAMANHO, -80, 100 + i)), taxa, frequenciasDoTrecho());
  /** Um bloco com a nota (até 3 harmônicos), mais ruído de -80 dBFS; `semitons` desloca a nota e `harmonicos` escolhe quais soam. */
  const bloco = (midi: number, i: number, opcoes: { semitons?: number; harmonicos?: number[]; db?: number; extra?: number[] } = {}): BlocoDeMusica => {
    const f0 = frequenciaDaNota(midi, TRANSP) * 2 ** ((opcoes.semitons ?? 0) / 12);
    let x = ruido(TAMANHO, -80, 300 + i);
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
    const semPiso = medirPiso([], taxa, frequenciasDoTrecho());
    expect(medirNota({ blocos: blocosDe(71), taxa: taxa, midi: 71, transposicao: TRANSP, piso: semPiso }).resultado).toBe("nao");
  });
  it("com menos de 2 blocos a nota fica sem_janela", () => {
    expect(BLOCOS_MINIMOS_POR_NOTA).toBe(2);
    expect(medirNota({ blocos: blocosDe(71).slice(0, 1), taxa: taxa, midi: 71, transposicao: TRANSP, piso: piso })).toMatchObject({ resultado: "sem_janela", nivelDb: null, snrDb: null });
  });

  it("blocosDaNota descarta os blocos que atravessam a borda (ataque, eco da anterior e solta)", () => {
    const b = (ini: number, fim: number): BlocoDeMusica => ({ amostras: [], ini, fim });
    // a nota vai de 0,75 a 1,5 s: a janela útil é [0,90; 1,42]
    expect(blocosDaNota([b(0.8, 0.885)], 0.75, 1.5)).toEqual([]); // começa antes de ini + 0,15 (atravessa o ataque e o eco da anterior)
    expect(blocosDaNota([b(0.89, 0.975)], 0.75, 1.5)).toEqual([]);
    expect(blocosDaNota([b(0.9, 0.985)], 0.75, 1.5)).toHaveLength(1);
    expect(blocosDaNota([b(1.3, 1.42)], 0.75, 1.5)).toHaveLength(1);
    expect(blocosDaNota([b(1.35, 1.44)], 0.75, 1.5)).toEqual([]); // termina depois de fim − 0,08 (a solta do órgão)
    expect(blocosDaNota([b(1.4, 1.485)], 0.75, 1.5)).toEqual([]); // já na nota seguinte
    expect(blocosDaNota([b(0.2, 0.285), b(0.9, 0.985), b(1.0, 1.085), b(1.5, 1.585)], 0.75, 1.5)).toHaveLength(2);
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
    expect(juntarNotas(notasCom([D, D, D, D, D, D, D, D]), { ...piso, rmsDb: -30 }).resultado).toBe("inconclusivo");
    expect(juntarNotas(notasCom([D, D, D, D, D, D, D, D]), medirPiso([], taxa, [])).resultado).toBe("inconclusivo");
  });
});
