// I-16, o motor do laço (a parte pura, sem estado): repetir um trecho [A, B) do hino até a pessoa desligar.
// O sintetizador agenda todas as notas de uma vez no relógio do áudio; reagendar ao chegar em B deixaria um vazio (o atraso inicial,
// os `await` e até um tique do relógio). Por isso as repetições vão À FRENTE, no mesmo agendamento: cada bloco junta várias voltas
// já deslocadas no tempo, e a emenda é exata por construção. A e B vão em batidas da escala do hino (sobrevivem a uma troca de andamento).
import type { Subindo } from "./reproducaoLacoSubida";
import type { Nota, Voz } from "./sintetizador";

/** O trecho que repete, em batidas do hino: começa em `a` e volta a `a` ao chegar em `b`. */
export type Laco = { a: number; b: number };

/** Quanto tempo de música (s) cada bloco de repetições cobre, no mínimo (com no mínimo 2 voltas). */
export const BLOCO_S = 120;
/** O bloco seguinte é agendado quando falta menos que isto (s) do que já está agendado: folga para o WebView, que atrasa o relógio com a tela apagada. */
export const FOLGA_S = 60;
/** O menor trecho aceito, em batidas (um trecho de nada repetiria sem tocar nota). */
export const LACO_MIN_BATIDAS = 0.5;

const EPS = 1e-9;

/** As notas de UMA volta: as de [a, b), recontadas a partir de `a`; a que atravessa `a` começa em 0, a que passa de `b` é recortada. */
export function notasDaVolta(notas: Nota[], { a, b }: Laco): Nota[] {
  const saida: Nota[] = [];
  for (const [inicio, dur, midi] of notas) {
    const ini = Math.max(inicio, a);
    const fim = Math.min(inicio + dur, b);
    if (fim - ini > EPS) saida.push([ini - a, fim - ini, midi]);
  }
  return saida;
}

/** As vozes com `n` voltas do trecho, uma atrás da outra a partir de 0: a volta k ocupa [k·L, (k+1)·L), com L = b − a. */
export function vozesEmLaco(vozes: Voz[], { a, b, n }: Laco & { n: number }): Voz[] {
  const largura = b - a;
  return vozes.map((voz) => {
    const volta = notasDaVolta(voz.notas, { a, b });
    const notas: Nota[] = [];
    for (let k = 0; k < n; k++) for (const [ini, dur, midi] of volta) notas.push([ini + k * largura, dur, midi]);
    return voz.clique ? { nome: voz.nome, notas, clique: true } : { nome: voz.nome, notas };
  });
}

/** As vozes andadas `d` batidas para a frente (o bloco, que começa em 0, posto no lugar do trecho no hino). */
export function deslocarVozes(vozes: Voz[], d: number): Voz[] {
  return vozes.map((voz) => deslocarVoz(voz, d));
}

function deslocarVoz(voz: Voz, d: number): Voz {
  const notas = voz.notas.map(([ini, dur, midi]): Nota => [ini + d, dur, midi]);
  return voz.clique ? { nome: voz.nome, notas, clique: true } : { nome: voz.nome, notas };
}

/** O tempo corrido do agendamento (que só anda para a frente) dobrado no trecho: antes de `a` vale ele mesmo; dali em diante, a + ((t − a) mod L). Na mesma unidade de `a` e `b`. */
export function dobrarNoLaco(t: number, { a, b }: Laco): number {
  const largura = b - a;
  if (t < a || largura <= 0) return t;
  return a + ((t - a) % largura);
}

/** Quantas vezes o trecho já voltou ao início no tempo corrido `t` (0 na primeira passada). */
export function voltaNoLaco(t: number, { a, b }: Laco): number {
  const largura = b - a;
  return t < a || largura <= 0 ? 0 : Math.floor((t - a) / largura);
}

/** Quantas voltas cabem num bloco: as que cobrem `BLOCO_S` de música, e no mínimo 2. `largura` em segundos. */
export function voltasPorBloco(largura: number): number {
  return Math.max(2, Math.ceil(BLOCO_S / Math.max(largura, EPS)));
}

/** O trecho pedido, ajustado ao hino (de 0 até `fim`, em batidas); nulo se não sobra um trecho de pelo menos `LACO_MIN_BATIDAS`. */
export function lacoValido({ a, b }: Laco, fim: number): Laco | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const ini = Math.max(0, Math.min(a, b));
  const ate = Math.min(fim, Math.max(a, b));
  return ate - ini >= LACO_MIN_BATIDAS ? { a: ini, b: ate } : null;
}

/** O laço já agendado: o bloco de voltas (em batidas, a partir de 0), até que batida do hino ele já está agendado, quanto anda cada bloco e a última volta vista. Com a subida (I-66), `subindo` traz o que monta cada bloco novo (as voltas lentas são esticadas). */
export type LacoAgendado = { bloco: Voz[]; ate: number; passo: number; volta: number; subindo?: Subindo };

/**
 * O primeiro bloco do laço: as voltas que cobrem `BLOCO_S` no `andamento` dado, postas no lugar do trecho no hino (`vozes`, para o `tocar`), e o que o
 * relógio precisa para agendar os blocos seguintes (`agendado`): o bloco a partir de 0, até que batida do hino ele vai e quanto anda cada bloco.
 */
export function primeiroBloco(vozes: Voz[], laco: Laco & { andamento: number }): { vozes: Voz[]; agendado: Omit<LacoAgendado, "volta"> } {
  const largura = laco.b - laco.a;
  const n = voltasPorBloco((largura * 60) / laco.andamento);
  const bloco = vozesEmLaco(vozes, { a: laco.a, b: laco.b, n });
  return { vozes: deslocarVozes(bloco, laco.a), agendado: { bloco, ate: laco.a + n * largura, passo: n * largura } };
}

/** A batida está dentro do trecho? (com tolerância no começo: a ida e volta por segundos não pode jogar o próprio `a` para fora). */
export const dentroDoLaco = (batida: number, { a, b }: Laco): boolean => batida >= a - 1e-6 && batida < b;
