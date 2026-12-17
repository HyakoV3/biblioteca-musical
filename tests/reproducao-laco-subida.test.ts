import { beforeEach, describe, expect, it, vi } from "vitest";
import { contar, falso, hino, zerarFalso } from "./apoio-reproducao";
import { escada } from "./amostras";
import { vozesEmLaco, primeiroBloco } from "../src/lib/reproducaoLaco";
import { blocoSubindo, dobrarSubindo, montarLaco, type Subindo } from "../src/lib/reproducaoLacoSubida";
import { fatorDaVolta, percentualDaVolta, rampaDe, subidaValida, voltasDaRampa } from "../src/lib/reproducaoRampa";

// I-66: o laço que sobe aos poucos. A parte pura (a rampa, o bloco com fator por volta, a dobra por trechos) e o motor, com o sintetizador falso.
vi.mock("../src/lib/sintetizador", async () => ({ Sintetizador: (await import("./apoio-reproducao")).SintetizadorFalso }));
const { reproducao } = await import("../src/lib/reproducao.svelte");

const laco = { a: 2, b: 6 }; // L = 4 batidas
const vozes = [escada("Soprano", { fim: 8, passo: 2 }), escada("Baixo", { fim: 8, passo: 2, base: 48 })];
const padrao = { partida: 0.7, degrau: 0.1, voltas: 2 };

describe("a rampa (I-66)", () => {
  it("sobe um degrau a cada N voltas e para em 100%", () => {
    const r = rampaDe(padrao, 60);
    const fatores = [0, 1, 2, 3, 4, 5, 6, 7, 20].map((k) => fatorDaVolta(k, r));
    expect(fatores.map((f) => Math.round(f * 100))).toEqual([70, 70, 80, 80, 90, 90, 100, 100, 100]);
    expect(voltasDaRampa(r)).toBe(6);
    expect(percentualDaVolta(3, r)).toBe(80);
  });

  it("de 50% com degrau de 5% e 1 volta por degrau, chega a 100% na volta 10 (sem erro de ponto flutuante)", () => {
    const r = rampaDe({ partida: 0.5, degrau: 0.05, voltas: 1 }, 100);
    expect(voltasDaRampa(r)).toBe(10);
    expect(fatorDaVolta(10, r)).toBe(1);
    expect(fatorDaVolta(9, r)).toBeLessThan(1);
  });

  it("o degrau inicial nunca fica abaixo de 40 bpm: 50% de 60 bpm parte de 40 bpm", () => {
    const r = rampaDe({ ...padrao, partida: 0.5 }, 60);
    expect(r.inicial).toBeCloseTo(40 / 60);
    expect(60 * fatorDaVolta(0, r)).toBeGreaterThanOrEqual(40 - 1e-9);
    expect(rampaDe({ ...padrao, partida: 0.5 }, 40).inicial).toBe(1); // no mínimo do controle não há o que subir
    expect(voltasDaRampa(rampaDe({ ...padrao, partida: 0.5 }, 40))).toBe(0);
    expect(rampaDe({ ...padrao, partida: 0.5 }, 100).inicial).toBe(0.5); // acima do piso, vale a partida
  });

  it("prende a escolha aos valores aceitos", () => {
    expect(subidaValida({ partida: 0.2, degrau: 0.5, voltas: 20 })).toEqual({ partida: 0.5, degrau: 0.1, voltas: 8 });
    expect(subidaValida({ partida: 0.97, degrau: 0.05, voltas: 0 })).toEqual({ partida: 0.9, degrau: 0.05, voltas: 1 });
  });
});

