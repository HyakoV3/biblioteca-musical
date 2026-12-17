// As dependências do navegador que o diagnóstico de som usa de verdade (o contexto de áudio, o microfone, o relógio, o player e o que o Android diz do áudio). Os testes injetam falsas no lugar.

import type { Captacao } from "./diagnosticoLacoTipos";
import type { Deps } from "./diagnosticoSomTeste";
import { Gravador } from "./gravador";
import { gravadorDoLaco } from "./diagnosticoSomGravadorDoLaco";
import { entrarEmGravacao } from "./sessaoDeAudio";
import { nivelAtual } from "./modoLeve";
import { criarContexto, lerModo, rotaAtual } from "./saidaAudio";
import { estadoDoAudio } from "./servico";
import { iniciarMonitorDeTrims, lerMemoria } from "./servicoMemoria";
import { Sintetizador } from "./sintetizador";

/** O microfone sem tratamento (sem eco, ruído nem ganho automático): o teste quer o som como chegou, em mono. */
const MICROFONE_CRU = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } };

/** Decodifica o arquivo no contexto do teste e devolve o primeiro canal. */
async function decodificarNoContexto(blob: Blob, ctx: AudioContext) {
  const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
  return { amostras: audio.getChannelData(0), taxa: audio.sampleRate };
}

/** A captação do laço de gravação (fase 2, I-58): o gravador do app, `decodeAudioData` no contexto do teste e a sessão de áudio do iOS. */
function captacaoDoApp(): Captacao {
  const sessao = { entrar: () => entrarEmGravacao() };
  return { gravador: gravadorDoLaco(new Gravador()), decodificar: decodificarNoContexto, sessao };
}

const versaoDoApp = () => ({ versao: __APP_VERSAO__, commit: __APP_COMMIT__ });

/** O contexto do teste do tom: o MESMO nível (e taxa) do hino, para o teste valer para o som que a pessoa ouve. */
const contextoDoHino = () => criarContexto({ nivel: nivelAtual() });

/** As dependências reais do executor (só podem ser criadas depois de um gesto da pessoa, por causa do `AudioContext`). */
export function depsDoApp(): Deps {
  return {
    criarContexto: contextoDoHino,
    contextoPadrao: () => new AudioContext(),
    criarPlayer: () => new Sintetizador(), // uma instância PRÓPRIA: o player global do hino não se toca (pararia um hino pausado)
    captacao: captacaoDoApp,
    pedirMicrofone: () => navigator.mediaDevices.getUserMedia(MICROFONE_CRU),
    agora: () => performance.now(),
    esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
    nativo: estadoDoAudio,
    memoria: lerMemoria,
    iniciarTrims: iniciarMonitorDeTrims,
    userAgent: navigator.userAgent,
    app: versaoDoApp(),
    modo: () => lerModo(rotaAtual()),
    rota: () => rotaAtual(),
    nivel: nivelAtual,
  };
}
