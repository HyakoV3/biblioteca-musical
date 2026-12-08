import { afterEach, describe, expect, it, vi } from "vitest";
import { FORMATOS_PREFERIDOS, Gravador, LIMITE_PARA_PARAR_MS, escolherFormato, formatarTamanho, formatarTempo, motivoDoErro, nomeDoFormato } from "../src/lib/gravador";

const navegadorCom = (getUserMedia: (c: MediaStreamConstraints) => Promise<unknown>) => ({ mediaDevices: { getUserMedia } });

describe("formato da gravação", () => {
  it("escolhe o primeiro formato preferido que o navegador grava", () => {
    expect(escolherFormato(() => true)).toBe("audio/ogg;codecs=opus");
    expect(escolherFormato((t) => t === "audio/webm;codecs=opus" || t === "audio/webm")).toBe("audio/webm;codecs=opus");
    expect(escolherFormato((t) => t === "audio/mp4")).toBe("audio/mp4");
    expect(escolherFormato((t) => t === "audio/webm")).toBe("audio/webm");
  });
  it("sem nenhum, devolve nulo (o MediaRecorder escolhe o seu)", () => {
    expect(escolherFormato(() => false)).toBeNull();
  });
  it("o Opus vem antes do resto", () => {
    expect(FORMATOS_PREFERIDOS[0]).toContain("opus");
  });
  it("nome curto do formato, sem os parâmetros", () => {
    expect(nomeDoFormato("audio/webm;codecs=opus")).toBe("webm (opus)");
    expect(nomeDoFormato("audio/mp4")).toBe("mp4");
    expect(nomeDoFormato('audio/ogg; codecs="opus"')).toBe("ogg (opus)");
    expect(nomeDoFormato("")).toBe("?");
  });
});

describe("tempo e tamanho", () => {
  it("tempo em minutos e segundos", () => {
    expect(formatarTempo(0)).toBe("0:00");
    expect(formatarTempo(7.9)).toBe("0:07");
    expect(formatarTempo(65)).toBe("1:05");
    expect(formatarTempo(750)).toBe("12:30");
  });
  it("tempo inválido ou negativo vale 0:00", () => {
    for (const v of [-3, NaN, Infinity, undefined as unknown as number]) expect(formatarTempo(v)).toBe("0:00");
  });
  it("tamanho em B, KB e MB, com o separador do idioma", () => {
    expect(formatarTamanho(340, "pt")).toBe("340 B");
    expect(formatarTamanho(12595, "pt")).toBe("12,3 KB");
    expect(formatarTamanho(12595, "en")).toBe("12.3 KB");
    expect(formatarTamanho(1887437, "pt")).toBe("1,8 MB");
    expect(formatarTamanho(-1, "pt")).toBe("0 B");
  });
  it("logo abaixo de 1 MB não vira \"1.024,0 KB\"", () => {
    expect(formatarTamanho(1048575, "pt")).toBe("1,0 MB");
    expect(formatarTamanho(1048576, "pt")).toBe("1,0 MB");
    expect(formatarTamanho(1023 * 1024, "pt")).toBe("1.023,0 KB");
  });
});

describe("motivo do erro", () => {
  const erro = (name: string) => Object.assign(new Error("x"), { name });
  it("traduz o erro do navegador", () => {
    expect(motivoDoErro(erro("NotAllowedError"))).toBe("negada");
    expect(motivoDoErro(erro("SecurityError"))).toBe("negada");
    expect(motivoDoErro(erro("NotFoundError"))).toBe("sem_microfone");
    expect(motivoDoErro(erro("NotSupportedError"))).toBe("indisponivel");
    expect(motivoDoErro(erro("AbortError"))).toBe("falhou");
  });
  it("o que não é erro conhecido vira falha", () => {
    expect(motivoDoErro("texto")).toBe("falhou");
    expect(motivoDoErro(null)).toBe("falhou");
    expect(motivoDoErro({ name: "NotAllowedError" })).toBe("negada");
  });
});