describe("o bloco com fator por volta e a dobra por trechos (I-66)", () => {
  const subindo = (p: Partial<Subindo> = {}): Subindo => ({ laco, rampa: rampaDe(padrao, 60), vozes, andamento: 60, base: 0, proxima: 0, ...p });

  it("cada volta é esticada por 1/fator e a emenda entre voltas de fatores diferentes é exata", () => {
    const { bloco, n } = blocoSubindo(subindo());
    const notas = bloco[0].notas; // o trecho tem 2 notas de 2 batidas por volta
    expect(notas.length).toBe(n * 2);
    const r = rampaDe(padrao, 60);
    for (let k = 0; k + 1 < n; k++) {
      const f = fatorDaVolta(k, r);
      const [ini, dur] = notas[k * 2];
      expect(dur).toBeCloseTo(2 / f);
      expect(notas[k * 2 + 1][0]).toBeCloseTo(ini + 2 / f); // a 2ª nota começa onde a 1ª termina
      const fim = notas[k * 2 + 1][0] + notas[k * 2 + 1][1];
      expect(notas[(k + 1) * 2][0]).toBeCloseTo(fim, 9); // a volta seguinte começa onde esta termina: sem vazio nem sobreposição
    }
    expect(notas[0][0]).toBe(0);
  });

  it("o bloco cobre pelo menos 120 s, e passo é a soma das larguras das voltas", () => {
    const { bloco, passo } = blocoSubindo(subindo());
    const ultima = bloco[0].notas.at(-1)!;
    expect(ultima[0] + ultima[1]).toBeCloseTo(passo, 9);
    expect(passo).toBeGreaterThanOrEqual(120);
  });

  it("a partir da volta em que a rampa termina, o bloco é o de sempre (100%, voltas iguais)", () => {
    const { bloco } = blocoSubindo(subindo({ proxima: 40 }));
    const comum = vozesEmLaco(vozes, { ...laco, n: bloco[0].notas.length / 2 });
    bloco[0].notas.forEach((nota, i) => nota.forEach((v, j) => expect(v).toBeCloseTo(comum[0].notas[i][j], 9)));
  });

  it("a dobra por trechos leva o tempo corrido à batida e à volta absoluta certas", () => {
    const s = subindo();
    // larguras: 2 voltas de 4/0,7 (5,714), 2 de 5, 2 de 4,444, depois 4 cada
    expect(dobrarSubindo(1, s)).toEqual({ batida: 1, volta: 0 }); // antes do trecho
    expect(dobrarSubindo(2, s)).toEqual({ batida: 2, volta: 0 });
    const meio = dobrarSubindo(2 + 4 / 0.7 / 2, s);
    expect(meio.volta).toBe(0);
    expect(meio.batida).toBeCloseTo(4); // metade da volta lenta é a metade do trecho
    const v1 = dobrarSubindo(2 + 4 / 0.7 + 1, s);
    expect(v1.volta).toBe(1);
    expect(v1.batida).toBeCloseTo(2 + 0.7);
    const v2 = dobrarSubindo(2 + 2 * (4 / 0.7) + 1, s);
    expect(v2.volta).toBe(2);
    expect(v2.batida).toBeCloseTo(2.8);
    const soma = 2 * (4 / 0.7) + 2 * 5 + 2 * (4 / 0.9);
    const em100 = dobrarSubindo(2 + soma + 4 * 3 + 1, s);
    expect(em100.volta).toBe(6 + 3);
    expect(em100.batida).toBeCloseTo(3);
  });

  it("começando em outra volta absoluta (base), a dobra e a volta seguem dali", () => {
    const s = subindo({ base: 2 });
    expect(dobrarSubindo(2 + 1, s)).toEqual({ batida: 2 + 0.8, volta: 2 }); // a volta 2 tem fração 0,8
    const prox = dobrarSubindo(2 + 5 + 1, s); // a volta 2 (5 de largura) terminou: entra na 3, também a 80%
    expect(prox.volta).toBe(3);
  });

  it("desligado, o laço é exatamente o de sempre (o bloco, o ponto de partida e a volta)", () => {
    const antigo = primeiroBloco(vozes, { ...laco, andamento: 60 });
    const novo = montarLaco(vozes, { laco, andamento: 60, subida: null, batida: 3, volta: 0 });
    expect(novo.vozes).toEqual(antigo.vozes);
    expect(novo.agendado).toEqual(antigo.agendado);
    expect(novo.agendado.subindo).toBeUndefined();
    expect(novo.aPartirDe).toBe(3);
    expect(novo.volta).toBe(0);
  });

  it("ligado, retoma no ponto esticado da volta em que estava", () => {
    const m = montarLaco(vozes, { laco, andamento: 60, subida: padrao, batida: 2.8, volta: 2 });
    expect(m.aPartirDe).toBeCloseTo(2 + 0.8 / 0.8);
    expect(m.volta).toBe(2);
    expect(m.agendado.subindo?.base).toBe(2);
    expect(m.agendado.subindo!.proxima).toBeGreaterThan(2);
    expect(Math.min(...m.vozes[0].notas.map((n) => n[0]))).toBe(2); // o bloco vai para o lugar do trecho no hino
  });
});

