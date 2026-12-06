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

  it("o Tocar ou Pausar da notificação chama o que o app registrou, e soltar remove", async () => {
    const aviso = globalThis as { __bmAlternadoPelaNotificacao?: () => void };
    const { aoAlternarPelaNotificacao } = await carregar();
    const alternou = vi.fn();
    const soltar = aoAlternarPelaNotificacao(alternou);
    aviso.__bmAlternadoPelaNotificacao?.();
    expect(alternou).toHaveBeenCalledTimes(1);
    soltar();
    expect(aviso.__bmAlternadoPelaNotificacao).toBeUndefined();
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

describe("serviço de gravação (Gravador em segundo plano)", () => {
  afterEach(() => {
    delete g.BmServico;
    delete g.__bmGravacaoParadaPelaNotificacao;
    vi.restoreAllMocks();
  });

  it("liga e desliga pela ponte e avisa que o Android assumiu a gravação", async () => {
    const chamadas: string[] = [];
    g.BmServico = { iniciar: () => {}, parar: () => {}, iniciarGravacao: () => chamadas.push("ligar"), pararGravacao: () => chamadas.push("desligar") };
    const { ligarServicoDeGravacao, desligarServicoDeGravacao } = await carregar();
    expect(ligarServicoDeGravacao()).toBe(true);
    desligarServicoDeGravacao();
    expect(chamadas).toEqual(["ligar", "desligar"]);
  });

  it("sem a ponte (navegador) ou com uma ponte antiga, devolve falso e não falha", async () => {
    const { ligarServicoDeGravacao, desligarServicoDeGravacao } = await carregar();
    expect(ligarServicoDeGravacao()).toBe(false);
    g.BmServico = { iniciar: () => {}, parar: () => {} };
    expect(ligarServicoDeGravacao()).toBe(false);
    expect(() => desligarServicoDeGravacao()).not.toThrow();
  });

  it("uma falha da ponte vira falso, com aviso no console", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    g.BmServico = { iniciar: () => {}, parar: () => {}, iniciarGravacao: () => { throw new Error("recusou"); } };
    const { ligarServicoDeGravacao } = await carregar();
    expect(ligarServicoDeGravacao()).toBe(false);
    expect(aviso).toHaveBeenCalled();
  });

  it("o botão Parar da notificação chama o que o Gravador registrou, e soltar remove", async () => {
    const { aoPararGravacaoPelaNotificacao } = await carregar();
    const parou = vi.fn();
    const soltar = aoPararGravacaoPelaNotificacao(parou);
    g.__bmGravacaoParadaPelaNotificacao?.();
    expect(parou).toHaveBeenCalledTimes(1);
    soltar();
    expect(g.__bmGravacaoParadaPelaNotificacao).toBeUndefined();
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

describe("falha do serviço de gravação", () => {
  afterEach(() => {
    delete (globalThis as { __bmServicoDeGravacaoFalhou?: () => void }).__bmServicoDeGravacaoFalhou;
  });

  it("o aviso do Android chama o que o Gravador registrou, e soltar remove", async () => {
    const { aoFalharServicoDeGravacao } = await carregar();
    const g2 = globalThis as { __bmServicoDeGravacaoFalhou?: () => void };
    const falhou = vi.fn();
    const soltar = aoFalharServicoDeGravacao(falhou);
    g2.__bmServicoDeGravacaoFalhou?.();
    expect(falhou).toHaveBeenCalledTimes(1);
    soltar();
    expect(g2.__bmServicoDeGravacaoFalhou).toBeUndefined();
  });
});

describe("serviço do metrônomo", () => {
  afterEach(() => {
    delete g.BmServico;
    delete (globalThis as { __bmMetronomoParadoPelaNotificacao?: () => void }).__bmMetronomoParadoPelaNotificacao;
    delete (globalThis as { __bmServicoDoMetronomoFalhou?: () => void }).__bmServicoDoMetronomoFalhou;
    vi.restoreAllMocks();
  });

  it("liga e desliga pela ponte e diz se o Android assumiu", async () => {
    const chamadas: string[] = [];
    g.BmServico = { iniciar: () => {}, parar: () => {}, iniciarMetronomo: () => chamadas.push("ligar"), pararMetronomo: () => chamadas.push("desligar") };
    const { ligarServicoDoMetronomo, desligarServicoDoMetronomo } = await carregar();
    expect(ligarServicoDoMetronomo()).toBe(true);
    desligarServicoDoMetronomo();
    expect(chamadas).toEqual(["ligar", "desligar"]);
  });

  it("sem ponte, com ponte antiga ou com falha, devolve falso e não derruba", async () => {
    const { ligarServicoDoMetronomo, desligarServicoDoMetronomo } = await carregar();
    expect(ligarServicoDoMetronomo()).toBe(false);
    g.BmServico = { iniciar: () => {}, parar: () => {} };
    expect(ligarServicoDoMetronomo()).toBe(false);
    expect(() => desligarServicoDoMetronomo()).not.toThrow();
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    g.BmServico = { iniciar: () => {}, parar: () => {}, iniciarMetronomo: () => { throw new Error("x"); } };
    expect(ligarServicoDoMetronomo()).toBe(false);
    expect(aviso).toHaveBeenCalled();
  });

  it("os avisos do Android (Parar da notificação e falha do serviço) chamam o que o app registrou, e soltar remove", async () => {
    const { aoPararMetronomoPelaNotificacao, aoFalharServicoDoMetronomo } = await carregar();
    const g2 = globalThis as { __bmMetronomoParadoPelaNotificacao?: () => void; __bmServicoDoMetronomoFalhou?: () => void };
    const parou = vi.fn();
    const falhou = vi.fn();
    const s1 = aoPararMetronomoPelaNotificacao(parou);
    const s2 = aoFalharServicoDoMetronomo(falhou);
    g2.__bmMetronomoParadoPelaNotificacao?.();
    g2.__bmServicoDoMetronomoFalhou?.();
    expect(parou).toHaveBeenCalledTimes(1);
    expect(falhou).toHaveBeenCalledTimes(1);
    s1();
    s2();
    expect(g2.__bmMetronomoParadoPelaNotificacao).toBeUndefined();
    expect(g2.__bmServicoDoMetronomoFalhou).toBeUndefined();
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

