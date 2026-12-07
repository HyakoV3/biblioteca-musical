import { afterEach, describe, expect, it, vi } from "vitest";
import { FORMATO_DO_DIAGNOSTICO, arquivoDeDiagnostico, montarRelatorio, resumirUserAgent, type EntradaDoRelatorio } from "../src/lib/diagnosticoRelatorio";
import { CHAVE_DIAGNOSTICOS, MAXIMO_DE_DIAGNOSTICOS, acrescentarRelatorio, apagarDiagnosticos, lerDiagnosticos, relatoriosDoTexto, salvarDiagnosticos } from "../src/lib/diagnosticoRelatorioGuardado";

const UA = "Mozilla/5.0 (Linux; Android 13; 23028RN4DG Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36";

const entrada = (extra: Record<string, unknown> = {}): EntradaDoRelatorio =>
  ({
    quando: "2026-12-02T14:00:00.000Z",
    app: { versao: "0.3.26", commit: "e1cdb50" },
    userAgent: UA,
    contexto: { modo: "automatico", rota: "alto-falante", estado: "running", sampleRate: 48000, baseLatencyMs: 10.04, outputLatencyMs: 40, razaoRelogio: 0.9987, picoDoAppDb: -6.2 },
    ouviu: "sim",
    mic: { estado: "ok", permissao: "granted", muted: false, readyState: "live", echoCancellation: false, noiseSuppression: false, autoGainControl: false, sampleRate: 48000, pisoRmsDb: -61.3 },
    tons: [{ hz: 1000, nivelDb: -30, snrDb: 31, resultado: "detectado" }],
    acustico: "detectado",
    veredito: "tudo_ok",
    nativo: { volumeMidia: 7, volumeMaximo: 15, mudo: false, modo: 0, tocandoMidia: false, saidas: ["alto-falante"] },
    ...extra,
  }) as EntradaDoRelatorio;

describe("resumirUserAgent", () => {
  it("fica só com o modelo, o Android e o Chrome do WebView, sem o build", () => {
    expect(resumirUserAgent(UA)).toEqual({ modelo: "23028RN4DG", android: "13", webview: "120.0.6099.230" });
  });
  it("userAgent estranho, vazio ou não-texto vira tudo nulo", () => {
    expect(resumirUserAgent("")).toEqual({ modelo: null, android: null, webview: null });
    expect(resumirUserAgent(undefined)).toEqual({ modelo: null, android: null, webview: null });
    expect(resumirUserAgent(42)).toEqual({ modelo: null, android: null, webview: null });
  });
});

describe("privacidade do relatório (lista branca)", () => {
  it("nada de identificador, nome de dispositivo, build ou amostra no JSON, mesmo que a entrada traga", () => {
    const envenenada = entrada({
      deviceId: "ABCDEF123456",
      groupId: "GGG111",
      dispositivos: [{ label: "Fone do João", deviceId: "xyz" }],
      amostras: [0.1, 0.2],
      serial: "R58M123ABC",
      mic: { ...entrada().mic, label: "Microfone do Fone do João", deviceId: "mic-123" },
      nativo: { ...entrada().nativo!, saidas: ["bluetooth", "Fone do João", "AirPods de Maria"] },
    });
    const texto = JSON.stringify(montarRelatorio(envenenada));
    for (const proibido of ["ABCDEF123456", "GGG111", "Fone do João", "AirPods", "R58M123ABC", "mic-123", "xyz", "Build/", "TP1A", "Mozilla", "amostras", "label", "deviceId", "groupId", "serial"]) {
      expect(texto, proibido).not.toContain(proibido);
    }
    expect(JSON.parse(texto).nativo.saidas).toEqual(["bluetooth"]);
  });
  it("textos livres viram null: só rótulos curtos de uma lista (modo, rota) passam", () => {
    const r = montarRelatorio(entrada({ contexto: { ...entrada().contexto, modo: "Meu modo secreto com espaços", rota: "alto-falante" } }));
    expect(r.contexto.modo).toBeNull();
    expect(r.contexto.rota).toBe("alto-falante");
  });
  it("valores inválidos viram null ou o padrão, sem NaN nem Infinity", () => {
    const r = montarRelatorio(entrada({ contexto: { ...entrada().contexto, sampleRate: NaN, baseLatencyMs: Infinity, estado: "inventado" }, veredito: "x", acustico: "y", ouviu: "talvez" }));
    expect(r.contexto.sampleRate).toBeNull();
    expect(r.contexto.baseLatencyMs).toBeNull();
    expect(r.contexto.estado).toBe("desconhecido");
    expect(r.veredito).toBe("inconclusivo");
    expect(r.acustico).toBe("inconclusivo");
    expect(r.ouviu).toBeNull();
    expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
  });
  it("sem a ponte nativa (APK antigo) o campo nativo é null", () => {
    expect(montarRelatorio(entrada({ nativo: null })).nativo).toBeNull();
  });
  it("arredonda os números e limita a quantidade de tons", () => {
    const r = montarRelatorio(entrada({ tons: Array.from({ length: 20 }, () => ({ hz: 1000, nivelDb: -30.123456, snrDb: 31.987, resultado: "detectado" })) }));
    expect(r.tons).toHaveLength(8);
    expect(r.tons[0]!.nivelDb).toBe(-30.1);
    expect(r.contexto.razaoRelogio).toBe(0.999);
  });
});

