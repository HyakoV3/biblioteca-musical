// I-66, a rampa do laço com velocidade progressiva (a parte pura): o laço começa devagar (uma fração do andamento ESCOLHIDO, os 100%) e sobe um
// degrau a cada N voltas, até chegar a 100%, onde segue repetindo. Aqui ficam só os números: que fração cada volta (a absoluta, contada desde a
// primeira) toca. As notas esticadas estão em `reproducaoLacoSubida.ts`.
import { ANDAMENTO_MIN } from "./reproducaoPlano";

/** O que a pessoa escolhe: de que fração do andamento partir (0,5 a 0,9), de quanto é cada degrau (0,05 ou 0,1) e quantas voltas dura cada degrau (1 a 8). */
export type Subida = { partida: number; degrau: number; voltas: number };

export const SUBIDA_PADRAO: Subida = { partida: 0.7, degrau: 0.1, voltas: 2 };
export const PARTIDAS = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9];
export const DEGRAUS = [0.05, 0.1];
export const VOLTAS_POR_DEGRAU = [1, 2, 3, 4, 5, 6, 7, 8];

/** A rampa de verdade, para um andamento: `inicial` é a fração da primeira volta, já com o piso do controle (`ANDAMENTO_MIN`). */
export type Rampa = { inicial: number; degrau: number; voltas: number };

const EPS = 1e-9;

/** O mais perto, na lista, do valor pedido (um valor fora da lista cai no vizinho, nunca fica inválido). */
const vizinho = (lista: number[], v: number): number => lista.reduce((m, x) => (Math.abs(x - v) < Math.abs(m - v) ? x : m));

/** A escolha presa aos valores aceitos (partida de 50% a 90%, degrau de 5% ou 10%, de 1 a 8 voltas). */
export function subidaValida(s: Subida): Subida {
  return { partida: vizinho(PARTIDAS, s.partida), degrau: vizinho(DEGRAUS, s.degrau), voltas: vizinho(VOLTAS_POR_DEGRAU, Math.round(s.voltas)) };
}

/** A rampa no andamento escolhido: a primeira volta nunca toca abaixo de `ANDAMENTO_MIN` (50% de 60 bpm daria 30; vira 40, 67%). */
export function rampaDe(s: Subida, andamento: number): Rampa {
  const piso = ANDAMENTO_MIN / Math.max(andamento, 1);
  return { inicial: Math.min(1, Math.max(s.partida, piso)), degrau: s.degrau, voltas: s.voltas };
}

/** Quantos degraus faltam do começo a 100%. */
const degrausAte100 = (r: Rampa): number => Math.max(0, Math.ceil((1 - r.inicial) / r.degrau - EPS));

/** Quantas voltas a rampa dura: da volta 0 até a anterior à primeira a 100%. */
export const voltasDaRampa = (r: Rampa): number => degrausAte100(r) * r.voltas;

/** A fração do andamento que a volta `k` (0 é a primeira) toca: sobe um degrau a cada `voltas` voltas e para em 1. */
export function fatorDaVolta(k: number, r: Rampa): number {
  const f = r.inicial + Math.floor(Math.max(k, 0) / r.voltas) * r.degrau;
  return f >= 1 - EPS ? 1 : f;
}

/** O degrau da volta `k` como a tela o lê (por exemplo 80). */
export const percentualDaVolta = (k: number, r: Rampa): number => Math.round(fatorDaVolta(k, r) * 100);
