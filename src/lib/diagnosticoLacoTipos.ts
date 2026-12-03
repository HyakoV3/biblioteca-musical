// Tipos e constantes do laço do diagnóstico de som (fase 2, I-58): tocar uma nota, GRAVAR pelo caminho do Gravador, conferir o arquivo e passar a captação pelo detector do Afinador.
// Os limiares são VALORES INICIAIS (estimados, não medidos): ficam em constantes nomeadas para serem calibrados num aparelho real, como os da fase 1.

import { frequenciaDe } from "./afinador";

/**
 * A nota do laço: Lá5 (880 Hz, MIDI 81). Escolha: a caixinha de um celular barato rende pouco abaixo de ~800 Hz (por isso os bipes da fase 1 são de 1 kHz para cima) e o detector
 * (`detector.ts`) vai de 30 a 2100 Hz, então o Lá5 serve às duas coisas; é exato em 440 Hz (0 cents), fica na oitava 5 do Afinador (2 a 6) e longe dos harmônicos de 60 Hz da rede (900 Hz não).
 */
export const LACO_MIDI = 81;
export const LACO_HZ = frequenciaDe(LACO_MIDI);

/** O que se espera do tempo: silêncio gravado antes da nota (dá o piso do ambiente), a duração da nota e a cauda depois dela (ms). */
export const LACO_ANTES_MS = 600;
export const LACO_NOTA_MS = 1500;
export const LACO_DEPOIS_MS = 400;
/** Gravação mais curta que isto (s) não vale: o gravador entregou um arquivo truncado. */
export const GRAVADO_MINIMO_S = 1;
/** Pico (dBFS) do arquivo abaixo do qual a gravação é tida como muda (um microfone de verdade tem pico de ruído acima disto, mesmo numa sala quieta). */
export const GRAVADO_MUDO_PICO_DBFS = -85;

/** Quantos cents a nota que o detector acusa pode se afastar do Lá5 (o Afinador dá "afinado" em ±5; a caixinha e o relógio do aparelho justificam mais folga). */
export const TOLERANCIA_CENTS = 30;
/** O detector precisa acusar a nota certa em pelo menos esta quantidade de leituras e nesta fração das leituras que ele deu. */
export const LEITURAS_CORRETAS_MIN = 3;
export const FRACAO_CORRETA_MIN = 0.6;
/** De quanto em quanto se lê uma janela do arquivo (ms), como o Afinador ao vivo (`PASSO_MS` de `escutaAudio.ts`). */
export const PASSO_DA_LEITURA_MS = 50;

export type ResultadoDoLaco = "ok" | "nao_tocou" | "nao_gravou" | "gravou_mudo" | "gravou_sem_nota" | "detector_nao_reconheceu" | "inconclusivo" | "pulado" | "erro";

/** As medidas do laço (todas opcionais: dependem de até onde o laço chegou). */
export type MedidasDoLaco = {
  /** Nível (dBFS) da nota na gravação, mediana dos quadros com som; e a SNR sobre o piso do ambiente gravado. */
  nivelDb?: number;
  snrDb?: number;
  /** RMS (dBFS) dos quadros com som: o detector só lê acima de `VOLUME_MIN` (-40 dBFS). */
  rmsDb?: number;
  /** Quantas leituras o detector deu (nota viva), quantas acusaram a nota certa, a nota mais acusada (MIDI) e a mediana dos cents dela em relação ao Lá5. */
  leituras?: number;
  corretas?: number;
  midiDetectado?: number | null;
  centsMediana?: number | null;
};

/** O laço no relatório. `motivo`: por que foi pulado; `erro`: por que não se pôde avaliar. */
export type LacoDoDiagnostico = MedidasDoLaco & {
  resultado: ResultadoDoLaco;
  motivo?: "tons" | "fone";
  erro?: "gravador" | "decodificar" | "contexto" | "interrompido";
  /** O formato que o aparelho gravou (ex.: "webm (opus)"), o que `gravadorTexto.ts` escolheu por `isTypeSupported`. */
  formato?: string | null;
  /** A sessão de áudio do iOS antes do teste (null: o aparelho não tem `navigator.audioSession`). */
  sessaoAntes?: string | null;
  segundos?: number;
  bytes?: number;
};

/** O gravador do Gravador (`gravador.ts`), no que o laço usa; a classe `Gravador` o cumpre como está, e os testes injetam um falso. */
export type GravadorDoLaco = {
  iniciar: () => Promise<unknown>;
  parar: () => Promise<{ blob: Blob; tipo: string; bytes: number; segundos: number } | null>;
  soltar: () => void;
  aoInterromper: (() => void) | null;
};

/** O que o laço usa do navegador, fora o contexto de áudio: o gravador, a decodificação do arquivo e a sessão de áudio do iOS. */
export type Captacao = {
  gravador: GravadorDoLaco;
  decodificar: (blob: Blob, ctx: AudioContext) => Promise<{ amostras: Float32Array; taxa: number }>;
  /** Põe a sessão de áudio em "play-and-record" (iOS) e devolve o tipo de antes (null sem a API) e o que a restaura (idempotente). */
  sessao: { entrar: () => { antes: string | null; restaurar: () => void } };
};
