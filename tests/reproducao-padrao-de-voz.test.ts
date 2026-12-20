// I-71: `reaplicarPadraoDeVoz` (a voz padrão de "Meu tom e minha voz" mudou): vale para os hinos já abertos que não têm memória própria, e só para eles.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { comArmazenamentoEmMemoria } from "./apoio-armazenamento";
import { falso, hino, zerarFalso } from "./apoio-reproducao";

vi.mock("../src/lib/sintetizador", async () => ({ Sintetizador: (await import("./apoio-reproducao")).SintetizadorFalso }));

const umaVoz = { ...hino, numero: 2, titulo: "Hino a uma voz", vozes: [hino.vozes[0]] };
const outro = { ...hino, numero: 3, titulo: "Outro hino" };
vi.mock("../src/lib/biblioteca.svelte", () => ({
  biblioteca: { pacote: { hinario: { hinario: { id: "teste" }, hinos: [hino, umaVoz, outro] } } },
}));

const { reproducao } = await import("../src/lib/reproducao.svelte");
const { gravarPadrao } = await import("../src/lib/soloPadrao");

describe("reaplicarPadraoDeVoz", () => {
  comArmazenamentoEmMemoria();
  beforeEach(() => {
    reproducao.limpar();
    zerarFalso();
  });

  it("aplica o padrão ao hino já aberto que não tem escolha própria", () => {
    expect(reproducao.config(hino).solo).toBeNull(); // aberto antes do padrão existir
    gravarPadrao({ voz: "baixo", modo: "frente" });
    reproducao.reaplicarPadraoDeVoz();
    expect(reproducao.config(hino).solo).toEqual({ voz: 1, modo: "frente" });
  });

  it("troca o padrão anterior pelo novo e o apaga com 'nenhuma voz'", () => {
    gravarPadrao({ voz: "soprano", modo: "sem" });
    reproducao.config(hino);
    reproducao.reaplicarPadraoDeVoz();
    expect(reproducao.config(hino).solo).toEqual({ voz: 0, modo: "sem" });
    gravarPadrao(null);
    reproducao.reaplicarPadraoDeVoz();
    expect(reproducao.config(hino).solo).toBeNull();
  });

  it("não sobrescreve a escolha explícita por hino (ligada nem desligada de propósito)", () => {
    reproducao.definirSolo(hino, { voz: 0, modo: "frente" }); // escolha explícita
    reproducao.config(outro);
    reproducao.definirSolo(outro, { voz: 1, modo: "frente" });
    reproducao.definirSolo(outro, null); // desligado de propósito: também é memória
    gravarPadrao({ voz: "baixo", modo: "sem" });
    reproducao.reaplicarPadraoDeVoz();
    expect(reproducao.config(hino).solo).toEqual({ voz: 0, modo: "frente" });
    expect(reproducao.config(outro).solo).toBeNull();
  });

  it("voz padrão que o hino não tem: o hino fica sem atalho, sem erro", () => {
    reproducao.config(umaVoz); // só Soprano
    gravarPadrao({ voz: "tenor", modo: "frente" });
    expect(() => reproducao.reaplicarPadraoDeVoz()).not.toThrow();
    expect(reproducao.config(umaVoz).solo).toBeNull();
  });

  it("com o hino tocando, ajusta o ganho das vozes na hora", async () => {
    await reproducao.tocar(hino, 1);
    falso.volumes.length = 0;
    gravarPadrao({ voz: "soprano", modo: "frente" });
    reproducao.reaplicarPadraoDeVoz();
    expect(falso.volumes).toHaveLength(2);
  });
});
