import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MetaGravacao } from "../src/lib/gravacoes";
import { meta, montar } from "./gravacaoEmCursoApoio";

// A gravação em curso quando a tela sai de cena, recuperar sessões e exigir o serviço do Android (GRV-001, AND-002, I-49), com os falsos de `gravacaoEmCursoApoio`.
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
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
