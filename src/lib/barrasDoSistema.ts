// As barras do Android (a de cima, com relógio e bateria, e a de baixo, dos gestos ou botões) ficam transparentes e o app pinta por baixo (tela inteira). O que o app
// NÃO controlava era a cor dos ícones delas, que o sistema escolhia pelo modo claro ou escuro do APARELHO, não pelo tema escolhido nos Ajustes: sistema escuro + app Claro
// dava ícones brancos sobre fundo claro. Aqui o app diz ao lado nativo (`PonteTema.kt`, `window.BmTema`) se o fundo de agora é escuro e qual é a cor dele.

type Cor = [number, number, number];
type PonteTema = { definir?: (escuro: boolean, fundo: string) => void };

/** Lê `#rgb`, `#rrggbb` ou `rgb(r, g, b)` (com ou sem alfa); `null` se não entender. */
export function lerCor(css: string): Cor | null {
  const t = css.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(t);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Cor;
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(t);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : null;
}

/** Luminância relativa (WCAG), de 0 (preto) a 1 (branco). */
export function luminancia(cor: Cor): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = cor.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** O fundo é escuro (ícones claros por cima)? O meio da escala de luminância percebida: abaixo disso o branco contrasta mais que o preto. */
export const ehEscuro = (cor: Cor) => luminancia(cor) < 0.18;

export const comoHex = (cor: Cor) => "#" + cor.map((v) => v.toString(16).padStart(2, "0")).join("");

/** Manda ao Android o fundo de agora (`--fundo`, que já reflete tema, estilo e modo do sistema). Fora do Android não há ponte e nada acontece. */
function enviarFundo(): void {
  const cor = lerCor(getComputedStyle(document.documentElement).getPropertyValue("--fundo"));
  if (!cor) return;
  (window as unknown as { BmTema?: PonteTema }).BmTema?.definir?.(ehEscuro(cor), comoHex(cor));
}

export function aplicarBarras(): void {
  try {
    enviarFundo();
  } catch {
    // sem ponte ou ponte antiga: as barras ficam como o sistema deixa
  }
}

/** Aplica agora e de novo quando o modo do sistema muda (no tema Automático o `--fundo` muda sozinho, sem a pessoa tocar em nada). Devolve a função que desfaz. */
export function acompanharBarras(): () => void {
  aplicarBarras();
  const consulta = window.matchMedia("(prefers-color-scheme: dark)");
  consulta.addEventListener("change", aplicarBarras);
  return () => consulta.removeEventListener("change", aplicarBarras);
}
