// Os textos de uma nota (MIDI) e de uma frequência na tela e para o leitor de tela, no idioma, na notação e na numeração de oitava escolhidos (lidos na hora da chamada: quem chama de um
// `$derived` ou de um `$effect` se atualiza com a troca).
import { classeDe } from "./afinador";
import { i18n } from "./i18n/index.svelte";
import { nomeDaNota, nomeDaNotaPorExtenso, oitavaDe } from "./notacao";
import { notacao } from "./notacao.svelte";
import { oitavas } from "./oitavas.svelte";

/** O nome curto da nota, com a oitava (ex.: "Lá4"). */
export const nomeDaMidi = (m: number): string => `${nomeDaNota(classeDe(m), i18n.idioma, notacao.atual)}${oitavaDe(m, oitavas.atual)}`;

/** O nome por extenso da nota, com a oitava, para o leitor de tela. */
export const porExtensoDaMidi = (m: number): string => `${nomeDaNotaPorExtenso(classeDe(m), { idioma: i18n.idioma, notacao: notacao.atual })} ${oitavaDe(m, oitavas.atual)}`;

/** A frequência no formato do idioma (sem casas a partir de 100 Hz, uma casa abaixo disso). */
export const formatarHz = (f: number): string => new Intl.NumberFormat(i18n.idioma, { maximumFractionDigits: f >= 100 ? 0 : 1 }).format(f);
