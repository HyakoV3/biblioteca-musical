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
 * Para onde o botão leva, ou `null` se não deve aparecer. No hino e na aba Metrônomo: sempre ao Gravador (no Metrônomo é para onde o círculo de gravar, desligado
 * sem fone, manda a pessoa). Na tela inicial: na aba Gravador, e só com hino lembrado que existe no hinário instalado (sem isso não há para onde voltar).
 */
/** Em que aba o app está e se há um hino lembrado para voltar. */
export type ContextoDaTroca = { aba: string; hinoLembradoExiste: boolean };

export function destinoDaTroca(rota: RotaDaTroca, { aba, hinoLembradoExiste }: ContextoDaTroca): DestinoDaTroca | null {
  if (rota === "hino") return "gravador";
  if (rota === "inicio" && aba === "metronomo") return "gravador";
  if (rota === "inicio" && aba === "gravador" && hinoLembradoExiste) return "hino";
  return null;
}

/** Mostrar ou esconder pela direção da rolagem: no topo, sempre à vista; descendo esconde; subindo mostra; movimento pequeno mantém o que estava. */
/** A posição da rolagem agora e na leitura anterior. */
export type Rolagem = { atual: number; anterior: number };

export function visivelAoRolar(visivel: boolean, { atual, anterior }: Rolagem): boolean {
  if (atual <= TOPO_SEMPRE_VISIVEL) return true;
  const delta = atual - anterior;
  if (delta >= FOLGA_DESCER) return false;
  if (delta <= -FOLGA_SUBIR) return true;
  return visivel;
}

// Rolagem feita pelo próprio app (restaurar o lugar do hino, a rolagem de uma aba): o evento `scroll` dela chega com um salto grande e não é a pessoa rolando,
// então o botão não pode se esconder por causa dele. Quem rola por conta própria chama `marcarRolagemDoApp`; o botão ignora a rolagem por esta janela.
export const JANELA_ROLAGEM_DO_APP = 500;
const janela = { ate: 0 };

export function marcarRolagemDoApp(agora: number): void {
  janela.ate = agora + JANELA_ROLAGEM_DO_APP;
}

/** `true` se `agora` ainda cai na janela de uma rolagem feita pelo app (a ignorar). */
export function rolagemDoApp(agora: number): boolean {
  return agora < janela.ate;
}

/** Rola a página como o app (instantâneo, sem a rolagem suave global) e avisa o botão de que esta rolagem não é da pessoa. */
export function rolarPeloApp(topo: number): void {
  marcarRolagemDoApp(performance.now());
  rolagensDoApp++;
  window.scrollTo({ top: topo, behavior: "instant" });
}

// Quantas vezes o app rolou a página por conta própria (restaurar a aba, retomar o hino): a partitura com o hino tocando relê, porque o karaokê vence a rolagem lembrada.
let rolagensDoApp = 0;
export function revisaoDaRolagemDoApp(): number {
  return rolagensDoApp;
}