describe("a lista guardada", () => {
  const rel = (n: number) => montarRelatorio(entrada({ quando: `2026-12-02T14:0${n}:00.000Z` }));
  it("o mais novo fica no topo e o teto de quantidade vale", () => {
    let l: ReturnType<typeof rel>[] = [];
    for (let i = 0; i < 9; i++) l = acrescentarRelatorio(l, rel(i));
    expect(l).toHaveLength(MAXIMO_DE_DIAGNOSTICOS);
    expect(l[0]!.quando).toContain("14:08");
  });
  it("o teto de caracteres descarta os mais velhos, mas nunca o recém-guardado", () => {
    const l = acrescentarRelatorio([rel(1), rel(2), rel(3)], rel(4), { maximo: 5, maxCaracteres: 100 });
    expect(l).toHaveLength(1);
    expect(l[0]!.quando).toContain("14:04");
  });
  it("texto vazio, corrompido ou de outro formato vira lista vazia; itens estranhos são descartados", () => {
    expect(relatoriosDoTexto(null)).toEqual([]);
    expect(relatoriosDoTexto("{quebrado")).toEqual([]);
    expect(relatoriosDoTexto('{"a":1}')).toEqual([]);
    expect(relatoriosDoTexto(JSON.stringify([rel(1), 5, null, "x", { qualquer: 1 }]))).toHaveLength(1);
  });
  it("um item ADULTERADO no armazenamento é reconstruído pela lista branca: campos a mais somem antes de ir para o arquivo", () => {
    const adulterado = {
      ...rel(1),
      userAgent: UA,
      deviceId: "ABCDEF123456",
      aparelho: { modelo: "Pixel; Build/TP1A", android: "13", webview: "120.0", label: "Fone do João" },
      mic: { ...rel(1).mic, label: "Fone do João", deviceId: "mic-123" },
      nativo: { ...rel(1).nativo, saidas: ["bluetooth", "Fone do João"] },
      tons: [{ hz: 1000, nivelDb: -30, snrDb: 31, resultado: "detectado", label: "x" }],
    };
    const [lido] = relatoriosDoTexto(JSON.stringify([adulterado]));
    const texto = JSON.stringify(arquivoDeDiagnostico([lido!], { app: "0.3.26", exportadoEm: "2026-12-02T15:00:00.000Z" }));
    for (const proibido of ["Mozilla", "ABCDEF123456", "Fone do João", "mic-123", "Build/", "label", "deviceId", "userAgent"]) expect(texto, proibido).not.toContain(proibido);
    expect(lido!.aparelho.modelo).toBeNull(); // "Pixel; Build/TP1A" não passa pelo formato de modelo
    expect(lido!.aparelho.android).toBe("13");
    expect(lido!.nativo!.saidas).toEqual(["bluetooth"]);
  });
  it("um relatório bom sobrevive à ida e volta (guardar e ler) sem mudar", () => {
    const [lido] = relatoriosDoTexto(JSON.stringify([rel(2)]));
    expect(lido).toEqual(rel(2));
  });
  it("`quando` só aceita data ISO: texto livre vira vazio", () => {
    expect(montarRelatorio(entrada({ quando: "Fone do João 123" })).quando).toBe("");
    expect(montarRelatorio(entrada({ quando: "2026-12-02T14:00:00.000Z" })).quando).toBe("2026-12-02T14:00:00.000Z");
    expect(montarRelatorio(entrada({ quando: "2026-12-02T14:00:00.000Z".repeat(3) })).quando).toBe("");
  });
  it("o arquivo tem o formato /3, o app e a data", () => {
    expect(arquivoDeDiagnostico([rel(1)], { app: "0.3.26", exportadoEm: "2026-12-02T15:00:00.000Z" })).toMatchObject({ formato: FORMATO_DO_DIAGNOSTICO, app: "0.3.26", exportadoEm: "2026-12-02T15:00:00.000Z" });
    expect(FORMATO_DO_DIAGNOSTICO).toMatch(/\/3$/);
  });
});

