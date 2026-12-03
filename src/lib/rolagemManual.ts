// Controles em que arrastar o dedo NÃO é rolar a página: a barra de progresso do hino (e qualquer campo deslizante).
// Arrastar a barra dispara `touchmove` na janela, mas a pessoa está mexendo no ponto da música, não rolando a letra.
const CONTROLE_DESLIZANTE = "input[type='range'], [role='slider']";

/** Verdadeiro se o alvo do toque é (ou está dentro de) um controle deslizante. */
export function eControleDeslizante(alvo: unknown): boolean {
  const el = alvo as { closest?: (seletor: string) => unknown } | null;
  return typeof el?.closest === "function" && el.closest(CONTROLE_DESLIZANTE) !== null;
}
