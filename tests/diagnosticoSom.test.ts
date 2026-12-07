import { describe, expect, it } from "vitest";
import {
  CONTROLE_HZ, PICO_DO_APP_MIN_DBFS, TONS_HZ, goertzelDbfs, juntarTons, medirPiso, medirTom, percentil, picoDbfs, razaoDoRelogio, rmsDbfs, silencioDigital, veredito,
  type EntradaDoVeredito, type MedidaDoTom,
} from "../src/lib/diagnosticoSom";
import type { ResultadoDaMusica } from "../src/lib/diagnosticoSomNotas";
import { N, quadros, ruido, seno, somar } from "./apoio-sinais";

describe.each([44100, 48000])("goertzel a %i Hz", (taxa) => {
  it("lê a amplitude de um seno em dBFS (erro de até 0,5 dB), em qualquer fase", () => {
    for (const [hz, db, fase] of [[1000, -6, 0], [2000, -20, 1.3], [3150, -40, 2.7]] as const) {
      const x = seno(N(taxa), taxa, hz, db, fase);
      expect(Math.abs(goertzelDbfs(x, { taxa, freq: hz }) - db)).toBeLessThan(0.5);
    }
  });
  it("tolera um desvio de poucos Hz do relógio (tom a +5 Hz ainda é lido perto do nível)", () => {
    const x = seno(N(taxa), taxa, 1005, -10);
    expect(goertzelDbfs(x, { taxa, freq: 1000 })).toBeGreaterThan(-12);
  });
  it("não vê um tom em outra frequência (o de 2 kHz some quando se pergunta por 1370 Hz)", () => {
    const x = seno(N(taxa), taxa, 2000, -10);
    expect(goertzelDbfs(x, { taxa, freq: CONTROLE_HZ })).toBeLessThan(-45);
  });
  it("nível DC e saturação (clipping) não quebram a conta: continua achando o tom", () => {
    const x = seno(N(taxa), taxa, 1000, 6).map((v) => Math.max(-1, Math.min(1, v + 0.3)));
    expect(Number.isFinite(goertzelDbfs(x, { taxa, freq: 1000 }))).toBe(true);
    expect(goertzelDbfs(x, { taxa, freq: 1000 })).toBeGreaterThan(-6);
  });
});

