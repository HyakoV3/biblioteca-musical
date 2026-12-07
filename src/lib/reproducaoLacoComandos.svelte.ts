// I-16: ligar e desligar o laço do hino que toca ou pausa (os comandos que a tela chama). O motor está em `reproducaoLaco.ts` (a parte pura),
// em `reproducaoEstado.svelte.ts` (a dobra do tempo e os blocos seguintes, a cada tique) e em `reproducaoAgenda.svelte.ts` (o primeiro bloco).
import { irPara } from "./reproducaoAgenda.svelte";
import { audivelNoHino, esquecerLaco, est, motor } from "./reproducaoEstado.svelte";
import { dentroDoLaco, lacoValido } from "./reproducaoLaco";

/**
 * Liga (ou troca) o laço no trecho de `a` a `b`, em BATIDAS do hino (a régua das notas; a tela ajusta ao compasso antes, se quiser). O trecho é preso
 * ao hino; menor que `LACO_MIN_BATIDAS`, é recusado (false). Se a música está dentro do trecho, segue dali; senão, volta ao começo dele. Tocando,
 * continua tocando; pausado, fica pausado. Sem hino tocando ou pausado, ou com o som sendo reagendado, não faz nada (false).
 */
export async function definirLaco(a: number, b: number): Promise<boolean> {
  const agendado = motor.agendado;
  // Com um `tocar` em curso o `agendado` ainda é o do hino anterior e ninguém consumiria a busca pendente: recusa (a tela tenta de novo).
  if (!est.atual || !agendado || motor.trocando || (est.estado !== "tocando" && est.estado !== "pausado")) return false;
  const seg = 60 / agendado.andamento;
  const laco = lacoValido({ a, b }, est.duracao / seg);
  if (!laco) return false;
  const agora = audivelNoHino() / seg;
  est.laco = laco;
  motor.laco = null; // o bloco do laço anterior (se havia) deixa de valer; o reagendamento abaixo monta o novo
  await irPara((dentroDoLaco(agora, laco) ? agora : laco.a) * seg);
  return true;
}

/** Desliga o laço: a música segue do ponto em que está até o fim do hino (tocando ou pausada, como estava). Sem laço, não faz nada. */
export async function limparLaco(): Promise<void> {
  if (!est.laco) return;
  const agora = audivelNoHino();
  esquecerLaco();
  await irPara(agora);
}

/**
 * O laço como a tela o vê (`reproducao.laco`): `trecho` é `{ a, b }` em batidas do hino, ou nulo; `desligadoPelaBusca` sobe a cada busca fora do trecho
 * (a tela avisa); `definir(a, b)` liga ou troca; `limpar()` desliga.
 */
export const laco = {
  get trecho() {
    return est.laco;
  },
  get desligadoPelaBusca() {
    return est.lacoDesligadoPelaBusca;
  },
  definir: definirLaco,
  limpar: limparLaco,
};
