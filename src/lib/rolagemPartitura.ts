// A rolagem proativa da partitura no karaokê (I-56): a linha de música (`g.system`) que toca vai para o topo da área útil, e a seguinte aparece embaixo.
// Aqui ficam as decisões, puras (sem DOM, testáveis em vitest); quem mede o desenho e rola é o `Partitura.svelte`. A única leitura de DOM é `faixaUtil`.

/** A faixa útil da tela, em px da janela: da base do cabeçalho ao topo do miniplayer e da barra de abas. */
export type Faixa = { topo: number; base: number };
/** A caixa de um elemento na vertical, em px da janela (`getBoundingClientRect`). */
export type Caixa = { top: number; bottom: number };

/** A folga entre a base do cabeçalho e a linha tocada: 0,5 rem (o compasso tem a altura do sistema inteiro, então "meio compasso" seria grande demais). */
export const FOLGA_REM = 0.5;
/** Rolagens menores que isto (px) não valem o movimento. */
const MINIMO_PX = 2;

/** Cabeçalho e barras de baixo: a faixa da janela em que o conteúdo é visto de verdade. */
export function faixaUtil(): Faixa {
  const topo = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  const css = getComputedStyle(document.documentElement);
  const reservado = (parseFloat(css.getPropertyValue("--altura-miniplayer")) || 0) + (parseFloat(css.getPropertyValue("--altura-navegacao")) || 0);
  return { topo, base: window.innerHeight - reservado };
}

/** A caixa cabe inteira na faixa. */
export function cabeNaFaixa(c: Caixa, f: Faixa): boolean {
  return c.top >= f.topo && c.bottom <= f.base;
}

/**
 * O índice da linha de música de cada compasso, a partir do índice do `g.system` de cada `g.measure` (-1 quando o compasso não está dentro de nenhum).
 * Sem nenhum `g.system` (um desenho que não os marca), cada compasso é a própria linha; um compasso sem sistema no meio de outros herda o do anterior.
 */
export function mapaDeLinhas(sistemaDoCompasso: readonly number[]): number[] {
  if (sistemaDoCompasso.every((s) => s < 0)) return sistemaDoCompasso.map((_, i) => i);
  let ultimo = 0;
  return sistemaDoCompasso.map((s) => {
    if (s >= 0) ultimo = s;
    return ultimo;
  });
}

export type EntradaVertical = {
  /** A linha de agora (índice em `mapaDeLinhas`). */
  linha: number;
  /** A caixa da linha de agora e da seguinte (nulo na última), medidas no mesmo instante que `scrollY`. */
  atual: Caixa;
  seguinte: Caixa | null;
  faixa: Faixa;
  scrollY: number;
  scrollMax: number;
  /** A folga em px (0,5 rem). */
  folga: number;
};

/**
 * Para onde rolar a janela (`scrollY`), ou nulo para ficar.
 * Não rola se a linha atual e a seguinte (ou só a atual, na última) já cabem inteiras na faixa útil: isso cobre a tela larga, o começo do hino e o fim.
 * Senão, a linha 0 leva ao topo da página (zoom e instrumentos à vista) e as outras põem o topo da linha na base do cabeçalho mais a folga.
 * Uma linha mais alta que a faixa alinha o topo do mesmo jeito. O limite da rolagem da janela resolve a última linha.
 */
export function alvoDaRolagem(e: EntradaVertical): number | null {
  const ultima = e.seguinte ?? e.atual;
  if (cabeNaFaixa(e.atual, e.faixa) && cabeNaFaixa(ultima, e.faixa)) return null;
  const bruto = e.linha === 0 ? 0 : e.scrollY + e.atual.top - e.faixa.topo - e.folga;
  const alvo = Math.min(Math.max(0, e.scrollMax), Math.max(0, Math.round(bruto)));
  return Math.abs(alvo - e.scrollY) < MINIMO_PX ? null : alvo;
}

export type EntradaHorizontal = {
  /** O compasso e a região que rola (a `.rolagem`), em px da janela. */
  compasso: { left: number; right: number };
  regiao: { left: number; right: number };
  scrollLeft: number;
  scrollMaxX: number;
};

/** Para onde rolar a região na horizontal (zoom acima de 100%): o compasso no centro, só quando ele saiu da região; nulo para ficar. */
export function alvoHorizontal(e: EntradaHorizontal): number | null {
  if (e.compasso.left >= e.regiao.left && e.compasso.right <= e.regiao.right) return null;
  const desvio = (e.compasso.left + e.compasso.right) / 2 - (e.regiao.left + e.regiao.right) / 2;
  const alvo = Math.min(Math.max(0, e.scrollMaxX), Math.max(0, Math.round(e.scrollLeft + desvio)));
  return Math.abs(alvo - e.scrollLeft) < MINIMO_PX ? null : alvo;
}

/** Há o que decidir agora? Só com uma linha conhecida, e quando ela mudou desde a última vez ou algo marcou a decisão como pendente (zoom, salto, volta à aba). */
export function precisaDecidir(s: { linha: number | null; linhaAlinhada: number | null; pendente: boolean }): boolean {
  return s.linha !== null && (s.pendente || s.linha !== s.linhaAlinhada);
}
