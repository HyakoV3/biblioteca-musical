import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Global = { BmServico?: { iniciar: (t: string) => void; parar: () => void; iniciarGravacao?: () => void; pararGravacao?: () => void; iniciarMetronomo?: () => void; pararMetronomo?: () => void }; __bmParadoPelaNotificacao?: () => void; __bmGravacaoParadaPelaNotificacao?: () => void };
const g = globalThis as Global;

// O módulo guarda se o serviço está ligado: cada teste começa com um módulo novo.
async function carregar() {
  vi.resetModules();
  return import("../src/lib/servico");
}

describe("serviço de reprodução (I-22)", () => {
  let chamadas: string[];
  beforeEach(() => {
    chamadas = [];
    g.BmServico = { iniciar: (t) => chamadas.push(`iniciar:${t}`), parar: () => chamadas.push("parar") };
  });
  afterEach(() => {
    delete g.BmServico;
    delete g.__bmParadoPelaNotificacao;
    vi.restoreAllMocks();
  });

  it("liga ao começar a tocar e desliga ao parar", async () => {
    const { sincronizarServico } = await carregar();
    sincronizarServico({ tocando: false, titulo: "" }); // parado desde o começo: nada a desligar
    sincronizarServico({ tocando: true, titulo: "Cristo, meu Mestre" });
    sincronizarServico({ tocando: false, titulo: "" });
    expect(chamadas).toEqual(["iniciar:Cristo, meu Mestre", "parar"]);
  });

  it("repetir o mesmo estado não chama a ponte de novo", async () => {
    const { sincronizarServico } = await carregar();
    sincronizarServico({ tocando: true, titulo: "A" });
    sincronizarServico({ tocando: true, titulo: "A" });
    sincronizarServico({ tocando: false, titulo: "" });
    sincronizarServico({ tocando: false, titulo: "" });
    expect(chamadas).toEqual(["iniciar:A", "parar"]);
  });

  it("trocar de hino com o serviço ligado atualiza o título", async () => {
    const { sincronizarServico } = await carregar();
    sincronizarServico({ tocando: true, titulo: "A" });
    sincronizarServico({ tocando: true, titulo: "B" });
    expect(chamadas).toEqual(["iniciar:A", "iniciar:B"]);
  });

  it("sem a ponte (navegador, computador) não faz nada nem falha", async () => {
    delete g.BmServico;
    const { sincronizarServico } = await carregar();
    expect(() => {
      sincronizarServico({ tocando: true, titulo: "A" });
      sincronizarServico({ tocando: false, titulo: "" });
    }).not.toThrow();
  });

  it("uma falha da ponte vai para o console e não derruba o som", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    g.BmServico = { iniciar: () => { throw new Error("recusou"); }, parar: () => {} };
    const { sincronizarServico } = await carregar();
    expect(() => sincronizarServico({ tocando: true, titulo: "A" })).not.toThrow();
    expect(aviso).toHaveBeenCalled();
  });

  it("pausar o hino mantém a notificação (pausar) e tocar de novo religa", async () => {
    g.BmServico = { iniciar: (t: string) => chamadas.push(`iniciar:${t}`), parar: () => chamadas.push("parar"), pausar: (q: string) => chamadas.push(`pausar:${q}`) } as never;
    const { sincronizarServico } = await carregar();
    sincronizarServico({ tocando: true, titulo: "A" });
    sincronizarServico({ tocando: false, titulo: "A", pausado: true });
    sincronizarServico({ tocando: false, titulo: "A", pausado: true }); // repetir não chama de novo
    sincronizarServico({ tocando: true, titulo: "A" });
    sincronizarServico({ tocando: false, titulo: "A", pausado: true });
    sincronizarServico({ tocando: false, titulo: "", pausado: false }); // parar de vez
    expect(chamadas).toEqual(["iniciar:A", "pausar:hino", "iniciar:A", "pausar:hino", "parar"]);
  });

  it("com uma ponte sem pausar, pausar solta o serviço como antes", async () => {
    const { sincronizarServico } = await carregar();
    sincronizarServico({ tocando: true, titulo: "A" });
    sincronizarServico({ tocando: false, titulo: "A", pausado: true });
    expect(chamadas).toEqual(["iniciar:A", "parar"]);
  });

  it("pausar o metrônomo usa pausar('metronomo'), ou solta o serviço com uma ponte antiga", async () => {
    const lista: string[] = [];
    g.BmServico = { iniciar: () => {}, parar: () => {}, pararMetronomo: () => lista.push("parar") } as never;
    const { pausarServicoDoMetronomo } = await carregar();
    pausarServicoDoMetronomo();
    (g.BmServico as unknown as { pausar: (q: string) => void }).pausar = (q) => lista.push(`pausar:${q}`);
    pausarServicoDoMetronomo();
    expect(lista).toEqual(["parar", "pausar:metronomo"]);
  });

  it("o botão Parar da notificação chama o que o app registrou", async () => {
    const { aoPararPelaNotificacao } = await carregar();
    const parou = vi.fn();
    aoPararPelaNotificacao(parou);
    g.__bmParadoPelaNotificacao?.();
    expect(parou).toHaveBeenCalledTimes(1);
  });
});

