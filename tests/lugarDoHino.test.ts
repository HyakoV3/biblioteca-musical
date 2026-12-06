import { beforeEach, describe, expect, it } from "vitest";
import { guardarLugar, limparLugar, lugarDoHino, pedirRetomada, retomarLugar, type AbaDoHino } from "../src/lib/lugarDoHino.svelte";
import { avisoDepoisDeMudar, passoDoChip, saidaParaAGravacao } from "../src/lib/saidaDoGravador";

const TODAS: AbaDoHino[] = ["ouvir", "letra", "partitura"];

describe("memória do lugar no hino (I-49)", () => {
  beforeEach(() => limparLugar());

  it("começa limpa: sem hino lembrado, o botão não aparece e nada é restaurado", () => {
    expect(lugarDoHino.numero).toBeNull();
    pedirRetomada();
    expect(lugarDoHino.retomar).toBe(false);
    expect(retomarLugar(10, TODAS)).toBeNull();
  });

  it("guarda e restaura a aba e a rolagem de cada aba", () => {
    guardarLugar({ numero: 10, aba: "letra", rolagem: { ouvir: 0, letra: 420, partitura: 90 } });
    pedirRetomada();
    expect(retomarLugar(10, TODAS)).toEqual({ aba: "letra", rolagem: { ouvir: 0, letra: 420, partitura: 90 } });
  });

  it("só restaura quando o botão pediu, e uma vez só (abrir pela lista começa do zero)", () => {
    guardarLugar({ numero: 10, aba: "letra", rolagem: { letra: 420 } });
    expect(retomarLugar(10, TODAS)).toBeNull();
    pedirRetomada();
    expect(retomarLugar(10, TODAS)).not.toBeNull();
    expect(retomarLugar(10, TODAS)).toBeNull();
  });

  it("não restaura o lugar de outro hino (e gasta o pedido)", () => {
    guardarLugar({ numero: 10, aba: "letra", rolagem: { letra: 420 } });
    pedirRetomada();
    expect(retomarLugar(11, TODAS)).toBeNull();
    expect(lugarDoHino.retomar).toBe(false);
  });

  it("nunca restaura uma aba que o hino não tem (Partitura sem pacote importado)", () => {
    guardarLugar({ numero: 10, aba: "partitura", rolagem: { ouvir: 5, letra: 7, partitura: 900 } });
    pedirRetomada();
    const r = retomarLugar(10, ["ouvir", "letra"]);
    expect(r?.aba).toBe("ouvir");
    expect(r?.rolagem).toEqual({ ouvir: 5, letra: 7 });
  });

  it("guardar copia a rolagem (mudar o original depois não altera a memória)", () => {
    const rolagem = { letra: 1 };
    guardarLugar({ numero: 10, aba: "letra", rolagem });
    rolagem.letra = 999;
    expect(lugarDoHino.rolagem.letra).toBe(1);
  });

  it("limpar esquece tudo", () => {
    guardarLugar({ numero: 10, aba: "letra", rolagem: { letra: 1 } });
    pedirRetomada();
    limparLugar();
    expect(lugarDoHino).toEqual({ numero: null, aba: "ouvir", rolagem: {}, retomar: false });
  });
});

describe("sair do Gravador com gravação em curso", () => {
  it("avisa só quando grava SEM o serviço do Android (sair pararia a gravação)", () => {
    expect(saidaParaAGravacao({ gravando: true, protegida: false })).toBe(true);
    expect(saidaParaAGravacao({ gravando: true, protegida: true })).toBe(false);
    expect(saidaParaAGravacao({ gravando: false, protegida: false })).toBe(false);
  });
});

describe("botão de troca rápida: aviso e passo", () => {
  const sem = { gravando: true, protegida: false };
  it("toque com gravação sem serviço avisa primeiro; com o aviso aberto, navega", () => {
    expect(passoDoChip(sem, false)).toBe("avisar");
    expect(passoDoChip(sem, true)).toBe("navegar");
    expect(passoDoChip({ gravando: true, protegida: true }, false)).toBe("navegar");
    expect(passoDoChip({ gravando: false, protegida: false }, false)).toBe("navegar");
  });

  it("aviso aberto, a gravação termina, nova gravação sem serviço: o toque NÃO pula a confirmação", () => {
    let avisando = true; // aviso aberto
    avisando = avisoDepoisDeMudar(avisando, sem); // segue valendo
    expect(avisando).toBe(true);
    avisando = avisoDepoisDeMudar(avisando, { gravando: false, protegida: false }); // a gravação termina: fecha
    expect(avisando).toBe(false);
    avisando = avisoDepoisDeMudar(avisando, sem); // nova gravação: não reabre sozinho
    expect(avisando).toBe(false);
    expect(passoDoChip(sem, avisando)).toBe("avisar");
  });
});