describe("armazenamento", () => {
  afterEach(() => vi.unstubAllGlobals());
  const memoria = () => {
    const m = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
    return m;
  };
  it("guarda, lê de volta e apaga", () => {
    const m = memoria();
    expect(salvarDiagnosticos([montarRelatorio(entrada())])).toBe(true);
    expect(m.has(CHAVE_DIAGNOSTICOS)).toBe(true);
    expect(lerDiagnosticos()).toHaveLength(1);
    expect(apagarDiagnosticos()).toBe(true);
    expect(lerDiagnosticos()).toEqual([]);
  });
  it("sem armazenamento (lança erro) nada quebra", () => {
    vi.stubGlobal("localStorage", { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } });
    expect(lerDiagnosticos()).toEqual([]);
    expect(salvarDiagnosticos([])).toBe(false); // a tela fica sabendo que NÃO guardou
    expect(apagarDiagnosticos()).toBe(false); // e que NÃO apagou
  });
});

describe("o campo musica (formato /2)", () => {
  const musica = {
    resultado: "detectada", origem: "sintetizado", instrumento: "orgao_principal", transposicao: 12, andamento: 80, detectadas: 8, validas: 8,
    notas: Array.from({ length: 8 }, (_, i) => ({ midi: 71 + i, nivelDb: -41.234, snrDb: 38.76, resultado: "detectada" })),
  };
  it("passa pela lista branca com os números arredondados", () => {
    const r = montarRelatorio(entrada({ musica, veredito: "tudo_ok" }));
    expect(r.musica).toMatchObject({ resultado: "detectada", motivo: null, erro: null, origem: "sintetizado", instrumento: "orgao_principal", transposicao: 12, andamento: 80, detectadas: 8, validas: 8 });
    expect(r.musica!.notas).toHaveLength(8);
    expect(r.musica!.notas[0]).toEqual({ midi: 71, nivelDb: -41.2, snrDb: 38.8, resultado: "detectada" });
  });
  it("motivo e erro entram só se forem da lista fechada", () => {
    expect(montarRelatorio(entrada({ musica: { resultado: "pulado", motivo: "fone" } })).musica).toMatchObject({ resultado: "pulado", motivo: "fone" });
    expect(montarRelatorio(entrada({ musica: { resultado: "erro", erro: "contexto" } })).musica).toMatchObject({ resultado: "erro", erro: "contexto" });
    expect(montarRelatorio(entrada({ musica: { resultado: "erro", erro: "Fone do João", motivo: "outro" } })).musica).toMatchObject({ erro: null, motivo: null });
  });
  it("campos a mais somem, a lista de notas é limitada a 8 e um resultado fora da lista derruba o campo", () => {
    const r = montarRelatorio(entrada({ musica: { ...musica, label: "Fone do João", instrumento: "Fone do João", notas: [...musica.notas, ...musica.notas].map((n) => ({ ...n, deviceId: "x" })) } }));
    const texto = JSON.stringify(r);
    expect(texto).not.toContain("Fone do João");
    expect(texto).not.toContain("deviceId");
    expect(r.musica!.instrumento).toBeNull();
    expect(r.musica!.notas).toHaveLength(8);
    expect(montarRelatorio(entrada({ musica: { resultado: "talvez" } })).musica).toBeNull();
    expect(montarRelatorio(entrada({ musica: "texto" })).musica).toBeNull();
  });
  it("relatório sem musica (o /1 antigo guardado) é lido com musica: null, e os vereditos novos são aceitos", () => {
    const antigo = montarRelatorio(entrada());
    expect(antigo.musica).toBeNull();
    const [lido] = relatoriosDoTexto(JSON.stringify([{ ...antigo, musica: undefined }]));
    expect(lido!.musica).toBeNull();
    expect(montarRelatorio(entrada({ veredito: "musica_nao_chega" })).veredito).toBe("musica_nao_chega");
    expect(montarRelatorio(entrada({ veredito: "musica_parcial" })).veredito).toBe("musica_parcial");
  });
  it("um relatório com música sobrevive à ida e volta", () => {
    const r = montarRelatorio(entrada({ musica }));
    expect(relatoriosDoTexto(JSON.stringify([r]))[0]).toEqual(r);
  });
});

