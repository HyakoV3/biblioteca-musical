// A parte PURA dos ajustes do Player: contas e escolhas que não dependem do componente (nem do estado do app), separadas para ele ficar só com o que liga estado e tela.
import { TRANSPOSICAO_MAX } from "./reproducaoPlano";
import { ehRealista, gravadoEquivalente, sinteticoEquivalente } from "./realista";
import { PADRAO, type InstrumentoId } from "./instrumentos";

export const sinal = (n: number): string => (n > 0 ? `+${n}` : String(n));
export const percentual = (v: number): number => Math.round(v * 100);

/** A transposição depois de somar `d` semitons, presa a ±`TRANSPOSICAO_MAX`. */
export const transposicaoApos = (atual: number, d: number): number => Math.min(TRANSPOSICAO_MAX, Math.max(-TRANSPOSICAO_MAX, atual + d));

/** O instrumento de uma voz ao trocar o modo: mantém o instrumento quando há equivalente (flauta sintetizada <-> gravada); `instalados` são os gravados que servem à voz. */
/** Para onde o modo vai (gravado ou não) e quais instrumentos gravados estão instalados. */
export type ModoNovo = { gravado: boolean; instalados: readonly InstrumentoId[] };

export function instrumentoAoMudarModo(atual: InstrumentoId, { gravado, instalados }: ModoNovo): InstrumentoId {
  if (!gravado) return ehRealista(atual) ? (sinteticoEquivalente(atual) ?? PADRAO) : atual;
  const par = gravadoEquivalente(atual);
  return par && instalados.includes(par) ? par : (instalados[0] ?? atual);
}

/** O que se lembra de cada voz no aparelho (instrumento, volume, silenciar), na ordem das vozes do hino. */
export function prefsDasVozes(
  vozes: readonly { nome: string }[],
  cfg: { instrumentos: InstrumentoId[]; volumes: number[]; mudas: boolean[] },
) {
  return vozes.map((v, i) => ({ nome: v.nome, pref: { instrumento: cfg.instrumentos[i], volume: cfg.volumes[i], muda: cfg.mudas[i] } }));
}