describe("Gravador (com um MediaRecorder falso)", () => {
  class Trilha extends EventTarget {
    parou = false;
    stop() {
      this.parou = true; // parar a trilha pelo código não dispara "ended", como no navegador
    }
  }
  class RecorderFalso {
    static ultimo: RecorderFalso | null = null;
    static isTypeSupported = () => true;
    state: "inactive" | "recording" = "inactive";
    mimeType: string;
    ondataavailable: ((e: { data: Blob }) => void) | null = null;
    onstop: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(_fluxo: unknown, opcoes?: { mimeType?: string; audioBitsPerSecond?: number }) {
      this.mimeType = opcoes?.mimeType ?? "audio/webm";
      RecorderFalso.ultimo = this;
    }
    start() {
      this.state = "recording";
    }
    travado = false; // o "stop" nunca chega (o que se viu no CI)
    stop() {
      this.state = "inactive";
      if (!this.travado) queueMicrotask(() => this.onstop?.());
    }
    entregar(bytes: number) {
      this.ondataavailable?.({ data: new Blob([new Uint8Array(bytes)]) });
    }
  }
  let trilha: Trilha;
  const microfoneComTrilha = async () => ({ getTracks: () => [trilha] });
  function preparar() {
    trilha = new Trilha();
    vi.stubGlobal("MediaRecorder", RecorderFalso);
    vi.stubGlobal("navigator", navegadorCom(microfoneComTrilha));
  }
  /** Um gravador pronto, com o aviso de interrupção espiado. */
  function gravadorComAviso() {
    preparar();
    const g = new Gravador();
    const avisos = vi.fn();
    g.aoInterromper = avisos;
    return { g, avisos };
  }
  /** Devolve a URL do arquivo entregue (se houve arquivo). */
  const soltarUrl = (r: { url: string } | null | undefined) => {
    if (r) URL.revokeObjectURL(r.url);
  };
  afterEach(() => {
    vi.unstubAllGlobals();
    RecorderFalso.ultimo = null;
  });

  it("pede o microfone sem filtros de voz; só com `reduzirRuido` liga a supressão de ruído (I-29)", async () => {
    const pedidos: MediaStreamConstraints[] = [];
    trilha = new Trilha();
    vi.stubGlobal("MediaRecorder", RecorderFalso);
    vi.stubGlobal(
      "navigator",
      navegadorCom(async (c) => {
        pedidos.push(c);
        return { getTracks: () => [trilha] };
      }),
    );
    const g = new Gravador();
    expect(await g.iniciar()).toBe("desligado");
    await g.parar();
    expect(await g.iniciar({ filtro: "android" })).toBe("android");
    await g.parar();
    // Um filtro neural sem contexto de 48 kHz (aqui não há AudioContext) não impede de gravar: segue sem filtro e diz isso.
    expect(await g.iniciar({ filtro: "rnnoise" })).toBe("desligado");
    expect(g.gravando).toBe(true);
    await g.parar();
    const audio = (i: number) => pedidos[i]!.audio as MediaTrackConstraints;
    expect(audio(0)).toMatchObject({ echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 });
    expect(audio(1)).toMatchObject({ echoCancellation: false, noiseSuppression: true, autoGainControl: false, channelCount: 1 });
    expect(audio(2)).toMatchObject({ echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }); // o filtro neural não liga o do aparelho
  });

  it("grava, para e entrega o arquivo, devolvendo o microfone", async () => {
    preparar();
    const g = new Gravador();
    await g.iniciar();
    expect(g.gravando).toBe(true);
    RecorderFalso.ultimo!.entregar(400);
    RecorderFalso.ultimo!.entregar(600);
    const r = await g.parar();
    expect(r?.bytes).toBe(1000);
    expect(r?.tipo).toBe("audio/ogg;codecs=opus");
    expect(trilha.parou).toBe(true);
    expect(g.gravando).toBe(false);
    soltarUrl(r);
  });

  it("cada pedaço que chega é avisado, com o número dele, e uma falha de quem guarda não atrapalha a gravação (AND-002)", async () => {
    preparar();
    const g = new Gravador();
    const vistos: [number, number][] = [];
    g.aoPedaco = (i, b) => {
      vistos.push([i, b.size]);
      if (i === 1) throw new Error("armazenamento fora do ar");
    };
    await g.iniciar();
    RecorderFalso.ultimo!.entregar(100);
    RecorderFalso.ultimo!.entregar(200);
    RecorderFalso.ultimo!.entregar(300);
    expect(vistos).toEqual([[0, 100], [1, 200], [2, 300]]);
    expect((await g.parar())?.bytes).toBe(600); // o arquivo em memória tem tudo, mesmo com a falha no meio
  });

  it("se o MediaRecorder nunca avisa que parou, `parar` entrega o que já foi gravado depois do limite, devolvendo o microfone", async () => {
    vi.useFakeTimers();
    try {
      preparar();
      const g = new Gravador();
      await g.iniciar();
      RecorderFalso.ultimo!.travado = true;
      RecorderFalso.ultimo!.entregar(700);
      let r: Awaited<ReturnType<Gravador["parar"]>> | undefined;
      const espera = g.parar().then((x) => (r = x));
      await vi.advanceTimersByTimeAsync(LIMITE_PARA_PARAR_MS - 100);
      expect(r).toBeUndefined(); // ainda esperando o aviso
      await vi.advanceTimersByTimeAsync(200);
      await espera;
      expect(r?.bytes).toBe(700);
      expect(trilha.parou).toBe(true);
      // os ouvintes do gravador antigo saem: um pedaço que chegasse tarde não pode entrar numa gravação nova
      expect(RecorderFalso.ultimo!.ondataavailable).toBeNull();
      expect(RecorderFalso.ultimo!.onerror).toBeNull();
      soltarUrl(r);
    } finally {
      vi.useRealTimers();
    }
  });

  it("no limite, sem nada gravado, `parar` devolve nulo (a tela mostra o erro) em vez de esperar para sempre", async () => {
    vi.useFakeTimers();
    try {
      preparar();
      const g = new Gravador();
      await g.iniciar();
      RecorderFalso.ultimo!.travado = true;
      const espera = g.parar();
      await vi.advanceTimersByTimeAsync(LIMITE_PARA_PARAR_MS + 10);
      expect(await espera).toBeNull();
      expect(trilha.parou).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("quando o aviso chega, não sobra o temporizador do limite", async () => {
    vi.useFakeTimers();
    try {
      preparar();
      const g = new Gravador();
      await g.iniciar();
      RecorderFalso.ultimo!.entregar(300);
      const r = await g.parar();
      expect(r?.bytes).toBe(300);
      expect(vi.getTimerCount()).toBe(0);
      soltarUrl(r);
    } finally {
      vi.useRealTimers();
    }
  });

  it("depois de entregar, o gravador não guarda os pedaços na memória", async () => {
    preparar();
    const g = new Gravador();
    await g.iniciar();
    RecorderFalso.ultimo!.entregar(500);
    const r = await g.parar();
    expect((g as unknown as { pedacos: Blob[] }).pedacos).toHaveLength(0);
    soltarUrl(r);
  });

  it("se a gravação para sozinha (o sistema tirou o microfone), avisa e `parar` ainda entrega o que foi gravado", async () => {
    const { g, avisos } = gravadorComAviso();
    await g.iniciar();
    const rec = RecorderFalso.ultimo!;
    rec.entregar(700);
    rec.state = "inactive"; // o recorder parou por conta própria
    trilha.dispatchEvent(new Event("ended"));
    expect(avisos).toHaveBeenCalledTimes(1);
    const r = await g.parar();
    expect(r?.bytes).toBe(700);
    soltarUrl(r);
  });

  it("um erro do gravador também avisa", async () => {
    const { g, avisos } = gravadorComAviso();
    await g.iniciar();
    RecorderFalso.ultimo!.onerror?.();
    expect(avisos).toHaveBeenCalledTimes(1);
    g.soltar();
  });

  it("parar sem nada gravado devolve nulo, e parar sem ter iniciado também", async () => {
    preparar();
    const g = new Gravador();
    expect(await g.parar()).toBeNull();
    await g.iniciar();
    expect(await g.parar()).toBeNull();
  });

  it("soltar devolve o microfone e esquece tudo", async () => {
    preparar();
    const g = new Gravador();
    await g.iniciar();
    RecorderFalso.ultimo!.entregar(300);
    g.soltar();
    expect(trilha.parou).toBe(true);
    expect((g as unknown as { pedacos: Blob[] }).pedacos).toHaveLength(0);
    expect(await g.parar()).toBeNull();
  });
});
