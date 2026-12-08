import { describe, expect, it } from "vitest";
import armaduras from "../src/lib/partituras/armaduras.json";
import { tonalidadeNoTom } from "../src/lib/partituras/tonalidade";
import { TONS } from "../src/lib/partituras/tipos";

describe("a tonalidade escrita para o instrumento", () => {
  it("no tom Dó vale a do hinário, qualquer que seja", () => {
    expect(tonalidadeNoTom("Mi♭ maior", { tom: "do", numero: 1 })).toBe("Mi♭ maior");
    expect(tonalidadeNoTom("texto qualquer", { tom: "do", numero: 1 })).toBe("texto qualquer");
  });

  it("nos outros tons sai da armadura desenhada, com o modo do hino em Dó", () => {
    // O hino 1 (Mi♭ maior em Dó) no Si♭ é escrito em Fá maior, e no Mi♭ (2ª clave de sol), em Dó maior (como o README do transcritor diz).
    expect(tonalidadeNoTom("Mi♭ maior", { tom: "sib", numero: 1 })).toBe("Fá maior");
    expect(tonalidadeNoTom("Mi♭ maior", { tom: "mib-2s", numero: 1 })).toBe("Dó maior");
    expect(tonalidadeNoTom("Mi♭ menor", { tom: "sib", numero: 1 })).toMatch(/ menor$/); // o modo é o do hino, não o do livro
    expect(tonalidadeNoTom("C major", { tom: "sib", numero: 1 })).toMatch(/ maior$/); // escreve no formato do hinário; quem exibe traduz com `nomeDaTonalidade`
  });

  it("devolve a tonalidade do hinário se não há o que trocar (hino fora da tabela, tom sem tabela ou texto sem modo)", () => {
    expect(tonalidadeNoTom("Mi♭ maior", { tom: "sib", numero: 9999 })).toBe("Mi♭ maior");
    expect(tonalidadeNoTom("Mi♭ maior", { tom: "sib", numero: 0 })).toBe("Mi♭ maior");
    expect(tonalidadeNoTom("Mi♭", { tom: "sib", numero: 1 })).toBe("Mi♭");
  });

  it("a tabela tem os 486 hinos de cada tom (480 + os coros 481 a 486), com armaduras de -7 a 7", () => {
    for (const t of TONS) {
      const a = (armaduras as Record<string, number[]>)[t]!;
      expect(a, t).toHaveLength(486);
      expect(a.every((x) => Number.isInteger(x) && x >= -7 && x <= 7), t).toBe(true);
    }
  });
});
