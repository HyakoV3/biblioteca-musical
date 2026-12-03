// A lista branca do laço de gravação no relatório do diagnóstico (formato /3, fase 2, I-58): só números, rótulos de listas fechadas e textos curtos que casam com um padrão. Relatórios do formato /1 e /2
// não têm `laco`: lidos com null.

import type { LacoDoDiagnostico } from "./diagnosticoLacoTipos";
import { doConjunto, num, obj } from "./diagnosticoRelatorioCampos";

export const RESULTADOS_DO_LACO = ["ok", "nao_tocou", "nao_gravou", "gravou_mudo", "gravou_sem_nota", "detector_nao_reconheceu", "inconclusivo", "pulado", "erro"] as const;
const MOTIVOS = ["tons", "fone"] as const;
const ERROS = ["gravador", "decodificar", "contexto", "interrompido"] as const;
/** As sessões de áudio do iOS (`navigator.audioSession.type`). */
const SESSOES = ["auto", "playback", "transient", "transient-solo-ambient", "ambient", "play-and-record"] as const;
/** O nome curto do formato gravado ("webm (opus)", "mp4", "ogg (opus)"): só letras minúsculas, números e o codec entre parênteses. */
const FORMATO = /^[a-z0-9]{1,8}( \([a-z0-9.]{1,12}\))?$/;

const formato = (v: unknown): string | null => (typeof v === "string" && FORMATO.test(v) ? v : null);

/** Copia o laço campo a campo pela lista branca; sem resultado reconhecido, null. */
export function laco(bruto: unknown): LacoDoDiagnostico | null {
  const o = obj(bruto);
  const resultado = doConjunto(o.resultado, RESULTADOS_DO_LACO);
  if (!resultado) return null;
  return {
    resultado,
    motivo: doConjunto(o.motivo, MOTIVOS) ?? undefined,
    erro: doConjunto(o.erro, ERROS) ?? undefined,
    formato: formato(o.formato),
    sessaoAntes: doConjunto(o.sessaoAntes, SESSOES),
    segundos: num(o.segundos, 1) ?? undefined,
    bytes: num(o.bytes, 0) ?? undefined,
    nivelDb: num(o.nivelDb, 1) ?? undefined,
    snrDb: num(o.snrDb, 1) ?? undefined,
    rmsDb: num(o.rmsDb, 1) ?? undefined,
    leituras: num(o.leituras, 0) ?? undefined,
    corretas: num(o.corretas, 0) ?? undefined,
    midiDetectado: num(o.midiDetectado, 0),
    centsMediana: num(o.centsMediana, 1),
  };
}
