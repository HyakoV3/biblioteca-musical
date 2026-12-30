import { describe, expect, it } from "vitest";
import { JANELA_PARA_SAIR_MS, acaoDoVoltar } from "../src/lib/botaoVoltar";

const base = { canGoBack: false, naInicio: true, agora: 10_000, avisadoEm: null };

describe("botão Voltar do Android", () => {
  it("com histórico, volta uma tela (mesmo na Biblioteca)", () => {
    expect(acaoDoVoltar({ ...base, canGoBack: true })).toBe("voltar");
    expect(acaoDoVoltar({ ...base, canGoBack: true, naInicio: false })).toBe("voltar");
  });

  it("sem histórico numa tela de dentro, vai para a Biblioteca em vez de fechar o app", () => {
    expect(acaoDoVoltar({ ...base, naInicio: false })).toBe("inicio");
    expect(acaoDoVoltar({ ...base, naInicio: false, avisadoEm: 9_900 })).toBe("inicio");
  });

  it("na Biblioteca, o primeiro toque só avisa", () => {
    expect(acaoDoVoltar(base)).toBe("avisar");
  });

  it("o segundo toque dentro da janela sai", () => {
    expect(acaoDoVoltar({ ...base, avisadoEm: base.agora - 500 })).toBe("sair");
    expect(acaoDoVoltar({ ...base, avisadoEm: base.agora - JANELA_PARA_SAIR_MS })).toBe("sair");
  });

  it("o segundo toque fora da janela avisa de novo", () => {
    expect(acaoDoVoltar({ ...base, avisadoEm: base.agora - JANELA_PARA_SAIR_MS - 1 })).toBe("avisar");
  });
});
