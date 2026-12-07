import { describe, expect, it } from "vitest";
import { ehNumeracao, NUMERACOES, nomeDaNota as nome, nomeDaNotaPorExtenso as extenso, nomeDaTonalidade, numeroDaOitava, oitavaDe, sistemaDe } from "../src/lib/notacao";

describe("nomes das notas em sílabas ou letras", () => {
  it("automático segue o idioma; sílabas e letras forçam o sistema", () => {
    expect(sistemaDe("auto", "pt")).toBe("pt");
    expect(sistemaDe("auto", "en")).toBe("en");
    expect(sistemaDe("silabas", "en")).toBe("pt");
    expect(sistemaDe("silabas", "es")).toBe("es");
    expect(sistemaDe("letras", "pt")).toBe("en");
    expect(nome(10, "pt")).toBe("Si♭");
    expect(nome(10, "pt", "letras")).toBe("B♭");
    expect(nome(10, "en", "silabas")).toBe("Si♭");
    expect(nome(0, "es", "silabas")).toBe("Do");
    expect(nome(1, "pt", "letras")).toBe("C♯");
  });
  it("por extenso diz bemol ou flat na língua da interface, também com letras", () => {
    expect(extenso(10, { idioma: "pt", notacao: "letras" })).toBe("B bemol");
    expect(extenso(10, { idioma: "en", notacao: "silabas" })).toBe("Si flat");
    expect(extenso(6, { idioma: "es" })).toBe("Fa sostenido");
  });
  it("a tonalidade do hinário muda de sistema sem trocar a grafia (Ré♭ não vira Dó♯) e traduz maior e menor", () => {
    expect(nomeDaTonalidade("Si♭ maior", { idioma: "pt", notacao: "auto" })).toBe("Si♭ maior");
    expect(nomeDaTonalidade("Si♭ maior", { idioma: "pt", notacao: "letras" })).toBe("B♭ maior");
    expect(nomeDaTonalidade("Ré♭ maior", { idioma: "pt", notacao: "letras" })).toBe("D♭ maior");
    expect(nomeDaTonalidade("Mi♭ maior", { idioma: "en", notacao: "auto" })).toBe("E♭ major");
    expect(nomeDaTonalidade("Mi♭ maior", { idioma: "es", notacao: "auto" })).toBe("Mi♭ mayor");
    expect(nomeDaTonalidade("Sol maior", { idioma: "en", notacao: "silabas" })).toBe("Sol major");
    expect(nomeDaTonalidade("Sib maior", { idioma: "pt", notacao: "letras" })).toBe("B♭ maior"); // "b" digitado vale como bemol
    expect(nomeDaTonalidade("Fá# menor", { idioma: "pt", notacao: "letras" })).toBe("F♯ menor");
    expect(nomeDaTonalidade("tonalidade livre", { idioma: "pt", notacao: "letras" })).toBe("tonalidade livre"); // o que não se reconhece volta como veio
    expect(nomeDaTonalidade("Re\u0301♭ maior".replace("Re\u0301", "Ré".normalize("NFD")), { idioma: "pt", notacao: "letras" })).toBe("D♭ maior"); // "Ré" decomposto (NFD) também vale
  });
});

describe("oitavaDe", () => {
  it("o Dó central (60) é a oitava 4 e o Lá 440 (69) também", () => {
    expect(oitavaDe(60)).toBe(4);
    expect(oitavaDe(69)).toBe(4);
    expect(oitavaDe(59)).toBe(3);
    expect(oitavaDe(12)).toBe(0);
  });
});

describe("numeração das oitavas (científica x Yamaha)", () => {
  it("a científica é o padrão e não muda o número: o Dó central (60) é a oitava 4 e os 440 Hz (69) também", () => {
    expect(oitavaDe(60)).toBe(4);
    expect(oitavaDe(69)).toBe(4);
    expect(oitavaDe(69, "c4")).toBe(4);
    expect(numeroDaOitava(4)).toBe(4);
  });
  it("na convenção Yamaha ('c3') é uma oitava a menos: o Dó central é o Dó3 e os 440 Hz são o Lá3", () => {
    expect(oitavaDe(60, "c3")).toBe(3);
    expect(oitavaDe(69, "c3")).toBe(3);
    expect(oitavaDe(59, "c3")).toBe(2);
    expect(numeroDaOitava(4, "c3")).toBe(3);
  });
  it("só muda o número exibido: a nota (e o número MIDI) é a mesma", () => {
    for (const oit of [2, 3, 4, 5, 6]) expect(numeroDaOitava(oit, "c3")).toBe(numeroDaOitava(oit, "c4") - 1);
  });
  it("reconhece só as duas numerações", () => {
    expect([...NUMERACOES]).toEqual(["c4", "c3"]);
    expect(ehNumeracao("c3")).toBe(true);
    expect(ehNumeracao("c4")).toBe(true);
    expect(ehNumeracao("brasileira")).toBe(false);
    expect(ehNumeracao(null)).toBe(false);
  });
});
