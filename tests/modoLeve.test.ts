import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAVE_MODO_LEVE, CHAVE_QUALIDADE_SOM, NIVEIS, NIVEIS_IDS, NIVEL_PADRAO, RAM_SUGESTAO_GB, definirNivel, deveSugerir, dispensarSugestao, lerPref, memoriaDoAparelho, migrarPrefAntiga, nivelAtual } from "../src/lib/modoLeve";
import { aoMedir, criarContexto, opcoesDoContexto, ultimaMedida } from "../src/lib/saidaAudio";
import { Sintetizador } from "../src/lib/sintetizador";
import { FakeCtx, op, reg, vozes } from "./apoio-sintetizador";

const guardado = new Map<string, string>();
let falharArmazenamento = false;
let falharSoGravar = false;
let opcoesRecebidas: { latencyHint?: string; sampleRate?: number }[] = [];
let ignorarTaxa = false;

beforeEach(() => {
  guardado.clear();
  falharArmazenamento = false;
  falharSoGravar = false;
  ignorarTaxa = false;
  opcoesRecebidas = [];
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => {
      if (falharArmazenamento) throw new Error("sem armazenamento");
      return guardado.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (falharArmazenamento || falharSoGravar) throw new Error("cheio");
      guardado.set(k, v);
    },
  });
  definirNivel("alto"); // uma gravação bem-sucedida solta a escolha da sessão que um teste anterior deixou em memória (armazenamento falho)
  guardado.clear();
  // O falso do sintetizador, agora guardando as opções que o app passa ao construtor e devolvendo a taxa pedida (ou a do aparelho, 48 kHz).
  vi.stubGlobal(
    "AudioContext",
    class extends FakeCtx {
      constructor(opcoes?: { latencyHint?: string; sampleRate?: number }) {
        super();
        opcoesRecebidas.push(opcoes ?? {});
        this.sampleRate = ignorarTaxa ? 48000 : (opcoes?.sampleRate ?? 48000);
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const ram = (deviceMemory: unknown) => vi.stubGlobal("navigator", { deviceMemory });

describe("a tabela de níveis", () => {
  it("tem 4 níveis, com as taxas, os limites e o hint combinados", () => {
    expect(NIVEIS_IDS).toEqual(["levissimo", "leve", "medio", "alto"]);
    expect(NIVEIS.levissimo).toEqual({ taxa: 16000, limite: 0, hint: "playback" });
    expect(NIVEIS.leve).toEqual({ taxa: 24000, limite: 2, hint: "playback" });
    expect(NIVEIS.medio).toEqual({ taxa: 32000, limite: 3, hint: "playback" });
    expect(NIVEIS.alto).toEqual({}); // sem taxa forçada (nada de 48 kHz), sem limite, sem hint
  });
  it("o padrão é o Leve", () => {
    expect(NIVEL_PADRAO).toBe("leve");
  });
});

describe("ler a preferência", () => {
  it("sem nada guardado: sem escolha, vale o padrão (Leve), e nada é gravado na leitura", () => {
    expect(lerPref()).toEqual({ dispensado: false });
    expect(nivelAtual()).toBe("leve");
    expect(guardado.size).toBe(0);
  });
  it("a chave nova válida vale", () => {
    guardado.set(CHAVE_QUALIDADE_SOM, '{"nivel":"medio","dispensado":true}');
    expect(lerPref()).toEqual({ nivel: "medio", dispensado: true });
    expect(nivelAtual()).toBe("medio");
  });
  it("lixo na chave nova vira o padrão", () => {
    for (const lixo of ["não é json", "42", "null", "[]", '{"nivel":"ultra"}', '{"nivel":1}', '{"nivel":"alto","dispensado":"x"}']) {
      guardado.set(CHAVE_QUALIDADE_SOM, lixo);
      expect(lerPref()).toEqual({ dispensado: false });
      expect(nivelAtual()).toBe(NIVEL_PADRAO);
    }
  });
  it("lixo na chave nova NÃO reaproveita a chave antiga presente: cai no padrão", () => {
    guardado.set(CHAVE_QUALIDADE_SOM, "lixo");
    guardado.set(CHAVE_MODO_LEVE, '{"ligado":true,"dispensado":true}');
    expect(lerPref()).toEqual({ dispensado: false });
  });
  it("a chave nova válida vence a antiga", () => {
    guardado.set(CHAVE_QUALIDADE_SOM, '{"nivel":"levissimo","dispensado":true}');
    guardado.set(CHAVE_MODO_LEVE, '{"ligado":true,"dispensado":true}');
    expect(nivelAtual()).toBe("levissimo");
  });
  it("escolher guarda o nível e encerra a sugestão; dispensar guarda só o `dispensado`", () => {
    dispensarSugestao();
    expect(lerPref()).toEqual({ dispensado: true });
    expect(JSON.parse(guardado.get(CHAVE_QUALIDADE_SOM)!)).toEqual({ dispensado: true });
    definirNivel("medio");
    expect(lerPref()).toEqual({ nivel: "medio", dispensado: true });
    dispensarSugestao();
    expect(lerPref()).toEqual({ nivel: "medio", dispensado: true });
  });
});

describe("migrar o modo leve de antes", () => {
  it("ligado vira Leve, em qualquer RAM", () => {
    for (const memoria of [null, 1, 8]) expect(migrarPrefAntiga({ texto: '{"ligado":true,"dispensado":true}', memoria })).toEqual({ nivel: "leve", dispensado: true });
    expect(migrarPrefAntiga({ texto: '{"ligado":true}', memoria: 2 })).toEqual({ nivel: "leve", dispensado: true });
  });
  it("desligado e dispensado (ambíguo): Alto só com RAM desconhecida ou acima de 4 GB", () => {
    const texto = '{"ligado":false,"dispensado":true}';
    expect(migrarPrefAntiga({ texto, memoria: null })).toEqual({ nivel: "alto", dispensado: true });
    expect(migrarPrefAntiga({ texto, memoria: 6 })).toEqual({ nivel: "alto", dispensado: true });
    expect(migrarPrefAntiga({ texto, memoria: 8 })).toEqual({ nivel: "alto", dispensado: true });
    expect(migrarPrefAntiga({ texto, memoria: 4 })).toEqual({ dispensado: true }); // sem escolha: vale o padrão
    expect(migrarPrefAntiga({ texto, memoria: 2 })).toEqual({ dispensado: true });
  });
  it("antigo sem nada, nunca decidido ou lixo: padrão", () => {
    for (const texto of [null, "não é json", "42", "null", "{}", '{"ligado":false,"dispensado":false}', '{"ligado":"sim","dispensado":"x"}']) {
      expect(migrarPrefAntiga({ texto, memoria: 8 })).toEqual({ dispensado: false });
    }
  });
  it("é pura e idempotente: ler duas vezes dá o mesmo e não grava nem apaga nada", () => {
    guardado.set(CHAVE_MODO_LEVE, '{"ligado":true,"dispensado":true}');
    const a = lerPref();
    expect(lerPref()).toEqual(a);
    expect(a).toEqual({ nivel: "leve", dispensado: true });
    expect([...guardado.keys()]).toEqual([CHAVE_MODO_LEVE]);
  });
  it("lerPref migra a chave antiga lendo a RAM do aparelho", () => {
    guardado.set(CHAVE_MODO_LEVE, '{"ligado":false,"dispensado":true}');
    ram(8);
    expect(nivelAtual()).toBe("alto");
    ram(2);
    expect(nivelAtual()).toBe("leve");
  });
  it("se gravar falha depois da migração, a leitura segue igual (sem efeito colateral)", () => {
    guardado.set(CHAVE_MODO_LEVE, '{"ligado":true,"dispensado":true}');
    falharSoGravar = true;
    expect(lerPref()).toEqual({ nivel: "leve", dispensado: true });
    expect(lerPref()).toEqual({ nivel: "leve", dispensado: true });
  });
  it("depois de escolher, a chave nova vence a antiga", () => {
    guardado.set(CHAVE_MODO_LEVE, '{"ligado":true,"dispensado":true}');
    definirNivel("alto");
    expect(nivelAtual()).toBe("alto");
  });
});

describe("armazenamento falhando", () => {
  it("ler lançando erro: vale o padrão (Leve), e nada lança", () => {
    falharArmazenamento = true;
    expect(lerPref()).toEqual({ dispensado: false });
    expect(nivelAtual()).toBe("leve");
  });
  it("gravar falhando: a escolha vale na sessão (em memória)", () => {
    falharArmazenamento = true;
    expect(() => definirNivel("levissimo")).not.toThrow();
    expect(nivelAtual()).toBe("levissimo");
    expect(() => dispensarSugestao()).not.toThrow();
    expect(lerPref()).toEqual({ nivel: "levissimo", dispensado: true });
  });
});

describe("quando sugerir", () => {
  const pref = { dispensado: false };
  it("sugere o Levíssimo com a RAM conhecida e até 2 GB", () => {
    expect(RAM_SUGESTAO_GB).toBe(2);
    for (const memoria of [0.25, 1, 2]) expect(deveSugerir({ memoria, pref })).toBe(true);
  });
  it("não sugere acima de 2 GB, nem quando o WebView não informa (o padrão já é Leve)", () => {
    for (const memoria of [3, 4, 6, 8]) expect(deveSugerir({ memoria, pref })).toBe(false);
    expect(deveSugerir({ memoria: null, pref })).toBe(false);
  });
  it("não sugere depois de escolher um nível ou de dispensar", () => {
    expect(deveSugerir({ memoria: 2, pref: { nivel: "leve", dispensado: false } })).toBe(false);
    expect(deveSugerir({ memoria: 2, pref: { dispensado: true } })).toBe(false);
  });
  it("lê a RAM do `navigator.deviceMemory` e ignora o que não é número válido", () => {
    ram(2);
    expect(memoriaDoAparelho()).toBe(2);
    for (const lixo of [undefined, "4", 0, -1, NaN, Infinity]) {
      ram(lixo);
      expect(memoriaDoAparelho()).toBeNull();
    }
    vi.stubGlobal("navigator", undefined);
    expect(memoriaDoAparelho()).toBeNull();
  });
});

describe("o que cada nível muda no contexto de áudio", () => {
  it("sem nível (afinador, metrônomo), as opções são as de sempre", () => {
    expect(opcoesDoContexto({ modo: "automatico" })).toEqual({});
    expect(opcoesDoContexto({ modo: "atraso" })).toEqual({ latencyHint: "interactive" });
  });
  it("Alto: as opções do modo, sem taxa e sem o hint (como o desligado de antes)", () => {
    expect(opcoesDoContexto({ modo: "automatico", nivel: "alto" })).toEqual({});
    expect(opcoesDoContexto({ modo: "estavel", nivel: "alto" })).toEqual({ latencyHint: "playback" });
  });
  it("Levíssimo, Leve e Médio: a taxa do nível e `playback` no Automático", () => {
    expect(opcoesDoContexto({ modo: "automatico", nivel: "levissimo" })).toEqual({ latencyHint: "playback", sampleRate: 16000 });
    expect(opcoesDoContexto({ modo: "automatico", nivel: "leve" })).toEqual({ latencyHint: "playback", sampleRate: 24000 });
    expect(opcoesDoContexto({ modo: "automatico", nivel: "medio" })).toEqual({ latencyHint: "playback", sampleRate: 32000 });
  });
  it("o modo escolhido para a rota continua valendo; só a taxa muda", () => {
    expect(opcoesDoContexto({ modo: "atraso", nivel: "leve" })).toEqual({ latencyHint: "interactive", sampleRate: 24000 });
    expect(opcoesDoContexto({ modo: "medio", nivel: "levissimo" })).toEqual({ latencyHint: "balanced", sampleRate: 16000 });
    expect(opcoesDoContexto({ modo: "estavel", nivel: "medio" })).toEqual({ latencyHint: "playback", sampleRate: 32000 });
  });
  it("criarContexto() sem nível não pede nada; com nível, pede a taxa dele", () => {
    criarContexto();
    criarContexto({ nivel: "leve" });
    criarContexto({ nivel: "alto" });
    expect(opcoesRecebidas).toEqual([{}, { latencyHint: "playback", sampleRate: 24000 }, {}]);
  });
  it("se o navegador recusar a taxa, refaz sem ela (qualquer nível com taxa) e o som toca", () => {
    vi.stubGlobal(
      "AudioContext",
      class extends FakeCtx {
        constructor(opcoes?: { sampleRate?: number }) {
          super();
          opcoesRecebidas.push(opcoes ?? {});
          if (opcoes?.sampleRate) throw new Error("taxa não suportada");
        }
      },
    );
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const nivel of ["levissimo", "leve", "medio"] as const) {
      opcoesRecebidas = [];
      expect(() => criarContexto({ nivel })).not.toThrow();
      expect(opcoesRecebidas).toEqual([{ latencyHint: "playback", sampleRate: NIVEIS[nivel].taxa }, {}]);
    }
  });
  it("registra a taxa pedida e a que valeu; a diferença fica visível na medida e no console", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    let avisos = 0;
    const parar = aoMedir(() => avisos++);
    criarContexto({ nivel: "leve" });
    expect(ultimaMedida()).toMatchObject({ nivel: "leve", taxa: 24000, taxaPedida: 24000 });
    expect(aviso).not.toHaveBeenCalled();
    ignorarTaxa = true; // o navegador "aceita" mas entrega 48 kHz
    criarContexto({ nivel: "levissimo" });
    expect(ultimaMedida()).toMatchObject({ nivel: "levissimo", taxa: 48000, taxaPedida: 16000 });
    expect(aviso).toHaveBeenCalledTimes(1);
    criarContexto({ nivel: "alto" });
    expect(ultimaMedida()).toMatchObject({ nivel: "alto", taxaPedida: null });
    expect(aviso).toHaveBeenCalledTimes(1);
    expect(avisos).toBe(3);
    parar();
  });
});

describe("o Sintetizador e os níveis", () => {
  it("sem escolha, o contexto nasce no padrão: 24 kHz e `playback`", async () => {
    await new Sintetizador().tocar(vozes, op(60));
    expect(opcoesRecebidas).toEqual([{ latencyHint: "playback", sampleRate: 24000 }]);
  });
  it("cada nível cria o contexto com a sua taxa; o Alto, sem opções", async () => {
    const esperado = { levissimo: { latencyHint: "playback", sampleRate: 16000 }, leve: { latencyHint: "playback", sampleRate: 24000 }, medio: { latencyHint: "playback", sampleRate: 32000 }, alto: {} };
    for (const nivel of NIVEIS_IDS) {
      opcoesRecebidas = [];
      definirNivel(nivel);
      await new Sintetizador().tocar(vozes, op(60));
      expect(opcoesRecebidas).toEqual([esperado[nivel]]);
    }
  });
  it("trocar entre QUAISQUER dois níveis fecha o contexto velho e cria outro (sem vazar AudioContext)", async () => {
    const s = new Sintetizador();
    let anteriores = 0;
    for (const [de, para] of [["alto", "leve"], ["leve", "levissimo"], ["levissimo", "medio"], ["medio", "alto"], ["alto", "medio"]] as const) {
      definirNivel(de);
      await s.tocar(vozes, op(60));
      const antes = reg.ctxs.length;
      definirNivel(para);
      await s.tocar(vozes, op(60));
      expect(reg.ctxs.length).toBe(antes + 1);
      expect(reg.ctxs[antes - 1]!.state).toBe("closed");
      expect(reg.ctxs.filter((c) => c.state !== "closed")).toHaveLength(1);
      anteriores++;
    }
    expect(anteriores).toBe(5);
  });
  it("sem mudar o nível, o contexto é reaproveitado (inclusive no Alto, cuja chave não tem sufixo)", async () => {
    for (const nivel of ["alto", "leve"] as const) {
      reg.ctxs.length = 0;
      definirNivel(nivel);
      const s = new Sintetizador();
      await s.tocar(vozes, op(60));
      await s.tocar(vozes, op(60));
      expect(reg.ctxs).toHaveLength(1);
    }
  });
  it("o nível vale a partir do próximo agendamento: um novo `tocar` (como o salto na barra) já refaz o contexto", async () => {
    const s = new Sintetizador();
    await s.tocar(vozes, op(60));
    definirNivel("levissimo");
    await s.tocar(vozes, op(60), { aPartirDe: 4 });
    expect(opcoesRecebidas.at(-1)).toEqual({ latencyHint: "playback", sampleRate: 16000 });
  });
});
