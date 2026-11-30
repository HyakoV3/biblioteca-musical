import { describe, expect, it } from "vitest";
import { comoHex, ehEscuro, lerCor } from "../src/lib/barrasDoSistema";

describe("barras do sistema", () => {
  it("lê hex curto, hex longo e rgb()", () => {
    expect(lerCor("#fff")).toEqual([255, 255, 255]);
    expect(lerCor(" #10151D ")).toEqual([16, 21, 29]);
    expect(lerCor("rgb(4, 26, 59)")).toEqual([4, 26, 59]);
    expect(lerCor("rgba(4 26 59 / 50%)")).toEqual([4, 26, 59]);
    expect(lerCor("var(--x)")).toBeNull();
  });

  it("separa os fundos escuros dos claros em todos os temas do app", () => {
    const escuros = ["#10151d", "#2b261f", "#041a3b", "#000000"];
    const claros = ["#f7f8fa", "#f5eedb", "#e9eef7", "#ffffff"];
    for (const c of escuros) expect(ehEscuro(lerCor(c)!), c).toBe(true);
    for (const c of claros) expect(ehEscuro(lerCor(c)!), c).toBe(false);
  });

  it("devolve #rrggbb", () => {
    expect(comoHex([16, 21, 29])).toBe("#10151d");
    expect(comoHex([0, 0, 0])).toBe("#000000");
  });
});
