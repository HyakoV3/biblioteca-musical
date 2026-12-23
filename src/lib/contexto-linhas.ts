// As LINHAS do contexto de uma gravação (I-38), uma função por linha. Separado de `contexto-texto.ts`, que as junta no texto, no Markdown e no resumo.

import type { Idioma } from "./i18n/index.svelte";
import { tipoDaVoz } from "./instrumentos";
import { numeroNaTela } from "./numeroNaTela";
import { nomeDaTonalidade, type Notacao } from "./notacao";
import type { ContextoHino, ContextoMetronomo, ParteTocada } from "./contexto";

export type Tradutor = (chave: string, p?: Record<string, string | number>) => string;

const FORMATO_DA_LISTA: Intl.ListFormatOptions = { style: "long", type: "conjunction" };

function lista(nomes: string[], idioma: string): string {
  try {
    return new Intl.ListFormat(idioma, FORMATO_DA_LISTA).format(nomes);
  } catch {
    return nomes.join(", ");
  }
}

/** Uma linha do contexto: o texto e, quando há, uma nota entre parênteses (o que foi tirado, o andamento original). `plano` não leva formatação; o Markdown a põe em itálico. */
export type LinhaDoContexto = { texto: string; nota?: string };

/** O que as linhas de um contexto precisam: o tradutor, o idioma, a notação e o limpador do título e do tom. */
export type Ambiente = { t: Tradutor; idioma: string; notacao: Notacao; limpo: (x: string) => string };

/** A transposição como o texto a mostra: o número com sinal ("+1", "−3") e a unidade no singular ou no plural. */
export function descreverTransposicao(transposicao: number, t: Tradutor): { n: string; unidade: string } {
  const n = Math.abs(transposicao);
  return { n: `${transposicao > 0 ? "+" : "−"}${n}`, unidade: t(n === 1 ? "ctx.semitom_um" : "ctx.semitom_varios") };
}

export function linhasDoMetronomo(m: ContextoMetronomo, { t }: Ambiente): LinhaDoContexto[] {
  const composto = m.familia === "composto";
  const nome = t(`ctx.compasso.${m.familia}.${m.tempos}`);
  return [
    { texto: composto ? t("ctx.com_metronomo_composto", { bpm: m.bpm, porTempo: Math.round(m.bpm / 3) }) : t("ctx.com_metronomo", { bpm: m.bpm }) },
    { texto: composto ? t("ctx.compasso_composto", { nome, cliques: m.cliques, tempos: m.tempos }) : t("ctx.compasso_simples", { nome, tempos: m.tempos }) },
  ];
}

/** O nome da voz vem do hino (em português); o texto enviado o diz no idioma da tela. Nome fora do padrão (ex.: "Parte I") fica como está. */
function nomeDaVoz(v: { nome: string }, { t, idioma }: Ambiente): string {
  const tipo = tipoDaVoz(v.nome);
  return (tipo ? t(`voz.${tipo}`) : v.nome).toLocaleLowerCase(idioma);
}

function linhaDasVozes(h: ContextoHino, amb: Ambiente): LinhaDoContexto {
  const { t, idioma } = amb;
  const tocando = h.vozes.filter((v) => v.tocando).map((v) => nomeDaVoz(v, amb));
  const fora = h.vozes.filter((v) => !v.tocando).map((v) => nomeDaVoz(v, amb));
  if (tocando.length === 0) return { texto: t("ctx.sem_vozes") };
  const texto = t("ctx.vozes", { lista: lista(tocando, idioma) });
  if (fora.length === 0) return { texto };
  const nota = t("ctx.sem", { lista: lista(fora, idioma) });
  return { texto, nota };
}

function linhaDoAndamento(h: ContextoHino, { t }: Ambiente): LinhaDoContexto {
  return { texto: t("ctx.andamento", { bpm: h.andamento }), ...(h.andamentoOriginal !== undefined ? { nota: t("ctx.original", { bpm: h.andamentoOriginal }) } : {}) };
}

/** "Partes tocadas: introdução, 1ª vez, 2ª vez e final": só quando a gravação passou por alguma parte do hino tocado inteiro. O final é a vez que o hino marca como final (a 3ª ou a 4ª, conforme o hino). */
function linhaDasPartesTocadas(h: ContextoHino, { t, idioma }: Ambiente): LinhaDoContexto[] {
  if (h.parte !== "tudo" || !h.partesTocadas?.length) return [];
  const nome = (p: ParteTocada) => (p === "intro" ? t("ctx.item_intro") : p === h.vezFinal ? t("ctx.item_final") : t("ctx.item_vez", { n: p }));
  return [{ texto: t("ctx.partes_tocadas", { lista: lista(h.partesTocadas.map(nome), idioma) }) }];
}

function linhaDaParte(parte: ContextoHino["parte"], t: Tradutor): LinhaDoContexto[] {
  if (parte === "intro") return [{ texto: t("ctx.parte_intro") }];
  if (typeof parte !== "number") return [];
  const texto = t("ctx.parte_vez", { n: parte });
  return [{ texto }];
}

export const linhaSo = (texto: string): LinhaDoContexto => ({ texto });

export function linhasDoHino(h: ContextoHino, amb: Ambiente): LinhaDoContexto[] {
  const { t, idioma, notacao, limpo } = amb;
  // Abaixo do andamento e acima do tom do hino.
  const abertura = numeroNaTela(h.numero) ? t("ctx.com_hino", { numero: h.numero, titulo: limpo(h.titulo) }) : t("ctx.com_hino_sem_numero", { titulo: limpo(h.titulo) });
  const linhas: LinhaDoContexto[] = [{ texto: abertura }, linhaDasVozes(h, amb), linhaDoAndamento(h, amb), ...linhaDasPartesTocadas(h, amb)];
  const escrita = { idioma: idioma as Idioma, notacao };
  if (h.tonalidade) linhas.push(linhaSo(t("ctx.tom", { tom: limpo(nomeDaTonalidade(h.tonalidade, escrita)) })));
  if (h.transposicao !== 0) linhas.push(linhaSo(t("ctx.transposicao", descreverTransposicao(h.transposicao, t))));
  return [...linhas, ...linhaDaParte(h.parte, t)];
}
