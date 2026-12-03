// As dependências do navegador que o diagnóstico de som usa de verdade (o contexto de áudio, o microfone, o relógio, o player e o que o Android diz do áudio). Os testes injetam falsas no lugar.

import type { Captacao } from "./diagnosticoLacoTipos";
import type { Deps } from "./diagnosticoSomTeste";
import { Gravador } from "./gravador";
import { entrarEmGravacao } from "./sessaoDeAudio";
import { criarContexto, lerModo, rotaAtual } from "./saidaAudio";
import { estadoDoAudio } from "./servico";
import { Sintetizador } from "./sintetizador";

/** O microfone sem tratamento (sem eco, ruído nem ganho automático): o teste quer o som como chegou, em mono. */
const MICROFONE_CRU = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } };

/** A captação do laço de gravação (fase 2, I-58): o `Gravador` do app (o MESMO caminho do Gravador de verdade, sem filtro), `decodeAudioData` no contexto do teste e a sessão de áudio do iOS. */
function captacaoDoApp(): Captacao {
  const gravador = new Gravador();
  return {
    gravador: {
      iniciar: () => gravador.iniciar({ filtro: "desligado" }),
      parar: async () => {
        const g = await gravador.parar();
        if (g) URL.revokeObjectURL(g.url); // o laço usa só o `blob`: o endereço que o Gravador criou para tocar de volta não fica preso
        return g;
      },
      soltar: () => gravador.soltar(),
      get aoInterromper() {
        return gravador.aoInterromper;
      },
      set aoInterromper(f) {
        gravador.aoInterromper = f;
      },
    },
    decodificar: async (blob, ctx) => {
      const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
      return { amostras: audio.getChannelData(0), taxa: audio.sampleRate };
    },
    sessao: { entrar: () => entrarEmGravacao() },
  };
}

/** As dependências reais do executor (só podem ser criadas depois de um gesto da pessoa, por causa do `AudioContext`). */
export function depsDoApp(): Deps {
  return {
    criarContexto,
    contextoPadrao: () => new AudioContext(),
    criarPlayer: () => new Sintetizador(), // uma instância PRÓPRIA: o player global do hino não se toca (pararia um hino pausado)
    captacao: captacaoDoApp,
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
