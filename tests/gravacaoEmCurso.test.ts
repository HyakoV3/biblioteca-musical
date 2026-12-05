import { beforeEach, describe, expect, it, vi } from "vitest";
import { GravacaoEmCurso, guardarComPrazo, type Dependencias, type Resultado } from "../src/lib/gravacaoEmCurso.svelte";
import type { FiltroDeRuido } from "../src/lib/filtroDeRuido";
import type { Gravacao, Gravador } from "../src/lib/gravador";
import { LimiteEstourado, type MetaGravacao } from "../src/lib/gravacoes";

// A gravação em curso (ARQ-003, GRV-001, AND-002) com tudo de fora trocado por falsos: o gravador, o armazenamento, o serviço do Android, a página e o relógio.
vi.stubGlobal("URL", { createObjectURL: () => "blob:falso", revokeObjectURL: vi.fn() });

const meta = (id = "m1"): MetaGravacao => ({ id, criadaEm: 1, segundos: 2, tipo: "audio/webm", bytes: 3 });
const gravacao = (): Gravacao => ({ url: "blob:falso", blob: new Blob([new Uint8Array(3)]), tipo: "audio/webm", bytes: 3, segundos: 2 });

class GravadorFalso {
  tipo = "audio/webm";
  medidorAtivo = true;
  aoInterromper: (() => void) | null = null;
  aoPedaco: ((i: number, b: Blob) => void) | null = null;
  falhaAoIniciar: unknown = null;
  entregue: Gravacao | null = gravacao();
  soltou = 0;
  /** Se preenchido, é o filtro que "de fato valeu" (um neural que não carregou devolve "desligado"); senão vale o pedido. */
  aplicado: FiltroDeRuido | null = null;
  async iniciar(opcoes: { filtro?: FiltroDeRuido } = {}) {
    if (this.falhaAoIniciar) throw this.falhaAoIniciar;
    return this.aplicado ?? opcoes.filtro ?? "desligado";
  }
  async parar() {
    return this.entregue;
  }
  soltar() {
    this.soltou++;
  }
  nivel() {
    return 0;
  }
}

function montar(sobrescrever: Partial<Dependencias> = {}) {
  const g = new GravadorFalso();
  const chamadas: string[] = [];
  let escondida = false;
  const ouvintes = { parar: null as null | (() => void), falhou: null as null | (() => void), pagina: null as null | (() => void) };
  const pedacos: [string, number][] = [];
  const armazenamento = {
    salvar: vi.fn(async () => meta()),
    abrirSessao: vi.fn(async () => "sessao-1"),
    guardarPedaco: vi.fn(async (id: string, i: number) => void pedacos.push([id, i])),
    descartarSessao: vi.fn(async () => {}),
    recuperarSessoes: vi.fn(async () => [] as MetaGravacao[]),
  };
  let protegida = true;
  const deps: Dependencias = {
    criarGravador: () => g as unknown as Gravador,
    armazenamento,
    lerContexto: () => null,
    foneConectado: () => true,
    calarSons: () => void chamadas.push("calar"),
    servico: {
      ligar: () => (chamadas.push("ligar"), protegida),
      desligar: () => void chamadas.push("desligar"),
      aoParar: (f) => ((ouvintes.parar = f), () => (ouvintes.parar = null)),
      aoFalhar: (f) => ((ouvintes.falhou = f), () => (ouvintes.falhou = null)),
    },
    agora: () => Date.now(),
    pagina: { escondida: () => escondida, aoMudar: (f) => ((ouvintes.pagina = f), () => (ouvintes.pagina = null)) },
    ...sobrescrever,
  };
  const c = new GravacaoEmCurso(deps);
  const resultados: Resultado[] = [];
  c.aoTerminar = (r) => resultados.push(r);
  return { c, g, armazenamento, chamadas, ouvintes, pedacos, resultados, esconder: (v: boolean) => (escondida = v), semProtecao: () => (protegida = false) };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
});

