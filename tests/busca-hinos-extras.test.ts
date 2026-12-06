import { describe, expect, it } from "vitest";
import { buscar, indexar, indiceDe, numeroDaConsulta, tomDoHino, type ItemBusca } from "../src/lib/busca-hinos";
import { h, ind, nums } from "./apoio-busca-hinos";

describe("tom", () => {
  it("lê a tonalidade do hinário pela classe da nota e pelo modo", () => {
    expect(tomDoHino("Mi♭ maior")).toEqual({ classe: 3, modo: "maior" });
    expect(tomDoHino("Ré♭ maior")).toEqual({ classe: 1, modo: "maior" });
    expect(tomDoHino("E♭ major")).toEqual({ classe: 3, modo: "maior" });
    expect(tomDoHino("Sol")).toEqual({ classe: 7, modo: null });
    // a grafia sem símbolo também: "Sib maior", "Eb major", "Bb major"
    expect(tomDoHino("Sib maior")).toEqual({ classe: 10, modo: "maior" });
    expect(tomDoHino("Eb major")).toEqual({ classe: 3, modo: "maior" });
    expect(tomDoHino("Bb major")).toEqual({ classe: 10, modo: "maior" });
    expect(tomDoHino("constructor maior")).toBeNull(); // nada de propriedade herdada do objeto
    expect(tomDoHino(null)).toBeNull();
    expect(tomDoHino("xyz")).toBeNull();
  });

  it("nota + acidente, nas formas de digitar", () => {
    for (const q of ["mib", "mi bemol", "mi b", "mi♭", "Mi♭ maior", "tom mi bemol", "eb", "e bemol", "tom eb"]) expect(nums(q), q).toEqual([1]);
    for (const q of ["sib", "si bemol", "si♭", "bb", "tom bb"]) expect(nums(q), q).toEqual([10]);
    expect(nums("lab")).toEqual([12]);
  });

  it("dó sustenido acha Ré♭ (mesma nota)", () => {
    for (const q of ["do sustenido", "do#", "dó♯ maior"]) expect(nums(q), q).toEqual([11]);
  });

  it("termo colado ainda sendo digitado vale como tom E como texto (reb → Ré♭ e também Rebanho)", () => {
    // "reb" é o começo de "rebanho": os acertos de texto vêm primeiro, depois os hinos em Ré♭
    const esperado: [string, number[]][] = [
      ["reb", [30, 11]],
      ["rebanho", [30]], // digitou a palavra: só texto
      ["lab", [12]], // sem texto que comece por "lab": só os hinos em Lá♭
      // com "tom" antes, ou um modo depois, é só tom
      ["tom reb", [11]],
      ["reb maior", [11]],
    ];
    for (const [q, hinos] of esperado) expect(nums(q), q).toEqual(hinos);
  });

  it("nota + modo, e 'tom' + nota", () => {
    expect(nums("sol maior")).toEqual([2, 30]); // o 2 e o 30 (Rebanho) estão em Sol maior
    expect(nums("tom sol")).toEqual([2, 30]);
    expect(nums("la maior")).toEqual([210]);
    expect(nums("mi maior")).toEqual([480]); // Mi maior, e não Mi♭
  });

  it("modo menor não casa com hinos maiores", () => {
    expect(nums("sol menor")).toEqual([]);
  });

  it("uma nota SOZINHA é texto, não tom", () => {
    // "sol" sozinho: texto. Aparece na letra do 21 como palavra ('Sol do meu caminho')
    expect(nums("sol")).toEqual([21]);
    // "lá" sozinho: texto, e acha pelo título do 210 e pela letra
    expect(nums("lá")[0]).toBe(210);
    expect(nums("la")).toEqual(nums("lá"));
  });

  it("tom junto de texto filtra e busca", () => {
    expect(nums("sib prossegui")).toEqual([10]);
    expect(nums("sib louvor")).toEqual([]);
  });
});

describe("palavras comuns que também são notas", () => {
  it('"é", "a", "do" e "lá" só viram tom se a consulta inteira é o tom (ou depois de "tom")', () => {
    // "Deus é maior" é texto: acha o hino 40, e não vira "Mi maior" + "deus"
    expect(nums("deus e maior")).toEqual([40]);
    expect(nums("deus é maior")).toEqual([40]);
    // a consulta inteira É o tom: vale como tom
    expect(nums("la maior")).toEqual([210]);
    expect(nums("do maior")).toEqual([21, 40]);
    expect(nums("e maior")).toEqual([480]); // Mi maior
    expect(nums("tom a")).toEqual([210]); // com "tom" antes, a nota solta vale
  });
});

describe("propriedades herdadas do objeto não viram nota", () => {
  it("constructor, toString, __proto__ não quebram e viram texto", () => {
    for (const q of ["constructor", "tom constructor", "constructor maior", "tostring", "__proto__", "hasownproperty maior"]) {
      expect(() => buscar(ind, q), q).not.toThrow();
      expect(buscar(ind, q).resultados, q).toEqual([]);
    }
    expect(nums("tom constructor")).toEqual([]);
  });
});

