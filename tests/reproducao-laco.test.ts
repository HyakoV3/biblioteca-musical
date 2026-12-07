import { beforeEach, describe, expect, it, vi } from "vitest";
import { contar, falso, hino, zerarFalso } from "./apoio-reproducao";

// O motor do laço (I-16) no store de reprodução, com o sintetizador falso de `apoio-reproducao.ts` (o mesmo de `reproducao.test.ts`).
vi.mock("../src/lib/sintetizador", async () => ({ Sintetizador: (await import("./apoio-reproducao")).SintetizadorFalso }));

const { reproducao } = await import("../src/lib/reproducao.svelte");

beforeEach(() => {
  vi.useFakeTimers();
  reproducao.limpar();
  zerarFalso();
});

// O hino de teste vai a 60 bpm (1 batida = 1 s) e o falso devolve 10 s de duração; o trecho é de 2 a 6 (L = 4 s), então cada
// bloco tem 30 voltas (120 s) e o primeiro vai até a batida 122.
describe("laço (I-16)", () => {
  const tique = async (relogio: number) => {
    falso.relogio = relogio;
    await vi.advanceTimersByTimeAsync(200);
  };
  const tocandoEmLaco = async () => {
    await reproducao.tocar(hino, 1);
    expect(await reproducao.laco.definir(2, 6)).toBe(true);
    falso.chamadas.length = 0;
  };
  const partida = (i: number) => falso.tocar[i].partida as { aPartirDe: number; pausado: boolean };

  it("ligar com a música antes do trecho reagenda do começo dele, com as voltas à frente", async () => {
    await tocandoEmLaco();
    expect(reproducao.laco.trecho).toEqual({ a: 2, b: 6 });
    expect(partida(1)).toEqual({ aPartirDe: 2, pausado: false });
    const notas = falso.tocar[1].vozes[0].notas;
    expect(Math.min(...notas.map((n) => n[0]))).toBeGreaterThanOrEqual(2);
    expect(Math.max(...notas.map((n) => n[0] + n[1]))).toBeLessThanOrEqual(122);
  });

  it("a posição dobra no trecho, a duração continua a do hino e ele não para sozinho", async () => {
    await tocandoEmLaco();
    await tique(11); // além do fim do hino (10 s)
    expect(reproducao.estado).toBe("tocando");
    expect(reproducao.duracao).toBe(10);
    expect(reproducao.decorrido).toBe(3); // 2 + (11 − 2) mod 4
    expect(reproducao.ponto(1)?.batida).toBe(3);
  });

  it("na volta não para nem reagenda: só acrescenta o bloco seguinte quando falta menos de 1 min", async () => {
    await tocandoEmLaco();
    for (let t = 2; t < 62; t += 5) await tique(t);
    expect(falso.acrescentados).toEqual([]);
    await tique(62.5);
    expect(falso.acrescentados).toEqual([122]);
    await tique(100);
    await tique(182.5);
    expect(falso.acrescentados).toEqual([122, 242]);
    expect(contar("tocar") + contar("parar")).toBe(0);
  });

  it("revisaoDoPonto sobe a cada volta", async () => {
    await tocandoEmLaco();
    const antes = reproducao.revisaoDoPonto;
    await tique(5.9);
    expect(reproducao.revisaoDoPonto).toBe(antes);
    await tique(6.1);
    expect(reproducao.revisaoDoPonto).toBe(antes + 1);
    await tique(14.5);
    expect(reproducao.revisaoDoPonto).toBe(antes + 2);
  });

  it("pausar e continuar mantêm o laço sem reagendar", async () => {
    await tocandoEmLaco();
    falso.relogio = 9;
    await reproducao.pausar();
    expect(reproducao.decorrido).toBe(5);
    await reproducao.continuar();
    expect(reproducao.laco.trecho).toEqual({ a: 2, b: 6 });
    expect(contar("tocar")).toBe(0);
  });

  it("andamento mudado na pausa reagenda da posição dobrada, com os mesmos A e B em batidas", async () => {
    await tocandoEmLaco();
    falso.relogio = 7; // dobrado: 3 s = batida 3
    await reproducao.pausar();
    reproducao.config(hino).andamento = 120;
    await reproducao.continuar();
    expect(partida(2)).toEqual({ aPartirDe: 3, pausado: true });
    expect(reproducao.laco.trecho).toEqual({ a: 2, b: 6 });
    expect(reproducao.duracao).toBe(5); // a duração do hino no andamento novo, não o fim do bloco
    const notas = falso.tocar[2].vozes[0].notas; // 60 voltas de 4 batidas (2 s cada)
    expect(Math.max(...notas.map((n) => n[0] + n[1]))).toBeLessThanOrEqual(2 + 60 * 4);
    await tique(3.5); // 3,5 s = batida 7: dobra em 1 + (3,5 − 1) mod 2 = 1,5 s
    expect(reproducao.decorrido).toBeCloseTo(1.5);
  });

  it("buscar dentro do trecho segue em laço dali; fora dele desliga e avisa", async () => {
    await tocandoEmLaco();
    await reproducao.irPara(4);
    expect(reproducao.laco.trecho).not.toBeNull();
    expect(partida(2).aPartirDe).toBe(4);
    const avisos = reproducao.laco.desligadoPelaBusca;
    await reproducao.irPara(8);
    expect(reproducao.laco.trecho).toBeNull();
    expect(reproducao.laco.desligadoPelaBusca).toBe(avisos + 1);
    expect(falso.tocar[3].vozes).toBe(falso.tocar[0].vozes); // o hino inteiro de novo, sem voltas
    await tique(10.2);
    expect(reproducao.estado).toBe("parado"); // sem laço, o fim do hino volta a parar
  });

  it("parar, tocar outra parte e trocar de hino desligam o laço", async () => {
    await tocandoEmLaco();
    reproducao.parar();
    expect(reproducao.laco.trecho).toBeNull();
    await tocandoEmLaco();
    await reproducao.tocar(hino, 2);
    expect(reproducao.laco.trecho).toBeNull();
    await tocandoEmLaco();
    await reproducao.tocar({ ...hino, numero: 2 }, 1);
    expect(reproducao.laco.trecho).toBeNull();
  });

  it("limpar desliga e segue do ponto dobrado até o fim do hino", async () => {
    await tocandoEmLaco();
    await tique(9);
    await reproducao.laco.limpar();
    expect(reproducao.laco.trecho).toBeNull();
    expect(partida(2)).toEqual({ aPartirDe: 5, pausado: false });
  });

  it("sem hino tocando, ou com trecho curto demais, não liga", async () => {
    expect(await reproducao.laco.definir(2, 6)).toBe(false);
    await reproducao.tocar(hino, 1);
    expect(await reproducao.laco.definir(3, 3.2)).toBe(false);
    expect(reproducao.laco.trecho).toBeNull();
  });

  it("durante um tocar em curso, recusa (o laço não pode ficar preso ao hino anterior)", async () => {
    await reproducao.tocar(hino, 1);
    falso.automatico = false;
    const p = reproducao.tocar(hino, 2);
    expect(await reproducao.laco.definir(2, 6)).toBe(false);
    falso.tocar[1].resolver(10);
    await p;
    expect(reproducao.laco.trecho).toBeNull();
  });
});