describe("o campo laco (formato /3, fase 2)", () => {
  const laco = { resultado: "detector_nao_reconheceu", formato: "webm (opus)", sessaoAntes: "auto", segundos: 2.46, bytes: 31000, nivelDb: -31.24, snrDb: 41.3, rmsDb: -44.1, leituras: 12, corretas: 1, midiDetectado: 81, centsMediana: 38.44 };

  it("passa só números e rótulos da lista branca", () => {
    const r = montarRelatorio(entrada({ laco: { ...laco, label: "Fone do João", deviceId: "x", erro: "Fone do João" } }));
    expect(r.laco).toMatchObject({ resultado: "detector_nao_reconheceu", formato: "webm (opus)", sessaoAntes: "auto", segundos: 2.5, bytes: 31000, nivelDb: -31.2, leituras: 12, corretas: 1, midiDetectado: 81, centsMediana: 38.4 });
    expect(r.laco!.erro).toBeUndefined();
    const texto = JSON.stringify(r);
    for (const proibido of ["Fone do João", "deviceId", "label"]) expect(texto, proibido).not.toContain(proibido);
  });

  it("recusa formato e sessão fora do padrão, e resultado desconhecido", () => {
    const r = montarRelatorio(entrada({ laco: { ...laco, formato: "audio/webm; codecs=opus <script>", sessaoAntes: "Fone do João" } }));
    expect(r.laco).toMatchObject({ formato: null, sessaoAntes: null });
    expect(montarRelatorio(entrada({ laco: { resultado: "talvez" } })).laco).toBeNull();
    expect(montarRelatorio(entrada({ laco: "texto" })).laco).toBeNull();
  });

  it("as notas do laço: só midis conhecidos, sem repetir, resultados da lista branca, e ok_sem_grave aceito", () => {
    const notas = [
      { midi: 57, resultado: "nota_fraca", nivelDb: -60.123, label: "Fone do João" },
      { midi: 69, resultado: "ok", snrDb: 30.55, leituras: 10, corretas: 9, midiDetectado: 69, centsMediana: 2.34 },
      { midi: 69, resultado: "ok" },
      { midi: 70, resultado: "ok" },
      { midi: 81, resultado: "talvez" },
    ];
    const r = montarRelatorio(entrada({ laco: { ...laco, resultado: "ok_sem_grave", notas } }));
    expect(r.laco!.resultado).toBe("ok_sem_grave");
    const lidas = (r.laco as { notas?: { midi: number; resultado: string }[] }).notas!;
    expect(lidas.map((n) => n.midi)).toEqual([57, 69]);
    expect(lidas.map((n) => n.resultado)).toEqual(["nota_fraca", "ok"]);
    expect(JSON.stringify(r)).not.toContain("Fone do João");
  });

  it("os vereditos do laço pulado (tons, fone) são aceitos", () => {
    expect(montarRelatorio(entrada({ laco: { resultado: "pulado", motivo: "fone" } })).laco).toMatchObject({ resultado: "pulado", motivo: "fone" });
    expect(montarRelatorio(entrada({ laco: { resultado: "pulado", motivo: "tons" } })).laco).toMatchObject({ motivo: "tons" });
  });

  it("relatório do formato /2 (sem laco) é lido com laco: null, e o /3 sobrevive à ida e volta", () => {
    const antigo = montarRelatorio(entrada({}));
    const [lido] = relatoriosDoTexto(JSON.stringify([{ ...antigo, laco: undefined }]));
    expect(lido!.laco).toBeNull();
    const novo = montarRelatorio(entrada({ laco }));
    expect(relatoriosDoTexto(JSON.stringify([novo]))[0]).toEqual(novo);
  });
});