describe("guardarComPrazo", () => {
  it("guardada dentro do prazo", async () => {
    expect(await guardarComPrazo(Promise.resolve(meta()))).toEqual({ guardada: true, meta: meta() });
  });

  it("estourou o prazo: erro próprio (sem comparar texto) e a escrita tardia segue em `depois`", async () => {
    let terminar!: (m: MetaGravacao) => void;
    const salvando = new Promise<MetaGravacao>((ok) => (terminar = ok));
    const p = guardarComPrazo(salvando, 1000);
    await vi.advanceTimersByTimeAsync(1000);
    const r = await p;
    expect(r).toMatchObject({ guardada: false, demorou: true });
    terminar(meta("tarde"));
    if (!r.guardada) expect(await r.depois).toEqual(meta("tarde"));
    expect(new LimiteEstourado("x")).toBeInstanceOf(Error);
  });

  it("falhou (não demorou): demorou é falso, mesmo que a mensagem seja igual à do prazo", async () => {
    const r = await guardarComPrazo(Promise.reject(new Error("o armazenamento demorou demais para guardar a gravação")));
    expect(r).toMatchObject({ guardada: false, demorou: false });
  });
});

describe("gravação em curso", () => {
  it("iniciar liga o serviço e a sessão de recuperação; os pedaços vão sendo guardados", async () => {
    const { c, g, chamadas, pedacos, armazenamento } = montar();
    const r = await c.iniciar("desligado");
    expect(r).toEqual({ cancelada: false, erro: null, filtroFalhou: null });
    expect(c.gravando).toBe(true);
    expect(c.protegida).toBe(true);
    expect(chamadas).toEqual(["ligar"]);
    expect(armazenamento.abrirSessao).toHaveBeenCalledWith("audio/webm", null, "desligado");
    await vi.advanceTimersByTimeAsync(0);
    g.aoPedaco?.(0, new Blob([new Uint8Array(1)]));
    g.aoPedaco?.(1, new Blob([new Uint8Array(1)]));
    await vi.advanceTimersByTimeAsync(0);
    expect(pedacos).toEqual([["sessao-1", 0], ["sessao-1", 1]]);
  });

  it("parar guarda a gravação JUNTO com a saída da sessão (uma transação só), avisa a tela e solta o serviço", async () => {
    const { c, chamadas, resultados, armazenamento } = montar();
    await c.iniciar("desligado");
    await c.parar();
    expect(c.gravando).toBe(false);
    expect(chamadas).toEqual(["ligar", "desligar"]);
    expect(resultados).toEqual([{ tipo: "guardada", meta: meta() }]);
    expect((armazenamento.salvar.mock.calls[0] as unknown as [{ sessao: string }])[0].sessao).toBe("sessao-1");
    expect(armazenamento.descartarSessao).not.toHaveBeenCalled(); // a sessão já saiu na própria transação de `salvar`
  });

  describe("partes do hino por que a gravação passou", () => {
    type Ctx = import("../src/lib/contexto").ContextoGravacao;
    const doHino = (): Ctx => ({ v: 1, fone: true, origem: "hino", hino: { numero: 10, titulo: "Hino fictício", transposicao: 0, andamento: 69, parte: "tudo", vozes: [{ nome: "Soprano", tocando: true }] } });
    const guardado = (a: { salvar: { mock: { calls: unknown[][] } } }) => (a.salvar.mock.calls[0] as unknown as [{ contexto: Ctx | null }])[0].contexto;

    it("guarda, na ordem, introdução, 1ª, 2ª e o final, e qual vez é o final", async () => {
      const percurso: ("intro" | number | null)[] = ["intro", "intro", 1, 1, 2, 2, 3, null];
      let i = 0;
      const { c, armazenamento } = montar({ lerContexto: doHino, partesDoHino: () => ({ parte: percurso[Math.min(i++, percurso.length - 1)], numero: 10, vezFinal: 3 }) });
      await c.iniciar("desligado");
      await vi.advanceTimersByTimeAsync(250 * 6);
      await c.parar();
      const h = guardado(armazenamento)?.hino;
      expect(h?.partesTocadas).toEqual(["intro", 1, 2, 3]);
      expect(h?.vezFinal).toBe(3);
    });

    it("uma parte só fica registrada; sem parte tocando, nada é inventado", async () => {
      const um = montar({ lerContexto: doHino, partesDoHino: () => ({ parte: 1, numero: 10 }) });
      await um.c.iniciar("desligado");
      await um.c.parar();
      expect(guardado(um.armazenamento)?.hino?.partesTocadas).toEqual([1]);
      const nenhum = montar({ lerContexto: doHino, partesDoHino: () => ({ parte: null, numero: 10 }) });
      await nenhum.c.iniciar("desligado");
      await nenhum.c.parar();
      expect(guardado(nenhum.armazenamento)?.hino?.partesTocadas).toBeUndefined();
    });

    it("outro hino (ou parte avulsa) tocando durante a gravação não entra na lista nem muda o final", async () => {
      const lidas = [{ parte: 1, numero: 10 }, { parte: 3, numero: 11, vezFinal: 4 }, { parte: 4, numero: 11, vezFinal: 4 }, { parte: 2, numero: 10 }];
      let i = 0;
      const { c, armazenamento } = montar({ lerContexto: doHino, partesDoHino: () => lidas[Math.min(i++, lidas.length - 1)]! });
      await c.iniciar("desligado");
      await vi.advanceTimersByTimeAsync(250 * 3);
      await c.parar();
      const h = guardado(armazenamento)?.hino;
      expect(h?.partesTocadas).toEqual([1, 2]);
      expect(h?.vezFinal).toBeUndefined();
    });

    it("metrônomo e dependência ausente não geram lista", async () => {
      const metro = montar({ lerContexto: () => ({ v: 1, fone: true, origem: "metronomo", metronomo: { bpm: 65, cliques: 4, familia: "simples", tempos: 4 } }), partesDoHino: () => ({ parte: 1 }) });
      await metro.c.iniciar("desligado");
      await metro.c.parar();
      expect(guardado(metro.armazenamento)?.hino).toBeUndefined();
      const sem = montar({ lerContexto: doHino });
      await sem.c.iniciar("desligado");
      await sem.c.parar();
      expect(guardado(sem.armazenamento)?.hino?.partesTocadas).toBeUndefined();
    });
  });

  describe("filtro de ruído que valeu (I-48)", () => {
    const guardadoCom = (a: { salvar: { mock: { calls: unknown[][] } } }) => (a.salvar.mock.calls[0] as unknown as [{ filtro?: FiltroDeRuido }])[0].filtro;

    it("grava o filtro escolhido junto da gravação e na sessão de recuperação", async () => {
      const { c, armazenamento } = montar();
      await c.iniciar("rnnoise");
      expect((armazenamento.abrirSessao.mock.calls[0] as unknown as [string, unknown, FiltroDeRuido])[2]).toBe("rnnoise");
      await c.parar();
      expect(guardadoCom(armazenamento)).toBe("rnnoise");
    });

    it("um filtro que não carregou conta como desligado (registrar o escolhido mentiria)", async () => {
      const { c, g, armazenamento } = montar();
      g.aplicado = "desligado";
      const r = await c.iniciar("gtcrn");
      expect(r.filtroFalhou).toBe("gtcrn");
      await c.parar();
      expect(guardadoCom(armazenamento)).toBe("desligado");
    });

    it("um iniciar que termina enquanto o arquivo anterior ainda fecha não troca o filtro da gravação que parou", async () => {
      const { c, g, armazenamento } = montar();
      await c.iniciar("rnnoise");
      let fechar: (v: Gravacao | null) => void = () => {};
      g.parar = () => new Promise<Gravacao | null>((r) => (fechar = r));
      const parada = c.parar(); // o arquivo fica "fechando"
      await vi.advanceTimersByTimeAsync(0);
      await c.iniciar("gtcrn"); // uma nova gravação começa nesse meio-tempo
      fechar(gravacao());
      await parada;
      expect(guardadoCom(armazenamento)).toBe("rnnoise");
    });

    it("sem filtro, grava \"desligado\" (o dado existe: o som está fiel)", async () => {
      const { c, armazenamento } = montar();
      await c.iniciar("desligado");
      await c.parar();
      expect(guardadoCom(armazenamento)).toBe("desligado");
    });
  });

  it("sem fone, calar os sons antes de gravar; com fone, não", async () => {
    const sem = montar({ foneConectado: () => false });
    await sem.c.iniciar("desligado");
    expect(sem.chamadas[0]).toBe("calar");
    const com = montar();
    await com.c.iniciar("desligado");
    expect(com.chamadas).not.toContain("calar");
  });

  it("erro do microfone: não começa e diz o motivo", async () => {
    const { c, g } = montar();
    g.falhaAoIniciar = new DOMException("negada", "NotAllowedError");
    const r = await c.iniciar("desligado");
    expect(r).toMatchObject({ cancelada: false, erro: "negada" });
    expect(c.gravando).toBe(false);
  });

  it("nada gravado: resultado vazio", async () => {
    const { c, g, resultados } = montar();
    g.entregue = null;
    await c.iniciar("desligado");
    await c.parar();
    expect(resultados).toEqual([{ tipo: "vazia" }]);
  });

  it("não guardada: a gravação fica à mão e a sessão NÃO é apagada (a próxima abertura ainda a recupera)", async () => {
    let terminar!: (m: MetaGravacao) => void;
    const { c, resultados, armazenamento } = montar();
    armazenamento.salvar.mockImplementation(() => new Promise<MetaGravacao>((ok) => (terminar = ok)));
    await c.iniciar("desligado");
    const p = c.parar();
    await vi.advanceTimersByTimeAsync(10_000);
    await p;
    expect(resultados[0]).toMatchObject({ tipo: "nao-guardada", demorou: true });
    expect(armazenamento.descartarSessao).not.toHaveBeenCalled();
    terminar(meta());
    await vi.advanceTimersByTimeAsync(0);
    expect(armazenamento.descartarSessao).not.toHaveBeenCalled(); // a escrita atrasada também leva a sessão na mesma transação
  });

  it("a pessoa descarta a gravação que não foi guardada: a sessão sai, e ela não volta na próxima abertura", async () => {
    const { c, resultados, armazenamento } = montar();
    armazenamento.salvar.mockRejectedValue(new Error("cota cheia"));
    await c.iniciar("desligado");
    await c.parar();
    const r = resultados[0];
    expect(r).toMatchObject({ tipo: "nao-guardada", demorou: false });
    c.esquecerSessao(r.tipo === "nao-guardada" ? r.sessao : null);
    await vi.advanceTimersByTimeAsync(0);
    expect(armazenamento.descartarSessao).toHaveBeenCalledWith("sessao-1");
  });

  it("alternar ignora o toque enquanto um pedido está em andamento", async () => {
    const { c } = montar();
    const a = c.alternar("desligado");
    expect(c.ocupado).toBe(true);
    expect(await c.alternar("desligado")).toBeNull();
    await a;
    expect(c.ocupado).toBe(false);
    expect(c.gravando).toBe(true);
    expect(await c.alternar("desligado")).toBeNull(); // o segundo toque, depois, para
    expect(c.gravando).toBe(false);
  });

  it("pararPorFora (o Parar do hino) guarda a gravação UMA vez e segura o toque em Gravar enquanto o arquivo fecha", async () => {
    const { c, g, resultados, chamadas } = montar();
    await c.iniciar("desligado");
    let liberar!: () => void;
    g.parar = () => new Promise((ok) => (liberar = () => ok(gravacao())));
    const parada = c.pararPorFora();
    expect(c.gravando).toBe(false);
    expect(c.ocupado).toBe(true); // um toque em "Gravar" agora é ignorado: não começa outra gravação em cima da que fecha
    expect(await c.alternar("desligado")).toBeNull();
    await c.pararPorFora(); // um segundo Parar não faz nada
    liberar();
    await parada;
    expect(c.ocupado).toBe(false);
    expect(resultados).toHaveLength(1);
    expect(chamadas.filter((x) => x === "desligar")).toHaveLength(1);
  });

  it("pararPorFora com o pedido de microfone esperando cancela o pedido (quem pediu desfaz o hino)", async () => {
    const { c, g } = montar();
    let liberar!: () => void;
    g.iniciar = () => new Promise((ok) => (liberar = () => ok("desligado" as const)));
    const p = c.alternar("desligado");
    await c.pararPorFora();
    liberar();
    expect(await p).toMatchObject({ cancelada: true });
    expect(c.gravando).toBe(false);
    expect(g.soltou).toBeGreaterThan(0);
  });

  it("pararPorFora sem gravação nem pedido não faz nada", async () => {
    const { c, resultados } = montar();
    await c.pararPorFora();
    expect(c.ocupado).toBe(false);
    expect(resultados).toHaveLength(0);
  });

  it("o botão Parar da notificação para a gravação", async () => {
    const { c, ouvintes, resultados } = montar();
    await c.iniciar("desligado");
    ouvintes.parar?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(c.gravando).toBe(false);
    expect(resultados).toHaveLength(1);
    expect(ouvintes.parar).toBeNull(); // os ouvintes da sessão saem junto
  });

  it("página escondida: com a proteção do serviço a gravação segue; sem ela, para", async () => {
    const a = montar();
    await a.c.iniciar("desligado");
    a.esconder(true);
    a.ouvintes.pagina?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(a.c.gravando).toBe(true);
    const b = montar({ servico: { ligar: () => false, desligar: () => {}, aoParar: () => () => {}, aoFalhar: () => () => {} } });
    await b.c.iniciar("desligado");
    b.esconder(true);
    b.ouvintes.pagina?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(b.c.gravando).toBe(false); // sem a proteção do Android, o navegador tira o microfone da página escondida: guarda o que há
  });

  it("o serviço que falha com a página escondida: para e guarda", async () => {
    const { c, ouvintes, esconder } = montar();
    await c.iniciar("desligado");
    esconder(true);
    ouvintes.falhou?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(c.gravando).toBe(false);
    expect(c.protegida).toBe(false);
  });
});

