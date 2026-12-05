// A análise PURA do laço do diagnóstico (fase 2, I-58): do que o teste colheu (o pico da saída do app e o arquivo gravado, já decodificado) até o veredito do laço e as medidas. Sem microfone,
// sem DOM: testada com sinais sintéticos. Duas medidas em sequência, para separar "não gravou direito" (Goertzel sobre o arquivo, como na fase 1) de "gravou, mas o detector do Afinador não reconhece".

import { PICO_DO_APP_MIN_DBFS, PISO_ALTO_DBFS, medirPiso, medirTom, percentil, picoDbfs, rmsDbfs, silencioDigital } from "./diagnosticoSom";
import { VOLUME_MIN } from "./detector";
import { lerNoDetector } from "./diagnosticoLacoDetector";
import { GRAVADO_MINIMO_S, GRAVADO_MUDO_PICO_DBFS, LACO_MARGEM_MS, LACO_MIDI, LACO_NOTAS, LACO_NOTA_MS, NOTA_FRACA_MARGEM_DB, inicioDaNotaMs, type MedidasDoLaco, type NotaDoLaco, type ResultadoDoLaco } from "./diagnosticoLacoTipos";

/** O tamanho do quadro da medida (amostras), igual ao bloco do resto do diagnóstico. */
export const QUADRO = 4096;

/** O que o laço colheu: o pico (dBFS) no fim do grafo do app enquanto a nota tocava, o tamanho do arquivo (bytes) e o áudio decodificado dele. */
export type Colhido = { picoDoAppDb: number; bytes: number; amostras: Float32Array; taxa: number };

export type AnaliseDoLaco = { resultado: ResultadoDoLaco } & MedidasDoLaco;

/** Os quadros inteiros (sem sobreposição) do áudio. */
const quadrosDe = (a: Float32Array): Float32Array[] => Array.from({ length: Math.floor(a.length / QUADRO) }, (_, i) => a.subarray(i * QUADRO, (i + 1) * QUADRO));

/** Os quadros mais quietos (um quarto, ao menos 2) dão o piso do ambiente gravado; o resto é onde a nota deve estar. Ordena pelo RMS. */
function separar(quadros: Float32Array[]): { quietos: Float32Array[]; comSom: Float32Array[] } {
  const ordem = [...quadros].sort((a, b) => rmsDbfs(a) - rmsDbfs(b));
  const n = Math.max(2, Math.floor(ordem.length / 4));
  return { quietos: ordem.slice(0, n), comSom: ordem.slice(n) };
}

/** O arquivo só tem silêncio (zeros, 1 LSB ou pico abaixo do ruído de um microfone de verdade)? */
function gravacaoMuda(a: Float32Array): boolean {
  return silencioDigital(a) !== "nao" || picoDbfs(a) < GRAVADO_MUDO_PICO_DBFS;
}

/** Os passos que não dependem de medir a nota: não tocou, não gravou, gravou mudo. Nulo se nenhum deles quebrou. */
function quebrouAntes(c: Colhido): ResultadoDoLaco | null {
  if (c.picoDoAppDb < PICO_DO_APP_MIN_DBFS) return "nao_tocou";
  if (c.bytes <= 0 || c.amostras.length < GRAVADO_MINIMO_S * c.taxa) return "nao_gravou";
  return gravacaoMuda(c.amostras) ? "gravou_mudo" : null;
}

/** O pedaço do arquivo onde a nota de índice `i` deve estar, sem as margens (ms): o que o app toca num horário conhecido, a partir do começo da gravação. */
function trechoDaNota(a: Float32Array, taxa: number, i: number): Float32Array {
  const ms = (v: number) => Math.min(a.length, Math.max(0, Math.round((v * taxa) / 1000)));
  return a.subarray(ms(inicioDaNotaMs(i) + LACO_MARGEM_MS), ms(inicioDaNotaMs(i) + LACO_NOTA_MS - LACO_MARGEM_MS));
}

