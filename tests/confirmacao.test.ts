import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Confirmacao } from "../src/lib/confirmacao.svelte";

describe("Confirmacao", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("some sozinha depois de 4 s", () => {
    const c = new Confirmacao();
    c.armar();
    expect(c.pendente).toBe(true);
    vi.advanceTimersByTime(3999);
    expect(c.pendente).toBe(true);
    vi.advanceTimersByTime(1);
    expect(c.pendente).toBe(false);
  });

  it("cancelar desliga e para a contagem", () => {
    const c = new Confirmacao();
    c.armar();
    c.cancelar();
    expect(c.pendente).toBe(false);
    vi.advanceTimersByTime(10000);
    expect(c.pendente).toBe(false);
  });

  it("com o foco no botão não expira, e ao sair a contagem recomeça do zero", () => {
    const c = new Confirmacao();
    c.pausar();
    c.armar();
    vi.advanceTimersByTime(60000);
    expect(c.pendente).toBe(true);
    c.retomar();
    vi.advanceTimersByTime(3999);
    expect(c.pendente).toBe(true);
    vi.advanceTimersByTime(1);
    expect(c.pendente).toBe(false);
  });

  it("sair do botão sem confirmação pendente não liga nada", () => {
    const c = new Confirmacao();
    c.pausar();
    c.retomar();
    vi.advanceTimersByTime(10000);
    expect(c.pendente).toBe(false);
  });

  it("foco de mouse ou toque (sem :focus-visible) não para a contagem, o de teclado para", () => {
    const evento = (visivel: boolean) => ({ currentTarget: { matches: (q: string) => q === ":focus-visible" && visivel } }) as unknown as FocusEvent;
    const c = new Confirmacao();
    c.aoFocar(evento(false));
    c.armar();
    vi.advanceTimersByTime(4000);
    expect(c.pendente).toBe(false);

    c.aoFocar(evento(true));
    c.armar();
    vi.advanceTimersByTime(60000);
    expect(c.pendente).toBe(true);
  });
});
