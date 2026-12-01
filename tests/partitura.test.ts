import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ESCALAS_PARTITURA,
  CONSULTA_PAISAGEM,
  ZOOM_PADRAO,
  escalaDoZoom,
  estadoDaPartitura,
  partituraDoHino,
  tomAtivo,
  tonsInstalados,
  limitarZoom,
  normalizarZoom,
  passoDaEscala,
  temAbaPartitura,
  varianteDaTela,
} from "../src/lib/partitura";
import { lerZoomPartitura, salvarZoomPartitura } from "../src/lib/preferencias";

describe("quando a aba Partitura aparece (decisão do responsável)", () => {
  it("com pacote importado: só nos hinos que têm partitura", () => {
    expect(estadoDaPartitura([1, 283, 457], 283)).toBe("tem");
    expect(estadoDaPartitura([1, 283, 457], 276)).toBe("nao_tem");
    expect(temAbaPartitura("tem")).toBe(true);
    expect(temAbaPartitura("nao_tem")).toBe(false);
  });

  it("sem nenhuma partitura instalada: a aba aparece, com o aviso para Ajustes (qualquer hino)", () => {
    for (const numero of [1, 283, 999]) {
      expect(estadoDaPartitura([], numero)).toBe("sem_pacote");
    }
    expect(temAbaPartitura("sem_pacote")).toBe(true);
  });

  it("o número tem de ser exatamente o do hino (nada de comparação frouxa)", () => {
    expect(estadoDaPartitura([28], 283)).toBe("nao_tem");
    expect(estadoDaPartitura([283], 28)).toBe("nao_tem");
    expect(estadoDaPartitura([1], NaN)).toBe("nao_tem");
    expect(estadoDaPartitura([], NaN)).toBe("sem_pacote");
  });
});

describe("zoom da partitura", () => {
  it("9 passos de 50% a 400%, crescentes, com o padrão (100%, cabe na tela) no meio e dá para diminuir e aumentar", () => {
    expect(ESCALAS_PARTITURA).toHaveLength(9);
    expect(ESCALAS_PARTITURA[0]).toBe(0.5);
    expect(ESCALAS_PARTITURA[ESCALAS_PARTITURA.length - 1]).toBe(4);
    expect(ESCALAS_PARTITURA[ZOOM_PADRAO]).toBe(1);
    expect(ZOOM_PADRAO).toBeGreaterThan(0); // há passos menores que o padrão
    expect(ZOOM_PADRAO).toBeLessThan(ESCALAS_PARTITURA.length - 1); // e maiores
    for (let i = 1; i < ESCALAS_PARTITURA.length; i++) expect(ESCALAS_PARTITURA[i]).toBeGreaterThan(ESCALAS_PARTITURA[i - 1]);
  });

  it("limitarZoom: dentro dos limites; fora vira o limite; inválido vira o padrão", () => {
    expect(limitarZoom(0)).toBe(0);
    expect(limitarZoom(8)).toBe(8);
    expect(limitarZoom(-3)).toBe(0);
    expect(limitarZoom(99)).toBe(8);
    expect(limitarZoom(2.6)).toBe(3);
    for (const ruim of [NaN, Infinity, "2", null, undefined, {}, []]) expect(limitarZoom(ruim)).toBe(ZOOM_PADRAO);
  });

  it("escalaDoZoom devolve a escala do passo, também fora dos limites", () => {
    expect(escalaDoZoom(0)).toBe(0.5);
    expect(escalaDoZoom(ZOOM_PADRAO)).toBe(1);
    expect(escalaDoZoom(6)).toBe(2);
    expect(escalaDoZoom(100)).toBe(4);
    expect(escalaDoZoom(-1)).toBe(0.5);
  });

  it("passoDaEscala: só os degraus exatos valem; o resto volta ao padrão", () => {
    for (const [i, e] of ESCALAS_PARTITURA.entries()) expect(passoDaEscala(e)).toBe(i);
    for (const ruim of [1.1, 0.7, 5, 0, -1, NaN, "1", null, undefined, {}]) expect(passoDaEscala(ruim), String(ruim)).toBe(ZOOM_PADRAO);
  });

  it("normalizarZoom lê a ESCALA guardada e ignora a chave antiga (índice de quando os degraus eram outros)", () => {
    expect(normalizarZoom({ escala: 1.25 })).toBe(4);
    expect(normalizarZoom({ escala: 0.8 })).toBe(2);
    for (const ruim of [null, undefined, 3, "x", true, [], {}, { escala: "1.25" }, { escala: 7 }, { zoom: 3 }, { zoom: 0 }]) {
      expect(normalizarZoom(ruim), JSON.stringify(ruim)).toBe(ZOOM_PADRAO);
    }
  });
});

