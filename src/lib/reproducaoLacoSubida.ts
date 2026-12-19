// I-66, o laço que sobe aos poucos (a parte pura): cada volta lenta é ESTICADA dentro do próprio bloco (início e duração das notas divididos pela
// fração da volta, na régua do andamento de 100%). Então a emenda continua exata por construção, sem `playbackRate` (o tom não muda) e sem reagendar a
// cada degrau. As voltas têm larguras diferentes (L / fração), por isso a dobra do tempo é por trechos. A fração de cada volta está em `reproducaoRampa.ts`.
import { BLOCO_S, deslocarVozes, notasDaVolta, primeiroBloco, voltaNoLaco, type Laco, type LacoAgendado } from "./reproducaoLaco";
import { fatorDaVolta, rampaDe, voltasDaRampa, type Rampa, type Subida } from "./reproducaoRampa";
import type { Nota, Voz } from "./sintetizador";

/**
 * O laço que sobe, como o relógio precisa dele: o trecho, a rampa, as vozes do hino (de onde sai cada bloco novo), o andamento dos 100%, a volta
 * ABSOLUTA em que o agendamento começou (`base`) e a volta absoluta em que o próximo bloco começa (`proxima`).
 */
export type Subindo = { laco: Laco; rampa: Rampa; vozes: Voz[]; andamento: number; base: number; proxima: number };

/** A largura (em batidas dos 100%) da volta absoluta `k`: o trecho esticado por 1 / fração. */
const larguraDaVolta = (k: number, s: Pick<Subindo, "laco" | "rampa">): number => (s.laco.b - s.laco.a) / fatorDaVolta(k, s.rampa);

/** Quantas voltas (e quantas batidas elas somam) cobrem `BLOCO_S` de música, e no mínimo 2, a partir da volta `proxima`. */
function voltasDoBloco(s: Subindo): { n: number; batidas: number } {
  const alvo = (BLOCO_S * s.andamento) / 60;
  let n = 0;
  let batidas = 0;
  while (n < 2 || batidas < alvo) batidas += larguraDaVolta(s.proxima + n++, s);
  return { n, batidas };
}

/** As notas de uma volta repetidas uma atrás da outra, cada uma esticada pela fração da sua volta. */
function notasEsticadas(volta: Nota[], p: { fatores: number[]; largura: number }): Nota[] {
  const notas: Nota[] = [];
  let inicio = 0;
  for (const f of p.fatores) {
    for (const [ini, dur, midi] of volta) notas.push([inicio + ini / f, dur / f, midi]);
    inicio += p.largura / f;
  }
  return notas;
}

/** O bloco de voltas que começa na volta absoluta `proxima` (em batidas, a partir de 0), quantas voltas tem e quanto ele anda no tempo. */
export function blocoSubindo(s: Subindo): { bloco: Voz[]; passo: number; n: number } {
  const { n, batidas } = voltasDoBloco(s);
  const fatores = Array.from({ length: n }, (_, i) => fatorDaVolta(s.proxima + i, s.rampa));
  const largura = s.laco.b - s.laco.a;
  const bloco = s.vozes.map((voz): Voz => {
    const notas = notasEsticadas(notasDaVolta(voz.notas, s.laco), { fatores, largura });
    return voz.clique ? { nome: voz.nome, notas, clique: true } : { nome: voz.nome, notas };
  });
  return { bloco, passo: batidas, n };
}

/** O que a dobra do tempo precisa do laço que sobe. */
type ParaDobrar = Pick<Subindo, "laco" | "rampa" | "base">;