describe("a tela do Gravador sai de cena (GRV-001)", () => {
  it("com o serviço do Android a gravação SEGUE (a tela do hino mostra o aviso)", async () => {
    const { c } = montar();
    await c.iniciar("desligado");
    c.aoDesmontarATela();
    expect(c.gravando).toBe(true);
    expect(c.aoTerminar).toBeNull();
    await c.parar(); // o Parar do aviso, sem tela do Gravador por perto
    expect(c.gravando).toBe(false);
    expect(c.perdida).toBeNull(); // guardada: nada a avisar
    expect(c.guardada).toBe(true); // e a tela do hino mostra "Guardada · Ver no Gravador" (I-49)
  });

  it("com a tela do Gravador por perto, a gravação vai para a lista e não vira o retorno da tela do hino", async () => {
    const { c, resultados } = montar();
    await c.iniciar("desligado");
    await c.parar();
    expect(resultados).toHaveLength(1);
    expect(c.guardada).toBe(false);
  });

  it("começar outra gravação apaga o retorno da anterior", async () => {
    const { c } = montar();
    await c.iniciar("desligado");
    c.aoTerminar = null;
    await c.parar();
    expect(c.guardada).toBe(true);
    await c.iniciar("desligado");
    expect(c.guardada).toBe(false);
  });

  it("sem o serviço, a gravação para e é guardada", async () => {
    const { c, armazenamento } = montar({ servico: { ligar: () => false, desligar: () => {}, aoParar: () => () => {}, aoFalhar: () => () => {} } });
    await c.iniciar("desligado");
    c.aoDesmontarATela();
    await vi.advanceTimersByTimeAsync(0);
    expect(c.gravando).toBe(false);
    expect(armazenamento.salvar).toHaveBeenCalled();
  });

  it("sem tela e sem como guardar, vira o aviso `perdida` (falhou)", async () => {
    const { c, armazenamento } = montar();
    armazenamento.salvar.mockRejectedValue(new Error("cota cheia"));
    await c.iniciar("desligado");
    c.aoDesmontarATela();
    await c.parar();
    expect(c.perdida).toBe("falhou");
  });

  it("sem tela e com o armazenamento demorando, vira `incerta` e some se a escrita termina", async () => {
    let terminar!: (m: MetaGravacao) => void;
    const { c, armazenamento } = montar();
    armazenamento.salvar.mockImplementation(() => new Promise<MetaGravacao>((ok) => (terminar = ok)));
    await c.iniciar("desligado");
    c.aoDesmontarATela();
    const p = c.parar();
    await vi.advanceTimersByTimeAsync(10_000);
    await p;
    expect(c.perdida).toBe("incerta");
    terminar(meta());
    await vi.advanceTimersByTimeAsync(0);
    expect(c.perdida).toBeNull();
  });

  it("um pedido de microfone que ainda esperava é jogado fora quando chega", async () => {
    const { c, g } = montar();
    let liberar!: () => void;
    g.iniciar = () => new Promise((ok) => (liberar = () => ok("desligado" as const)));
    const p = c.iniciar("desligado");
    c.aoDesmontarATela();
    liberar();
    expect(await p).toMatchObject({ cancelada: true });
    expect(c.gravando).toBe(false);
    expect(g.soltou).toBeGreaterThan(0);
  });
});