describe("zoom salvo no aparelho", () => {
  let mem: Record<string, string>;
  beforeEach(() => {
    mem = {};
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => (k in mem ? mem[k] : null),
      setItem: (k: string, v: string) => {
        mem[k] = String(v);
      },
    });
  });

  it("nada salvo: padrão; salva a ESCALA e lê de volta o mesmo passo", () => {
    expect(lerZoomPartitura()).toBe(ZOOM_PADRAO);
    salvarZoomPartitura(6);
    expect(mem["prefs.partitura"]).toBe('{"escala":2}');
    expect(lerZoomPartitura()).toBe(6);
    salvarZoomPartitura(0); // dá para guardar um tamanho menor que o padrão
    expect(mem["prefs.partitura"]).toBe('{"escala":0.5}');
    expect(lerZoomPartitura()).toBe(0);
  });

  it("o que estava salvo no formato antigo ({zoom: índice}) não vira um tamanho errado: volta ao padrão", () => {
    mem["prefs.partitura"] = '{"zoom":4}';
    expect(lerZoomPartitura()).toBe(ZOOM_PADRAO);
  });

  it("JSON quebrado, valor estranho ou armazenamento indisponível: padrão, sem erro", () => {
    mem["prefs.partitura"] = "{ quebrado";
    expect(lerZoomPartitura()).toBe(ZOOM_PADRAO);
    mem["prefs.partitura"] = '{"escala":999}';
    expect(lerZoomPartitura()).toBe(ZOOM_PADRAO);
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("sem armazenamento");
      },
      setItem: () => {
        throw new Error("sem armazenamento");
      },
    });
    expect(lerZoomPartitura()).toBe(ZOOM_PADRAO);
    expect(() => salvarZoomPartitura(2)).not.toThrow();
  });
});

describe("versão da partitura para a tela (retrato ou paisagem)", () => {
  it("tela larga pede a paisagem e tela estreita o retrato", () => {
    expect(varianteDaTela(true)).toBe("paisagem");
    expect(varianteDaTela(false)).toBe("retrato");
  });

  it("o ponto de corte é 36rem: celular em pé fica no retrato, deitado e tablet na paisagem", () => {
    expect(CONSULTA_PAISAGEM).toBe("(min-width: 36rem)");
    const px = Number(/\((?:min-width): (\d+)rem\)/.exec(CONSULTA_PAISAGEM)![1]) * 16;
    expect(px).toBe(576);
    expect(412).toBeLessThan(px); // celular em pé comum (412 dp) e até 540 dp
    expect(540).toBeLessThan(px);
    expect(640).toBeGreaterThanOrEqual(px); // celular deitado, tablet pequeno
    expect(915).toBeGreaterThanOrEqual(px);
  });
});

describe("o tom (instrumento) das partituras", () => {
  const instaladas = { sib: [1, 2, 3], la: [1], do: [] as number[] };

  it("tonsInstalados lista na ordem dos tons e ignora o tom vazio", () => {
    expect(tonsInstalados({})).toEqual([]);
    expect(tonsInstalados(instaladas)).toEqual(["la", "sib"]);
    expect(tonsInstalados({ sib: [1], re: [2], do: [3] })).toEqual(["do", "re", "sib"]);
  });

  it("tomAtivo: o escolhido, se estiver instalado; senão o primeiro instalado; null sem nenhum", () => {
    expect(tomAtivo(instaladas, "sib")).toBe("sib");
    expect(tomAtivo(instaladas, "fa")).toBe("la"); // escolhido mas não instalado
    expect(tomAtivo(instaladas, "do")).toBe("la"); // instalado "vazio" não conta
    expect(tomAtivo(instaladas, null)).toBe("la");
    expect(tomAtivo({}, "sib")).toBeNull();
  });

  it("partituraDoHino: o tom ativo se tem o hino; senão outro tom instalado que tem; senão nao_tem; sem nenhum tom, sem_pacote", () => {
    expect(partituraDoHino({}, null, 1)).toEqual({ estado: "sem_pacote", tom: null });
    expect(partituraDoHino(instaladas, "sib", 2)).toEqual({ estado: "tem", tom: "sib" });
    expect(partituraDoHino(instaladas, "la", 2)).toEqual({ estado: "tem", tom: "sib" }); // o Lá não tem o 2: cai no Si♭
    expect(partituraDoHino(instaladas, "sib", 1)).toEqual({ estado: "tem", tom: "sib" });
    expect(partituraDoHino(instaladas, "sib", 99)).toEqual({ estado: "nao_tem", tom: null });
  });
});