describe("detecção de fone", () => {
  afterEach(() => {
    delete g.BmServico;
  });

  it("devolve o que a ponte diz; sem ponte, ponte antiga ou falha, devolve falso", async () => {
    const { foneConectado } = await carregar();
    expect(foneConectado()).toBe(false);
    g.BmServico = { iniciar: () => {}, parar: () => {} };
    expect(foneConectado()).toBe(false);
    (g.BmServico as { temFone?: () => boolean }).temFone = () => true;
    expect(foneConectado()).toBe(true);
    (g.BmServico as { temFone?: () => boolean }).temFone = () => { throw new Error("x"); };
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(foneConectado()).toBe(false);
    expect(aviso).toHaveBeenCalled();
    aviso.mockRestore();
  });
});

type Ponte = Record<string, unknown>;
type Modulo = Record<string, (...args: never[]) => unknown>;

describe.each([
  { nome: "gravação (Gravador em segundo plano)", ligar: "ligarServicoDeGravacao", desligar: "desligarServicoDeGravacao", iniciar: "iniciarGravacao", parar: "pararGravacao" },
  { nome: "metrônomo", ligar: "ligarServicoDoMetronomo", desligar: "desligarServicoDoMetronomo", iniciar: "iniciarMetronomo", parar: "pararMetronomo" },
])("serviço de $nome", ({ ligar, desligar, iniciar, parar }) => {
  const base = { iniciar: () => {}, parar: () => {} };
  afterEach(() => {
    delete g.BmServico;
    vi.restoreAllMocks();
  });

  it("liga e desliga pela ponte e diz se o Android assumiu", async () => {
    const chamadas: string[] = [];
    g.BmServico = { ...base, [iniciar]: () => chamadas.push("ligar"), [parar]: () => chamadas.push("desligar") } as never;
    const modulo = (await carregar()) as unknown as Modulo;
    expect(modulo[ligar]()).toBe(true);
    modulo[desligar]();
    expect(chamadas).toEqual(["ligar", "desligar"]);
  });

  it("sem ponte, com ponte antiga ou com falha, devolve falso e não derruba", async () => {
    const modulo = (await carregar()) as unknown as Modulo;
    expect(modulo[ligar]()).toBe(false);
    g.BmServico = base;
    expect(modulo[ligar]()).toBe(false);
    expect(() => modulo[desligar]()).not.toThrow();
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    g.BmServico = { ...base, [iniciar]: () => { throw new Error("x"); } } as never;
    expect(modulo[ligar]()).toBe(false);
    expect(aviso).toHaveBeenCalled();
  });
});

// Os avisos do Android: o app registra uma função, o Android chama a global, e soltar remove.
describe.each([
  { nome: "Tocar ou Pausar da notificação", registrar: "aoAlternarPelaNotificacao", chave: "__bmAlternadoPelaNotificacao" },
  { nome: "Parar da gravação pela notificação", registrar: "aoPararGravacaoPelaNotificacao", chave: "__bmGravacaoParadaPelaNotificacao" },
  { nome: "falha do serviço de gravação", registrar: "aoFalharServicoDeGravacao", chave: "__bmServicoDeGravacaoFalhou" },
  { nome: "Parar do metrônomo pela notificação", registrar: "aoPararMetronomoPelaNotificacao", chave: "__bmMetronomoParadoPelaNotificacao" },
  { nome: "falha do serviço do metrônomo", registrar: "aoFalharServicoDoMetronomo", chave: "__bmServicoDoMetronomoFalhou" },
])("aviso do Android: $nome", ({ registrar, chave }) => {
  const global = globalThis as Ponte;
  afterEach(() => {
    delete global[chave];
  });

  it("chama o que o app registrou, e soltar remove", async () => {
    const modulo = (await carregar()) as unknown as Modulo;
    const chamado = vi.fn();
    const soltar = modulo[registrar](chamado as never) as () => void;
    (global[chave] as (() => void) | undefined)?.();
    expect(chamado).toHaveBeenCalledTimes(1);
    soltar();
    expect(global[chave]).toBeUndefined();
  });
});