describe("recuperar (AND-002)", () => {
  it("não trata como sobra a gravação que acabou de parar e ainda está sendo guardada (senão ficaria duplicada)", async () => {
    let terminar!: (m: MetaGravacao) => void;
    const { c, armazenamento } = montar();
    armazenamento.salvar.mockImplementation(() => new Promise<MetaGravacao>((ok) => (terminar = ok)));
    await c.iniciar("desligado");
    const parando = c.parar();
    await vi.advanceTimersByTimeAsync(0);
    await c.recuperar(); // a tela do Gravador montou no meio do salvamento
    expect(armazenamento.recuperarSessoes).toHaveBeenCalledWith(["sessao-1"]);
    terminar(meta());
    await parando;
    await c.recuperar(); // guardada: já não precisa de proteção
    expect(armazenamento.recuperarSessoes).toHaveBeenLastCalledWith([]);
  });

  it("pede ao armazenamento as sobras, sem a gravação em curso", async () => {
    const { c, armazenamento } = montar();
    armazenamento.recuperarSessoes.mockResolvedValue([meta("a"), meta("b")]);
    await c.iniciar("desligado");
    expect(await c.recuperar()).toBe(2);
    expect(armazenamento.recuperarSessoes).toHaveBeenCalledWith(["sessao-1"]);
  });
});

