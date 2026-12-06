// As duas decisões puras do laço do diagnóstico: o arquivo mudo e o veredito a partir das notas. Separado de `diagnosticoLacoAnalise.ts`.
import { picoDbfs, silencioDigital } from "./diagnosticoSom";
import { GRAVADO_MUDO_PICO_DBFS, LACO_NOTAS, type NotaDoLaco, type ResultadoDoLaco } from "./diagnosticoLacoTipos";

/** O arquivo só tem silêncio (zeros, 1 LSB ou pico abaixo do ruído de um microfone de verdade)? */
export function gravacaoMuda(a: Float32Array): boolean {
  return silencioDigital(a) !== "nao" || picoDbfs(a) < GRAVADO_MUDO_PICO_DBFS;
}

/** O veredito do laço a partir das notas: as essenciais decidem (sem a nota no arquivo → gravou sem nota; com ela, mas sem o detector → não reconheceu); só as informativas (Lá3 e Lá4) falhando é "ok_sem_grave". */
export function juntarNotas(notas: readonly NotaDoLaco[]): ResultadoDoLaco {
  const essenciais = notas.filter((_, i) => LACO_NOTAS[i]!.essencial);
  if (essenciais.some((n) => n.resultado === "sem_nota")) return "gravou_sem_nota";
  if (essenciais.some((n) => n.resultado === "detector_nao_reconheceu")) return "detector_nao_reconheceu";
  return notas.every((n) => n.resultado === "ok") ? "ok" : "ok_sem_grave";
}