describe("manter a tela ligada", () => {
  afterEach(() => {
    delete (globalThis as { BmServico?: unknown }).BmServico;
    vi.restoreAllMocks();
  });

  it("repassa o pedido à ponte (ligar e desligar)", async () => {
    const chamadas: boolean[] = [];
    (globalThis as { BmServico?: unknown }).BmServico = { iniciar() {}, parar() {}, manterTela: (l: boolean) => chamadas.push(l) };
    const { manterTelaLigada } = await carregar();
    manterTelaLigada(true);
    manterTelaLigada(false);
    expect(chamadas).toEqual([true, false]);
  });

  it("sem ponte, com ponte antiga ou com a ponte falhando, não faz nada nem derruba", async () => {
    const { manterTelaLigada } = await carregar();
    expect(() => manterTelaLigada(true)).not.toThrow(); // fora do Android
    (globalThis as { BmServico?: unknown }).BmServico = { iniciar() {}, parar() {} }; // APK antigo
    expect(() => manterTelaLigada(true)).not.toThrow();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    (globalThis as { BmServico?: unknown }).BmServico = {
      iniciar() {},
      parar() {},
      manterTela() {
        throw new Error("falhou");
      },
    };
    expect(() => manterTelaLigada(true)).not.toThrow();
  });
});

describe("progresso do hino na notificação", () => {
  afterEach(() => {
    delete g.BmServico;
    delete (globalThis as { __bmIrParaPelaNotificacao?: unknown }).__bmIrParaPelaNotificacao;
    vi.restoreAllMocks();
  });
  const ponteComProgresso = (chamadas: [number, number][]) => {
    (g as { BmServico?: unknown }).BmServico = { iniciar: () => {}, parar: () => {}, progresso: (p: number, d: number) => chamadas.push([p, d]) };
  };

  it("manda a posição e a duração em milissegundos, limitadas ao hino", async () => {
    const chamadas: [number, number][] = [];
    ponteComProgresso(chamadas);
    const { informarProgressoDoHino } = await carregar();
    informarProgressoDoHino(12.3456, 150);
    informarProgressoDoHino(-5, 150); // negativa: vira 0
    informarProgressoDoHino(999, 150); // além do fim: vira a duração
    expect(chamadas).toEqual([[12346, 150000], [0, 150000], [150000, 150000]]);
  });
  it("sem duração (ou com valores que não são números) não manda nada: a barra fica escondida", async () => {
    const chamadas: [number, number][] = [];
    ponteComProgresso(chamadas);
    const { informarProgressoDoHino } = await carregar();
    for (const [p, d] of [[1, 0], [1, -3], [NaN, 100], [1, Infinity], [1, NaN]] as const) informarProgressoDoHino(p, d);
    expect(chamadas).toEqual([]);
  });
  it("sem a ponte, ou num APK antigo (sem `progresso`), não faz nada nem estoura", async () => {
    const { informarProgressoDoHino } = await carregar();
    expect(() => informarProgressoDoHino(1, 100)).not.toThrow();
    (g as { BmServico?: unknown }).BmServico = { iniciar: () => {}, parar: () => {} };
    expect(() => informarProgressoDoHino(1, 100)).not.toThrow();
  });
  it("se a ponte lança, a falha vai para o console e o som segue", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    (g as { BmServico?: unknown }).BmServico = { iniciar: () => {}, parar: () => {}, progresso: () => { throw new Error("falhou"); } };
    const { informarProgressoDoHino } = await carregar();
    expect(() => informarProgressoDoHino(1, 100)).not.toThrow();
    expect(aviso).toHaveBeenCalled();
  });
  it("arrastar a barra da notificação chega ao JavaScript em segundos, e o aviso se remove", async () => {
    const { aoIrParaPelaNotificacao } = await carregar();
    const recebidos: number[] = [];
    const soltar = aoIrParaPelaNotificacao((s) => recebidos.push(s));
    const f = (globalThis as unknown as { __bmIrParaPelaNotificacao?: (s: number) => void }).__bmIrParaPelaNotificacao;
    f?.(42.5);
    expect(recebidos).toEqual([42.5]);
    soltar();
    expect((globalThis as { __bmIrParaPelaNotificacao?: unknown }).__bmIrParaPelaNotificacao).toBeUndefined();
  });
});

