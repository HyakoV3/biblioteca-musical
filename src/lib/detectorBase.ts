// As constantes do detector de "Qual nota é essa?" (janela, faixa, clareza, volume, congelamento), o tipo da leitura bruta e o volume (RMS). Reexportado por `detector.ts`.
import { mediana, notaMaisProxima, LA_PADRAO } from "./afinador";

/** Tamanho da janela: 4096 amostras (85 ms a 48 kHz) cobrem dois períodos até ~23 Hz, o que inclui a tuba (Fá1 ≈ 44 Hz, pedais ≈ 30 Hz). */
export const JANELA = 4096;
/** Faixa aceita: da tuba grave (~30 Hz) ao Dó7 (~2100 Hz). Fora dela a leitura é descartada. */
export const FAIXA_MIN_HZ = 30;
export const FAIXA_MAX_HZ = 2100;
/** Clareza mínima do MPM (0 a 1); abaixo disso o som é ruído ou várias notas. */
export const CLAREZA_MIN = 0.9;
/** Volume mínimo (RMS, 0 a 1) para tentar achar uma nota; abaixo disso é silêncio ou ruído de fundo. */
export const VOLUME_MIN = 0.01;
/** Janela da mediana (ms). */
export const JANELA_MEDIANA_MS = 200;
/** Quanto tempo a última nota fica na tela, esmaecida, depois que o som acaba (ms). */
export const CONGELAR_MS = 1000;
/** Um salto desta grandeza (cents) em relação à mediana é suspeito de erro de oitava e só vale se persistir. */
export const SALTO_DE_OITAVA_CENTS = 1150; // perto da oitava (1200): um salto de 7ª (1000) é melodia, não erro de oitava
/** Quantas leituras seguidas confirmam um salto de oitava. */
export const CONFIRMAR_SALTO = 5;

export type Bruta = { freq: number; clareza: number; volume: number };

/** O volume (RMS) de uma janela de amostras. */
export function rms(amostras: ArrayLike<number>): number {
  let soma = 0;
  for (let i = 0; i < amostras.length; i++) soma += amostras[i]! * amostras[i]!;
  return amostras.length ? Math.sqrt(soma / amostras.length) : 0;
}

/** A leitura é boa o bastante para virar nota? */
export const leituraValida = (b: Bruta | null): b is Bruta =>
  !!b && Number.isFinite(b.freq) && b.freq >= FAIXA_MIN_HZ && b.freq <= FAIXA_MAX_HZ && b.clareza >= CLAREZA_MIN && b.volume >= VOLUME_MIN;

/** A nota (MIDI) e o nome da oitava de uma frequência, só para quem precisa da conta sem histerese (testes e depuração). */
export const notaDe = (freq: number, la: number = LA_PADRAO) => notaMaisProxima(freq, la);

/** A mediana das frequências das leituras recentes (nulo sem leituras). */
export const medianaDas = (recentes: readonly { f: number }[]): number | null => mediana(recentes.map((r) => r.f));