describe("o laço que sobe no motor (I-66)", () => {
  const tique = async (relogio: number) => {
    falso.relogio = relogio;
    await vi.advanceTimersByTimeAsync(200);
  };
  const partida = (i: number) => falso.tocar[i].partida as { aPartirDe: number; pausado: boolean };
  const ligar = async (subida = padrao) => {
    await reproducao.tocar(hino, 1);
    expect(await reproducao.laco.definir(2, 6)).toBe(true);
    expect(await reproducao.laco.subir(subida)).toBe(true);
    falso.chamadas.length = 0;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    reproducao.limpar();
    zerarFalso();
  });

  it("liga reagendando do começo do trecho, na volta 1 a 70%, sem perder o laço", async () => {
    await ligar();
    expect(reproducao.laco.trecho).toEqual({ a: 2, b: 6 });
    expect(reproducao.laco.degrau).toEqual({ volta: 1, percentual: 70 });
    expect(partida(falso.tocar.length - 1)).toEqual({ aPartirDe: 2, pausado: false });
  });

  it("o degrau sobe volta a volta e a posição segue sem salto", async () => {
    await ligar();
    await tique(2 + 1);
    expect(reproducao.decorrido).toBeCloseTo(2.7);
    expect(reproducao.laco.degrau).toEqual({ volta: 1, percentual: 70 });
    await tique(2 + 4 / 0.7 + 1);
    expect(reproducao.laco.degrau).toEqual({ volta: 2, percentual: 70 });
    await tique(2 + 2 * (4 / 0.7) + 1);
    expect(reproducao.laco.degrau).toEqual({ volta: 3, percentual: 80 });
    expect(reproducao.decorrido).toBeCloseTo(2.8);
    expect(contar("tocar")).toBe(0); // nenhum reagendamento por degrau
  });

  it("revisaoDoPonto sobe a cada volta lenta", async () => {
    await ligar();
    const antes = reproducao.revisaoDoPonto;
    await tique(2 + 5);
    expect(reproducao.revisaoDoPonto).toBe(antes);
    await tique(2 + 6);
    expect(reproducao.revisaoDoPonto).toBe(antes + 1);
  });

  it("pausar e continuar com o andamento mudado mantêm o degrau (não voltam ao inicial)", async () => {
    await ligar();
    await tique(2 + 2 * (4 / 0.7) + 1); // volta 3, a 80%
    await reproducao.pausar();
    reproducao.config(hino).andamento = 120;
    await reproducao.continuar();
    expect(reproducao.laco.degrau).toEqual({ volta: 3, percentual: 80 });
    expect(partida(falso.tocar.length - 1).aPartirDe).toBeCloseTo(2 + 0.8 / 0.8);
    expect(reproducao.laco.subida).toEqual(padrao);
  });

  it("buscar dentro do trecho mantém o degrau; fora dele desliga o laço e a subida", async () => {
    await ligar();
    await tique(2 + 2 * (4 / 0.7) + 1);
    await reproducao.irPara(4);
    expect(reproducao.laco.degrau).toEqual({ volta: 3, percentual: 80 });
    expect(partida(falso.tocar.length - 1).aPartirDe).toBeCloseTo(2 + 2 / 0.8);
    await reproducao.irPara(8);
    expect(reproducao.laco.trecho).toBeNull();
    expect(reproducao.laco.subida).toBeNull();
    expect(reproducao.laco.degrau).toBeNull();
  });

  it("o piso de 40 bpm vale no motor: 50% de 60 bpm começa em 67%", async () => {
    await ligar({ partida: 0.5, degrau: 0.1, voltas: 1 });
    expect(reproducao.laco.degrau).toEqual({ volta: 1, percentual: 67 });
  });

  it("chega a 100% e segue repetindo nele, com o bloco seguinte de voltas iguais", async () => {
    await ligar({ partida: 0.9, degrau: 0.1, voltas: 1 });
    await tique(2 + 4 / 0.9 + 4 * 5 + 1); // 1 volta a 90% e depois 5 a 100%
    expect(reproducao.laco.degrau).toEqual({ volta: 7, percentual: 100 });
    expect(reproducao.estado).toBe("tocando");
    expect(falso.acrescentados).toEqual([]);
    for (let t = 30; t < 62; t += 8) await tique(t); // sempre para a frente: ainda falta mais de 1 min do que está agendado
    expect(falso.acrescentados).toEqual([]);
    await tique(2 + 4 / 0.9 + 4 * 28 + 5); // perto do fim do 1º bloco (≈ 2 + 120): falta menos de 1 min
    expect(falso.acrescentados.length).toBe(1);
    expect(falso.acrescentados[0]).toBeGreaterThan(2 + 100);
    await tique(2 + 4 / 0.9 + 4 * 28 + 5 + 100);
    expect(falso.acrescentados.length).toBe(2);
    const [a, b] = falso.acrescentados;
    expect((b - a) % 4).toBeCloseTo(0, 6); // o bloco a 100% anda em múltiplos do trecho
    const bloco = falso.blocos[1] as { notas: number[][] }[];
    expect(bloco[0].notas[0][1]).toBe(2); // sem esticar
    expect(reproducao.laco.degrau?.percentual).toBe(100);
  });

  it("sair do modo não perde o laço marcado e volta ao laço de sempre, igual ao de antes", async () => {
    await reproducao.tocar(hino, 1);
    await reproducao.laco.definir(2, 6);
    const antes = falso.tocar.at(-1)!;
    await reproducao.laco.subir(padrao);
    expect(await reproducao.laco.subir(null)).toBe(true);
    const depois = falso.tocar.at(-1)!;
    expect(reproducao.laco.trecho).toEqual({ a: 2, b: 6 });
    expect(reproducao.laco.subida).toBeNull();
    expect(reproducao.laco.degrau).toBeNull();
    expect(depois.vozes).toEqual(antes.vozes);
    expect(depois.partida).toEqual(antes.partida);
    await tique(11);
    expect(reproducao.decorrido).toBe(3); // a dobra de sempre: 2 + (11 − 2) mod 4
  });

  it("sem laço ligado, não liga a subida", async () => {
    await reproducao.tocar(hino, 1);
    expect(await reproducao.laco.subir(padrao)).toBe(false);
    expect(reproducao.laco.subida).toBeNull();
  });

  it("parar desliga o laço e a subida", async () => {
    await ligar();
    reproducao.parar();
    expect(reproducao.laco.subida).toBeNull();
    expect(reproducao.laco.degrau).toBeNull();
  });
});
