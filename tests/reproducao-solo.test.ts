// I-67, "Só a minha voz", no store de reprodução: vale ao vivo, fica lembrado para o hino, não vaza para outro hino nem para `prefs.vozes`.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { comArmazenamentoEmMemoria } from "./apoio-armazenamento";
import { falso, hino, zerarFalso } from "./apoio-reproducao";
import { GANHO_DAS_OUTRAS } from "../src/lib/soloPorHino";

vi.mock("../src/lib/sintetizador", async () => ({ Sintetizador: (await import("./apoio-reproducao")).SintetizadorFalso }));

const { reproducao } = await import("../src/lib/reproducao.svelte");
const { prefsDasVozes } = await import("../src/lib/playerAjustes");
const { salvarVozes, lerVoz } = await import("../src/lib/preferencias");

const outro = { ...hino, numero: 2, titulo: "Outro hino" };

describe("atalho no store de reprodução", () => {
  const armazenamento = comArmazenamentoEmMemoria();
  beforeEach(() => {
    vi.useFakeTimers();
    reproducao.limpar();
    zerarFalso();
  });

  it("tocando, vale na hora no ganho de cada voz, sem reagendar", async () => {
    await reproducao.tocar(hino, 1);
    falso.volumes.length = 0;
    reproducao.definirSolo(hino, { voz: 1, modo: "frente" });
    expect(falso.volumes).toEqual([`0:${GANHO_DAS_OUTRAS}`, "1:1"]);
    reproducao.definirSolo(hino, null);
    expect(falso.volumes.slice(-2)).toEqual(["0:1", "1:1"]);
    expect(falso.tocar).toHaveLength(1);
  });

  it("o som agendado já sai com o atalho do hino", async () => {
    reproducao.definirSolo(hino, { voz: 0, modo: "sem" });
    await reproducao.tocar(hino, 1);
    expect((falso.tocar[0].opcoes as { volumes: number[] }).volumes).toEqual([0, 1]);
  });

  it("não mexe nos mudos e volumes do hino nem nas preferências de todos os hinos", () => {
    const c = reproducao.config(hino);
    reproducao.definirSolo(hino, { voz: 1, modo: "sem" });
    expect(c.mudas).toEqual([false, false]);
    expect(c.volumes).toEqual([1, 1]);
    salvarVozes(prefsDasVozes(hino.vozes, c)); // o que o Player grava a cada mudança
    expect(lerVoz("Baixo").muda).toBe(false);
  });

  it("não vaza para o próximo hino", () => {
    reproducao.definirSolo(hino, { voz: 0, modo: "frente" });
    expect(reproducao.config(outro).solo).toBeNull();
  });

  it("reabrir o hino (nova sessão) restaura a escolha; voltar ao conjunto a esquece", () => {
    reproducao.definirSolo(hino, { voz: 1, modo: "frente" });
    reproducao.limpar(); // esquece os ajustes da memória, como ao fechar o app
    expect(reproducao.config(hino).solo).toEqual({ voz: 1, modo: "frente" });
    reproducao.definirSolo(hino, null);
    reproducao.limpar();
    expect(reproducao.config(hino).solo).toBeNull();
    expect(JSON.parse(armazenamento.mem["prefs.solo-por-hino"])).toEqual([expect.objectContaining({ v: 1, a: false })]); // a voz segue lembrada, só o atalho está desligado
  });
});
