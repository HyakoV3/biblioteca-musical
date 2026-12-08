// Os filtros de ruído do Gravador (I-29): a escolha da pessoa e o que o gravador aplica. PURO (sem áudio): vale para a tela, para a preferência e para os testes.
//  - "desligado": o som sai como foi tocado ou cantado (o padrão).
//  - "android": o filtro do próprio aparelho (`noiseSuppression` do navegador): leve, mas a qualidade varia por aparelho.
//  - "rnnoise": rede neural pequena para voz (WebAssembly num AudioWorklet), local e offline.
//  - "gtcrn": outra rede neural para voz, também local (a que sobrou no lugar do DeepFilterNet3, cujo pacote baixa o modelo de um CDN de terceiros).
export const FILTROS_DE_RUIDO = ["desligado", "android", "rnnoise", "gtcrn"] as const;
export type FiltroDeRuido = (typeof FILTROS_DE_RUIDO)[number];
export const FILTRO_PADRAO: FiltroDeRuido = "desligado";

export const ehFiltroDeRuido = (v: unknown): v is FiltroDeRuido => typeof v === "string" && (FILTROS_DE_RUIDO as readonly string[]).includes(v);

/** Os filtros por rede neural precisam de um contexto de áudio de 48 kHz e de um AudioWorklet. */
export const ehNeural = (f: FiltroDeRuido): f is "rnnoise" | "gtcrn" => f === "rnnoise" || f === "gtcrn";

/** Taxa de amostragem que os filtros neurais pedem. */
export const TAXA_NEURAL = 48000;

// Intensidade interna dos filtros neurais (I-51): uma escala de 1 a 12 escolhida NA COMPILAÇÃO (variáveis `RUIDO_NIVEL_RNNOISE` e `RUIDO_NIVEL_GTCRN`,
// repassadas pelo `vite.config.js`), sem tela e sem ajuste em tempo de execução. O nível diz quanto o filtro pode tirar do som, em dB: o nível n tira até
// n × 1,8 dB (6 → 10,8 dB; 10 → 18 dB) e o 12 é "só filtrado" (como antes da I-51). Para isso o som gravado é a mistura `m · filtrado + (1 − m) · original`,
// com o original atrasado para casar com o filtro: onde a rede zera o som (o silêncio, o ruído), sobra só `(1 − m) · original`, isto é, o corte máximo
// é `−20 · log10(1 − m)` dB, e portanto `m = 1 − 10^(−dB / 20)`. Valores de partida a afinar de ouvido no aparelho.

export type Neural = "rnnoise" | "gtcrn";
/** Os níveis de cada filtro neural. */
export type NiveisDoFiltro = Readonly<Record<Neural, number>>;

/** Os níveis da escala: inteiros de 1 a 12. */
export const NIVEL_MINIMO = 1;
export const NIVEL_MAXIMO = 12;
/** Quanto cada passo da escala tira, em dB (o 12 não segue a conta: é o filtro inteiro). */
export const DB_POR_NIVEL = 1.8;
/** Os padrões (decisão do responsável, 2026-12-07): Médio (RNNoise) em 6 e Alto (GTCRN) em 10. */
export const NIVEL_PADRAO: NiveisDoFiltro = { rnnoise: 6, gtcrn: 10 };

/**
 * O atraso de cada filtro, em amostras a 48 kHz, que o caminho do original copia (senão a soma soa oca, filtro de pente). O `AudioWorkletNode` não o informa:
 * medido por correlação cruzada (voz sintética, num `OfflineAudioContext` do Chrome 158, 2026-12-07; pico nítido, igual com vozes graves e agudas):
 * RNNoise 992 (20,67 ms: o anel de 512 do worklet mais o quadro de 480 do algoritmo) e GTCRN 1530 (31,875 ms). Falta conferir no aparelho.
 */
export const ATRASO_DO_FILTRO: Readonly<Record<Neural, number>> = { rnnoise: 992, gtcrn: 1530 };

/** Um nível da compilação, validado: só um inteiro de 1 a 12 vale; ausente, vazio, fora da faixa ou não inteiro volta ao `padrao`. */
export function lerNivel(bruto: unknown, padrao: number): number {
  const texto = typeof bruto === "string" ? bruto.trim() : "";
  if (!/^\d+$/.test(texto)) return padrao;
  const n = Number(texto);
  return n >= NIVEL_MINIMO && n <= NIVEL_MAXIMO ? n : padrao;
}

/** Quanto o nível pode tirar do som, em dB (`Infinity` no 12: só filtrado). */
export const atenuacaoDoNivel = (nivel: number): number => (nivel >= NIVEL_MAXIMO ? Infinity : nivel * DB_POR_NIVEL);

/** A parte filtrada da mistura (0 a 1) para tirar no máximo `db` dB: `1 − 10^(−dB / 20)`. Zero dB, negativo ou inválido: nada do filtro (0). */
export const misturaDaAtenuacao = (db: number): number => (db > 0 ? Math.min(1, 1 - 10 ** (-db / 20)) : 0);

/** Os níveis deste build: os das variáveis de compilação, validados (fora do Vite, como no Vitest, os padrões). */
export const NIVEIS_DO_BUILD: NiveisDoFiltro = {
  rnnoise: lerNivel(typeof __RUIDO_NIVEL_RNNOISE__ === "undefined" ? "" : __RUIDO_NIVEL_RNNOISE__, NIVEL_PADRAO.rnnoise),
  gtcrn: lerNivel(typeof __RUIDO_NIVEL_GTCRN__ === "undefined" ? "" : __RUIDO_NIVEL_GTCRN__, NIVEL_PADRAO.gtcrn),
};

/** Quanto do som gravado é o filtrado (0 a 1); o resto é o original atrasado. Só os neurais misturam: o Desligado e o Baixo (Android) ficam como estão (1). */
export function misturaDoFiltro(filtro: FiltroDeRuido, niveis: NiveisDoFiltro = NIVEIS_DO_BUILD): number {
  return ehNeural(filtro) ? misturaDaAtenuacao(atenuacaoDoNivel(niveis[filtro])) : 1;
}

/**
 * O valor lembrado, validado. O formato antigo era uma caixa ("1" ligada, "0" desligada): "1" vale "android" (era o filtro do aparelho). Qualquer outra coisa volta ao padrão.
 */
export function lerFiltro(bruto: unknown): FiltroDeRuido {
  if (bruto === "1") return "android";
  return ehFiltroDeRuido(bruto) ? bruto : FILTRO_PADRAO;
}
