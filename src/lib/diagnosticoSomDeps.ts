// As dependências do navegador que o diagnóstico de som usa de verdade (o contexto de áudio, o microfone, o relógio, o player e o que o Android diz do áudio). Os testes injetam falsas no lugar.

import type { Deps } from "./diagnosticoSomTeste";
import { criarContexto, lerModo, rotaAtual } from "./saidaAudio";
import { estadoDoAudio } from "./servico";
import { Sintetizador } from "./sintetizador";

/** O microfone sem tratamento (sem eco, ruído nem ganho automático): o teste quer o som como chegou, em mono. */
const MICROFONE_CRU = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } };

/** As dependências reais do executor (só podem ser criadas depois de um gesto da pessoa, por causa do `AudioContext`). */
export function depsDoApp(): Deps {
  return {
    criarContexto,
    contextoPadrao: () => new AudioContext(),
    criarPlayer: () => new Sintetizador(), // uma instância PRÓPRIA: o player global do hino não se toca (pararia um hino pausado)
    pedirMicrofone: () => navigator.mediaDevices.getUserMedia(MICROFONE_CRU),
    agora: () => performance.now(),
    esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
    nativo: estadoDoAudio,
    userAgent: navigator.userAgent,
    app: { versao: __APP_VERSAO__, commit: __APP_COMMIT__ },
    modo: () => lerModo(rotaAtual()),
    rota: () => rotaAtual(),
  };
}
