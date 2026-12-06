import { describe, expect, it, vi } from "vitest";
import { decidirGravarComOHino, desfazerDoHino, gravarComOHino, type Atores, type EntradaDaDecisao } from "../src/lib/gravarComOHino";
import type { ResultadoDeIniciar } from "../src/lib/gravacaoEmCursoDeps";

const base: EntradaDaDecisao = { gravando: false, fone: true, escutando: false, hino: "parado" };
const decidir = (e: Partial<EntradaDaDecisao>) => decidirGravarComOHino({ ...base, ...e });

describe("decidir gravar com o hino (I-49, fase 2)", () => {
  it("com fone e o hino parado: toca o hino do início e grava", () => {
    expect(decidir({})).toEqual({ tipo: "gravar", hino: "iniciar" });
  });

  it("com fone e o hino pausado: continua o hino (a gravação sai com contexto) e grava", () => {
    expect(decidir({ hino: "pausado" })).toEqual({ tipo: "gravar", hino: "continuar" });
  });

  it("com fone e o hino já tocando: deixa tocar e grava", () => {
    expect(decidir({ hino: "tocando" })).toEqual({ tipo: "gravar", hino: "ja-tocando" });
  });

  it("sem fone: só grava, qualquer que seja o estado do hino (o alto-falante entraria na gravação)", () => {
    for (const hino of ["parado", "pausado", "tocando"] as const) {
      expect(decidir({ fone: false, hino })).toEqual({ tipo: "gravar", hino: "nao-tocar" });
    }
  });

  it("o Qual nota ouvindo o microfone bloqueia o botão, com ou sem fone", () => {
    expect(decidir({ escutando: true })).toEqual({ tipo: "bloqueado", motivo: "escutando" });
    expect(decidir({ escutando: true, fone: false, hino: "tocando" })).toEqual({ tipo: "bloqueado", motivo: "escutando" });
  });

  it("já gravando, o botão para (vence tudo: o Parar nunca fica indisponível)", () => {
    for (const fone of [true, false]) {
      for (const hino of ["parado", "pausado", "tocando"] as const) {
        expect(decidir({ gravando: true, fone, hino, escutando: true })).toEqual({ tipo: "parar" });
      }
    }
  });

  it("desfazer: pára o que começou, pausa o que continuou, nada nos outros", () => {
    expect(desfazerDoHino("iniciar")).toBe("parar");
    expect(desfazerDoHino("continuar")).toBe("pausar");
    expect(desfazerDoHino("ja-tocando")).toBeNull();
    expect(desfazerDoHino("nao-tocar")).toBeNull();
  });
});

const ok: ResultadoDeIniciar = { cancelada: false, erro: null, filtroFalhou: null };

function atores(resultado: ResultadoDeIniciar | null, { tocando = true, servicoExiste = true }: { tocando?: boolean; servicoExiste?: boolean } = {}) {
  const ordem: string[] = [];
  const a: Atores = {
    hino: {
      iniciar: vi.fn(async () => void ordem.push("hino:iniciar")),
      continuar: vi.fn(async () => void ordem.push("hino:continuar")),
      parar: vi.fn(() => void ordem.push("hino:parar")),
      pausar: vi.fn(async () => void ordem.push("hino:pausar")),
      tocando: () => tocando,
    },
    gravar: vi.fn(async () => (ordem.push("gravar"), resultado)),
    servicoExiste,
  };
  return { a, ordem };
}

describe("gravar com o hino: a ação", () => {
  it("toca o hino ANTES de pedir o microfone (o contexto é lido quando ele chega) e exige o serviço onde ele existe", async () => {
    const { a, ordem } = atores(ok);
    expect(await gravarComOHino("iniciar", a)).toEqual({ tipo: "gravando" });
    expect(ordem).toEqual(["hino:iniciar", "gravar"]);
    expect(a.gravar).toHaveBeenCalledWith({ exigirServico: true });
  });

  it("hino pausado: continua e grava", async () => {
    const { a, ordem } = atores(ok);
    await gravarComOHino("continuar", a);
    expect(ordem).toEqual(["hino:continuar", "gravar"]);
  });

  it("sem fone ou com o hino já tocando, não mexe no hino", async () => {
    for (const c of ["nao-tocar", "ja-tocando"] as const) {
      const { a, ordem } = atores(ok);
      expect(await gravarComOHino(c, a)).toEqual({ tipo: "gravando" });
      expect(ordem).toEqual(["gravar"]);
    }
  });

  it("onde não há o serviço do Android (navegador, desktop), não o exige", async () => {
    const { a } = atores(ok, { tocando: true, servicoExiste: false });
    await gravarComOHino("nao-tocar", a);
    expect(a.gravar).toHaveBeenCalledWith({ exigirServico: false });
  });

  it("o serviço recusou: avisa, não grava e desfaz o hino que ele tinha começado", async () => {
    const { a, ordem } = atores({ ...ok, servicoRecusou: true });
    expect(await gravarComOHino("iniciar", a)).toEqual({ tipo: "servico-recusou" });
    expect(ordem).toEqual(["hino:iniciar", "gravar", "hino:parar"]);
  });

  it("o serviço recusou com o hino que estava pausado: volta a pausá-lo, em vez de pará-lo", async () => {
    const { a, ordem } = atores({ ...ok, servicoRecusou: true });
    await gravarComOHino("continuar", a);
    expect(ordem).toEqual(["hino:continuar", "gravar", "hino:pausar"]);
  });

  it("o serviço recusou com o hino já tocando: não o toca nem o pára (já era da pessoa)", async () => {
    const { a, ordem } = atores({ ...ok, servicoRecusou: true });
    expect(await gravarComOHino("ja-tocando", a)).toEqual({ tipo: "servico-recusou" });
    expect(ordem).toEqual(["gravar"]);
  });

  it("o microfone foi negado: devolve o erro e desfaz o hino", async () => {
    const r: ResultadoDeIniciar = { cancelada: false, erro: "negada", filtroFalhou: null };
    const { a, ordem } = atores(r);
    expect(await gravarComOHino("iniciar", a)).toEqual({ tipo: "nao-comecou", resultado: r });
    expect(ordem).toEqual(["hino:iniciar", "gravar", "hino:parar"]);
  });

  it("o toque foi ignorado (uma parada em andamento) ou cancelado: não começou, e o hino volta", async () => {
    const { a, ordem } = atores(null);
    const d = await gravarComOHino("iniciar", a);
    expect(d.tipo).toBe("nao-comecou");
    expect(ordem).toEqual(["hino:iniciar", "gravar", "hino:parar"]);
  });

  it("o hino não chegou a tocar (o áudio falhou): nem pede o microfone", async () => {
    const { a, ordem } = atores(ok, { tocando: false });
    expect(await gravarComOHino("iniciar", a)).toEqual({ tipo: "nao-tocou" });
    expect(ordem).toEqual(["hino:iniciar"]);
  });
});
