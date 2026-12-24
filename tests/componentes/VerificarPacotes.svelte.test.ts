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
