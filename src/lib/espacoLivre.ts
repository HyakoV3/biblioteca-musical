// Mede o espaço livre da tela para o botão de troca rápida e avisa quando ele muda (girar o aparelho, aparecer o miniplayer, a barra de abas virar lateral).
// É a única parte com DOM: lê os pixels do navegador e entrega em rem (a lógica de encaixe está em `posicaoTroca.ts`).
import { CABECALHO_RESERVADO, type EspacoLivre } from "./posicaoTroca";
import type { FaixaGravando } from "./trocaFaixaGravando";

/** O tamanho da fonte raiz em pixels: a ponte entre o que o navegador mede (px) e o que o app usa (rem). */
export const pxPorRem = (): number => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

/**
 * Um elemento invisível com as bordas reservadas como preenchimento: o navegador resolve as variáveis (--altura-navegacao, --altura-miniplayer, --largura-trilho) e as
 * áreas seguras (env) e a gente só lê o resultado.
 */
function sonda(): HTMLElement {
  const s = document.createElement("div");
  s.setAttribute("aria-hidden", "true");
  s.style.cssText =
    "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
    "padding-top:env(safe-area-inset-top,0rem);padding-right:env(safe-area-inset-right,0rem);" +
    "padding-bottom:calc(var(--altura-navegacao,0rem) + var(--altura-miniplayer,0rem) + var(--inset-miniplayer,env(safe-area-inset-bottom,0rem)));" +
    "padding-left:calc(var(--largura-trilho,0rem) + env(safe-area-inset-left,0rem));";
  return s;
}

export function medirEspaco(): EspacoLivre {
  const s = sonda();
  document.body.appendChild(s);
  const css = getComputedStyle(s);
  const rem = pxPorRem();
  const lado = (p: string) => (parseFloat(css.getPropertyValue(p)) || 0) / rem;
  const espaco: EspacoLivre = {
    largura: window.innerWidth / rem,
    altura: window.innerHeight / rem,
    esquerda: lado("padding-left"),
    direita: lado("padding-right"),
    topo: lado("padding-top") + CABECALHO_RESERVADO,
    baixo: lado("padding-bottom"),
  };
  s.remove();
  return espaco;
}

/** Chama `aoMudar` com o espaço atual já e a cada mudança (no máximo uma vez por quadro). Devolve a função que para de observar. */
export function observarEspaco(aoMudar: (e: EspacoLivre) => void): () => void {
  let quadro = 0;
  const agendar = () => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => aoMudar(medirEspaco()));
  };
  // As barras e o miniplayer publicam o tamanho em variáveis no <html> (atributo style).
  const mutacoes = new MutationObserver(agendar);
  mutacoes.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
  window.addEventListener("resize", agendar);
  window.addEventListener("orientationchange", agendar);
  aoMudar(medirEspaco());
  return () => {
    cancelAnimationFrame(quadro);
    mutacoes.disconnect();
    window.removeEventListener("resize", agendar);
    window.removeEventListener("orientationchange", agendar);
  };
}

/** Onde a faixa "Gravando" está agora (em rem), ou nulo se ela não existe ou está fora da tela (rolou para cima ou para baixo). */
export function medirFaixaGravando(): FaixaGravando | null {
  const el = document.getElementById("gravando-aviso");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.height === 0 || r.bottom <= 0 || r.top >= window.innerHeight) return null;
  const rem = pxPorRem();
  return { topo: r.top / rem, baixo: r.bottom / rem, esquerda: r.left / rem, direita: r.right / rem };
}

const mesmaFaixa = (a: FaixaGravando | null, b: FaixaGravando | null): boolean =>
  a === b || (!!a && !!b && a.topo === b.topo && a.baixo === b.baixo && a.esquerda === b.esquerda && a.direita === b.direita);

/** Um ResizeObserver que acompanha a faixa (e o `main`, que a leva de lugar): `religar` o aponta de novo para a faixa atual, que aparece e some com a gravação. */
function observadorDeTamanho(aoMudar: () => void): { religar: () => void; parar: () => void } {
  const ro = new ResizeObserver(aoMudar);
  let observada: Element | null = null;
  const religar = () => {
    const el = document.getElementById("gravando-aviso");
    if (el === observada) return;
    ro.disconnect();
    observada = el;
    if (el) ro.observe(el);
    const principal = document.querySelector("main");
    if (principal) ro.observe(principal);
  };
  return { religar, parar: () => ro.disconnect() };
}

/** Mede a faixa (religando o observador de tamanho) e só chama `aoMudar` se o retângulo mudou desde a última vez. */
function medidorSemRepeticao(aoMudar: (f: FaixaGravando | null) => void, religar: () => void): () => void {
  let ultima: FaixaGravando | null = null;
  return () => {
    religar();
    const f = medirFaixaGravando();
    if (mesmaFaixa(f, ultima)) return;
    ultima = f;
    aoMudar(f);
  };
}

/**
 * Chama `aoMudar` com a faixa "Gravando" já e a cada mudança de verdade (só se o retângulo mudou). Ela rola com a página (scroll), aparece e some com a gravação (mudança na árvore),
 * e muda de tamanho ou de lugar sem rolar (o cronômetro quebrando linha, a coluna do `main` mudando de largura, a fonte): o ResizeObserver pega isso. No máximo uma medida por
 * quadro. Devolve a função que para de observar.
 */
export function observarFaixaGravando(aoMudar: (f: FaixaGravando | null) => void): () => void {
  let quadro = 0;
  const tamanho = observadorDeTamanho(() => agendar());
  const medir = medidorSemRepeticao(aoMudar, tamanho.religar);
  function agendar() {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(medir);
  }
  const mutacoes = new MutationObserver(agendar);
  mutacoes.observe(document.body, { childList: true, subtree: true });
  for (const ev of ["scroll", "resize"]) window.addEventListener(ev, agendar, { passive: true });
  medir();
  return () => {
    cancelAnimationFrame(quadro);
    mutacoes.disconnect();
    tamanho.parar();
    for (const ev of ["scroll", "resize"]) window.removeEventListener(ev, agendar);
  };
}
