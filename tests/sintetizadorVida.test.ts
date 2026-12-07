import { describe, expect, it, vi } from "vitest";
import { PADRAO } from "../src/lib/instrumentos";
import { Sintetizador, sinteticoParaTocar } from "../src/lib/sintetizador";
import { FakeCtx, interno, op, reg, tocandoA, vozes } from "./apoio-sintetizador";

describe("fechar() e origens() (o diagnóstico de som usa uma instância própria)", () => {
  it("fechar() para as fontes e fecha o contexto, e o Sintetizador volta a funcionar depois", async () => {
    const s = await tocandoA(60);
    const ctx = reg.ctxs[0];
    s.fechar();
    expect(ctx.state).toBe("closed");
    expect(s.audivel()).toBe(0);
    await s.tocar(vozes, op(60)); // um contexto novo
    expect(reg.ctxs).toHaveLength(2);
  });
  it("fechar() sem nunca ter tocado não lança, e pode ser repetido", () => {
    const s = new Sintetizador();
    expect(() => {
      s.fechar();
      s.fechar();
    }).not.toThrow();
    expect(reg.ctxs).toHaveLength(0);
  });
  it("fechar() de uma instância não toca no contexto de outra", async () => {
    const a = new Sintetizador();
    const b = new Sintetizador();
    await a.tocar(vozes, op(60));
    await b.tocar(vozes, op(60));
    b.fechar();
    expect(reg.ctxs[0].state).toBe("running");
    expect(reg.ctxs[1].state).toBe("closed");
  });
  it("origens() diz o que tocou em cada voz: sintetizado, inclusive quando o gravado pedido não carregou", async () => {
    const s = new Sintetizador();
    expect(s.origens()).toEqual([]);
    await s.tocar(vozes, op(60));
    expect(s.origens()).toEqual(["sintetizado"]);
    // um gravado que não carrega (sem pacote nem arquivo): a falha é engolida e a voz cai na síntese, mas agora fica visível
    await s.tocar(vozes, op(60, { instrumentos: ["real_orgao_tirantes"] }));
    expect(s.origens()).toEqual(["sintetizado"]);
    const copia = s.origens();
    copia.push("gravado");
    expect(s.origens()).toEqual(["sintetizado"]); // devolve uma cópia
  });
});

describe("sinteticoParaTocar (AUD-003)", () => {
  it("o gravado que falhou cai no sintetizado equivalente, não no órgão principal", () => {
    expect(sinteticoParaTocar("real_flauta")).toBe("flauta");
    expect(sinteticoParaTocar("real_flauta_doce")).toBe("flauta_doce");
  });
  it("um sintetizado vale por ele mesmo; desconhecido ou ausente vai ao padrão", () => {
    expect(sinteticoParaTocar("flauta")).toBe("flauta");
    expect(sinteticoParaTocar("nao_existe")).toBe(PADRAO);
    expect(sinteticoParaTocar(undefined)).toBe(PADRAO);
  });
});

describe("audivel() na pausa (REP-007)", () => {
  it("congela o desconto de latência do instante da pausa em vez de zerá-lo", async () => {
    const s = await tocandoA(60);
    const ctx = reg.ctxs[0];
    ctx.currentTime = 2.1;
    ctx.outputLatency = 0.15;
    await s.pausar();
    ctx.state = "suspended";
    expect(s.audivel()).toBeCloseTo(1.85, 9); // o mesmo valor de antes da pausa
    ctx.outputLatency = 0.4; // a latência medida na pausa não muda o que se mostra
    expect(s.audivel()).toBeCloseTo(1.85, 9);
    await s.continuar();
    ctx.state = "running";
    expect(s.audivel()).toBeCloseTo(1.6, 9); // rodando de novo: vale a latência de agora (0,4)
  });
});

describe("parar() com vozes gravadas (smplr)", () => {
  // `stop()` do smplr só cala as notas que já soam; as futuras ficam na fila do agendador e seguiriam disparando no
  // andamento antigo por cima do novo. Por isso parar() tem de esvaziar a fila (scheduler.stop()) antes.
  it("esvazia a fila de cada gravado e depois cala as vozes", () => {
    const chamadas: string[] = [];
    const falso = (nome: string) => ({
      scheduler: { stop: () => chamadas.push(`${nome}:fila`) },
      stop: () => chamadas.push(`${nome}:vozes`),
    });
    const s = interno(new Sintetizador());
    s.reaisAtivos = [falso("a"), falso("b")];
    s.parar();
    expect(chamadas).toEqual(["a:fila", "a:vozes", "b:fila", "b:vozes"]);
    expect(s.reaisAtivos).toHaveLength(0);
  });

  it("um gravado sem agendador não impede de calar nem de parar os outros", () => {
    const chamadas: string[] = [];
    const sem = { stop: () => chamadas.push("c:vozes") };
    const falso = {
      scheduler: { stop: () => chamadas.push("d:fila") },
      stop: () => chamadas.push("d:vozes"),
    };
    const s = interno(new Sintetizador());
    s.reaisAtivos = [sem, falso];
    s.parar();
    expect(chamadas).toEqual(["c:vozes", "d:fila", "d:vozes"]);
  });
});
