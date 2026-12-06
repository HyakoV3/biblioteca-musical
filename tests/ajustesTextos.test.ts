import { beforeEach, describe, expect, it, vi } from "vitest";

type Andamento = { fase: string; progresso: number };

const m = vi.hoisted(() => {
  const ocioso: Andamento = { fase: "ocioso", progresso: 0 };
  const sons = {
    pacotes: [] as { id: string }[],
    andamentos: {} as Record<string, Andamento>,
    andamento: (id: string): Andamento => sons.andamentos[id] ?? ocioso,
  };
  const biblioteca = { pacote: null as { exemplo: boolean } | null };
  const hinario = { andamento: ocioso };
  const partituras = { tons: [] as unknown[], aBaixar: [] as unknown[], aAtualizar: [] as unknown[] };
  return { ocioso, biblioteca, hinario, partituras, sons };
});
vi.mock("../src/lib/biblioteca.svelte", () => ({ biblioteca: m.biblioteca }));
vi.mock("../src/lib/hinario/hinario.svelte", () => ({ hinario: m.hinario }));
vi.mock("../src/lib/partituras/partituras.svelte", () => ({ partituras: m.partituras }));
vi.mock("../src/lib/sons/pacotes.svelte", () => ({ sons: m.sons }));
vi.mock("../src/lib/sons/formato", () => ({ formatarMB: (b: number) => `${b} MB` }));
vi.mock("../src/lib/i18n/index.svelte", () => ({ i18n: { idioma: "pt", tn: (base: string, n: number) => `${base}#${n}` } }));

import { acaoDasPartituras, estadoDoTom, resumoDoConteudo } from "../src/lib/ajustesTextos";

const t = (chave: string, params?: Record<string, string | number>) => (params ? `${chave}${JSON.stringify(params)}` : chave);
const tr = t as never;
const dados = { instaladas: 0, quantosHinos: 0, algumSomInstalado: false, temErroNasPartituras: false };

beforeEach(() => {
  m.biblioteca.pacote = { exemplo: false };
  m.hinario.andamento = m.ocioso;
  m.partituras.tons = [];
  m.partituras.aBaixar = [];
  m.partituras.aAtualizar = [];
  m.sons.pacotes = [];
  m.sons.andamentos = {};
});

describe("resumoDoConteudo", () => {
  it("qualquer erro (hinário, partituras ou sons) vira o aviso com alerta", () => {
    const erro = { texto: "ajustes.resumo_erro", alerta: true };
    m.hinario.andamento = { fase: "erro", progresso: 0 };
    expect(resumoDoConteudo(tr, dados)).toEqual(erro);
    m.hinario.andamento = m.ocioso;
    expect(resumoDoConteudo(tr, { ...dados, temErroNasPartituras: true })).toEqual(erro);
    m.sons.pacotes = [{ id: "a" }];
    m.sons.andamentos = { a: { fase: "erro", progresso: 0 } };
    expect(resumoDoConteudo(tr, dados)).toEqual(erro);
  });

  it("download em andamento: hinário primeiro, depois a primeira partitura, depois o som", () => {
    m.sons.pacotes = [{ id: "a" }];
    m.sons.andamentos = { a: { fase: "conferindo", progresso: 1 } };
    expect(resumoDoConteudo(tr, dados)).toEqual({ texto: "sons.titulo: sons.conferindo", alerta: false });
    m.partituras.tons = [{ andamento: m.ocioso }, { andamento: { fase: "instalando", progresso: 1 } }];
    expect(resumoDoConteudo(tr, dados).texto).toBe("partituras.titulo: partituras.instalando");
    m.hinario.andamento = { fase: "conferindo", progresso: 1 };
    expect(resumoDoConteudo(tr, dados).texto).toBe("ajustes.hinario: hinario.conferindo");
    m.hinario.andamento = { fase: "baixando", progresso: 0 };
    expect(resumoDoConteudo(tr, dados).texto).toMatch(/^ajustes\.hinario: hinario\.baixando\{"n":\d+\}$/);
  });

  it("sem pacote ainda: reticências e o estado dos sons", () => {
    m.biblioteca.pacote = null;
    expect(resumoDoConteudo(tr, dados).texto).toBe("… · ajustes.resumo_sem_sons");
    expect(resumoDoConteudo(tr, { ...dados, algumSomInstalado: true }).texto).toBe("… · ajustes.resumo_sons");
  });

  it("com o exemplo: o exemplo, as partituras (ou a falta delas) e os sons", () => {
    m.biblioteca.pacote = { exemplo: true };
    expect(resumoDoConteudo(tr, dados).texto).toBe("ajustes.resumo_exemplo · ajustes.resumo_sem_partituras · ajustes.resumo_sem_sons");
    expect(resumoDoConteudo(tr, { ...dados, instaladas: 3 }).texto).toBe("ajustes.resumo_exemplo · plural.partituras#3 · ajustes.resumo_sem_sons");
  });

  it("com o hinário: quantidades; tantas partituras quanto hinos juntam", () => {
    expect(resumoDoConteudo(tr, { ...dados, quantosHinos: 480 }).texto).toBe("plural.hinos#480 · ajustes.resumo_sem_partituras · ajustes.resumo_sem_sons");
    expect(resumoDoConteudo(tr, { ...dados, quantosHinos: 480, instaladas: 100, algumSomInstalado: true }).texto).toBe("plural.hinos#480 · plural.partituras#100 · ajustes.resumo_sons");
    expect(resumoDoConteudo(tr, { ...dados, quantosHinos: 480, instaladas: 480 }).texto).toBe("plural.hinos_partituras#480 · ajustes.resumo_sem_sons");
  });
});

