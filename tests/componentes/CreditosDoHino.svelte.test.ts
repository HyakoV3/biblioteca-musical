// @vitest-environment jsdom
// Os créditos da obra: Cartao FECHADO do grupo `cartoes-ouvir` (a ficha), sem linha de risco (só o aviso do "alto", fora do cartão), e, em Ajustes > Créditos, um só aberto por vez.
import { afterEach, describe, expect, it } from "vitest";
import type { Creditos, Hino } from "../../src/lib/biblioteca.svelte";
import CreditosDoHino from "../../src/lib/CreditosDoHino.svelte";
import CreditosDosPacotes from "../../src/lib/CreditosDosPacotes.svelte";
import { extrasInstalados } from "../../src/lib/hinario/extras-instalados.svelte";
import { clicar, desmontarTudo, montar } from "./apoio";

afterEach(() => {
  desmontarTudo();
  extrasInstalados.definir([]);
});
const hino = (creditos: Creditos | null, numero = 1001): Hino => ({ numero, titulo: `Hino ${numero}`, creditos }) as Hino;
const cred = (risco: Creditos["risco"]): Creditos => ({ letra: "Autor Fictício", licenca: "Domínio público", risco });

describe("CreditosDoHino (ficha)", () => {
  it("vem fechado, com o título e a licença curta no cabeçalho, e abre ao tocar", () => {
    const r = montar(CreditosDoHino, { hino: hino(cred("baixo")) });
    const d = r.querySelector("details")!;
    expect(d.open).toBe(false);
    expect(d.getAttribute("name")).toBe("cartoes-ouvir");
    expect(d.querySelector("summary")!.textContent).toContain("Domínio público");
    clicar(d.querySelector("summary")!);
    expect(d.open).toBe(true);
    expect(d.querySelector("dd")!.textContent).toBe("Autor Fictício");
  });
  it("sem créditos, nada", () => {
    expect(montar(CreditosDoHino, { hino: hino(null) }).querySelector("details")).toBeNull();
  });
  it.each(["baixo", "medio"] as const)("risco %s: nenhuma linha de risco nem aviso", (risco) => {
    const r = montar(CreditosDoHino, { hino: hino(cred(risco)) });
    clicar(r.querySelector("summary")!);
    expect(r.textContent).not.toMatch(/Risco|Direitos/);
    expect(r.querySelector(".aviso")).toBeNull();
  });
  it("risco alto: o aviso fica visível com o cartão fechado, fora do <details>", () => {
    const r = montar(CreditosDoHino, { hino: hino(cred("alto")) });
    const aviso = r.querySelector(".aviso.erro")!;
    expect(aviso).not.toBeNull();
    expect(aviso.closest("details")).toBeNull();
    expect(r.querySelector("details")!.open).toBe(false);
  });
});

describe("CreditosDoHino (casos de borda)", () => {
  it("só com risco (sem nenhum campo de texto): nenhum cartão vazio", () => {
    expect(montar(CreditosDoHino, { hino: hino({ risco: "baixo" }) }).querySelector("details")).toBeNull();
  });
  it("semAviso: o cartão não leva o aviso (quem o usa o põe fora das abas)", () => {
    const r = montar(CreditosDoHino, { hino: hino(cred("alto")), semAviso: true });
    expect(r.querySelector("details")).not.toBeNull();
    expect(r.querySelector(".aviso")).toBeNull();
  });
});

describe("CreditosDosPacotes (Ajustes > Créditos)", () => {
  it("cada obra é um item fechado, todos do mesmo grupo (só um aberto por vez)", () => {
    const hinos = [hino(cred("baixo"), 1), hino(cred("alto"), 2)];
    extrasInstalados.definir([{ id: "p", erro: null, pacote: { hinario: { hinario: { nome: "P", licenca: "X" }, hinos } } } as never]);
    const r = montar(CreditosDosPacotes);
    const ds = [...r.querySelectorAll("details")];
    expect(ds).toHaveLength(2);
    expect(ds.every((d) => !d.open && d.getAttribute("name") === "creditos-obras")).toBe(true);
    clicar(ds[0].querySelector("summary")!);
    expect(ds[0].open).toBe(true);
    expect(r.textContent).not.toMatch(/Risco/);
  });
});
