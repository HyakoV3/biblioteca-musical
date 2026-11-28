// A regra do botão flutuante de troca rápida entre o hino e o Gravador (I-49): quando ele aparece, para onde leva e quando se esconde. Tudo puro (sem DOM), para testar.
export type RotaDaTroca = "hino" | "inicio" | "outra";
export type DestinoDaTroca = "gravador" | "hino";

/** Rolagem (em unidades da própria rolagem) abaixo da qual o botão fica sempre visível: no topo da página não há o que esconder. */
export const TOPO_SEMPRE_VISIVEL = 48;
/** O quanto a rolagem precisa andar para valer como "descer" (esconde) ou "subir" (mostra): um tremor do dedo não pisca o botão. */
export const FOLGA_DESCER = 12;
export const FOLGA_SUBIR = 6;

/** A tela em que a pessoa está, pelo caminho da página (o SvelteKit pode dar o caminho com ou sem barra no fim). */
export function rotaDaTroca(caminho: string): RotaDaTroca {
  if (caminho === "/" || caminho === "") return "inicio";
  return /^\/hino\/[^/]+\/?$/.test(caminho) ? "hino" : "outra";
}

/**
 * Para onde o botão leva, ou `null` se não deve aparecer. No hino: sempre ao Gravador. Na tela inicial: só na aba Gravador e só com hino lembrado
 * que existe no hinário instalado (sem isso não há para onde voltar).
 */
export function destinoDaTroca(rota: RotaDaTroca, aba: string, hinoLembradoExiste: boolean): DestinoDaTroca | null {
  if (rota === "hino") return "gravador";
  if (rota === "inicio" && aba === "gravador" && hinoLembradoExiste) return "hino";
  return null;
}

/** Mostrar ou esconder pela direção da rolagem: no topo, sempre à vista; descendo esconde; subindo mostra; movimento pequeno mantém o que estava. */
export function visivelAoRolar(visivel: boolean, atual: number, anterior: number): boolean {
  if (atual <= TOPO_SEMPRE_VISIVEL) return true;
  const delta = atual - anterior;
  if (delta >= FOLGA_DESCER) return false;
  if (delta <= -FOLGA_SUBIR) return true;
  return visivel;
}
