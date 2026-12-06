import { afterEach, describe, expect, it, vi } from "vitest";
import retrato1 from "../src-tauri/exemplo/partituras/hino-1.svg?raw";
import paisagem1 from "../src-tauri/exemplo/partituras/hino-1-paisagem.svg?raw";
import { alvoDaRolagem, alvoHorizontal, cabeNaFaixa, faixaUtil, mapaDeLinhas, precisaDecidir, type EntradaVertical } from "../src/lib/rolagemPartitura";

// O ambiente é Node (sem DOM): do SVG real só se lê a ordem das tags `g.system` e `g.measure` (os compassos são filhos diretos dos sistemas, sem aninhamento).
function sistemaDeCadaCompasso(svg: string): number[] {
  const out: number[] = [];
  let sistema = -1;
  for (const m of svg.matchAll(/<g [^>]*class="(system|measure)"/g)) {
    if (m[1] === "system") sistema++;
    else out.push(sistema);
  }
  return out;
}

describe("mapaDeLinhas", () => {
  it("SVG real em retrato (hino 1): 14 linhas, com 2,1,1,1,1,1,1,1,2,2,2,2,1,1 compassos", () => {
    const mapa = mapaDeLinhas(sistemaDeCadaCompasso(retrato1));
    const porLinha = new Array<number>(14).fill(0);
    for (const l of mapa) porLinha[l]++;
    expect(porLinha).toEqual([2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1]);
    expect(mapa.slice(0, 4)).toEqual([0, 0, 1, 2]);
  });
  it("SVG real em paisagem (hino 1): 6 linhas, com 3,3,3,4,4,2 compassos", () => {
    const mapa = mapaDeLinhas(sistemaDeCadaCompasso(paisagem1));
    const porLinha = new Array<number>(6).fill(0);
    for (const l of mapa) porLinha[l]++;
    expect(porLinha).toEqual([3, 3, 3, 4, 4, 2]);
  });
  it("sem nenhum g.system, cada compasso é a própria linha", () => {
    expect(mapaDeLinhas([-1, -1, -1])).toEqual([0, 1, 2]);
  });
  it("sem compassos, o mapa é vazio", () => {
    expect(mapaDeLinhas([])).toEqual([]);
  });
  it("um compasso sem sistema herda o do anterior (mesmo vários seguidos), e o primeiro cai na linha 0", () => {
    expect(mapaDeLinhas([0, 0, -1, 1, -1, -1, 2])).toEqual([0, 0, 0, 1, 1, 1, 2]);
    expect(mapaDeLinhas([-1, 0, 1])).toEqual([0, 0, 1]);
  });
});