describe("exigir o serviço do Android (gravar a partir do hino, I-49)", () => {
  const servicoSemProtecao = (existe: boolean, chamadas: string[]) => ({
    ligar: () => (chamadas.push("ligar"), false),
    desligar: () => void chamadas.push("desligar"),
    aoParar: () => () => {},
    aoFalhar: () => () => {},
    existe: () => existe,
  });

  it("o Android tem o serviço e ele recusou: devolve o microfone e NÃO começa a gravar", async () => {
    const chamadas: string[] = [];
    const { c, g } = montar({ servico: servicoSemProtecao(true, chamadas) });
    const r = await c.iniciar("desligado", { exigirServico: true });
    expect(r).toEqual({ cancelada: false, erro: null, filtroFalhou: null, servicoRecusou: true });
    expect(c.gravando).toBe(false);
    expect(c.protegida).toBe(false);
    expect(g.soltou).toBeGreaterThan(0);
    expect(chamadas).toEqual(["ligar", "desligar"]);
  });

  it("sem o serviço no aparelho (navegador, desktop), não é recusa: grava como o Gravador", async () => {
    const { c } = montar({ servico: servicoSemProtecao(false, []) });
    const r = await c.iniciar("desligado", { exigirServico: true });
    expect(r.servicoRecusou).toBeUndefined();
    expect(c.gravando).toBe(true);
  });

  it("sem pedir a exigência (o Gravador), o serviço recusado deixa a gravação seguir sem proteção, como sempre", async () => {
    const { c } = montar({ servico: servicoSemProtecao(true, []) });
    const r = await c.iniciar("desligado");
    expect(r.servicoRecusou).toBeUndefined();
    expect(c.gravando).toBe(true);
    expect(c.protegida).toBe(false);
  });

  it("a recusa ASSÍNCRONA (o ligar disse que sim e o Android falhou depois): para a gravação e sinaliza, sem o retorno de guardada", async () => {
    const { c, ouvintes } = montar();
    c.aoTerminar = null;
    await c.iniciar("desligado", { exigirServico: true });
    expect(c.gravando).toBe(true);
    ouvintes.falhou?.(); // `__bmServicoDeGravacaoFalhou`
    await vi.advanceTimersByTimeAsync(0);
    expect(c.servicoRecusou).toBe(true);
    expect(c.gravando).toBe(false);
    expect(c.guardada).toBe(false);
    await c.iniciar("desligado", { exigirServico: true });
    expect(c.servicoRecusou).toBe(false); // uma gravação nova começa limpa
  });

  it("a mesma falha numa gravação que NÃO exigia o serviço (a do Gravador) só tira a proteção", async () => {
    const { c, ouvintes } = montar();
    await c.iniciar("desligado");
    ouvintes.falhou?.();
    await vi.advanceTimersByTimeAsync(0);
    expect(c.gravando).toBe(true);
    expect(c.protegida).toBe(false);
    expect(c.servicoRecusou).toBe(false);
  });

  it("com o serviço funcionando, a exigência não atrapalha", async () => {
    const { c } = montar();
    const r = await c.alternar("desligado", { exigirServico: true });
    expect(r?.servicoRecusou).toBeUndefined();
    expect(c.gravando).toBe(true);
    expect(c.protegida).toBe(true);
  });
});
