import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ remover: vi.fn(), limpar: vi.fn() }));
vi.mock("../src/lib/biblioteca.svelte", () => ({ biblioteca: { remover: m.remover } }));
vi.mock("../src/lib/reproducao.svelte", () => ({ reproducao: { limpar: m.limpar } }));
vi.mock("../src/lib/erros", () => ({ traduzirErro: (e: string) => `traduzido(${e})` }));

import { andamentoDe, erroDoSom, removerHinario } from "../src/lib/ajustesAcoes";

const t = (chave: string, params?: Record<string, string | number>) => (params ? `${chave}${JSON.stringify(params)}` : chave);

beforeEach(() => vi.clearAllMocks());

describe("removerHinario", () => {
  it("removendo, limpa a reprodução e diz que deu certo", async () => {
    m.remover.mockResolvedValue(undefined);
    expect(await removerHinario(t as never)).toEqual({ tipo: "sucesso", texto: "remover.ok" });
    expect(m.limpar).toHaveBeenCalledOnce();
  });
  it("falhando, não limpa a reprodução e devolve o erro traduzido", async () => {
    m.remover.mockRejectedValue("boom");
    const r = await removerHinario(t as never);
    expect(r.tipo).toBe("erro");
    expect(r.texto).toBe('remover.erro{"erro":"traduzido(boom)"}');
    expect(m.limpar).not.toHaveBeenCalled();
  });
});

describe("erroDoSom", () => {
  it("rede, armazenamento e outro têm texto próprio; o resto é problema no arquivo", () => {
    expect(erroDoSom("rede")).toBe("sons.erro_rede");
    expect(erroDoSom("armazenamento")).toBe("sons.erro_armazenamento");
    expect(erroDoSom("outro")).toBe("sons.erro_outro");
    expect(erroDoSom("integridade")).toBe("sons.erro_arquivo");
    expect(erroDoSom("constructor")).toBe("sons.erro_arquivo");
  });
});

describe("andamentoDe", () => {
  it("nas fases com barra, repassa a fase e o progresso e monta os textos do prefixo", () => {
    const r = andamentoDe(t as never, "sons", { fase: "baixando", progresso: 0.5 });
    expect(r.fase).toBe("baixando");
    expect(r.progresso).toBe(0.5);
    expect(r.textoBaixando).toMatch(/^sons\.baixando\{"n":\d+\}$/);
    expect(r.textoConferindo).toBe("sons.conferindo");
    expect(r.textoInstalando).toBe("sons.instalando");
  });
  it("conferindo e instalando também têm barra; as outras fases viram ocioso", () => {
    expect(andamentoDe(t as never, "hinario", { fase: "conferindo", progresso: 1 }).fase).toBe("conferindo");
    expect(andamentoDe(t as never, "hinario", { fase: "instalando", progresso: 1 }).fase).toBe("instalando");
    expect(andamentoDe(t as never, "partituras", { fase: "erro", progresso: 0 }).fase).toBe("ocioso");
    expect(andamentoDe(t as never, "partituras", { fase: "ocioso", progresso: 0 }).fase).toBe("ocioso");
  });
});