describe("alvoDaRolagem", () => {
  // Tela de 600 px: cabeçalho até 80, miniplayer e abas ocupam de 480 a 600 (faixa útil de 80 a 480). Folga de 8.
  const faixa = { topo: 80, base: 480 };
  const base = { faixa, scrollY: 0, scrollMax: 2000, folga: 8 };
  const e = (o: Partial<EntradaVertical> & Pick<EntradaVertical, "linha" | "atual" | "seguinte">): EntradaVertical => ({ ...base, ...o });

  it("não rola se a linha atual e a seguinte cabem inteiras (linha no meio)", () => {
    expect(alvoDaRolagem(e({ linha: 1, atual: { top: 100, bottom: 250 }, seguinte: { top: 290, bottom: 440 }, scrollY: 300 }))).toBeNull();
  });
  it("rola quando a seguinte está cortada: a linha vai para a base do cabeçalho mais a folga", () => {
    // scrollY 300, a linha está em 100 na janela, ou seja em 400 no documento: alvo = 400 - 80 - 8
    expect(alvoDaRolagem(e({ linha: 2, atual: { top: 100, bottom: 250 }, seguinte: { top: 290, bottom: 520 }, scrollY: 300 }))).toBe(312);
  });
  it("rola quando a linha atual está cortada em cima ou embaixo", () => {
    expect(alvoDaRolagem(e({ linha: 2, atual: { top: 40, bottom: 190 }, seguinte: { top: 230, bottom: 380 }, scrollY: 300 }))).toBe(252);
    expect(alvoDaRolagem(e({ linha: 2, atual: { top: 400, bottom: 550 }, seguinte: { top: 590, bottom: 740 }, scrollY: 300 }))).toBe(612);
  });
  it("linha 0 com as linhas 0 e 1 à vista: não move (começo do hino)", () => {
    expect(alvoDaRolagem(e({ linha: 0, atual: { top: 120, bottom: 270 }, seguinte: { top: 310, bottom: 460 } }))).toBeNull();
  });
  it("linha 0 fora da vista (voltou ao compasso 0, para trás): leva ao topo da página", () => {
    expect(alvoDaRolagem(e({ linha: 0, atual: { top: -1000, bottom: -850 }, seguinte: { top: -810, bottom: -660 }, scrollY: 1100 }))).toBe(0);
  });
  it("voltar de uma linha adiante para a linha 1 rola para trás até ela", () => {
    expect(alvoDaRolagem(e({ linha: 1, atual: { top: -300, bottom: -150 }, seguinte: { top: -110, bottom: 40 }, scrollY: 1000 }))).toBe(612);
  });
  it("linha 0 em que as duas não cabem, com a tela no topo, não rola", () => {
    expect(alvoDaRolagem(e({ linha: 0, atual: { top: 120, bottom: 300 }, seguinte: { top: 340, bottom: 520 } }))).toBeNull();
  });
  it("última linha inteira à vista: não rola", () => {
    expect(alvoDaRolagem(e({ linha: 9, atual: { top: 300, bottom: 450 }, seguinte: null, scrollY: 1700 }))).toBeNull();
  });
  it("última linha cortada: o alvo fica limitado ao fim da rolagem", () => {
    expect(alvoDaRolagem(e({ linha: 9, atual: { top: 400, bottom: 550 }, seguinte: null, scrollY: 1950, scrollMax: 2000 }))).toBe(2000);
  });
  it("linha mais alta que a faixa: alinha o topo (e não rola de novo depois de alinhada)", () => {
    expect(alvoDaRolagem(e({ linha: 3, atual: { top: 300, bottom: 900 }, seguinte: { top: 940, bottom: 1540 }, scrollY: 500 }))).toBe(712);
    expect(alvoDaRolagem(e({ linha: 3, atual: { top: 88, bottom: 688 }, seguinte: { top: 728, bottom: 1328 }, scrollY: 712 }))).toBeNull();
  });
  it("alvo a menos de 2 px do atual: não rola; o resultado é arredondado", () => {
    expect(alvoDaRolagem(e({ linha: 2, atual: { top: 87, bottom: 237 }, seguinte: { top: 277, bottom: 520 }, scrollY: 300 }))).toBeNull();
    expect(alvoDaRolagem(e({ linha: 2, atual: { top: 100.4, bottom: 250 }, seguinte: { top: 290, bottom: 520 }, scrollY: 300.2 }))).toBe(313);
  });
  it("nunca passa de 0 nem do limite", () => {
    expect(alvoDaRolagem(e({ linha: 1, atual: { top: -10, bottom: 140 }, seguinte: { top: 180, bottom: 530 }, scrollY: 20 }))).toBe(0);
    expect(alvoDaRolagem(e({ linha: 4, atual: { top: 300, bottom: 450 }, seguinte: { top: 490, bottom: 640 }, scrollY: 100, scrollMax: 150 }))).toBe(150);
  });
  it("pacote sem g.system (cada compasso é uma linha): a conta é a mesma", () => {
    expect(alvoDaRolagem(e({ linha: 1, atual: { top: 100, bottom: 160 }, seguinte: { top: 100, bottom: 160 } }))).toBeNull();
  });
});

