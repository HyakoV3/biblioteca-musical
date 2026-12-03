// A rodada do diagnóstico de som: a entrada do relatório antes de qualquer medida, o veredito com o que há até agora e o fechamento de tudo que se abriu.

import { veredito } from "./diagnosticoSom";
import type { EntradaDoRelatorio } from "./diagnosticoRelatorio";
import type { Controle, Deps, Execucao } from "./diagnosticoSomTipos";

/** A entrada do relatório antes de qualquer medida: tudo "pulado" ou nulo, para cada etapa preencher o que mediu. */
export function novaExecucao(d: Deps, c: Controle): Execucao {
  const entrada: EntradaDoRelatorio = {
    quando: new Date().toISOString(),
    app: d.app,
    userAgent: d.userAgent,
    contexto: { modo: d.modo(), rota: d.rota(), estado: "desconhecido", sampleRate: null, baseLatencyMs: null, outputLatencyMs: null, razaoRelogio: null, picoDoAppDb: null },
    ouviu: null,
    mic: { estado: "pulado", permissao: null, muted: null, readyState: null, echoCancellation: null, noiseSuppression: null, autoGainControl: null, sampleRate: null, pisoRmsDb: null },
    tons: [],
    acustico: "pulado",
    musica: { resultado: "pulado", motivo: "tons" },
    laco: { resultado: "pulado", motivo: "tons" },
    veredito: "inconclusivo",
    nativo: d.nativo(),
  };
  return { d, c, entrada, abertos: [], relogioOk: null, picoDoApp: null, mic: "pulado", eco: null };
}

/** Fecha tudo que se abriu (contextos, faixas do microfone, player), sem deixar um erro de um impedir o fechamento dos outros. */
export function fecharTudo(x: Execucao) {
  for (const p of x.abertos.splice(0)) {
    try {
      p.fechar();
    } catch {
      /* já fechado */
    }
  }
}

/** O veredito com o que há até agora. */
export const vereditoDe = (x: Execucao) =>
  veredito({ estado: x.entrada.contexto.estado, relogioOk: x.relogioOk, picoDoApp: x.picoDoApp, ouviu: x.entrada.ouviu, acustico: x.entrada.acustico, mic: x.mic, ecoAplicado: x.eco, musica: x.entrada.musica?.resultado ?? null });
