// Reprodução global: um único sintetizador para o app inteiro. Assim a música continua ao trocar de
// aba, voltar à lista ou abrir Ajustes, e o miniplayer sempre mostra o estado real.
import type { Hino } from "./biblioteca.svelte";
import { continuar, irPara } from "./reproducaoAgenda.svelte";
import { pausar, tocar } from "./reproducaoTocar.svelte";
import { config, configs, est, parar, sint } from "./reproducaoEstado.svelte";
import { efetivo, parteTocandoDe, pontoDoHino, type Parte, type Ponto } from "./reproducaoPlano";
import { destinoDoPulo, pularParte, pulaPartes } from "./reproducaoPulo.svelte";

// A API pública continua aqui: os componentes e os testes importam tudo de `reproducao.svelte`.
export { ANDAMENTO_MAX, ANDAMENTO_MIN, TRANSPOSICAO_MAX, vezesDoHino, type Config, type Estado, type Parte, type Ponto } from "./reproducaoPlano";
export type { DirecaoDoPulo } from "./puloDeParte";

/**
 * Botão de uma parte do hino (o hino todo ou uma vez): se é a que está tocando, pausa ou continua;
 * se é outra, passa a tocar essa, direto.
 */
async function alternar(hino: Hino, parte: Parte = "tudo") {
  if (est.atual?.numero !== hino.numero || est.atual.parte !== parte) return tocar(hino, parte);
  if (est.estado === "tocando") return pausar();
  if (est.estado === "pausado") return continuar();
  return tocar(hino, parte);
}

/** Botão do miniplayer: pausar ou continuar o hino que está tocando. */
async function alternarAtual() {
  if (est.estado === "tocando") return pausar();
  if (est.estado === "pausado") return continuar();
}

/** Volume e silenciar valem na hora, mesmo com o hino tocando. */
function volumeAoVivo(numero: number, voz: number) {
  const c = configs.get(numero);
  if (c && est.atual?.numero === numero) sint.volume(voz, efetivo(c, voz));
}

/** Para tudo e esquece os ajustes dos hinos (usar quando o conteúdo importado muda). */
function limpar() {
  parar();
  configs.clear();
}

/**
 * Lê a posição NESTE instante, direto do relógio do áudio (o `decorrido` do store só anda a cada 200 ms, o que
 * faria o karaokê chegar atrasado). Usa o tempo que se ouve, descontando o atraso da saída de áudio. Nulo se o
 * hino `numero` não é o que está tocando ou pausado. Não é reativo: quem chama lê a cada quadro.
 */
function ponto(numero: number): Ponto | null {
  return pontoDoHino({ atual: est.atual, estado: est.estado, numero }, () => sint.audivel());
}

export const reproducao = {
  ponto,
  get atual() {
    return est.atual;
  },
  get estado() {
    return est.estado;
  },
  get decorrido() {
    return est.decorrido;
  },
  get revisaoDoPonto() {
    return est.revisaoDoPonto;
  },
  /**
   * Qual parte está tocando agora ("intro" ou o número da vez). Em "tudo" acompanha a música; na pausa entre duas
   * partes vale a que acabou de terminar. Nulo se não há nada tocando ou pausado.
   */
  get parteTocando(): "intro" | number | null {
    return parteTocandoDe({ atual: est.atual, estado: est.estado, decorrido: est.decorrido });
  },
  get duracao() {
    return est.duracao;
  },
  get erro() {
    return est.erro;
  },
  get painelNumero() {
    return est.painelNumero;
  },
  set painelNumero(v: number | null) {
    est.painelNumero = v;
  },
  config,
  tocar,
  pausar,
  continuar,
  irPara,
  // Pular uma parte inteira do hino todo (I-18).
  pulaPartes,
  destinoDoPulo,
  pularParte,
  parar,
  alternar,
  alternarAtual,
  volumeAoVivo,
  limpar,
};