describe("cabeNaFaixa", () => {
  it("inclui as bordas", () => {
    expect(cabeNaFaixa({ top: 80, bottom: 480 }, { topo: 80, base: 480 })).toBe(true);
    expect(cabeNaFaixa({ top: 79, bottom: 480 }, { topo: 80, base: 480 })).toBe(false);
    expect(cabeNaFaixa({ top: 80, bottom: 481 }, { topo: 80, base: 480 })).toBe(false);
  });
});

describe("alvoHorizontal", () => {
  const regiao = { left: 16, right: 396 };
  it("compasso dentro da região: não rola", () => {
    expect(alvoHorizontal({ compasso: { left: 20, right: 300 }, regiao, scrollLeft: 0, scrollMaxX: 400 })).toBeNull();
  });
  it("compasso à direita: centraliza", () => {
    // centro do compasso em 600, da região em 206: desvio de 394
    expect(alvoHorizontal({ compasso: { left: 500, right: 700 }, regiao, scrollLeft: 100, scrollMaxX: 800 })).toBe(494);
  });
  it("compasso à esquerda: volta, sem passar de 0", () => {
    expect(alvoHorizontal({ compasso: { left: -300, right: -100 }, regiao, scrollLeft: 200, scrollMaxX: 800 })).toBe(0);
  });
  it("não passa do limite da rolagem", () => {
    expect(alvoHorizontal({ compasso: { left: 900, right: 1100 }, regiao, scrollLeft: 100, scrollMaxX: 300 })).toBe(300);
  });
  it("sem o que rolar (já no limite): nulo", () => {
    expect(alvoHorizontal({ compasso: { left: 500, right: 700 }, regiao, scrollLeft: 300, scrollMaxX: 300 })).toBeNull();
  });
});

describe("precisaDecidir", () => {
  it("sem linha conhecida, não", () => {
    expect(precisaDecidir({ linha: null, linhaAlinhada: null, pendente: true })).toBe(false);
  });
  it("na mesma linha e sem pendência, não", () => {
    expect(precisaDecidir({ linha: 3, linhaAlinhada: 3, pendente: false })).toBe(false);
  });
  it("linha nova, sim (para frente ou para trás); pendente, sim; primeira vez, sim", () => {
    expect(precisaDecidir({ linha: 4, linhaAlinhada: 3, pendente: false })).toBe(true);
    expect(precisaDecidir({ linha: 0, linhaAlinhada: 5, pendente: false })).toBe(true);
    expect(precisaDecidir({ linha: 3, linhaAlinhada: 3, pendente: true })).toBe(true);
    expect(precisaDecidir({ linha: 0, linhaAlinhada: null, pendente: false })).toBe(true);
  });
});

describe("faixaUtil", () => {
  afterEach(() => vi.unstubAllGlobals());
  type Tela = { cabecalho: number | null; miniplayer: string; navegacao: string; altura: number };
  const elementoComBase = (bottom: number) => ({ getBoundingClientRect: () => ({ bottom }) });
  function tela({ cabecalho, miniplayer, navegacao, altura }: Tela) {
    const css: Record<string, string> = { "--altura-miniplayer": miniplayer, "--altura-navegacao": navegacao };
    const cabecalhoNaTela = cabecalho === null ? null : elementoComBase(cabecalho);
    vi.stubGlobal("document", { querySelector: () => cabecalhoNaTela, documentElement: {} });
    vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: (n: string) => css[n] }));
    vi.stubGlobal("window", { innerHeight: altura });
  }
  it("vai da base do cabeçalho ao topo do miniplayer e das abas", () => {
    tela({ cabecalho: 50, miniplayer: "60", navegacao: "40", altura: 800 });
    expect(faixaUtil()).toEqual({ topo: 50, base: 700 });
  });
  it("sem cabeçalho e sem barras (variáveis ausentes), é a janela inteira", () => {
    tela({ cabecalho: null, miniplayer: "", navegacao: "", altura: 500 });
    expect(faixaUtil()).toEqual({ topo: 0, base: 500 });
  });
});
