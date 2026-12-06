import { afterEach, describe, expect, it, vi } from "vitest";
import { OPUS_WEBM_AO_VIVO, bytesDe } from "./fixtures/opus";
import { BYTES_POR_PEDACO, apagarCopiasEnviadas, baixarArquivo, compartilharGravacao, contextoFoiCopiado, nomeDoArquivo, podeCompartilhar, tipoSemCodec } from "../src/lib/compartilhar";

afterEach(() => {
  delete (globalThis as Record<string, unknown>).BmCompartilhar;
  vi.restoreAllMocks();
  vi.unstubAllGlobals(); // devolve o localStorage de verdade (ou a falta dele), mesmo que um teste falhe no meio
});

describe("nomes e tipos", () => {
  it("tira o codec do tipo", () => {
    expect(tipoSemCodec("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(tipoSemCodec("")).toBe("audio/*");
  });
  it("nome do arquivo com data e extensão do formato", () => {
    const t = new Date(2026, 10, 7, 9, 5).getTime();
    expect(nomeDoArquivo(t, "audio/webm;codecs=opus")).toBe("gravacao-2026-11-07-0905.webm");
    expect(nomeDoArquivo(t, "audio/mp4")).toBe("gravacao-2026-11-07-0905.m4a");
    expect(nomeDoArquivo(t, "audio/ogg;codecs=opus")).toBe("gravacao-2026-11-07-0905.ogg");
    expect(nomeDoArquivo(t, "audio/mp4;codecs=mp4a.40.2")).toBe("gravacao-2026-11-07-0905.m4a");
    expect(nomeDoArquivo(t, "audio/x-m4a")).toBe("gravacao-2026-11-07-0905.m4a");
  });
});

describe("ponte do Android", () => {
  function ponteFalsa(sobrescrever: Record<string, unknown> = {}) {
    const partes: string[] = [];
    const p = {
      comecar: vi.fn(() => true),
      parte: vi.fn((b: string) => (partes.push(b), true)),
      enviar: vi.fn(() => true),
      cancelar: vi.fn(),
      ...sobrescrever,
    };
    (globalThis as Record<string, unknown>).BmCompartilhar = p;
    return { p, partes };
  }

  it("WebM/Opus vai como Ogg/Opus (.ogg, tipo com codec); WebM que não se entende segue como está", async () => {
    const { p, partes } = ponteFalsa();
    const webm = bytesDe(OPUS_WEBM_AO_VIVO);
    expect(await compartilharGravacao(new Blob([webm], { type: "audio/webm;codecs=opus" }), { nome: "g.webm", titulo: "Enviar" })).toBe("ok");
    expect(p.comecar).toHaveBeenLastCalledWith("g.ogg", "audio/ogg");
    expect(atob(partes.join("")).startsWith("OggS")).toBe(true);
    partes.length = 0;
    expect(await compartilharGravacao(new Blob([new Uint8Array([1, 2, 3])], { type: "audio/webm" }), { nome: "h.weba", titulo: "Enviar" })).toBe("ok");
    expect(p.comecar).toHaveBeenLastCalledWith("h.weba", "audio/webm");
  });

  it("com texto usa enviarComTexto; sem texto (ou ponte antiga) usa enviar", async () => {
    const enviarComTexto = vi.fn((_titulo: string, _texto: string) => true);
    const { p } = ponteFalsa({ enviarComTexto });
    const audio = () => new Blob([new Uint8Array([1, 2, 3])], { type: "audio/webm" });
    expect(await compartilharGravacao(audio(), { nome: "a.webm", titulo: "Enviar", texto: "*Contexto*" })).toBe("ok");
    expect(enviarComTexto).toHaveBeenCalledWith("Enviar", "*Contexto*");
    expect(p.enviar).not.toHaveBeenCalled();
    expect(await compartilharGravacao(audio(), { nome: "a.webm", titulo: "Enviar" })).toBe("ok");
    expect(p.enviar).toHaveBeenCalledWith("Enviar");
    const antiga = ponteFalsa();
    expect(await compartilharGravacao(audio(), { nome: "a.webm", titulo: "Enviar", texto: "*Contexto*" })).toBe("ok");
    expect(antiga.p.enviar).toHaveBeenCalledWith("Enviar");
  });

  it("contextoFoiCopiado lê o que a ponte diz; sem a ponte, ou numa ponte antiga, é falso", () => {
    expect(contextoFoiCopiado()).toBe(false);
    ponteFalsa();
    expect(contextoFoiCopiado()).toBe(false);
    ponteFalsa({ getCopiouContexto: () => true });
    expect(contextoFoiCopiado()).toBe(true);
    ponteFalsa({ getCopiouContexto: () => false });
    expect(contextoFoiCopiado()).toBe(false);
    ponteFalsa({ getCopiouContexto: () => { throw new Error("ponte caiu"); } });
    expect(contextoFoiCopiado()).toBe(false);
  });

  it("só aparece quando há ponte ou Web Share", () => {
    expect(podeCompartilhar()).toBe(false);
    ponteFalsa();
    expect(podeCompartilhar()).toBe(true);
  });

  it("entrega o áudio em pedaços íntegros e abre a folha", async () => {
    const { p, partes } = ponteFalsa();
    const bytes = new Uint8Array(BYTES_POR_PEDACO * 2 + 10).map((_, i) => i % 251);
    const r = await compartilharGravacao(new Blob([bytes], { type: "audio/webm;codecs=opus" }), { nome: "a.webm", titulo: "Enviar" });
    expect(r).toBe("ok");
    expect(p.comecar).toHaveBeenCalledWith("a.webm", "audio/webm");
    expect(partes).toHaveLength(3);
    const juntos = partes.map((b) => atob(b)).join("");
    expect(juntos).toHaveLength(bytes.length);
    expect(Array.from(juntos, (c) => c.charCodeAt(0))).toEqual(Array.from(bytes));
    expect(p.enviar).toHaveBeenCalledWith("Enviar");
  });

  it("erro se a ponte não cria o arquivo, falha num pedaço ou não abre a folha", async () => {
    ponteFalsa({ comecar: () => false });
    expect(await compartilharGravacao(new Blob(["x"]), { nome: "a", titulo: "t" })).toBe("erro");
    const { p } = ponteFalsa({ parte: () => false });
    expect(await compartilharGravacao(new Blob(["x"]), { nome: "a", titulo: "t" })).toBe("erro");
    expect(p.enviar).not.toHaveBeenCalled();
    ponteFalsa({ enviar: () => false });
    expect(await compartilharGravacao(new Blob(["x"]), { nome: "a", titulo: "t" })).toBe("erro");
  });

  it("cancela na ponte quando falha depois de começar", async () => {
    const { p } = ponteFalsa({ parte: () => false });
    expect(await compartilharGravacao(new Blob(["x"]), { nome: "a", titulo: "t" })).toBe("erro");
    expect(p.cancelar).toHaveBeenCalledTimes(1);
    const b = ponteFalsa();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const quebrado = { size: 5, type: "audio/webm", slice: () => ({ arrayBuffer: () => Promise.reject(new Error("leitura")) }) } as unknown as Blob;
    expect(await compartilharGravacao(quebrado, { nome: "a", titulo: "t" })).toBe("erro");
    expect(b.p.cancelar).toHaveBeenCalledTimes(1);
    expect(b.p.enviar).not.toHaveBeenCalled();
  });

  it("envia um de cada vez, sem misturar os arquivos", async () => {
    const eventos: string[] = [];
    ponteFalsa({
      comecar: (n: string) => (eventos.push(`começa ${n}`), true),
      parte: () => (eventos.push("parte"), true),
      enviar: () => (eventos.push("envia"), true),
    });
    const a = new Blob([new Uint8Array(BYTES_POR_PEDACO * 2)]);
    await Promise.all([compartilharGravacao(a, { nome: "um", titulo: "t" }), compartilharGravacao(new Blob(["x"]), { nome: "dois", titulo: "t" })]);
    expect(eventos).toEqual(["começa um", "parte", "parte", "envia", "começa dois", "parte", "envia"]);
  });

  it("uma exceção da ponte vira erro, não derruba", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    ponteFalsa({ comecar: () => { throw new Error("x"); } });
    expect(await compartilharGravacao(new Blob(["x"]), { nome: "a", titulo: "t" })).toBe("erro");
  });
});

describe("Web Share (iOS, sem a ponte do Android)", () => {
  function webShare(aceita: (f: File) => boolean = () => true) {
    const share = vi.fn(async (_d: ShareData) => undefined);
    vi.stubGlobal("navigator", { canShare: (d: ShareData) => (d.files ?? []).every(aceita), share });
    return share;
  }

  it("MP4/AAC (o que o iOS grava) vai como .m4a, tipo audio/mp4, sem conversão", async () => {
    const share = webShare();
    const bytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]); // "ftyp"
    const nome = nomeDoArquivo(Date.UTC(2026, 10, 7, 12, 0), "audio/mp4;codecs=mp4a.40.2");
    expect(await compartilharGravacao(new Blob([bytes], { type: "audio/mp4" }), { nome, titulo: "Enviar" })).toBe("ok");
    const arq = share.mock.calls[0]![0].files![0]!;
    expect([arq.name.endsWith(".m4a"), arq.type, arq.size]).toEqual([true, "audio/mp4", bytes.length]);
  });

  it("WebM/Opus legível vira .ogg também sem a ponte", async () => {
    const share = webShare();
    expect(await compartilharGravacao(new Blob([bytesDe(OPUS_WEBM_AO_VIVO)], { type: "audio/webm;codecs=opus" }), { nome: "g.webm", titulo: "Enviar" })).toBe("ok");
    const arq = share.mock.calls[0]![0].files![0]!;
    expect([arq.name, arq.type]).toEqual(["g.ogg", "audio/ogg"]);
  });

  it("WebM que não se entende (ex.: o do WebKit) segue como .webm; se o navegador o recusa, é erro (e não um envio quebrado)", async () => {
    const share = webShare();
    const estranho = () => new Blob([new Uint8Array([1, 2, 3])], { type: "audio/webm;codecs=opus" });
    expect(await compartilharGravacao(estranho(), { nome: "g.webm", titulo: "Enviar" })).toBe("ok");
    expect([share.mock.calls[0]![0].files![0]!.name, share.mock.calls[0]![0].files![0]!.type]).toEqual(["g.webm", "audio/webm"]);
    const recusa = webShare((f) => f.type !== "audio/webm");
    expect(await compartilharGravacao(estranho(), { nome: "g.webm", titulo: "Enviar" })).toBe("erro");
    expect(recusa).not.toHaveBeenCalled();
  });

  it("a pessoa fechar a folha é cancelamento, não erro", async () => {
    const share = webShare();
    share.mockRejectedValueOnce(new DOMException("fechou", "AbortError"));
    expect(await compartilharGravacao(new Blob(["x"], { type: "audio/mp4" }), { nome: "g.m4a", titulo: "Enviar" })).toBe("cancelado");
  });
});

describe("limpeza da escolha antiga (.webm | .weba)", () => {
  it("apaga a chave que o interruptor guardava e ignora falha de armazenamento", async () => {
    const { limparEscolhaAntigaDoFormato } = await import("../src/lib/preferencias");
    const m = new Map<string, string>([["prefs.compartilhar", '{"webm":"weba"}'], ["outra", "1"]]);
    vi.stubGlobal("localStorage", { removeItem: (k: string) => void m.delete(k) });
    limparEscolhaAntigaDoFormato();
    expect([...m.keys()]).toEqual(["outra"]);
    vi.stubGlobal("localStorage", undefined);
    expect(() => limparEscolhaAntigaDoFormato()).not.toThrow();
  });
});

describe("apagar as cópias enviadas (cache do Android)", () => {
  it("chama a ponte e devolve o resultado dela", () => {
    const limparTudo = vi.fn(() => true);
    (globalThis as Record<string, unknown>).BmCompartilhar = { limparTudo };
    expect(apagarCopiasEnviadas()).toBe(true);
    expect(limparTudo).toHaveBeenCalledTimes(1);
  });
  it("sem a ponte, ou com uma ponte antiga sem o método, não há o que apagar", () => {
    expect(apagarCopiasEnviadas()).toBe(true);
    (globalThis as Record<string, unknown>).BmCompartilhar = {};
    expect(apagarCopiasEnviadas()).toBe(true);
  });
  it("se a ponte lança, devolve false em vez de quebrar o Apagar todas", () => {
    (globalThis as Record<string, unknown>).BmCompartilhar = { limparTudo: () => { throw new Error("x"); } };
    expect(apagarCopiasEnviadas()).toBe(false);
  });
});

describe("baixarArquivo", () => {
  it("se o clique falha, o endereço temporário ainda é desfeito", () => {
    vi.useFakeTimers();
    try {
      const link = { href: "", download: "", click: vi.fn(() => { throw new Error("clique"); }) };
      vi.stubGlobal("document", { createElement: vi.fn(() => link) });
      const revogar = vi.fn();
      vi.stubGlobal("URL", { createObjectURL: vi.fn(() => "blob:preso"), revokeObjectURL: revogar });
      expect(() => baixarArquivo(new Blob(["{}"]), "d.json")).toThrow("clique");
      vi.advanceTimersByTime(10000);
      expect(revogar).toHaveBeenCalledWith("blob:preso");
    } finally {
      vi.useRealTimers();
    }
  });

  it("baixa por um link temporário com o nome certo e o desfaz depois de 10 s", () => {
    vi.useFakeTimers();
    try {
      const link = { href: "", download: "", click: vi.fn() };
      vi.stubGlobal("document", { createElement: vi.fn(() => link) });
      const criar = vi.fn(() => "blob:teste");
      const revogar = vi.fn();
      vi.stubGlobal("URL", { createObjectURL: criar, revokeObjectURL: revogar });
      const blob = new Blob(["{}"], { type: "application/json" });
      baixarArquivo(blob, "diagnostico.json");
      expect(criar).toHaveBeenCalledWith(blob);
      expect(link).toMatchObject({ href: "blob:teste", download: "diagnostico.json" });
      expect(link.click).toHaveBeenCalledTimes(1);
      expect(revogar).not.toHaveBeenCalled();
      vi.advanceTimersByTime(10000);
      expect(revogar).toHaveBeenCalledWith("blob:teste");
    } finally {
      vi.useRealTimers();
    }
  });
});
