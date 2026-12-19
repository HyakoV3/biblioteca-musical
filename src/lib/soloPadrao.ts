// I-71, "Minha voz": a voz que a pessoa canta (soprano, contralto, tenor ou baixo), dita uma vez na tela de primeiro uso ou em Ajustes, vira o PADRÃO do "Só a minha voz" (I-67)
// nos hinos que ainda não têm memória própria. Guarda o TIPO da voz (o nome muda de hino para hino) e o modo padrão: `desligado` (só deixa a voz pronta, o som não muda: o padrão),
// `frente` (Destacar) ou `sem` (Omitir). O que a pessoa fizer num hino vale só nele e vence o padrão. Funções puras, mais a leitura e a gravação validadas.
import { gravarJson, gravarTexto, lerJsonOu } from "./armazenamento";
import { tipoDaVoz, type TipoVoz } from "./instrumentos";
import { ehModoSolo, lerLembrada, lerSolo, temMemoria, type ModoSolo, type Solo } from "./soloPorHino";

export const CHAVE_SOLO_PADRAO = "prefs.solo-padrao";
/** As vozes que a pessoa pode dizer, na ordem da partitura. */
export const TIPOS_DE_VOZ: readonly TipoVoz[] = ["soprano", "contralto", "tenor", "baixo"];
/** O que o padrão faz ao abrir um hino: nada (`desligado`), Destacar (`frente`) ou Omitir (`sem`). */
export type ModoPadrao = ModoSolo | "desligado";
export type SoloPadrao = { voz: TipoVoz; modo: ModoPadrao };

export const ehTipoDeVoz = (x: unknown): x is TipoVoz => typeof x === "string" && (TIPOS_DE_VOZ as readonly string[]).includes(x);
export const ehModoPadrao = (x: unknown): x is ModoPadrao => x === "desligado" || ehModoSolo(x);

/** O padrão guardado, só se for válido (voz e modo conhecidos); o modo que falta ou é lixo vira `desligado`. */
export function normalizarPadrao(bruto: unknown): SoloPadrao | null {
  const o = (bruto && typeof bruto === "object" ? bruto : {}) as Record<string, unknown>;
  if (!ehTipoDeVoz(o.voz)) return null;
  return { voz: o.voz, modo: ehModoPadrao(o.modo) ? o.modo : "desligado" };
}

export const lerPadrao = (): SoloPadrao | null => lerJsonOu(CHAVE_SOLO_PADRAO, normalizarPadrao, () => null);

/** Grava o padrão; `null` o apaga ("Nenhuma voz"). */
export function gravarPadrao(padrao: SoloPadrao | null): void {
  if (padrao === null) gravarTexto(CHAVE_SOLO_PADRAO, null);
  else gravarJson(CHAVE_SOLO_PADRAO, padrao);
}

/** O índice da voz do hino que é do tipo pedido (a primeira que bater), ou `null` se o hino não tem essa voz (hino a uma ou duas vozes, ou nome desconhecido). */
export function indiceDaVoz(nomes: readonly string[], tipo: TipoVoz): number | null {
  const i = nomes.findIndex((n) => tipoDaVoz(n) === tipo);
  return i < 0 ? null : i;
}

/** O atalho LIGADO que o padrão pede, ou nulo: só com modo Destacar ou Omitir e se o hino tem a voz. */
export function soloDoPadrao(padrao: SoloPadrao | null, nomes: readonly string[]): Solo | null {
  if (!padrao || padrao.modo === "desligado") return null;
  const voz = indiceDaVoz(nomes, padrao.voz);
  return voz === null ? null : { voz, modo: padrao.modo };
}

/** A voz que o botão da linha mostra num hino sem memória, mesmo com o padrão desligado (Destacar passa a ser um toque só); o modo lembrado é Destacar, se o padrão não pede outro. */
export function lembradaDoPadrao(padrao: SoloPadrao | null, nomes: readonly string[]): Solo | null {
  if (!padrao) return null;
  const voz = indiceDaVoz(nomes, padrao.voz);
  return voz === null ? null : { voz, modo: padrao.modo === "desligado" ? "frente" : padrao.modo };
}

/** O atalho ligado ao abrir o hino: o lembrado para ele; se o hino NÃO tem memória nenhuma (nem a de ter sido desligado), o do padrão. */
export function soloInicial(chave: string, nomes: readonly string[]): Solo | null {
  return temMemoria(chave, nomes) ? lerSolo(chave, nomes) : soloDoPadrao(lerPadrao(), nomes);
}

/** A voz lembrada que a linha "Só a minha voz" mostra ao abrir o hino: a do hino ou, sem memória, a do padrão. */
export function lembradaInicial(chave: string, nomes: readonly string[]): Solo | null {
  return lerLembrada(chave, nomes) ?? lembradaDoPadrao(lerPadrao(), nomes);
}

