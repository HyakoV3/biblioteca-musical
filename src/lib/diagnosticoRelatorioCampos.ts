// A lista branca do relatório do diagnóstico de som, nas peças pequenas: os validadores de um campo (número, booleano, texto de uma lista fechada, rótulo) e as listas fechadas. Nada de texto
// livre passa por aqui. O uso está em `diagnosticoRelatorio.ts`.

import type { ResultadoDoTom } from "./diagnosticoSom";
import type { ResultadoDaNota } from "./diagnosticoSomNotas";

export const num = (v: unknown, casas = 2): number | null => (typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10 ** casas) / 10 ** casas : null);
export const bool = (v: unknown): boolean | null => (typeof v === "boolean" ? v : null);
/** Um texto curto de uma lista fechada; qualquer outra coisa vira null (nada de texto livre no arquivo). */
export const doConjunto = <T extends string>(v: unknown, permitidos: readonly T[]): T | null => (typeof v === "string" && (permitidos as readonly string[]).includes(v) ? (v as T) : null);
/** Um rótulo curto (modo, rota, permissão, estado da faixa): só letras, números, ponto e hífen, até 24 caracteres. */
export const rotulo = (v: unknown): string | null => (typeof v === "string" && /^[a-z0-9.-]{1,24}$/i.test(v) ? v : null);

/** Uma quantidade de memória em MB, arredondada para 10 MB (menos preciso que o aparelho: não ajuda a identificá-lo); fora de 0 a 65536, `null`. */
export const mb = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 65536 ? Math.round(v / 10) * 10 : null);
/** A RAM total em FAIXA (3, 4, 6 ou 8 GB), nunca o valor exato; qualquer outro número vira `null`. */
export const faixaGb = (v: unknown): number | null => (typeof v === "number" && [3, 4, 6, 8].includes(v) ? v : null);
/** Uma contagem de eventos: inteiro de 0 a 1000; o resto vira `null`. */
export const contagem = (v: unknown): number | null => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 1000 ? v : null);

export const ESTADOS = ["running", "suspended", "interrupted", "closed", "desconhecido"] as const;
export const MICS = ["ok", "mudo", "quase_mudo", "sem_dados", "pulado"] as const;
export const ACUSTICOS = ["detectado", "fraco", "nao", "inconclusivo", "pulado"] as const;
export const RESULTADOS: readonly ResultadoDoTom[] = ["detectado", "fraco", "nao"];
export const VEREDITOS = ["tudo_ok", "contexto_nao_sobe", "relogio_parado", "app_nao_gerou", "pessoa_nao_ouviu", "pessoa_nao_ouviu_mic_ouviu", "mic_mudo", "mic_nao_ouve", "inconclusivo_eco", "musica_nao_chega", "musica_parcial", "inconclusivo"] as const;
export const MUSICAS = ["detectada", "parcial", "nao", "inconclusivo", "pulado", "erro"] as const;
export const NOTAS_DA_MUSICA: readonly ResultadoDaNota[] = ["detectada", "fraca", "nao", "sem_janela"];
export const SAIDAS = ["alto-falante", "fio", "usb", "bluetooth"] as const;

export const ISO = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
export const SO_NUMEROS = /^[\d.]{1,20}$/;
export const MODELO = /^[\w .+-]{1,40}$/;
/** Um campo de `aparelho` que já veio resumido (lido do armazenamento): revalida o formato, porque o valor pode ter sido adulterado. */
export const campo = (v: unknown, formato: RegExp): string | null => (typeof v === "string" && formato.test(v) ? v : null);

export type Cru = Record<string, unknown>;
export const obj = (v: unknown): Cru => (v && typeof v === "object" && !Array.isArray(v) ? (v as Cru) : {});
