// Pular uma parte inteira do hino todo (I-18): a conta pura de para onde vai o botão "parte anterior" ou "próxima parte".
import { describe, expect, it } from "vitest";
import { alvoDoPulo, FOLGA_DO_PULO_S, type DirecaoDoPulo } from "../src/lib/puloDeParte";
import { ANDAMENTO_MAX, ANDAMENTO_MIN, planejar } from "../src/lib/reproducaoPlano";
import { parteNaBatida, partesDoTudo, PAUSA_ENTRE_PARTES_S } from "../src/lib/vezes";
import { hinoComFinal } from "./amostras";
import type { Hino } from "../src/lib/biblioteca.svelte";

// Dados FICTÍCIOS: três vezes de 10 batidas com a pausa de 2 s (4 batidas a 120 bpm) entre elas. A 120 bpm, cada batida vale 0,5 s:
// a 1ª começa em 0 s, a 2ª em 14 batidas (7 s) e a 3ª em 28 batidas (14 s).
const marcos = [
  { parte: 1, inicio: 0, fim: 10 },
  { parte: 2, inicio: 14, fim: 24 },
  { parte: 3, inicio: 28, fim: 38 },
];
const pulo = (direcao: DirecaoDoPulo, decorrido: number, andamento = 120) => alvoDoPulo({ marcos, andamento, decorrido, direcao });

describe("alvoDoPulo (I-18)", () => {
  it("próxima, na 1ª parte, vai ao início da 2ª, em segundos do andamento de agora", () => {
    expect(pulo("proxima", 3)).toBeCloseTo(7 + FOLGA_DO_PULO_S, 6);
    // O mesmo marco a 60 bpm cai em 14 s: a conta usa o andamento, não um tempo guardado.
    expect(pulo("proxima", 3, 60)).toBeCloseTo(14 + FOLGA_DO_PULO_S, 6);
  });

  it("anterior, passados mais de 2 s do início da parte, volta ao início dela", () => {
    expect(pulo("anterior", 10)).toBeCloseTo(7 + FOLGA_DO_PULO_S, 6); // 3 s dentro da 2ª
  });

  it("anterior, a menos de 2 s do início da parte, vai ao início da anterior", () => {
    expect(pulo("anterior", 8.5)).toBeCloseTo(FOLGA_DO_PULO_S, 6); // 1,5 s dentro da 2ª: vai à 1ª
    expect(pulo("anterior", 15)).toBeCloseTo(7 + FOLGA_DO_PULO_S, 6); // 1 s dentro da 3ª: vai à 2ª
  });

  it("exatamente 2 s depois do início ainda vai à anterior (só passar de 2 s volta ao início desta)", () => {
    expect(pulo("anterior", 9)).toBeCloseTo(FOLGA_DO_PULO_S, 6);
  });

  it("na pausa entre a 1ª e a 2ª vale a 1ª (a que acabou de terminar)", () => {
    // 6 s = batida 12, na pausa (a 1ª acaba na batida 10 e a 2ª começa na 14).
    expect(pulo("proxima", 6)).toBeCloseTo(7 + FOLGA_DO_PULO_S, 6);
    expect(pulo("anterior", 6)).toBeCloseTo(FOLGA_DO_PULO_S, 6); // 6 s depois do início da 1ª: volta ao início dela
  });

  it("na última parte não há próxima", () => {
    expect(pulo("proxima", 16)).toBeNull();
  });

  it("na primeira parte, a menos de 2 s, o anterior vai ao 0", () => {
    expect(pulo("anterior", 1)).toBe(0);
    expect(pulo("anterior", 0)).toBe(0);
  });

  it("com uma parte só (ou nenhuma), não há para onde pular", () => {
    const um = [{ parte: 1, inicio: 0, fim: 10 }];
    expect(alvoDoPulo({ marcos: um, andamento: 120, decorrido: 3, direcao: "proxima" })).toBeNull();
    expect(alvoDoPulo({ marcos: um, andamento: 120, decorrido: 3, direcao: "anterior" })).toBeNull();
    expect(alvoDoPulo({ marcos: [], andamento: 120, decorrido: 3, direcao: "proxima" })).toBeNull();
  });

  it("andamento inválido ou decorrido estranho não quebram a conta", () => {
    expect(pulo("proxima", 3, 0)).toBeNull();
    expect(pulo("proxima", Number.NaN)).toBeCloseTo(7 + FOLGA_DO_PULO_S, 6); // NaN vale 0 (1ª parte)
    expect(pulo("anterior", -5)).toBe(0);
  });

  it("ida e volta: o ponto de destino, convertido de novo em batidas, cai na parte esperada (em todos os andamentos do app)", () => {
    // Hino com introdução e final (11, 48 e 96 batidas) em andamentos "quebrados": segundos→batidas não pode cair um fio antes do marco.
    const hino = hinoComFinal();
    for (let andamento = ANDAMENTO_MIN; andamento <= ANDAMENTO_MAX; andamento++) {
      const pausa = (PAUSA_ENTRE_PARTES_S * andamento) / 60;
      const partes = partesDoTudo(hino, { total: 4, pausa }).map(({ parte, inicio, fim }) => ({ parte, inicio, fim }));
      let decorrido = 0;
      for (let i = 1; i < partes.length; i++) {
        const alvo = alvoDoPulo({ marcos: partes, andamento, decorrido, direcao: "proxima" });
        expect(alvo).not.toBeNull();
        expect(parteNaBatida(partes, (alvo! * andamento) / 60)).toBe(partes[i].parte);
        decorrido = alvo!;
      }
      // E de volta, toque a toque (cada um logo depois do anterior, a menos de 2 s): chega à primeira.
      for (let i = partes.length - 2; i >= 0; i--) {
        const alvo = alvoDoPulo({ marcos: partes, andamento, decorrido, direcao: "anterior" });
        expect(parteNaBatida(partes, (alvo! * andamento) / 60)).toBe(partes[i].parte);
        decorrido = alvo!;
      }
    }
  });

  it("os marcos do plano de um hino de verdade (intro, vezes e final) servem direto", () => {
    const hino = { numero: 1, titulo: "x", letra: ["1. a", "2. b", "3. c"], andamento: 90, ...hinoComFinal() } as unknown as Hino;
    const { partes } = planejar(hino, { parte: "tudo", andamento: 90 });
    const alvo = alvoDoPulo({ marcos: partes, andamento: 90, decorrido: 1, direcao: "proxima" });
    expect(parteNaBatida(partes, (alvo! * 90) / 60)).toBe(1); // da introdução para a 1ª vez
  });
});
