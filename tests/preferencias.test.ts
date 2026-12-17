import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lerVoz, ajustesPadrao, cartoesPadrao, lerAjustes, lerCartoes, lerKaraoke, lerCiente, lerManterTela, lerAvisoGuardada, salvarAvisoGuardada, salvarAjustes, salvarCartoes, salvarCiente, salvarKaraoke, salvarManterTela } from "../src/lib/preferencias";
import { instalarArmazenamentoEmMemoria } from "./apoio-testes";
import { expectBooleanoPersistido, expectBooleanoSemArmazenamento, instalarArmazenamentoIndisponivel } from "./apoio-armazenamento";

// localStorage simples, em memória.
let mem: Record<string, string>;
beforeEach(() => {
  mem = instalarArmazenamentoEmMemoria();
});
afterEach(() => vi.unstubAllGlobals());

const com = (v: string) => {
  mem["prefs.cartoes"] = v;
  return lerCartoes();
};
const SO_VOZES = { ajustes: false, solo: false, vozes: true, instrumentos: false };

describe("cards abertos do player", () => {
  it("padrão: só as vozes", () => {
    expect(cartoesPadrao()).toEqual(SO_VOZES);
    expect(lerCartoes()).toEqual(SO_VOZES); // nada salvo
  });

  it("os cards são um grupo exclusivo: vale o primeiro por prioridade (vozes, solo, ajustes, instrumentos)", () => {
    expect(com('{"ajustes":true,"vozes":true,"instrumentos":true}')).toEqual(SO_VOZES);
    expect(com('{"ajustes":true,"vozes":false,"instrumentos":true}')).toEqual({ ajustes: true, solo: false, vozes: false, instrumentos: false });
    expect(com('{"ajustes":true,"solo":true,"vozes":false,"instrumentos":true}')).toEqual({ ajustes: false, solo: true, vozes: false, instrumentos: false });
    expect(com('{"ajustes":false,"vozes":false,"instrumentos":true}')).toEqual({ ajustes: false, solo: false, vozes: false, instrumentos: true });
    expect(com('{"ajustes":false,"vozes":false,"instrumentos":false}')).toEqual({ ajustes: false, solo: false, vozes: false, instrumentos: false });
  });

  it("JSON inválido ou valor que não é booleano volta ao padrão", () => {
    expect(com("{ quebrado")).toEqual(SO_VOZES);
    expect(com('{"vozes":"sim"}')).toEqual(SO_VOZES);
  });

  it("salvar e ler", () => {
    salvarCartoes({ ajustes: true, solo: false, vozes: false, instrumentos: false });
    expect(lerCartoes()).toEqual({ ajustes: true, solo: false, vozes: false, instrumentos: false });
  });

  it("o cartão \"Só a minha voz\" aberto fica lembrado e um estado antigo (sem a chave solo) lê como fechado", () => {
    salvarCartoes({ ajustes: false, solo: true, vozes: false, instrumentos: false });
    expect(lerCartoes().solo).toBe(true);
    expect(com('{"ajustes":false,"vozes":true,"instrumentos":false}').solo).toBe(false);
  });
});

describe("cartão \"Só a minha voz\" num hino de uma voz (I-67)", () => {
  it("com solo salvo aberto e sem o cartão, vale o padrão dos demais (vozes aberta)", () => {
    expect(com('{"ajustes":false,"solo":true,"vozes":false,"instrumentos":false}')).toEqual({ ajustes: false, solo: true, vozes: false, instrumentos: false }); // com o cartão: solo aberto
    mem["prefs.cartoes"] = '{"ajustes":false,"solo":true,"vozes":false,"instrumentos":false}';
    expect(lerCartoes(false)).toEqual(SO_VOZES);
  });

  it("outro cartão aberto continua valendo, e solo + outro aberto não deixa o player sem cartão", () => {
    mem["prefs.cartoes"] = '{"ajustes":false,"solo":true,"vozes":false,"instrumentos":true}';
    expect(lerCartoes(false)).toEqual({ ajustes: false, solo: false, vozes: false, instrumentos: true });
  });

  it("salvar sem o cartão mantém o solo que estava salvo (volta a valer num hino de várias vozes)", () => {
    mem["prefs.cartoes"] = '{"ajustes":false,"solo":true,"vozes":false,"instrumentos":false}';
    const c = lerCartoes(false);
    salvarCartoes(c, false);
    expect(JSON.parse(mem["prefs.cartoes"])).toEqual({ ajustes: false, solo: true, vozes: true, instrumentos: false });
    // Em um hino de várias vozes, vozes e solo abertos: vale o primeiro por prioridade (vozes); o solo salvo não some do armazenamento só por ler.
    expect(lerCartoes(true)).toEqual(SO_VOZES);
  });

  it("sem solo salvo, salvar sem o cartão não inventa um", () => {
    salvarCartoes({ ajustes: true, solo: false, vozes: false, instrumentos: false }, false);
    expect(JSON.parse(mem["prefs.cartoes"]).solo).toBe(false);
  });
});

