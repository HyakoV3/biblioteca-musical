// Pular uma parte inteira do hino todo (I-18), pelo store de reprodução: quando os botões existem, o pulo tocando e pausado, e toques seguidos
// durante o reagendamento. A conta pura está em `puloDeParte.test.ts`.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Hino } from "../src/lib/biblioteca.svelte";
import { escada } from "./amostras";

// O sintetizador de verdade usa o Web Audio, que não existe no Node. Este falso guarda cada `tocar` e deixa o teste decidir quando ele termina;
// como o de verdade, reagendado a partir de uma batida, o relógio passa a valer esse ponto (em segundos, no andamento pedido).
const falso = vi.hoisted(() => ({
  tocar: [] as { partida: { aPartirDe?: number; pausado?: boolean }; resolver: (d: number) => void }[],
  relogio: 0,
  automatico: true,
  duracao: 28,
}));

vi.mock("../src/lib/sintetizador", () => ({
  Sintetizador: class {
    tocar(_vozes: unknown, opcoes: { andamento: number }, partida: { aPartirDe?: number; pausado?: boolean } = {}) {
      if (partida.aPartirDe !== undefined) falso.relogio = (partida.aPartirDe * 60) / opcoes.andamento;
      return new Promise<number>((resolver) => {
        falso.tocar.push({ partida, resolver });
        if (falso.automatico) resolver(falso.duracao);
      });
    }
    async pausar() {}
    async continuar() {}
    parar() {}
    volume() {}
    decorrido() {
      return falso.relogio;
    }
    audivel() {
      return falso.relogio;
    }
  },
}));

const { reproducao } = await import("../src/lib/reproducao.svelte");

// Dados FICTÍCIOS: 60 bpm, três vezes de 8 batidas e 2 s de pausa entre elas (a 1ª de 0 a 8 s, a 2ª de 10 a 18 s e a 3ª de 20 a 28 s). As estrofes
// da letra são separadas por linha vazia.
const hino: Hino = {
  numero: 1,
  titulo: "Hino de teste",
  letra: ["1. primeira", "", "2. segunda", "", "3. terceira"],
  andamento: 60,
  vozes: [escada("Soprano", { fim: 8, passo: 2 }), escada("Baixo", { fim: 8, passo: 2, base: 48 })],
};

const partida = (i: number) => falso.tocar[i].partida.aPartirDe;
const soltar = async () => {
  await Promise.resolve();
  await Promise.resolve();
};
/** Termina os dois reagendamentos pendentes (2ª e 3ª partida) com a duração `s` e espera o pulo `a`. */
const terminarReagendamentos = async (a: Promise<void>, s: number) => {
  falso.tocar[1].resolver(s);
  await soltar();
  falso.tocar[2].resolver(s);
  await a;
};
/** O relógio do áudio chega a `s` segundos e o store o lê (o `decorrido` anda a cada 200 ms). */
const relogioEm = async (s: number) => {
  falso.relogio = s;
  await vi.advanceTimersByTimeAsync(250);
};

beforeEach(() => {
  vi.useFakeTimers();
  reproducao.limpar();
  falso.tocar.length = 0;
  falso.relogio = 0;
  falso.automatico = true;
  falso.duracao = 28;
});

describe("pular parte pelo store (I-18)", () => {
  it("os botões só existem no hino todo com várias partes", async () => {
    expect(reproducao.pulaPartes()).toBe(false); // nada tocando
    await reproducao.tocar(hino, 2);
    expect(reproducao.pulaPartes()).toBe(false); // uma vez tocada sozinha
    await reproducao.tocar(hino, "tudo");
    expect(reproducao.pulaPartes()).toBe(true);
    reproducao.parar();
    expect(reproducao.pulaPartes()).toBe(false); // parado
    await reproducao.tocar({ ...hino, numero: 2, letra: ["1. só uma", "outra linha"] }, "tudo");
    expect(reproducao.pulaPartes()).toBe(false); // hino de uma parte só
  });

  it("próxima, tocando, vai ao início da 2ª e continua tocando; o destino aparece para o rótulo", async () => {
    await reproducao.tocar(hino, "tudo");
    expect(reproducao.destinoDoPulo("proxima")).toBe(2);
    await reproducao.pularParte("proxima");
    expect(reproducao.estado).toBe("tocando");
    expect(partida(1)).toBeCloseTo(10.01, 6); // 10 s a 60 bpm = batida 10 (+ a folga)
    expect(reproducao.parteTocando).toBe(2);
    expect(reproducao.destinoDoPulo("proxima")).toBe(3);
  });

  it("próxima, pausado, fica pausado no início da 2ª", async () => {
    await reproducao.tocar(hino, "tudo");
    await reproducao.pausar();
    await reproducao.pularParte("proxima");
    expect(reproducao.estado).toBe("pausado");
    expect(falso.tocar[1].partida.pausado).toBe(true);
    expect(reproducao.parteTocando).toBe(2);
  });

  it("anterior logo depois de pular volta à parte de antes; passado de 2 s, ao início da mesma", async () => {
    await reproducao.tocar(hino, "tudo");
    await reproducao.pularParte("proxima"); // 2ª
    await reproducao.pularParte("anterior"); // a 0,01 s do início da 2ª: vai à 1ª
    expect(partida(2)).toBeCloseTo(0.01, 6); // o início da 1ª (+ a folga)
    expect(reproducao.parteTocando).toBe(1);
    await relogioEm(13); // 3 s dentro da 2ª
    await reproducao.pularParte("anterior");
    expect(partida(3)).toBeCloseTo(10.01, 6);
  });

  it("na última parte a próxima não faz nada", async () => {
    await reproducao.tocar(hino, "tudo");
    await relogioEm(22);
    expect(reproducao.destinoDoPulo("proxima")).toBeNull();
    await reproducao.pularParte("proxima");
    expect(falso.tocar).toHaveLength(1);
  });

  it("dois toques seguidos durante o reagendamento terminam duas partes à frente", async () => {
    await reproducao.tocar(hino, "tudo");
    falso.automatico = false;
    const a = reproducao.pularParte("proxima"); // reagenda para a 2ª
    await soltar();
    await reproducao.pularParte("proxima"); // chega com o reagendamento em curso: parte do ponto já pedido, vai à 3ª
    await terminarReagendamentos(a, 28);
    expect(partida(1)).toBeCloseTo(10.01, 6);
    expect(partida(2)).toBeCloseTo(20.01, 6);
    expect(reproducao.parteTocando).toBe(3);
  });

  it("três toques durante o mesmo reagendamento andam três partes (a busca na fila é o ponto de partida)", async () => {
    // Quatro vezes, para ter para onde ir: 1ª 0–8 s, 2ª 10–18, 3ª 20–28, 4ª 30–38.
    falso.duracao = 38;
    await reproducao.tocar({ ...hino, numero: 3, letra: ["1. a", "", "2. b", "", "3. c", "", "4. d"] }, "tudo");
    falso.automatico = false;
    const a = reproducao.pularParte("proxima");
    await soltar();
    await reproducao.pularParte("proxima");
    await reproducao.pularParte("proxima");
    await terminarReagendamentos(a, 38);
    expect(partida(2)).toBeCloseTo(30.01, 6);
  });
});
