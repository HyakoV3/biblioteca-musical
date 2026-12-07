// O detector do Afinador sobre o arquivo gravado (fase 2 do diagnóstico, I-58): as mesmas janelas e os mesmos filtros (`Medidor` e `Estabilizador` de `detector.ts`) que o Afinador usa ao vivo, lidos do
// áudio já decodificado, de `PASSO_DA_LEITURA_MS` em `PASSO_DA_LEITURA_MS`. Puro: sem microfone nem tela.

import { centsEntre, frequenciaDe, mediana } from "./afinador";
import { JANELA, Estabilizador, Medidor } from "./detector";
import { FRACAO_CORRETA_MIN, LACO_MIDI, LEITURAS_CORRETAS_MIN, PASSO_DA_LEITURA_MS, TOLERANCIA_CENTS } from "./diagnosticoLacoTipos";

export type LeituraDoDetector = { leituras: number; corretas: number; midiDetectado: number | null; centsMediana: number | null; ok: boolean };

/** A nota que mais apareceu entre as leituras (empate: a mais baixa); nulo sem leituras. */
function maisAcusada(midis: readonly number[]): number | null {
  const contagem = new Map<number, number>();
  for (const m of midis) contagem.set(m, (contagem.get(m) ?? 0) + 1);
  let melhor: number | null = null;
  for (const [m, n] of [...contagem].sort((a, b) => a[0] - b[0])) if (melhor === null || n > contagem.get(melhor)!) melhor = m;
  return melhor;
}

/** Passa `amostras` (taxa `taxa`) pelo detector e conta as leituras vivas, quantas acusam a nota `alvoMidi` (o Lá5 por padrão) dentro da tolerância e o veredito do detector. */
export function lerNoDetector(amostras: Float32Array, { taxa, alvoMidi = LACO_MIDI }: { taxa: number; alvoMidi?: number }): LeituraDoDetector {
  const medidor = new Medidor();
  const estabilizador = new Estabilizador();
  const alvoHz = frequenciaDe(alvoMidi);
  const passo = Math.max(1, Math.round((taxa * PASSO_DA_LEITURA_MS) / 1000));
  const midis: number[] = [];
  const cents: number[] = [];
  for (let ini = 0; ini + JANELA <= amostras.length; ini += passo) {
    const estado = estabilizador.entrar((ini / taxa) * 1000, medidor.medir(amostras.subarray(ini, ini + JANELA), taxa));
    if (estado.tipo !== "nota" || estado.repetida) continue; // só a leitura nova de uma janela com nota; a congelada e a repetida não contam duas vezes
    midis.push(estado.leitura.midi);
    cents.push(centsEntre(estado.freq, alvoHz));
  }
  const corretas = cents.filter((c, i) => midis[i] === alvoMidi && Math.abs(c) <= TOLERANCIA_CENTS).length;
  const ok = corretas >= LEITURAS_CORRETAS_MIN && corretas / midis.length >= FRACAO_CORRETA_MIN;
  return { leituras: midis.length, corretas, midiDetectado: maisAcusada(midis), centsMediana: mediana(cents), ok };
}
