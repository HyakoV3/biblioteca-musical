// Rolagem feita pela PESSOA (roda, toque, teclas) na página do hino: a letra e a partitura esperam um pouco antes de rolar sozinhas, para não brigar com ela.
// Um só carimbo para as duas abas; quem instala os ouvintes é a página do hino (`instalar`), e as abas só leem (`ultimaEm`, `pausaAcabou`).

/** Depois de a pessoa rolar por conta própria, a rolagem automática espera isto antes de levar a tela de volta ao ponto da música. */
export const ESPERA_ROLAGEM_MANUAL_MS = 4000;

// Controles em que arrastar o dedo NÃO é rolar a página: a barra de progresso do hino (e qualquer campo deslizante).
// Arrastar a barra dispara `touchmove` na janela, mas a pessoa está mexendo no ponto da música, não rolando a letra.
const CONTROLE_DESLIZANTE = "input[type='range'], [role='slider']";
// Em botão, campo ou elemento editável a tecla não rola a página (o Espaço aciona o botão; as setas mexem no campo).
const ALVO_DE_TECLA = `button, a, input, textarea, select, [contenteditable], ${CONTROLE_DESLIZANTE}`;
const TECLAS_QUE_ROLAM = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "];

/** Verdadeiro se o alvo do toque é (ou está dentro de) um controle deslizante. */
export function eControleDeslizante(alvo: unknown): boolean {
  const el = alvo as { closest?: (seletor: string) => unknown } | null;
  return typeof el?.closest === "function" && el.closest(CONTROLE_DESLIZANTE) !== null;
}

let manualEm = -Infinity;

/** Marca que a pessoa rolou agora. */
export function marcar(agora: number = performance.now()): void {
  manualEm = agora;
}

/** Esquece a rolagem manual (um salto no ponto da música, como arrastar a barra, alinha a tela na hora). */
export function zerar(): void {
  manualEm = -Infinity;
}

/** O instante da última rolagem manual (`-Infinity` se nunca houve, ou depois de `zerar`). */
export function ultimaEm(): number {
  return manualEm;
}

/** A pausa depois da rolagem manual já acabou em `agora`? */
export function pausaAcabou(agora: number, { em = manualEm, espera = ESPERA_ROLAGEM_MANUAL_MS }: { em?: number; espera?: number } = {}): boolean {
  return agora - em >= espera;
}

/** Instala os ouvintes na janela (roda, toque fora de controles deslizantes e teclas que rolam); devolve a função que os tira. */
export function instalar(): () => void {
  const rolou = () => marcar();
  const tocou = (e: TouchEvent) => aoTocar(e); // closures próprios: duas instalações não dividem (nem removem) o mesmo ouvinte
  const teclas = (e: KeyboardEvent) => aoTeclar(e);
  window.addEventListener("wheel", rolou, { passive: true });
  window.addEventListener("touchmove", tocou, { passive: true });
  window.addEventListener("keydown", teclas);
  return () => {
    window.removeEventListener("wheel", rolou);
    window.removeEventListener("touchmove", tocou);
    window.removeEventListener("keydown", teclas);
  };
}

function aoTocar(e: TouchEvent): void {
  if (!eControleDeslizante(e.target)) marcar();
}

function aoTeclar(e: KeyboardEvent): void {
  const alvo = e.target as { closest?: (seletor: string) => unknown } | null;
  if (typeof alvo?.closest === "function" && alvo.closest(ALVO_DE_TECLA)) return;
  if (TECLAS_QUE_ROLAM.includes(e.key)) marcar();
}
