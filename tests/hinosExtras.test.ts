// Os hinos dos pacotes extras na biblioteca: achados por número (sem colidir com o hinário), com o rótulo do pacote; a partitura e a memória do "Só a minha voz" por pacote.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Hino, Pacote } from "../src/lib/biblioteca.svelte";

const falso = vi.hoisted(() => ({ chamadas: [] as [string, unknown][] }));
vi.mock("@tauri-apps/api/core", () => ({
  invoke: async (cmd: string, args: unknown) => {
    falso.chamadas.push([cmd, args]);
    return "<svg/>";
  },
  Channel: class {},
}));

import { biblioteca } from "../src/lib/biblioteca.svelte";
import { extrasInstalados } from "../src/lib/hinario/extras-instalados.svelte";
import { idDoHinarioDe, pacoteDoHino, todosOsHinos } from "../src/lib/hinario/todos";
import { partituraDeUmHino } from "../src/lib/partitura";

// Dados FICTÍCIOS.
const hino = (numero: number, titulo: string): Hino => ({ numero, titulo, letra: [], vozes: [] });
const pacote = (id: string, hinos: Hino[], partituras: Pacote["partituras"] = {}): Pacote => ({ hinario: { versao: 1, hinario: { id, nome: `Nome ${id}`, idioma: "en", faixa: [1001, 1999] }, hinos }, exemplo: false, partituras });

beforeEach(() => {
  falso.chamadas.length = 0;
  extrasInstalados.definir([
    { id: "tradicionais", pacote: pacote("tradicionais", [hino(1001, "Um"), hino(1002, "Dois")], { do: [1001] }), erro: null },
    { id: "quebrado", pacote: null, erro: "x" },
  ]);
});

describe("hinos de pacotes extras", () => {
  it("biblioteca.hino acha o hino do pacote extra pelo número e todosOsHinos junta com o hinário (quebrado fica de fora)", () => {
    expect(biblioteca.hino(1002)?.titulo).toBe("Dois");
    expect(biblioteca.hino(5)).toBeNull();
    expect(todosOsHinos().map((h) => h.numero)).toEqual([1001, 1002]); // sem hinário carregado aqui: só os extras
  });
  it("o rótulo e o id do hinário vêm do pacote extra; um número de fora é do hinário principal (sem rótulo)", () => {
    expect(pacoteDoHino(1001)).toEqual({ id: "tradicionais", nome: "Nome tradicionais" });
    expect(pacoteDoHino(486)).toBeNull();
    expect(idDoHinarioDe(1001)).toBe("tradicionais");
    expect(idDoHinarioDe(486)).toBeUndefined(); // sem hinário principal carregado neste teste; com ele, é o id dele
  });
  it("a partitura de um hino de pacote extra é lida da pasta do pacote; a de um hino do principal, não", async () => {
    await biblioteca.lerPartitura(1001, { paisagem: false, tom: "do" });
    await biblioteca.lerPartitura(7, { paisagem: true, tom: "sib" });
    expect(falso.chamadas[0]).toEqual(["ler_partitura", { pedido: { numero: 1001, paisagem: false, tom: "do", pacote: "tradicionais" } }]);
    expect(falso.chamadas[1][1]).toEqual({ pedido: { numero: 7, paisagem: true, tom: "sib", pacote: undefined } });
  });
  it("sem partituras do pacote, a aba do hino extra não aparece (e no principal, o aviso de sempre)", () => {
    expect(partituraDeUmHino({}, { escolhido: null, numero: 1002, extra: true }).estado).toBe("nao_tem");
    expect(partituraDeUmHino({}, { escolhido: null, numero: 7, extra: false }).estado).toBe("sem_pacote");
    expect(partituraDeUmHino({ do: [1001] }, { escolhido: "sib", numero: 1001, extra: true })).toEqual({ estado: "tem", tom: "do" });
    expect(partituraDeUmHino({ do: [1001] }, { escolhido: null, numero: 1002, extra: true }).estado).toBe("nao_tem");
  });
});
