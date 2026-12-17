// A rodada do diagnóstico de som: a entrada do relatório antes de qualquer medida, o veredito com o que há até agora e o fechamento de tudo que se abriu.

import { veredito } from "./diagnosticoSom";
import type { EntradaDoRelatorio } from "./diagnosticoRelatorio";
import type { Controle, Deps, Execucao } from "./diagnosticoSomTipos";

const contextoVazio = (d: Deps): EntradaDoRelatorio["contexto"] => ({ modo: d.modo(), rota: d.rota(), nivel: d.nivel(), estado: "desconhecido", sampleRate: null, taxaPedidaHz: null, baseLatencyMs: null, outputLatencyMs: null, razaoRelogio: null, picoDoAppDb: null });

const micVazio = (): EntradaDoRelatorio["mic"] => ({ estado: "pulado", permissao: null, muted: null, readyState: null, echoCancellation: null, noiseSuppression: null, autoGainControl: null, sampleRate: null, pisoRmsDb: null });

const puladaPor = (motivo: "tons" | "fone") => ({ resultado: "pulado" as const, motivo });

/** A entrada do relatório antes de qualquer medida: tudo "pulado" ou nulo, para cada etapa preencher o que mediu. */
export function novaExecucao(d: Deps, c: Controle): Execucao {
  const entrada: EntradaDoRelatorio = {
    quando: new Date().toISOString(),
    app: d.app,
    userAgent: d.userAgent,
    contexto: contextoVazio(d),
    ouviu: null,
    mic: micVazio(),
    tons: [],
    acustico: "pulado",
    musica: puladaPor("tons"),
    laco: puladaPor("tons"),
    veredito: "inconclusivo",
    nativo: d.nativo(),
    memoria: null,
  };
  return { d, c, entrada, abertos: [], relogioOk: null, picoDoApp: null, mic: "pulado", eco: null, amostrarMemoria: () => undefined, memoriaInicial: null };
}

/** Fecha tudo que se abriu (contextos, faixas do microfone, player), sem deixar um erro de um impedir o fechamento dos outros. */
export function fecharTudo(x: Execucao) {
  x.abertos.splice(0).forEach(fecharSemErro);
}

function fecharSemErro(p: { fechar: () => void }): void {
  try {
    p.fechar();
  } catch {
    /* já fechado */
  }
}

/** Quando o microfone não entra (a saída é o fone: o som não volta para ele): as etapas que dependem dele ficam "puladas". */
export function pularPorFone(x: Execucao): void {
  x.entrada.acustico = "pulado";
  x.entrada.musica = puladaPor("fone");
  x.entrada.laco = puladaPor("fone");
}

/** Fecha a entrada do relatório com o estado do microfone e o veredito do que há até agora. */
export function concluir(x: Execucao): EntradaDoRelatorio {
  x.entrada.mic.estado = x.mic;
  x.entrada.veredito = vereditoDe(x);
  return x.entrada;
}

/** O veredito com o que há até agora. */
export const vereditoDe = (x: Execucao) =>
  veredito({ estado: x.entrada.contexto.estado, relogioOk: x.relogioOk, picoDoApp: x.picoDoApp, ouviu: x.entrada.ouviu, acustico: x.entrada.acustico, mic: x.mic, ecoAplicado: x.eco, musica: x.entrada.musica?.resultado ?? null });
