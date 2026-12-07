// O diagnóstico de som (Ajustes): a análise PURA do que o teste mede, sem DOM nem áudio real, para testar com sinais sintéticos no Vitest. O teste toca três tons pela caixinha e escuta o
// microfone; aqui só se decide, com números, se o tom "voltou" (Goertzel contra o piso de ruído), se o microfone está mudo (silêncio digital) e o que o conjunto significa.
// Os limiares abaixo são VALORES INICIAIS (estimados, não medidos): ficam em constantes nomeadas para serem calibrados num aparelho real.

import { goertzelDbfs, percentil, rmsDbfs } from "./diagnosticoSomMedidas";

export * from "./diagnosticoSomVeredito";
export { goertzelDbfs, percentil, picoDbfs, rmsDbfs, silencioDigital, type SilencioDigital } from "./diagnosticoSomMedidas";

/** Os tons do teste (Hz): a caixinha de um celular barato rende mais acima de ~800 Hz que nos graves (por isso não 440). Longe dos harmônicos de 60 Hz da rede. */
export const TONS_HZ = [1000, 2000, 3150] as const;
/** Um tom que NÃO se toca, para controle: se ele "voltar" junto, o que o microfone ouviu foi ruído de banda larga (fala, palma), não o tom. */
export const CONTROLE_HZ = 1370;
/** Até onde se olha ao lado do tom (Hz) para saber se a energia é estreita (um tom) ou espalhada (ruído). */
export const VIZINHANCA_HZ = 60;

/** SNR mínima (dB) sobre o piso de ruído para dar o tom como ouvido; entre `SNR_FRACO_DB` e este valor é "fraco" (volume baixo ou caixinha tampada). */
export const SNR_DETECTADO_DB = 10;
export const SNR_FRACO_DB = 3;
/** O tom também tem de se destacar da vizinhança por esta margem (dB). */
export const MARGEM_VIZINHANCA_DB = 6;
/** Nível absoluto mínimo (dBFS, pico) de um tom ouvido: abaixo disto é o ruído do próprio microfone. */
export const NIVEL_MINIMO_DBFS = -75;
/** Fração dos quadros do tom que precisa passar. */
export const FRACAO_DE_QUADROS = 0.5;
/**
 * Piso de ruído (RMS, dBFS) acima do qual o ambiente atrapalha demais (TV, conversa). Um piso alto só invalida um resultado NEGATIVO (não dá para dizer que o tom não voltou se o ruído o
 * esconderia); um tom que se destacou do piso apesar do ruído é prova forte (o controle pega o ruído de banda larga). Caso real: num lugar barulhento (ventilação, gente lavando banheiro) o Motorola edge 30 pro mediu -33 dBFS e os 3 tons voltaram com 45 a 54 dB de SNR: o teste tinha provado o caminho e saía inconclusivo.
 */
export const PISO_ALTO_DBFS = -35;
/** Quantos dos tons precisam ser ouvidos (de `TONS_HZ.length`). */
export const TONS_MINIMOS = 2;
/**
 * O `currentTime` do contexto contra o relógio real: fora desta faixa o relógio do áudio está parado ou é de uma saída falsa. Calibrada com um celular de som normal (Motorola edge 30 pro,
 * Android 14): o relógio do áudio demora a estabilizar logo depois de ligar e deu 0,59 e 0,62 (janela de 0,5 s, sem esperar a partida) e 0,82 e 0,85 (esperando a partida); um relógio parado dá 0.
 * A faixa só separa "anda" de "não anda": quem diz se o som saiu é a pessoa (e o microfone), não esta razão.
 */
export const RAZAO_RELOGIO = { min: 0.4, max: 1.6 } as const;

/** O piso de ruído medido em silêncio: o RMS típico (mediana, dBFS) e, por frequência, o p90 da amplitude de Goertzel nos quadros. */
export type Piso = {
  rmsDb: number;
  porFreqDb: Record<number, number>;
  /** Quantos quadros de silêncio foram medidos: com 0 (o microfone não entregou nada) o piso NÃO vale, e nenhum tom pode ser dado como ouvido contra ele. */
  quadros: number;
};

/** Mede o piso a partir dos quadros de silêncio (cada um um bloco de amostras) para as frequências pedidas. */
export function medirPiso(quadros: readonly ArrayLike<number>[], { taxa, freqs }: { taxa: number; freqs: readonly number[] }): Piso {
  const porFreqDb: Record<number, number> = {};
  for (const f of freqs) porFreqDb[f] = percentil(quadros.map((q) => goertzelDbfs(q, { taxa, freq: f })), 0.9);
  return { rmsDb: percentil(quadros.map(rmsDbfs), 0.5), porFreqDb, quadros: quadros.length };
}