describe("formas de escrever o número", () => {
  it("nº, n.º, n°, no, num., numero, hino, himno e hymn", () => {
    for (const q of ["n.º 21", "hino nº 21", "hino n.º 21", "n° 21", "num. 21", "numero 21", "himno 21", "hymn 21", "Hino 021"]) expect(numeroDaConsulta(q), q).toBe(21);
  });
  it('"o 21", "abc 21" e "21 abc" não são só um número', () => {
    for (const q of ["o 21", "abc 21", "21 abc", "hino abc"]) expect(numeroDaConsulta(q), q).toBeNull();
  });
});

describe("sustenido em espanhol", () => {
  it('"sostenido" vale como "sustenido"', () => {
    const a = indexar([h(1, "A", { tonalidade: "Sol♯ menor" }), h(2, "B", { tonalidade: "Sol maior" })]);
    expect(buscar(a, "sol sostenido").resultados.map((r) => r.item.numero)).toEqual([1]);
    expect(buscar(a, "sol sustenido").resultados.map((r) => r.item.numero)).toEqual([1]);
  });
});

describe("destaque só do que casou naquele campo", () => {
  it("autoria: 'a souza' destaca Souza (o 'a' foi satisfeito pelo título)", () => {
    const a = indexar([h(1, "Louvor ao Cordeiro", { autoria: "Ana Maria Souza" })]);
    const d = buscar(a, "a souza").resultados[0]!.destaque!;
    expect(d.onde).toBe("autoria");
    expect(d.achado).toBe("Souza");
  });
  it("letra: 'cristo confio' mostra o verso que tem 'confio', e não o do título", () => {
    const a = indexar([h(1, "Cristo, rocha firme", { letra: ["1. Cristo é a rocha firme", "Em ti confio, Senhor"] })]);
    const d = buscar(a, "cristo confio").resultados[0]!.destaque!;
    expect(d.onde).toBe("letra");
    expect(d.achado).toBe("confio");
    expect(d.antes + d.achado + d.depois).toBe("Em ti confio, Senhor");
  });
  it("texto em NFD: o acento combinante fica dentro do destaque", () => {
    const nfd = "Minha fe\u0301 vive".normalize("NFD");
    const a = indexar([h(1, "A", { letra: [nfd] })]);
    const d = buscar(a, "fé vive").resultados[0]!.destaque!;
    expect(d.achado.normalize("NFC")).toBe("fé");
    expect(d.depois.startsWith("\u0301")).toBe(false);
  });
});

describe("trecho com emoji e símbolos soltos", () => {
  it("o corte do trecho não parte um emoji ao meio", () => {
    const emoji = "😀".repeat(20);
    const a = indexar([h(1, "A", { letra: [`${emoji} graça ${emoji}`] })]);
    const d = buscar(a, "graca").resultados[0]!.destaque!;
    expect(d.onde).toBe("letra");
    for (const parte of [d.antes, d.achado, d.depois]) {
      expect(parte, "sem par substituto solto").not.toMatch(/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
    }
    expect(d.achado).toBe("graça");
  });

  it('"#" e "♭" numa busca de texto sem tom não acrescentam palavra: "#louvor" = "louvor"', () => {
    expect(nums("#louvor")).toEqual(nums("louvor"));
    expect(nums("louvor #")).toEqual(nums("louvor"));
    expect(nums("louvor ♭")).toEqual(nums("louvor"));
    expect(nums("louvor")).toEqual([1]);
  });
});

describe("robustez", () => {
  it("consulta estranha não quebra", () => {
    for (const q of ["((", "\\", "%%", "a|b", "😀", "ñ", "çççç", "x".repeat(500)]) expect(() => buscar(ind, q), q).not.toThrow();
  });
  it("acervo vazio", () => {
    const vazio = indexar<ItemBusca>([]);
    expect(buscar(vazio, "21").resultados).toEqual([]);
    expect(buscar(vazio, "jesus").resultados).toEqual([]);
    expect(buscar(vazio, "").resultados).toEqual([]);
  });
  it("hino sem autoria, sem tonalidade ou sem letra", () => {
    const so = indexar([h(5, "Só o título")]);
    expect(buscar(so, "titulo").resultados.map((r) => r.item.numero)).toEqual([5]);
    expect(buscar(so, "sib").resultados).toEqual([]);
    expect(buscar(so, "leila").resultados).toEqual([]);
  });
});

describe("indiceDe (guarda o índice por acervo)", () => {
  it("o mesmo array devolve o mesmo índice, sem refazer", () => {
    const acervo = [h(1, "A"), h(2, "B")];
    expect(indiceDe(acervo)).toBe(indiceDe(acervo));
  });

  it("outro array (um pacote novo) tem índice próprio", () => {
    const a = [h(1, "A")];
    const b = [h(1, "A")];
    expect(indiceDe(a)).not.toBe(indiceDe(b));
  });
});
