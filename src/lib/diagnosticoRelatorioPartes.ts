// As partes da lista branca do relatório do diagnóstico (contexto, microfone, aparelho, tons, nativo e música): cada uma copia campo a campo, só números, booleanos e rótulos de listas fechadas.
// A montagem do relatório inteiro fica em `diagnosticoRelatorio.ts`.
import { NIVEIS_IDS } from "./modoLeve";
import { ACUSTICOS, ESTADOS, MICS, MUSICAS, NOTAS_DA_MUSICA, RESULTADOS, SAIDAS, bool, contagem, doConjunto, faixaGb, mb, num, obj, rotulo, type Cru } from "./diagnosticoRelatorioCampos";

export const contexto = (c: Cru) => ({
  modo: rotulo(c.modo),
  rota: rotulo(c.rota),
  nivel: doConjunto(c.nivel, NIVEIS_IDS),
  estado: doConjunto(c.estado, ESTADOS) ?? "desconhecido",
  sampleRate: num(c.sampleRate, 0),
  taxaPedidaHz: num(c.taxaPedidaHz, 0),
  baseLatencyMs: num(c.baseLatencyMs, 1),
  outputLatencyMs: num(c.outputLatencyMs, 1),
  razaoRelogio: num(c.razaoRelogio, 3),
  picoDoAppDb: num(c.picoDoAppDb, 1),
  repeticaoPadrao: doConjunto(c.repeticaoPadrao, ACUSTICOS),
});

export const microfone = (m: Cru) => ({
  estado: doConjunto(m.estado, MICS) ?? "sem_dados",
  permissao: rotulo(m.permissao),
  muted: bool(m.muted),
  readyState: rotulo(m.readyState),
  echoCancellation: bool(m.echoCancellation),
  noiseSuppression: bool(m.noiseSuppression),
  autoGainControl: bool(m.autoGainControl),
  sampleRate: num(m.sampleRate, 0),
  pisoRmsDb: num(m.pisoRmsDb, 1),
});

export const appDe = (a: Cru) => ({ versao: rotulo(a.versao), commit: rotulo(a.commit) });

export const tom = (t: unknown) => {
  const o = obj(t);
  return { hz: num(o.hz, 0), nivelDb: num(o.nivelDb, 1), snrDb: num(o.snrDb, 1), resultado: doConjunto(o.resultado, RESULTADOS) ?? "nao" };
};

export const nativo = (n: Cru) => ({
  volumeMidia: num(n.volumeMidia, 0),
  volumeMaximo: num(n.volumeMaximo, 0),
  mudo: bool(n.mudo),
  modo: num(n.modo, 0),
  tocandoMidia: bool(n.tocandoMidia),
  saidas: (Array.isArray(n.saidas) ? n.saidas : []).map((s) => doConjunto(s, SAIDAS)).filter((s): s is (typeof SAIDAS)[number] => s !== null).slice(0, 4),
});

const notaDaMusica = (t: unknown) => {
  const n = obj(t);
  return { midi: num(n.midi, 0), nivelDb: num(n.nivelDb, 1), snrDb: num(n.snrDb, 1), resultado: doConjunto(n.resultado, NOTAS_DA_MUSICA) ?? "nao" };
};

const ID_DO_INSTRUMENTO = /^[a-z0-9_]{1,32}$/i; // o id do instrumento tem sublinhado ("orgao_principal"), que `rotulo` não aceita

export function musica(bruto: unknown) {
  const resultado = doConjunto(obj(bruto).resultado, MUSICAS);
  if (!resultado) return null;
  const o = obj(bruto);
  return {
    resultado,
    motivo: doConjunto(o.motivo, ["tons", "fone"] as const),
    erro: doConjunto(o.erro, ["contexto", "interrompido"] as const),
    origem: doConjunto(o.origem, ["sintetizado", "gravado"] as const),
    instrumento: typeof o.instrumento === "string" && ID_DO_INSTRUMENTO.test(o.instrumento) ? o.instrumento : null,
    transposicao: num(o.transposicao, 0),
    andamento: num(o.andamento, 0),
    detectadas: num(o.detectadas, 0),
    validas: num(o.validas, 0),
    notas: (Array.isArray(o.notas) ? o.notas : []).slice(0, 8).map(notaDaMusica),
  };
}

/** A memória durante a etapa da música (LEVE-13): RAM total só em faixa, MB arredondados (a queda da RAM livre também), flags e a contagem de trims; `null` se não é um objeto (relatório antigo). */
export function memoria(bruto: unknown) {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return null;
  const m = obj(bruto);
  return {
    ramTotalGb: faixaGb(m.ramTotalGb),
    livreMinMb: mb(m.livreMinMb),
    appMb: mb(m.appMb),
    quedaLivreMb: mb(m.quedaLivreMb),
    heapMb: mb(m.heapMb),
    pocaMemoria: bool(m.pocaMemoria),
    baixaRam: bool(m.baixaRam),
    trims: contagem(m.trims),
    amostras: contagem(m.amostras),
  };
}