export type ResultadoDoTom = "detectado" | "fraco" | "nao";
/** `snrDb` é null quando não há piso medido para comparar. */
export type MedidaDoTom = { hz: number; nivelDb: number; snrDb: number | null; resultado: ResultadoDoTom };

/** Soma de potências em dB (a média das potências de `a` e `b`, como dBFS). */
export const mediaDb = (a: number, b: number): number => 10 * Math.log10((10 ** (a / 10) + 10 ** (b / 10)) / 2);

/**
 * Decide se um tom foi ouvido, a partir dos quadros gravados enquanto ele tocava (já sem o começo, em que o som ainda sobe). Passa o quadro cujo nível em `hz` está `SNR_DETECTADO_DB` acima do piso
 * DAQUELA frequência, se destaca da vizinhança e supera o nível absoluto mínimo; "detectado" se metade dos quadros passa, "fraco" se metade passa só o limiar baixo.
 */
export function medirTom(quadros: readonly ArrayLike<number>[], { taxa, hz, piso }: { taxa: number; hz: number; piso: Piso }): MedidaDoTom {
  const base = piso.porFreqDb[hz];
  // Sem piso medido (nenhum quadro de silêncio, ou esta frequência não foi medida) não há contra o que comparar: conservador, "nao", nunca "detectado" por um piso fabricado.
  if (base === undefined || piso.quadros === 0) return { hz, nivelDb: percentil(quadros.map((q) => goertzelDbfs(q, { taxa, freq: hz })), 0.5), snrDb: null, resultado: "nao" };
  const niveis: number[] = [];
  let passam = 0;
  let passamFraco = 0;
  for (const q of quadros) {
    const nivel = goertzelDbfs(q, { taxa, freq: hz });
    const vizinhos = mediaDb(goertzelDbfs(q, { taxa, freq: hz - VIZINHANCA_HZ }), goertzelDbfs(q, { taxa, freq: hz + VIZINHANCA_HZ }));
    const snr = nivel - base;
    niveis.push(nivel);
    if (nivel < NIVEL_MINIMO_DBFS) continue;
    if (snr >= SNR_DETECTADO_DB && nivel - vizinhos >= MARGEM_VIZINHANCA_DB) passam++;
    else if (snr >= SNR_FRACO_DB) passamFraco++;
  }
  const nivelDb = percentil(niveis, 0.5);
  const total = quadros.length;
  const resultado: ResultadoDoTom = !total ? "nao" : passam / total >= FRACAO_DE_QUADROS ? "detectado" : (passam + passamFraco) / total >= FRACAO_DE_QUADROS ? "fraco" : "nao";
  return { hz, nivelDb, snrDb: nivelDb - base, resultado };
}

export type Acustico = "detectado" | "fraco" | "nao" | "inconclusivo" | "pulado";

/**
 * O resultado do conjunto de tons. Inconclusivo se o ambiente está barulhento demais (piso alto) e os tons não foram ouvidos, ou se a frequência de controle (que não foi tocada) também "voltou" (ruído de banda larga).
 * `controle` é a medida da frequência de controle, ou null se não foi medida.
 */
export function juntarTons(tons: readonly MedidaDoTom[], { piso, controle }: { piso: Piso; controle: MedidaDoTom | null }): Acustico {
  if (piso.quadros === 0) return "inconclusivo"; // sem piso medido
  if (controle && controle.resultado === "detectado") return "inconclusivo";
  const bons = tons.filter((t) => t.resultado === "detectado").length;
  if (bons < TONS_MINIMOS && piso.rmsDb > PISO_ALTO_DBFS) return "inconclusivo"; // ambiente barulhento demais para concluir que o tom não voltou
  const alguns = tons.filter((t) => t.resultado !== "nao").length;
  return bons >= TONS_MINIMOS ? "detectado" : alguns >= TONS_MINIMOS ? "fraco" : "nao";
}

/** O relógio do contexto de áudio contra o real: `null` se algum dos dois não andou ou a razão fugiu de `RAZAO_RELOGIO`. */
export function razaoDoRelogio(deltaContextoS: number, deltaRealS: number): { razao: number | null; ok: boolean } {
  if (!(deltaRealS > 0) || !Number.isFinite(deltaContextoS) || deltaContextoS <= 0) return { razao: deltaContextoS === 0 ? 0 : null, ok: false };
  const razao = deltaContextoS / deltaRealS;
  return { razao, ok: razao >= RAZAO_RELOGIO.min && razao <= RAZAO_RELOGIO.max };
}
