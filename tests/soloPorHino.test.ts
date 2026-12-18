// I-67, "Só a minha voz": o estado por hino, a aplicação em `efetivo()`, a memória no aparelho (com limite) e que o atalho não vaza para outro hino
// nem para as preferências de voz de todos os hinos (`prefs.vozes`).
import { describe, expect, it } from "vitest";
import { comArmazenamentoEmMemoria, instalarArmazenamentoIndisponivel } from "./apoio-armazenamento";
import { efetivo, mudaOuvida, type Config } from "../src/lib/reproducaoPlano";
import {
  CHAVE_SOLO,
  GANHO_DAS_OUTRAS,
  LIMITE_DE_HINOS,
  chaveDoSolo,
  gravarSolo,
  lerLembrada,
  lerSolo,
  normalizarSolos,
  type Solo,
} from "../src/lib/soloPorHino";
import { aposOpcao, memoriaInicial } from "../src/lib/soloSeletor";

const NOMES = ["Soprano", "Contralto", "Tenor", "Baixo"];

/** Uma configuração de quatro vozes: volumes 1, 0,8, 0,6 e 0,4, com o baixo desligado no cartão Vozes. */
const cfg = (solo: Solo | null): Config => ({ andamento: 90, transposicao: 0, instrumentos: [], volumes: [1, 0.8, 0.6, 0.4], mudas: [false, false, false, true], solo });
/** Grava a escolha de um hino de quatro vozes (`NOMES`). */
const lembrar = (chave: string, solo: Solo | null) => gravarSolo(chave, { nomes: NOMES, solo });
const ganhos = (c: Config) => NOMES.map((_, i) => efetivo(c, i));

describe("efetivo com o atalho", () => {
  it("sem escolha, toca como hoje (volume, ou 0 se muda)", () => {
    expect(ganhos(cfg(null))).toEqual([1, 0.8, 0.6, 0]);
  });

  it("à frente: a voz no volume dela e as outras baixas, não mudas (a muda continua muda)", () => {
    expect(ganhos(cfg({ voz: 2, modo: "frente" }))).toEqual([GANHO_DAS_OUTRAS, 0.8 * GANHO_DAS_OUTRAS, 0.6, 0]);
    expect(GANHO_DAS_OUTRAS).toBeGreaterThan(0);
  });

  it("à frente numa voz desligada no cartão Vozes: ela toca no volume dela", () => {
    expect(efetivo(cfg({ voz: 3, modo: "frente" }), 3)).toBe(0.4);
    expect(mudaOuvida(cfg({ voz: 3, modo: "frente" }), 3)).toBe(false);
  });

  it("tirar: só a voz escolhida cala, e as outras ficam como estão", () => {
    const c = cfg({ voz: 0, modo: "sem" });
    expect(ganhos(c)).toEqual([0, 0.8, 0.6, 0]);
    expect(NOMES.map((_, i) => mudaOuvida(c, i))).toEqual([true, false, false, true]);
  });
});

