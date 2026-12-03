// A análise PURA do laço do diagnóstico (fase 2, I-58): do que o teste colheu (o pico da saída do app e o arquivo gravado, já decodificado) até o veredito do laço e as medidas. Sem microfone,
// sem DOM: testada com sinais sintéticos. Duas medidas em sequência, para separar "não gravou direito" (Goertzel sobre o arquivo, como na fase 1) de "gravou, mas o detector do Afinador não reconhece".

import { PICO_DO_APP_MIN_DBFS, PISO_ALTO_DBFS, medirPiso, medirTom, percentil, picoDbfs, rmsDbfs, silencioDigital } from "./diagnosticoSom";
import { lerNoDetector } from "./diagnosticoLacoDetector";
import { GRAVADO_MINIMO_S, GRAVADO_MUDO_PICO_DBFS, LACO_HZ, type MedidasDoLaco, type ResultadoDoLaco } from "./diagnosticoLacoTipos";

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

/**
 * O veredito do laço, na ordem do caminho: não tocou (pico baixo no fim do grafo do app) → não gravou (sem arquivo ou curto demais) → gravou mudo → ambiente barulhento demais (inconclusivo) → gravou
 * sem a nota (Goertzel em `LACO_HZ` não passa contra o piso do próprio arquivo) → o detector do Afinador não acusa o Lá5 dentro da tolerância → ok.
 */
export function analisarLaco(c: Colhido): AnaliseDoLaco {
  const antes = quebrouAntes(c);
  if (antes) return { resultado: antes };
  const { quietos, comSom } = separar(quadrosDe(c.amostras));
  const piso = medirPiso(quietos, c.taxa, [LACO_HZ]);
  if (piso.rmsDb > PISO_ALTO_DBFS) return { resultado: "inconclusivo" };
  const tom = medirTom(comSom, c.taxa, LACO_HZ, piso);
  const medidas: MedidasDoLaco = { nivelDb: tom.nivelDb, snrDb: tom.snrDb ?? undefined, rmsDb: percentil(comSom.map(rmsDbfs), 0.5) };
  if (tom.resultado !== "detectado") return { resultado: "gravou_sem_nota", ...medidas };
  const { ok, ...leitura } = lerNoDetector(c.amostras, c.taxa);
  return { resultado: ok ? "ok" : "detector_nao_reconheceu", ...medidas, ...leitura };
}