describe("aviso de app independente (Concordo)", () => {
  it("começa sem ciência e guarda o Concordo", () => {
    expect(lerCiente()).toBe(false);
    salvarCiente();
    expect(lerCiente()).toBe(true);
  });

  it("sem armazenamento não quebra e o aviso segue à vista", () => {
    instalarArmazenamentoIndisponivel("bloqueado");
    expect(lerCiente()).toBe(false);
    expect(() => salvarCiente()).not.toThrow();
    vi.unstubAllGlobals();
  });
});

describe("manter a tela ligada", () => {
  it("vem desligado por padrão, e salvar vale entre aberturas", () => {
    expectBooleanoPersistido({ ler: lerManterTela, salvar: salvarManterTela, padrao: false });
  });

  it("sem armazenamento não quebra e vale o padrão (desligado)", () => {
    expectBooleanoSemArmazenamento({ ler: lerManterTela, salvar: salvarManterTela, padrao: false });
  });
});

describe("karaokê", () => {
  it("vem ligado por padrão, e salvar vale entre aberturas", () => {
    expectBooleanoPersistido({ ler: lerKaraoke, salvar: salvarKaraoke, padrao: true });
  });

  it("sem armazenamento (erro ao ler ou gravar) não quebra e vale o padrão", () => {
    expectBooleanoSemArmazenamento({ ler: lerKaraoke, salvar: salvarKaraoke, padrao: true });
  });
});

describe("cartões abertos de Ajustes", () => {
  const TODOS_FECHADOS = { aparencia: false, idioma: false, conteudo: false };
  const com = (v: string) => {
    mem["prefs.ajustes"] = v;
    return lerAjustes();
  };

  it("padrão: todos fechados; a chave é própria (a prefs.cartoes é do player)", () => {
    expect(ajustesPadrao()).toEqual(TODOS_FECHADOS);
    expect(lerAjustes()).toEqual(TODOS_FECHADOS); // nada salvo
    mem["prefs.cartoes"] = '{"ajustes":true,"vozes":true,"instrumentos":true}';
    expect(lerAjustes()).toEqual(TODOS_FECHADOS); // o do player não vaza para Ajustes
  });

  it("salvar e ler: os cartões são livres (vários abertos ao mesmo tempo)", () => {
    salvarAjustes({ aparencia: true, idioma: false, conteudo: true });
    expect(lerAjustes()).toEqual({ aparencia: true, idioma: false, conteudo: true });
    expect(JSON.parse(mem["prefs.ajustes"])).toEqual({ aparencia: true, idioma: false, conteudo: true });
  });

  it("valor que não é booleano volta ao padrão só naquele cartão", () => {
    expect(com('{"aparencia":true,"idioma":"sim","conteudo":1}')).toEqual({ aparencia: true, idioma: false, conteudo: false });
  });

  it("JSON inválido, lista, texto e nulo voltam ao padrão", () => {
    for (const ruim of ["{ quebrado", "[true,true,true]", "null", "7", '"aberto"', ""]) {
      expect(com(ruim), ruim).toEqual(TODOS_FECHADOS);
    }
  });

  it("chaves desconhecidas são ignoradas (Sobre e Créditos não entram)", () => {
    expect(com('{"sobre":true,"creditos":true,"conteudo":true}')).toEqual({ aparencia: false, idioma: false, conteudo: true });
    salvarAjustes({ aparencia: false, idioma: true, conteudo: false, sobre: true } as never);
    expect(JSON.parse(mem["prefs.ajustes"])).toEqual({ aparencia: false, idioma: true, conteudo: false });
  });

  it("sem armazenamento (erro ao ler ou gravar) não quebra e vale o padrão", () => {
    instalarArmazenamentoIndisponivel("bloqueado");
    expect(lerAjustes()).toEqual(TODOS_FECHADOS);
    expect(() => salvarAjustes({ aparencia: true, idioma: true, conteudo: true })).not.toThrow();
  });
});

