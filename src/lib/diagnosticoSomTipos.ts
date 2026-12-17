// Tipos, constantes e a checagem de cancelamento do executor do diagnóstico de som (`diagnosticoSomTeste.ts`). Ficam à parte para as etapas (contexto, fase dos tons, música, microfone) não
// dependerem do orquestrador.

import type { Opcoes, Voz } from "./agendamento";
import type { EntradaDoRelatorio, EstadoNativo } from "./diagnosticoRelatorio";
import type { Captacao } from "./diagnosticoLacoTipos";
import type { EstadoDoMic, Ouviu } from "./diagnosticoSom";
import type { LeituraDeMemoria } from "./diagnosticoMemoria";
import type { Nivel } from "./modoLeve";
import type { MonitorDeTrims } from "./servicoMemoria";

/** Quanto o `resume()` pode demorar (ms) e quanto se observa o relógio do contexto (ms). */
export const PRAZO_RESUME_MS = 1500;
export const OBSERVAR_RELOGIO_MS = 1000; // 1 s: dilui o início instável do relógio (a razão sobe com a janela)
/** Depois do `resume()` o `currentTime` fica em 0 por um tempo (a saída de áudio do aparelho leva uns 100 a 300 ms para ligar): espera-se ele PARTIR antes de medir, senão esse atraso vira "relógio parado". */
export const PARTIDA_DO_RELOGIO_MS = 1500;
export const PASSO_DA_PARTIDA_MS = 50;
/** Cada tom: duração (ms), rampa de entrada/saída (ms), amplitude (0,5 = -6 dBFS) e quanto do começo se ignora (ms) enquanto o som ainda sobe. */
export const TOM_MS = 500;
export const RAMPA_MS = 10;
export const AMPLITUDE = 0.5;
export const IGNORAR_INICIO_MS = 150;
/** O silêncio medido antes dos tons (ms) e de quanto em quanto se lê o microfone (ms). */
export const SILENCIO_MS = 1000;
export const LEITURA_MS = 60;
/** Tamanho do bloco lido do microfone (amostras): 4096 = ~85 ms a 48 kHz. */
export const BLOCO = 4096;

/** A música para de andar (o `audivel()` do player parado) por mais que isto (ms): o teste desiste, sem inventar um resultado. */
export const MUSICA_PARADA_MS = 300;
/** Quanto o `audivel()` pode demorar a sair de 0 depois do `tocar` (partida da saída de áudio), em ms. */
export const MUSICA_PARTIDA_MS = 1500;
/** Folga (ms) sobre a duração do trecho antes de desistir por tempo, caso o relógio do player ande mais devagar que o real. */
export const MUSICA_FOLGA_MS = 4000;

export type Passo = "preparando" | "bipe" | "pergunta" | "silencio" | "tons" | "musica" | "laco_gravando" | "laco_conferindo" | "repetindo" | "pronto";

/** O que a etapa da música usa do sintetizador: uma instância PRÓPRIA (nunca o player global do hino, para não parar um hino pausado nem ligar a notificação de mídia). */
export type PlayerDoDiagnostico = {
  tocar: (vozes: Voz[], opcoes: Opcoes) => Promise<number>;
  /** O tempo OUVIDO (s), descontada a latência de saída: a mesma régua do karaokê. */
  audivel: () => number;
  parar: () => void;
  /** Para e fecha o contexto de áudio do player. */
  fechar: () => void;
  origens: () => ("sintetizado" | "gravado")[];
};

export type Deps = {
  /** O contexto do teste do tom: no app, o do hino, no nível de qualidade do som de agora (`nivel`). */
  criarContexto: () => AudioContext;
  /** O nível de qualidade do som com que `criarContexto` cria o contexto (vai ao relatório). */
  nivel: () => Nivel;
  /** O contexto SEM opções (o padrão do navegador): se o tom falha no modo escolhido, repete-se com ele para achar a causa. */
  contextoPadrao: () => AudioContext;
  pedirMicrofone: () => Promise<MediaStream>;
  /** O gravador do Gravador, a decodificação do arquivo e a sessão de áudio do iOS, para o laço de gravação (fase 2, I-58). Uma captação NOVA por chamada. */
  captacao: () => Captacao;
  /** Cria o player da etapa da música (no app, `new Sintetizador()`); injetável para testar com um player falso. */
  criarPlayer: () => PlayerDoDiagnostico;
  /** Relógio real em ms (performance.now). */
  agora: () => number;
  esperar: (ms: number) => Promise<void>;
  nativo: () => EstadoNativo | null;
  /** Uma leitura da memória (LEVE-13): a etapa da música lê no começo, no meio e no fim. */
  memoria: () => LeituraDeMemoria | null;
  /** Liga a contagem dos avisos de pressão de memória; quem liga chama `parar` no fim. */
  iniciarTrims: () => MonitorDeTrims;
  userAgent: string;
  app: { versao: string; commit: string };
  /** O modo e a rota que o app usa agora (para o relatório e para decidir a repetição). */
  modo: () => string | null;
  rota: () => string | null;
  /** O `AudioContext` precisa ser criado depois de um gesto da pessoa: quem chama garante (o botão "Rodar teste"). */
};

export type Controle = {
  aoPasso: (p: Passo) => void;
  /** Mostra "Ouviu o bipe?" e espera a resposta. `null` = a pessoa cancelou. */
  perguntarOuviu: () => Promise<Ouviu>;
  /** Verdadeiro se a pessoa cancelou ou o app foi para o fundo: o teste para na próxima checagem. */
  cancelado: () => boolean;
};

export class Cancelado extends Error {}
export const checar = (c: Controle) => {
  if (c.cancelado()) throw new Cancelado();
};

/** Algo que se abriu e que o `finally` do teste precisa fechar (contexto, faixas do microfone, player). */
export type Peca = { fechar: () => void };

/** A rodada do teste: as dependências e o controle, a entrada do relatório que se preenche por etapas, o que o veredito pede além dela, e as peças abertas. */
export type Execucao = {
  d: Deps;
  c: Controle;
  entrada: EntradaDoRelatorio;
  abertos: Peca[];
  relogioOk: boolean | null;
  picoDoApp: number | null;
  mic: EstadoDoMic;
  eco: boolean | null;
  /** Lê a memória e guarda a amostra (a etapa da música a chama no meio do trecho); não faz nada fora dela. */
  amostrarMemoria: () => void;
  /** A leitura da memória no começo do teste (linha de base da queda da RAM livre); `null` se não deu para ler. */
  memoriaInicial: LeituraDeMemoria | null;
};