const loja = (tom: string, extra: object = {}) => ({ tom, bytes: 10, numeros: [1, 2], instalado: true, desatualizada: false, ...extra }) as never;

describe("estadoDoTom", () => {
  it("instalado: instrumento, quantas partituras, tamanho e Instalada", () => {
    expect(estadoDoTom(tr, { loja: loja("sib"), embutidas: false })).toBe("partituras.instr.sib · plural.partituras#2 · 10 MB · partituras.instalada");
  });
  it("desatualizado acrescenta o aviso de atualização", () => {
    expect(estadoDoTom(tr, { loja: loja("sib", { desatualizada: true }), embutidas: false }).endsWith("partituras.instalada · partituras.atualizacao")).toBe(true);
  });
  it("não instalado: sem a contagem e com Não instalada", () => {
    expect(estadoDoTom(tr, { loja: loja("sib", { instalado: false }), embutidas: false })).toBe("partituras.instr.sib · 10 MB · partituras.nao_instalada");
  });
  it("embutidas (só o exemplo): o estado diz quantas são do app e a contagem não se repete", () => {
    expect(estadoDoTom(tr, { loja: loja("do"), embutidas: true })).toBe('partituras.instr.do · 10 MB · partituras.embutidas{"total":"plural.partituras#2"}');
  });
});

describe("acaoDasPartituras", () => {
  it("sem nada a baixar nem a atualizar, não há ação", () => {
    expect(acaoDasPartituras(tr)).toBeNull();
  });
  it("só baixar, só atualizar e os dois, com o tamanho somado", () => {
    m.partituras.aBaixar = [loja("sib"), loja("do", { bytes: 5 })];
    expect(acaoDasPartituras(tr)).toEqual({ rotulo: 'partituras.acao_baixar{"tamanho":"15 MB"}', resumo: 'partituras.vai_baixar{"lista":"partituras.tom.sib, partituras.tom.do"}' });
    m.partituras.aBaixar = [];
    m.partituras.aAtualizar = [loja("re")];
    expect(acaoDasPartituras(tr)?.rotulo).toBe('partituras.acao_atualizar{"tamanho":"10 MB"}');
    m.partituras.aBaixar = [loja("sib")];
    const ambos = acaoDasPartituras(tr);
    expect(ambos?.rotulo).toBe('partituras.acao_ambos{"tamanho":"20 MB"}');
    expect(ambos?.resumo).toBe('partituras.vai_baixar{"lista":"partituras.tom.sib"} · partituras.vai_atualizar{"lista":"partituras.tom.re"}');
  });
});