describe("o último hino aberto (I-17)", () => {
  it("sem nada guardado é null; guarda e lê o número", async () => {
    const { lerUltimoHino, salvarUltimoHino } = await import("../src/lib/preferencias");
    expect(lerUltimoHino()).toBeNull();
    salvarUltimoHino(10);
    expect(mem["prefs.ultimo-hino"]).toBe("10");
    expect(lerUltimoHino()).toBe(10);
  });

  it("valor inválido no armazenamento (texto, zero, negativo, fração) é ignorado", async () => {
    const { lerUltimoHino } = await import("../src/lib/preferencias");
    for (const ruim of ["abc", "0", "-3", "2.5", "", "NaN"]) {
      mem["prefs.ultimo-hino"] = ruim;
      expect(lerUltimoHino(), ruim).toBeNull();
    }
  });

  it("sem armazenamento não quebra", async () => {
    const { lerUltimoHino, salvarUltimoHino } = await import("../src/lib/preferencias");
    instalarArmazenamentoIndisponivel("bloqueado");
    expect(lerUltimoHino()).toBeNull();
    expect(() => salvarUltimoHino(5)).not.toThrow();
  });
});

describe("filtro de ruído do Gravador (I-29)", () => {
  it("padrão desligado; guarda e lê cada filtro; o formato antigo (caixa) é entendido; sem armazenamento não quebra", async () => {
    const { lerFiltroDeRuido, salvarFiltroDeRuido } = await import("../src/lib/preferencias");
    expect(lerFiltroDeRuido()).toBe("desligado");
    for (const f of ["android", "rnnoise", "gtcrn", "desligado"] as const) {
      salvarFiltroDeRuido(f);
      expect(mem["prefs.reduzir-ruido"]).toBe(f);
      expect(lerFiltroDeRuido()).toBe(f);
    }
    mem["prefs.reduzir-ruido"] = "1"; // a caixa antiga ligada era o filtro do aparelho
    expect(lerFiltroDeRuido()).toBe("android");
    mem["prefs.reduzir-ruido"] = "0";
    expect(lerFiltroDeRuido()).toBe("desligado");
    mem["prefs.reduzir-ruido"] = "lixo";
    expect(lerFiltroDeRuido()).toBe("desligado");
    instalarArmazenamentoIndisponivel("bloqueado");
    expect(lerFiltroDeRuido()).toBe("desligado");
    expect(() => salvarFiltroDeRuido("rnnoise")).not.toThrow();
  });
});

describe("as duas flautas", () => {
  it("a flauta doce e a transversal sintetizadas são escolhas válidas do soprano", () => {
    for (const id of ["flauta_doce", "flauta"]) {
      mem["prefs.vozes"] = JSON.stringify({ soprano: { instrumento: id, volume: 0.5, muda: false } });
      expect(lerVoz("Soprano").instrumento).toBe(id);
    }
  });
  it("AUD-006: um gravado guardado de outra voz não vale (um baixo não aceita a flauta gravada)", () => {
    mem["prefs.vozes"] = JSON.stringify({ baixo: { instrumento: "real_flauta", volume: 0.5, muda: false } });
    expect(lerVoz("Baixo").instrumento).not.toBe("real_flauta");
    mem["prefs.vozes"] = JSON.stringify({ soprano: { instrumento: "real_flauta", volume: 0.5, muda: false } });
    expect(lerVoz("Soprano").instrumento).toBe("real_flauta");
  });
  it("cada flauta gravada é o par da sua sintetizada", async () => {
    const { gravadoEquivalente, sinteticoEquivalente } = await import("../src/lib/realista");
    expect(gravadoEquivalente("flauta")).toBe("real_flauta");
    expect(sinteticoEquivalente("real_flauta")).toBe("flauta");
    expect(gravadoEquivalente("flauta_doce")).toBe("real_flauta_doce");
    expect(sinteticoEquivalente("real_flauta_doce")).toBe("flauta_doce");
  });
});

describe("aviso de gravação guardada", () => {
  it("padrão ligado; guarda o desligado e o religado; valor estranho vale como ligado", () => {
    expectBooleanoPersistido({ ler: lerAvisoGuardada, salvar: salvarAvisoGuardada, padrao: true });
    mem["prefs.aviso-guardada"] = "talvez";
    expect(lerAvisoGuardada()).toBe(true);
  });
  it("sem armazenamento, segue ligado", () => {
    expectBooleanoSemArmazenamento({ ler: lerAvisoGuardada, salvar: salvarAvisoGuardada, padrao: true });
  });
});
