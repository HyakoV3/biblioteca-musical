import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Confirmacao } from "../src/lib/confirmacao.svelte";

/** Confirmação já armada (com ou sem foco no botão antes de armar). */
function armada(foco = false): Confirmacao {
  const c = new Confirmacao();
  if (foco) c.pausar();
  c.armar();
  return c;
}

/** Passa o tempo e confere se a confirmação continua pendente. */
function depoisDe(c: Confirmacao, { ms, pendente }: { ms: number; pendente: boolean }): void {
  vi.advanceTimersByTime(ms);
  expect(c.pendente).toBe(pendente);
}

describe("Confirmacao", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("some sozinha depois de 4 s", () => {
    const c = armada();
    expect(c.pendente).toBe(true);
    depoisDe(c, { ms: 3999, pendente: true });
    depoisDe(c, { ms: 1, pendente: false });
  });

  it("cancelar desliga e para a contagem", () => {
    const c = armada();
    c.cancelar();
    expect(c.pendente).toBe(false);
    depoisDe(c, { ms: 10000, pendente: false });
  });

  it("com o foco no botão não expira, e ao sair a contagem recomeça do zero", () => {
    const c = armada(true);
    depoisDe(c, { ms: 60000, pendente: true });
    c.retomar();
    depoisDe(c, { ms: 3999, pendente: true });
    depoisDe(c, { ms: 1, pendente: false });
  });

  it("sair do botão sem confirmação pendente não liga nada", () => {
    const c = new Confirmacao();
    c.pausar();
    c.retomar();
    depoisDe(c, { ms: 10000, pendente: false });
  });

  it("foco de mouse ou toque (sem :focus-visible) não para a contagem, o de teclado para", () => {
    const evento = (visivel: boolean) => ({ currentTarget: { matches: (q: string) => q === ":focus-visible" && visivel } }) as unknown as FocusEvent;
    const c = new Confirmacao();
    c.aoFocar(evento(false));
    c.armar();
    depoisDe(c, { ms: 4000, pendente: false });

    c.aoFocar(evento(true));
    c.armar();
    depoisDe(c, { ms: 60000, pendente: true });
  });
});
