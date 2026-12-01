import { describe, expect, it } from "vitest";
import armaduras from "../src/lib/partituras/armaduras.json";
import { tonalidadeNoTom } from "../src/lib/partituras/tonalidade";
import { TONS } from "../src/lib/partituras/tipos";

describe("a tonalidade escrita para o instrumento", () => {
  it("no tom Dó vale a do hinário, qualquer que seja", () => {
    expect(tonalidadeNoTom("Mi♭ maior", "do", 1)).toBe("Mi♭ maior");
    expect(tonalidadeNoTom("texto qualquer", "do", 1)).toBe("texto qualquer");
  });

  it("nos outros tons sai da armadura desenhada, com o modo do hino em Dó", () => {
    // O hino 1 (Mi♭ maior em Dó) no Si♭ é escrito em Fá maior, e no Mi♭ (2ª clave de sol), em Dó maior (como o README do transcritor diz).
    expect(tonalidadeNoTom("Mi♭ maior", "sib", 1)).toBe("Fá maior");
    expect(tonalidadeNoTom("Mi♭ maior", "mib-2s", 1)).toBe("Dó maior");
    expect(tonalidadeNoTom("Mi♭ menor", "sib", 1)).toMatch(/ menor$/); // o modo é o do hino, não o do livro
    expect(tonalidadeNoTom("C major", "sib", 1)).toMatch(/ maior$/); // escreve no formato do hinário; quem exibe traduz com `nomeDaTonalidade`
  });

  it("devolve a tonalidade do hinário se não há o que trocar (hino fora da tabela, tom sem tabela ou texto sem modo)", () => {
    expect(tonalidadeNoTom("Mi♭ maior", "sib", 9999)).toBe("Mi♭ maior");
    expect(tonalidadeNoTom("Mi♭ maior", "sib", 0)).toBe("Mi♭ maior");
    expect(tonalidadeNoTom("Mi♭", "sib", 1)).toBe("Mi♭");
  });

  it("a tabela tem os 480 hinos de cada tom, com armaduras de -7 a 7", () => {
    for (const t of TONS) {
      const a = (armaduras as Record<string, number[]>)[t]!;
      expect(a, t).toHaveLength(480);
      expect(a.every((x) => Number.isInteger(x) && x >= -7 && x <= 7), t).toBe(true);
    }
  });
});