describe("entradas ruins", () => {
  it("janela curta, taxa ou frequência inválidas dão o piso, sem NaN", () => {
    for (const v of [goertzelDbfs([], { taxa: 48000, freq: 1000 }), goertzelDbfs([1], { taxa: 48000, freq: 1000 }), goertzelDbfs([0, 1, 0], { taxa: 0, freq: 1000 }), goertzelDbfs([0, 1, 0], { taxa: 48000, freq: 30000 }), rmsDbfs([]), picoDbfs([])]) {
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
    expect(silencioDigital(ruido(4800, { db: -90 }))).toBe("nao");
  });
  it("±1 LSB de 16 bits em poucos valores é 'quase' digital", () => {
    const lsb = 1 / 32768;
    expect(silencioDigital(Float32Array.from({ length: 4800 }, (_, i) => (i % 2 ? lsb : -lsb)))).toBe("quase");
  });
});

describe("medirTom e juntarTons (taxa 48 kHz)", () => {
  const taxa = 48000;
  const piso = (db = -80) => medirPiso(quadros(taxa, 10, (i) => ruido(N(taxa), { db, sem: 10 + i })), { taxa, freqs: [...TONS_HZ, CONTROLE_HZ] });
  const comTom = (hz: number, dbTom: number, dbRuido = -80) => quadros(taxa, 8, (i) => somar(seno(N(taxa), taxa, hz, dbTom, i), ruido(N(taxa), { db: dbRuido, sem: 50 + i })));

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
    const m = medirTom(comTom(2000, alvo, -45), { taxa, hz: 2000, piso: p });
    expect(m.resultado).toBe(esperado);
  });
  it("um tom exatamente no nível do piso soma com o próprio ruído: no máximo 'fraco', nunca 'detectado'", () => {
    const p = piso(-45);
    const m = medirTom(comTom(2000, p.porFreqDb[2000]!, -45), { taxa, hz: 2000, piso: p });
    expect(m.resultado).not.toBe("detectado");
  });
  it("um tom abaixo do nível absoluto mínimo não conta, mesmo bem acima de um piso minúsculo", () => {
    const p = piso(-120);
    expect(medirTom(comTom(1000, -90, -120), { taxa, hz: 1000, piso: p }).resultado).toBe("nao");
  });
  it("2 de 3 tons ouvidos → detectado; só 1 → nao; 1 forte e 1 fraco → fraco", () => {
    const p = piso(-70);
    const t = (hz: number, r: MedidaDoTom["resultado"]): MedidaDoTom => ({ hz, nivelDb: -30, snrDb: 30, resultado: r });
    expect(juntarTons([t(1000, "detectado"), t(2000, "detectado"), t(3150, "nao")], { piso: p, controle: null })).toBe("detectado");
    expect(juntarTons([t(1000, "detectado"), t(2000, "nao"), t(3150, "nao")], { piso: p, controle: null })).toBe("nao");
    expect(juntarTons([t(1000, "detectado"), t(2000, "fraco"), t(3150, "nao")], { piso: p, controle: null })).toBe("fraco");
  });
  it("piso alto (-33 dBFS, o microfone cru do edge 30 pro): tons com SNR folgado seguem detectados; sem os tons, inconclusivo", () => {
    const alto = { ...piso(-70), rmsDb: -33 };
    const t = (hz: number, r: MedidaDoTom["resultado"]): MedidaDoTom => ({ hz, nivelDb: -9, snrDb: 45, resultado: r });
    expect(juntarTons([t(1000, "detectado"), t(2000, "detectado"), t(3150, "detectado")], { piso: alto, controle: null })).toBe("detectado");
    expect(juntarTons([t(1000, "nao"), t(2000, "nao"), t(3150, "nao")], { piso: alto, controle: null })).toBe("inconclusivo");
  });
  it("palma/fala: o impulso faz a frequência de CONTROLE subir junto → inconclusivo", () => {
    const p = piso(-70);
    const bons: MedidaDoTom[] = TONS_HZ.map((hz) => ({ hz, nivelDb: -30, snrDb: 30, resultado: "detectado" as const }));
    const controle: MedidaDoTom = { hz: CONTROLE_HZ, nivelDb: -30, snrDb: 30, resultado: "detectado" };
    expect(juntarTons(bons, { piso: p, controle })).toBe("inconclusivo");
  });
  it("ambiente barulhento (piso de RMS acima de -35 dBFS) → inconclusivo", () => {
    const barulho = medirPiso(quadros(taxa, 6, (i) => ruido(N(taxa), { db: -25, sem: 90 + i })), { taxa, freqs: [1000] });
    expect(juntarTons([], { piso: barulho, controle: null })).toBe("inconclusivo");
  });
  it("sem nenhum quadro de silêncio o piso não vale: nenhum tom é dado como ouvido, e o conjunto é inconclusivo (nada de piso fabricado de -240 dB)", () => {
    const semPiso = medirPiso([], { taxa, freqs: [...TONS_HZ] });
    expect(semPiso.quadros).toBe(0);
    const m = medirTom(comTom(1000, -30, -80), { taxa, hz: 1000, piso: semPiso });
    expect(m.resultado).toBe("nao");
    expect(m.snrDb).toBeNull();
    expect(juntarTons([{ hz: 1000, nivelDb: -30, snrDb: 30, resultado: "detectado" }, { hz: 2000, nivelDb: -30, snrDb: 30, resultado: "detectado" }], { piso: semPiso, controle: null })).toBe("inconclusivo");
  });
  it("tom de uma frequência cujo piso não foi medido: conservador ('nao'), não 'detectado'", () => {
    const so1000 = medirPiso(quadros(taxa, 10, (i) => ruido(N(taxa), { db: -80, sem: 10 + i })), { taxa, freqs: [1000] });
    expect(medirTom(comTom(2000, -30, -80), { taxa, hz: 2000, piso: so1000 }).resultado).toBe("nao");
  });
  it("ruído de banda larga forte NÃO passa por tom (a margem sobre a vizinhança barra)", () => {
    const p = piso(-80);
    const m = medirTom(quadros(taxa, 8, (i) => ruido(N(taxa), { db: -30, sem: 70 + i })), { taxa, hz: 1000, piso: p });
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