/** O que se viu de uma nota: o Goertzel dela contra o piso (está no arquivo?) e, estando, o detector do Afinador sobre o trecho dela (reconhece?). */
function analisarNota(c: Colhido, piso: ReturnType<typeof medirPiso>, i: number): NotaDoLaco {
  const alvo = LACO_NOTAS[i]!;
  const trecho = trechoDaNota(c.amostras, c.taxa, i);
  const tom = medirTom(quadrosDe(trecho), c.taxa, alvo.hz, piso);
  const medidas = { midi: alvo.midi, nivelDb: tom.nivelDb, snrDb: tom.snrDb ?? undefined };
  if (tom.resultado !== "detectado") return { ...medidas, resultado: "sem_nota" };
  const { ok, ...leitura } = lerNoDetector(trecho, c.taxa, alvo.midi);
  if (ok) return { ...medidas, ...leitura, resultado: "ok" };
  return { ...medidas, ...leitura, resultado: !alvo.essencial && notaFraca(trecho) ? "nota_fraca" : "detector_nao_reconheceu" };
}

/** O trecho está abaixo do corte de volume do detector (`VOLUME_MIN`, em RMS), com uma folga? Aí ele não tinha como reconhecer a nota: é a caixinha que a entrega fraca. */
const notaFraca = (trecho: Float32Array): boolean => percentil(quadrosDe(trecho).map(rmsDbfs), 0.5) < 20 * Math.log10(VOLUME_MIN) + NOTA_FRACA_MARGEM_DB;

/** O veredito do laço a partir das notas: as essenciais decidem (sem a nota no arquivo → gravou sem nota; com ela, mas sem o detector → não reconheceu); só as informativas (Lá3 e Lá4) falhando é "ok_sem_grave". */
function juntarNotas(notas: readonly NotaDoLaco[]): ResultadoDoLaco {
  const essenciais = notas.filter((_, i) => LACO_NOTAS[i]!.essencial);
  if (essenciais.some((n) => n.resultado === "sem_nota")) return "gravou_sem_nota";
  if (essenciais.some((n) => n.resultado === "detector_nao_reconheceu")) return "detector_nao_reconheceu";
  return notas.every((n) => n.resultado === "ok") ? "ok" : "ok_sem_grave";
}

/** O RMS (dBFS, mediana dos quadros) do trecho do Lá5, como era com uma nota só: não mistura os outros tons nem os intervalos. */
const rmsDoLa5 = (c: Colhido): number => percentil(quadrosDe(trechoDaNota(c.amostras, c.taxa, LACO_NOTAS.findIndex((n) => n.midi === LACO_MIDI))).map(rmsDbfs), 0.5);

/**
 * O veredito do laço, na ordem do caminho: não tocou (pico baixo no fim do grafo do app) → não gravou (sem arquivo ou curto demais) → gravou mudo → ambiente barulhento demais (inconclusivo) → por nota
 * (`juntarNotas`): gravou sem a nota (Goertzel não passa contra o piso do próprio arquivo) → o detector do Afinador não a reconhece dentro da tolerância → ok. As medidas do nível de cima são as do Lá5.
 */
export function analisarLaco(c: Colhido): AnaliseDoLaco {
  const antes = quebrouAntes(c);
  if (antes) return { resultado: antes };
  const { quietos } = separar(quadrosDe(c.amostras));
  const piso = medirPiso(quietos, c.taxa, LACO_NOTAS.map((n) => n.hz));
  if (piso.rmsDb > PISO_ALTO_DBFS) return { resultado: "inconclusivo" };
  const notas = LACO_NOTAS.map((_, i) => analisarNota(c, piso, i));
  const referencia = notas.find((n) => n.midi === LACO_MIDI);
  const { midi: _midi, resultado: _resultado, ...doLa5 } = referencia ?? { midi: LACO_MIDI, resultado: "sem_nota" as const };
  return { resultado: juntarNotas(notas), ...doLa5, rmsDb: rmsDoLa5(c), notas };
}
