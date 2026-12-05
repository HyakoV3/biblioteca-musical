// Tipos e constantes do laço do diagnóstico de som (fase 2, I-58): tocar uma nota, GRAVAR pelo caminho do Gravador, conferir o arquivo e passar a captação pelo detector do Afinador.
// Os limiares são VALORES INICIAIS (estimados, não medidos): ficam em constantes nomeadas para serem calibrados num aparelho real, como os da fase 1.

import { frequenciaDe } from "./afinador";

/** Os pontos da faixa que o laço confere. */
export type FaixaDaNota = "grave" | "medio" | "agudo" | "muito_agudo";
export type NotaAlvo = { midi: number; hz: number; faixa: FaixaDaNota; essencial: boolean };

/**
 * As notas do laço, todas Lá (as oitavas 3 a 6): 220, 440, 880 e 1760 Hz. Escolha: cobrem do baixo ao soprano do hinário e ficam dentro dos 30 a 2100 Hz do detector (`detector.ts`); são exatas
 * (0 cents) e nenhuma cai num múltiplo de 50 ou 60 Hz (o zumbido da rede). A caixinha de um celular barato rende pouco abaixo de ~800 Hz (por isso os bipes da fase 1 são de 1 kHz para cima): o
 * Lá3 e Lá4 são só INFORMATIVOS (`essencial: false`) e falhar neles não reprova o laço, vira "ok_sem_grave": no Redmi 12C (rc32) a caixinha entregou o Lá4 14 dB mais fraco que o Lá5 e o Lá3 33 dB mais fraco, e o detector não os reconheceu
 * (corte de volume do Afinador). Isso é o limite da caixinha, e não defeito do detector. Só o Lá5 e o Lá6 reprovam, como o Lá5 sozinho reprovava.
 */
export const LACO_NOTAS: readonly NotaAlvo[] = [
  { midi: 57, hz: frequenciaDe(57), faixa: "grave", essencial: false },
  { midi: 69, hz: frequenciaDe(69), faixa: "medio", essencial: false },
  { midi: 81, hz: frequenciaDe(81), faixa: "agudo", essencial: true },
  { midi: 93, hz: frequenciaDe(93), faixa: "muito_agudo", essencial: true },
];
/** O Lá5, a nota de referência das medidas que o relatório já trazia no nível de cima (nível, SNR, leituras...). */
export const LACO_MIDI = 81;
export const LACO_HZ = frequenciaDe(LACO_MIDI);

/** O que se espera do tempo: silêncio gravado antes (dá o piso do ambiente), a duração de cada nota, o intervalo entre elas e a cauda depois da última (ms). */
export const LACO_ANTES_MS = 600;
export const LACO_NOTA_MS = 1500;
export const LACO_ENTRE_MS = 400;
export const LACO_DEPOIS_MS = 400;
/** Folga (ms) com que o app agenda a 1ª nota depois do silêncio inicial (`currentTime + 0.05`); entra na conta de quando cada nota começa na gravação. */
export const LACO_PARTIDA_MS = 50;
/** Da nota de índice `i` em diante: quando ela começa (ms desde o começo do arquivo, sem a latência de partida do gravador nem a de saída de áudio, que a margem absorve). */
export const inicioDaNotaMs = (i: number): number => LACO_ANTES_MS + LACO_PARTIDA_MS + i * (LACO_NOTA_MS + LACO_ENTRE_MS);
/** Quanto se tira do começo e do fim de cada nota na análise (ms): o som ainda sobe, e a partida do gravador e o atraso do codec deslocam a nota um pouco. */
export const LACO_MARGEM_MS = 300;
/** Quanto dura a execução toda (ms): do silêncio inicial à cauda depois da última nota. */
export const LACO_TOTAL_MS = inicioDaNotaMs(LACO_NOTAS.length - 1) + LACO_NOTA_MS + LACO_DEPOIS_MS;
/** Gravação mais curta que isto (s) não vale: o gravador entregou um arquivo truncado (sem o trecho analisado da última nota). */
export const GRAVADO_MINIMO_S = (inicioDaNotaMs(LACO_NOTAS.length - 1) + LACO_NOTA_MS - LACO_MARGEM_MS) / 1000;
/** Pico (dBFS) do arquivo abaixo do qual a gravação é tida como muda (um microfone de verdade tem pico de ruído acima disto, mesmo numa sala quieta). */
export const GRAVADO_MUDO_PICO_DBFS = -85;

/** Quantos cents a nota que o detector acusa pode se afastar do Lá5 (o Afinador dá "afinado" em ±5; a caixinha e o relógio do aparelho justificam mais folga). */
export const TOLERANCIA_CENTS = 30;
/** O detector precisa acusar a nota certa em pelo menos esta quantidade de leituras e nesta fração das leituras que ele deu. */
export const LEITURAS_CORRETAS_MIN = 3;
export const FRACAO_CORRETA_MIN = 0.6;
/** De quanto em quanto se lê uma janela do arquivo (ms), como o Afinador ao vivo (`PASSO_MS` de `escutaAudio.ts`). */
export const PASSO_DA_LEITURA_MS = 50;

export type ResultadoDoLaco = "ok" | "ok_sem_grave" | "nao_tocou" | "nao_gravou" | "gravou_mudo" | "gravou_sem_nota" | "detector_nao_reconheceu" | "inconclusivo" | "pulado" | "erro";

/** O que se viu de uma nota: se estava no arquivo e se o detector a reconheceu. */
/** "nota_fraca": só nas notas informativas; a nota está no arquivo, mas abaixo do volume mínimo do detector (a caixinha a reproduz fraca), então o detector não tinha como reconhecê-la. */
export type ResultadoDaNota = "ok" | "sem_nota" | "detector_nao_reconheceu" | "nota_fraca";
/** Folga (dB) acima do corte de volume do detector até a qual uma nota informativa que ele não reconheceu conta como "fraca" (o nível do arquivo e o RMS do detector não são a mesma medida). */
export const NOTA_FRACA_MARGEM_DB = 3;
export type NotaDoLaco = { midi: number; resultado: ResultadoDaNota; nivelDb?: number; snrDb?: number; leituras?: number; corretas?: number; midiDetectado?: number | null; centsMediana?: number | null };

/** As medidas do laço (todas opcionais: dependem de até onde o laço chegou). As do nível de cima são as do Lá5. */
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
  /** Uma entrada por nota do laço, na ordem de `LACO_NOTAS`. */
  notas?: NotaDoLaco[];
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
