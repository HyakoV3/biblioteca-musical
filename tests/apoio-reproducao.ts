// O sintetizador falso dos testes do store de reprodução (`reproducao.test.ts` e `reproducao-laco.test.ts`). O de verdade usa o Web Audio, que não existe
// no Node. Este guarda cada chamada e deixa o teste decidir QUANDO o `tocar` termina (promessa controlada), para exercitar os `await` intercalados do
// store: parar, pausar e buscar no meio do carregamento do som. Cada teste o registra com `vi.mock("../src/lib/sintetizador", ...)`.
import type { Hino } from "../src/lib/biblioteca.svelte";
import { escada } from "./amostras";

type VozFalsa = { notas: number[][] };
type TocarFalso = { vozes: VozFalsa[]; opcoes: unknown; partida: unknown; resolver: (d: number) => void; rejeitar: (e: unknown) => void };

export const falso = {
  chamadas: [] as string[],
  tocar: [] as TocarFalso[],
  /** O `deslocamento` (batida do hino) de cada `acrescentar` (I-16, os blocos seguintes do laço). */
  acrescentados: [] as number[],
  /** As vozes de cada `acrescentar` (I-66: os blocos seguintes com voltas lentas esticadas). */
  blocos: [] as unknown[],
  relogio: 0,
  automatico: true,
  volumes: [] as string[],
  /** Quando preenchida, `pausar` só termina quando o teste chamar isto. */
  pausa: null as null | (() => void),
  segurarPausa: false,
};

/** Volta o falso ao estado inicial (no `beforeEach`). */
export function zerarFalso(): void {
  falso.chamadas.length = 0;
  falso.tocar.length = 0;
  falso.acrescentados.length = 0;
  falso.blocos.length = 0;
  falso.relogio = 0;
  falso.automatico = true;
  falso.volumes.length = 0;
  falso.pausa = null;
  falso.segurarPausa = false;
}

export class SintetizadorFalso {
  tocar(vozes: VozFalsa[], opcoes: unknown, partida: unknown = {}) {
    falso.chamadas.push("tocar");
    return new Promise<number>((resolver, rejeitar) => {
      falso.tocar.push({ vozes, opcoes, partida, resolver, rejeitar });
      if (falso.automatico) resolver(10);
    });
  }
  async pausar() {
    falso.chamadas.push("pausar");
    if (falso.segurarPausa) await new Promise<void>((ok) => (falso.pausa = ok));
  }
  async continuar() {
    falso.chamadas.push("continuar");
  }
  parar() {
    falso.chamadas.push("parar");
  }
  acrescentar(vozes: unknown, deslocamento: number) {
    falso.chamadas.push("acrescentar");
    falso.blocos.push(vozes);
    falso.acrescentados.push(deslocamento);
  }
  volume(voz: number, valor: number) {
    falso.chamadas.push("volume");
    falso.volumes.push(`${voz}:${valor}`);
  }
  decorrido() {
    return falso.relogio;
  }
  audivel() {
    return falso.relogio;
  }
}

// Dados FICTÍCIOS: um hino de duas vozes, 3 estrofes, sem final nem introdução.
export const hino: Hino = {
  numero: 1,
  titulo: "Hino de teste",
  letra: ["1. primeira", "2. segunda", "3. terceira"],
  andamento: 60,
  vozes: [escada("Soprano", { fim: 8, passo: 2 }), escada("Baixo", { fim: 8, passo: 2, base: 48 })],
};

export const contar = (nome: string) => falso.chamadas.filter((c) => c === nome).length;
export const soltar = async () => {
  await Promise.resolve();
  await Promise.resolve();
};