/** Onde, no hino, o tempo corrido `t` (em batidas, só anda para a frente) cai: a batida dobrada por trechos e a volta absoluta em que está. */
export function dobrarSubindo(t: number, s: ParaDobrar): { batida: number; volta: number } {
  const { a, b } = s.laco;
  if (t < a) return { batida: t, volta: s.base };
  let resto = t - a;
  const fim = voltasDaRampa(s.rampa);
  for (let k = s.base; k < fim; k++) {
    const f = fatorDaVolta(k, s.rampa);
    const largura = (b - a) / f;
    if (resto < largura) return { batida: a + resto * f, volta: k };
    resto -= largura;
  }
  const voltas = Math.floor(resto / (b - a));
  return { batida: a + resto - voltas * (b - a), volta: Math.max(s.base, fim) + voltas };
}

/** O que `montarLaco` pede: o trecho, o andamento dos 100%, a escolha (nula: laço de sempre), a batida do hino onde a música retoma e a volta absoluta em que está. */
export type PedidoDoLaco = { laco: Laco; andamento: number; subida: Subida | null; batida: number; volta: number };

/** O primeiro bloco do laço de volta `volta` em diante, para o `tocar`, e o que o relógio precisa para os seguintes. */
export type LacoMontado = { vozes: Voz[]; agendado: Omit<LacoAgendado, "volta">; aPartirDe: number; volta: number };

/** O bloco do laço sem a subida: exatamente o de sempre (I-16), as voltas todas iguais, de 100%. */
function montarSemSubida(vozes: Voz[], p: PedidoDoLaco): LacoMontado {
  const { vozes: dobradas, agendado } = primeiroBloco(vozes, { ...p.laco, andamento: p.andamento });
  return { vozes: dobradas, agendado, aPartirDe: p.batida, volta: voltaNoLaco(p.batida, p.laco) };
}

/** O bloco com a subida, a partir da volta absoluta pedida: a música retoma no ponto da volta esticada que corresponde à batida do hino. */
function montarSubindo(vozes: Voz[], p: PedidoDoLaco & { subida: Subida }): LacoMontado {
  const { a } = p.laco;
  const subindo: Subindo = { laco: p.laco, rampa: rampaDe(p.subida, p.andamento), vozes, andamento: p.andamento, base: p.volta, proxima: p.volta };
  const { bloco, passo, n } = blocoSubindo(subindo);
  subindo.proxima += n;
  const aPartirDe = p.batida < a ? p.batida : a + (p.batida - a) / fatorDaVolta(p.volta, subindo.rampa);
  return { vozes: deslocarVozes(bloco, a), agendado: { bloco, ate: a + passo, passo, subindo }, aPartirDe, volta: p.volta };
}

/** Monta o laço para o `tocar`, com ou sem a subida (sem ela, é o bloco de sempre). */
export function montarLaco(vozes: Voz[], p: PedidoDoLaco): LacoMontado {
  return p.subida ? montarSubindo(vozes, { ...p, subida: p.subida }) : montarSemSubida(vozes, p);
}

/** A volta em que o tempo corrido `batidas` cai: a absoluta com subida; sem ela, a contada desde o começo do agendamento (como sempre). */
function voltaEm(batidas: number, p: { laco: Laco; agendado: LacoAgendado }): number {
  return p.agendado.subindo ? dobrarSubindo(batidas, p.agendado.subindo).volta : voltaNoLaco(batidas, p.laco);
}

/** Anota no laço agendado a volta de `batidas` se ela passou da última vista; diz se passou (a cada volta a tela se ressincroniza). */
export function avancarVolta(l: LacoAgendado, p: { laco: Laco; batidas: number }): boolean {
  const volta = voltaEm(p.batidas, { laco: p.laco, agendado: l });
  if (volta <= l.volta) return false;
  l.volta = volta;
  return true;
}

/** O bloco seguinte do laço agendado: o mesmo de sempre, ou (subindo) o das próximas voltas com os degraus certos, que a 100% é só o bloco repetido. */
export function blocoSeguinte(l: LacoAgendado): { bloco: Voz[]; passo: number } {
  const s = l.subindo;
  if (!s) return { bloco: l.bloco, passo: l.passo };
  const { bloco, passo, n } = blocoSubindo(s);
  s.proxima += n;
  return { bloco, passo };
}