describe("memória por hino", () => {
  const armazenamento = comArmazenamentoEmMemoria();
  const chave = chaveDoSolo("ccb", 10);

  it("a chave distingue o hinário (o de exemplo pode repetir números)", () => {
    expect(chaveDoSolo("ccb", 10)).not.toBe(chaveDoSolo("exemplo", 10));
    expect(chaveDoSolo(undefined, 10)).toBe("#10");
  });

  it("lembra a escolha de um hino, e só dele", () => {
    lembrar(chave, { voz: 2, modo: "frente" });
    expect(lerSolo(chave, NOMES)).toEqual({ voz: 2, modo: "frente" });
    expect(lerSolo(chaveDoSolo("ccb", 20), NOMES)).toBeNull();
    expect(lerSolo(chaveDoSolo("exemplo", 10), NOMES)).toBeNull();
  });

  it("voltar ao conjunto (Desligado) desliga o atalho, mas LEMBRA a voz e o modo: ida e volta pelo armazenamento", () => {
    lembrar(chave, { voz: 2, modo: "sem" });
    lembrar(chave, null);
    expect(lerSolo(chave, NOMES)).toBeNull();
    // "reabrir o app" = reler do armazenamento
    expect(lerLembrada(chave, NOMES)).toEqual({ voz: 2, modo: "sem" });
    expect(memoriaInicial(lerSolo(chave, NOMES), lerLembrada(chave, NOMES))).toEqual({ ultimo: "sem", preparado: null, ultimaVoz: 2 });
    // Destacar depois volta à voz lembrada
    const e = { solo: null, memoria: memoriaInicial(null, lerLembrada(chave, NOMES)) };
    expect(aposOpcao(e, "frente").solo).toEqual({ voz: 2, modo: "frente" });
    // ligado, o atalho sobrevive a reler; sem nada lembrado, nada a ler
    lembrar(chave, { voz: 1, modo: "frente" });
    expect(lerSolo(chave, NOMES)).toEqual({ voz: 1, modo: "frente" });
    expect(lerLembrada(chaveDoSolo("ccb", 77), NOMES)).toBeNull();
  });

  it("Desligado sem nenhuma voz lembrada não guarda nada, e a voz lembrada some se o nome dela mudou", () => {
    lembrar(chave, null);
    expect(JSON.parse(armazenamento.mem[CHAVE_SOLO])).toEqual([]);
    lembrar(chave, { voz: 2, modo: "sem" });
    lembrar(chave, null);
    expect(lerLembrada(chave, ["Soprano", "Contralto", "Parte IV", "Baixo"])).toBeNull();
  });

  it("uma entrada de versão antiga (sem `a`) vale como ligada", () => {
    armazenamento.mem[CHAVE_SOLO] = JSON.stringify([{ h: chave, v: 1, n: "Contralto", m: "frente" }]);
    expect(lerSolo(chave, NOMES)).toEqual({ voz: 1, modo: "frente" });
  });

  it("não vale se a voz mudou de nome ou não existe mais (hinário atualizado)", () => {
    lembrar(chave, { voz: 3, modo: "frente" });
    expect(lerSolo(chave, ["Soprano", "Contralto", "Tenor", "Parte IV"])).toBeNull();
    expect(lerSolo(chave, ["Soprano", "Contralto"])).toBeNull();
  });

  it("guarda no máximo LIMITE_DE_HINOS hinos; o mais antigo sai, e regravar um hino o torna o mais novo", () => {
    for (let n = 1; n <= LIMITE_DE_HINOS; n++) lembrar(chaveDoSolo("ccb", n), { voz: 0, modo: "frente" });
    lembrar(chaveDoSolo("ccb", 1), { voz: 1, modo: "sem" }); // o 1 vira o mais novo
    lembrar(chaveDoSolo("ccb", 999), { voz: 0, modo: "frente" }); // sai o 2, o mais antigo agora
    expect(JSON.parse(armazenamento.mem[CHAVE_SOLO])).toHaveLength(LIMITE_DE_HINOS);
    expect(lerSolo(chaveDoSolo("ccb", 2), NOMES)).toBeNull();
    expect(lerSolo(chaveDoSolo("ccb", 1), NOMES)).toEqual({ voz: 1, modo: "sem" });
    expect(lerSolo(chaveDoSolo("ccb", 999), NOMES)).not.toBeNull();
  });

  it("lixo guardado é ignorado sem quebrar", () => {
    armazenamento.mem[CHAVE_SOLO] = "{não é json";
    expect(lerSolo(chave, NOMES)).toBeNull();
    armazenamento.mem[CHAVE_SOLO] = JSON.stringify({ h: chave });
    expect(lerSolo(chave, NOMES)).toBeNull();
  });

  it("sem armazenamento: não quebra e não lembra", () => {
    instalarArmazenamentoIndisponivel();
    expect(() => lembrar(chave, { voz: 0, modo: "frente" })).not.toThrow();
    expect(lerSolo(chave, NOMES)).toBeNull();
  });
});

describe("normalizarSolos", () => {
  const g = (h: string, v = 0) => ({ h, v, n: "Soprano", m: "frente" });

  it("fica só o que vale, sem hino repetido (vale o mais novo) e no limite", () => {
    expect(normalizarSolos(null)).toEqual([]);
    expect(normalizarSolos([g("a"), { h: "b", v: -1, n: "x", m: "frente" }, { h: "c", v: 0, n: "x", m: "solo" }, 3, g("a", 2)])).toEqual([g("a", 2)]);
    const muitos = Array.from({ length: LIMITE_DE_HINOS + 5 }, (_, i) => g(`#${i}`));
    const r = normalizarSolos(muitos);
    expect(r).toHaveLength(LIMITE_DE_HINOS);
    expect(r[0].h).toBe("#5");
  });
});
