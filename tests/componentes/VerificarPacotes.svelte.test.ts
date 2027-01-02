// @vitest-environment jsdom
// VerificarPacotes (Ajustes > Conteúdo): o botão "Verificar agora" consulta o índice, mostra o resultado numa região aria-live e fica desabilitado no intervalo de 15 min.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clicar, desmontarTudo, montar } from "./apoio";

const m = vi.hoisted(() => ({
  espera: 0,
  verificarAgora: vi.fn<() => Promise<string | null>>(),
  atualizar: vi.fn(),
}));
vi.mock("../../src/lib/indice/indice.svelte", () => ({ esperaManual: () => m.espera, indice: { verificarAgora: () => m.verificarAgora() } }));
vi.mock("../../src/lib/sons/pacotes.svelte", () => ({ sons: { atualizar: () => m.atualizar() } }));

import VerificarPacotes from "../../src/lib/VerificarPacotes.svelte";

beforeEach(() => {
  m.espera = 0;
  m.verificarAgora.mockReset();
  m.atualizar.mockReset();
});
afterEach(desmontarTudo);

const esperar = () => new Promise((r) => setTimeout(r, 0));

describe("VerificarPacotes", () => {
  it("pronto: botão com o rótulo, habilitado, e região aria-live vazia", () => {
    const alvo = montar(VerificarPacotes);
    const b = alvo.querySelector("button")!;
    expect(b.textContent?.trim()).toBe("Verificar agora");
    expect(b.disabled).toBe(false);
    const r = alvo.querySelector("#verificar-resultado")!;
    expect(r.getAttribute("aria-live")).toBe("polite");
    expect(r.textContent).toBe("");
    expect([...alvo.querySelector(".bolinha")!.classList].filter((c) => !c.startsWith("svelte-"))).toEqual(["bolinha"]); // círculo vazio: ainda não verificou
  });

  it.each([
    ["novos", "novos", "Há pacotes novos."],
    ["em-dia", "em-dia", "Tudo em dia."],
    ["sem-conexao", "sem-conexao", "Sem conexão."],
  ])("o resultado %s pinta o círculo, põe um símbolo dentro e escreve o texto no botão (a cor não vai sozinha)", async (res, classe, texto) => {
    m.verificarAgora.mockResolvedValue(res);
    const alvo = montar(VerificarPacotes);
    clicar(alvo.querySelector("button")!);
    await esperar();
    const b = alvo.querySelector("button")!;
    expect(alvo.querySelector(".bolinha")!.classList.contains(classe)).toBe(true);
    expect(alvo.querySelector(".bolinha svg")).not.toBeNull();
    expect(b.querySelector(".linha-resultado")!.textContent).toBe(texto);
    expect(b.querySelector(".linha-resultado")!.getAttribute("aria-hidden")).toBe("true"); // quem anuncia é a região aria-live, fora do botão
    expect(b.contains(alvo.querySelector("#verificar-resultado"))).toBe(false);
  });

  it("consultando: o círculo gira, sem símbolo nem linha de resultado", async () => {
    m.verificarAgora.mockReturnValue(new Promise(() => {}));
    const alvo = montar(VerificarPacotes);
    clicar(alvo.querySelector("button")!);
    expect(alvo.querySelector(".bolinha")!.classList.contains("consultando")).toBe(true);
    expect(alvo.querySelector(".bolinha svg")).toBeNull();
    expect(alvo.querySelector(".linha-resultado")).toBeNull();
  });

  it.each([
    ["novos", "Há pacotes novos.", 1],
    ["em-dia", "Tudo em dia.", 0],
    ["sem-conexao", "Sem conexão.", 0],
  ])("resultado %s vira a linha curta (e confere os sons só se há novos)", async (res, texto, sons) => {
    m.verificarAgora.mockResolvedValue(res);
    const alvo = montar(VerificarPacotes);
    clicar(alvo.querySelector("button")!);
    await esperar();
    expect(alvo.querySelector("#verificar-resultado")!.textContent).toBe(texto);
    expect(m.atualizar).toHaveBeenCalledTimes(sons);
  });

  it("durante a consulta o botão fica desabilitado", async () => {
    let fim!: (v: string) => void;
    m.verificarAgora.mockReturnValue(new Promise((r) => (fim = r)));
    const alvo = montar(VerificarPacotes);
    const b = alvo.querySelector("button")!;
    clicar(b);
    expect(b.disabled).toBe(true);
    expect(b.textContent?.trim()).toBe("Verificando…");
    fim("em-dia");
    await esperar();
    expect(alvo.querySelector("#verificar-resultado")!.textContent).toBe("Tudo em dia.");
  });

  it("no intervalo de 15 min: desabilitado, com 'Disponível em N min' (arredonda para cima)", () => {
    m.espera = 14 * 60_000 + 1;
    const b = montar(VerificarPacotes).querySelector("button")!;
    expect(b.disabled).toBe(true);
    expect(b.textContent?.trim()).toBe("Disponível em 15 min");
  });

  it("consulta recusada (null, ainda no intervalo) não escreve resultado", async () => {
    m.verificarAgora.mockResolvedValue(null);
    const alvo = montar(VerificarPacotes);
    clicar(alvo.querySelector("button")!);
    await esperar();
    expect(alvo.querySelector("#verificar-resultado")!.textContent).toBe("");
  });
});
