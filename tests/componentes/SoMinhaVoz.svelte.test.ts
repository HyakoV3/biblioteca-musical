// @vitest-environment jsdom
// SoMinhaVoz (I-67, a linha Destacar | Desligado | Omitir e o botão da voz, que abre uma modal): protege, no componente de verdade, o que as regras puras (`soloSeletor`) só garantem de lado. O botão
// MARCADO acompanha o estado do store `reproducao`; escolher a voz na modal liga o solo no modo marcado; "Desligado" volta ao conjunto e LEMBRA a voz, de modo que Omitir
// depois a retoma (o bug da I-67); e a frase de estado muda junto. Hino fictício, sem som (nada toca: só a configuração é gravada).
import { flushSync } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SoMinhaVoz from "../../src/lib/SoMinhaVoz.svelte";
import { reproducao } from "../../src/lib/reproducao.svelte";
import { hino } from "../apoio-reproducao";
import { clicar, desmontarTudo, montar } from "./apoio";

const guardado = new Map<string, string>();
beforeEach(() => {
  guardado.clear();
  vi.stubGlobal("localStorage", { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v), removeItem: (k: string) => void guardado.delete(k) });
  reproducao.config(hino).solo = null;
});
afterEach(() => {
  desmontarTudo();
  vi.unstubAllGlobals();
});

const marcado = (raiz: HTMLElement) => raiz.querySelector<HTMLInputElement>("input[type=radio]:checked")!.closest("label")!.textContent!.trim();
const opcao = (raiz: HTMLElement, texto: string) => [...raiz.querySelectorAll<HTMLInputElement>("input[type=radio]")].find((r) => r.closest("label")!.textContent!.trim() === texto)!;
const botaoVoz = (raiz: HTMLElement) => raiz.querySelector<HTMLButtonElement>("button.escolher")!;
const dialogo = () => document.querySelector<HTMLDialogElement>("dialog.solo-modal");
const vozNaModal = (nome: string) => [...dialogo()!.querySelectorAll<HTMLInputElement>("input[type=radio]")].find((r) => r.closest("label")!.textContent!.trim() === nome)!;
/** Um toque de verdade (com ponteiro: `detail` 1), que é o que aplica a voz e fecha. */
const tocar = (el: Element) => {
  el.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  flushSync();
};
/** Monta o componente e já toca em `modo` (Destacar, Omitir ou Desligado). */
const montarEscolhendo = (modo: string) => {
  const raiz = montar(SoMinhaVoz, { hino });
  clicar(opcao(raiz, modo));
  return raiz;
};
/** A modal fechou e o solo do hino ficou assim. */
const esperarSolo = (solo: { voz: number; modo: string } | null) => {
  expect(dialogo()).toBeNull();
  expect(reproducao.config(hino).solo).toEqual(solo);
};
const estado = (raiz: HTMLElement) => raiz.querySelector("[data-solo-status]")!.textContent;
/** O jsdom não implementa `showModal`/`close`: simulam o estado e o evento `close`. */
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); this.dispatchEvent(new Event("close")); };
});

describe("SoMinhaVoz", () => {
  it("começa em Desligado, sem rótulo visível, com o grupo nomeado e o botão da voz só com a seta, realçado", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    expect(marcado(raiz)).toBe("Desligado");
    expect(raiz.querySelector("fieldset.modo")!.getAttribute("aria-label")).toBe("Só a minha voz");
    expect(raiz.querySelector("h2")).toBeNull();
    expect(botaoVoz(raiz).textContent!.trim()).toBe("›");
    expect(botaoVoz(raiz).classList.contains("primario")).toBe(true);
    expect(dialogo()).toBeNull();
  });

  it("Destacar sem voz abre a modal (título, ajuda, vozes, Fechar); tocar numa voz aplica no modo marcado e fecha", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    clicar(opcao(raiz, "Destacar"));
    expect(dialogo()).not.toBeNull();
    expect(dialogo()!.querySelector("h2")!.textContent).toBe("Só a minha voz");
    expect(dialogo()!.querySelectorAll("input[type=radio]")).toHaveLength(hino.vozes.length);
    expect(dialogo()!.querySelector("button.fechar")!.textContent).toBe("Fechar");
    tocar(vozNaModal("Soprano"));
    expect(dialogo()).toBeNull();
    expect(marcado(raiz)).toBe("Destacar");
    expect(reproducao.config(hino).solo).toEqual({ voz: 0, modo: "frente" });
    expect(botaoVoz(raiz).textContent).toContain("S");
    expect(botaoVoz(raiz).classList.contains("primario")).toBe(false);
    expect(estado(raiz)).toBe("Soprano à frente, as outras mais baixas.");
  });

  it("Fechar fecha a modal sem mudar nada; o botão da voz a abre de novo", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    clicar(botaoVoz(raiz));
    expect(dialogo()).not.toBeNull();
    clicar(dialogo()!.querySelector("button.fechar")!);
    expect(dialogo()).toBeNull();
    expect(reproducao.config(hino).solo).toBeNull();
  });

  it("Desligado volta ao conjunto e lembra a voz (a inicial segue no botão): Omitir depois a retoma, sem abrir a modal", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    clicar(opcao(raiz, "Destacar"));
    tocar(vozNaModal("Baixo"));
    const comSolo = estado(raiz);
    clicar(opcao(raiz, "Desligado"));
    expect(marcado(raiz)).toBe("Desligado");
    expect(reproducao.config(hino).solo).toBeNull();
    expect(estado(raiz)).not.toBe(comSolo);
    expect(botaoVoz(raiz).textContent).toContain("B");
    clicar(opcao(raiz, "Omitir"));
    expect(dialogo()).toBeNull();
    expect(marcado(raiz)).toBe("Omitir");
    expect(reproducao.config(hino).solo).toEqual({ voz: 1, modo: "sem" });
  });

  it("escolher na modal a voz que já era a escolhida a mantém e fecha", () => {
    const raiz = montarEscolhendo("Omitir");
    tocar(vozNaModal("Soprano"));
    clicar(botaoVoz(raiz));
    expect(vozNaModal("Soprano").checked).toBe(true);
    tocar(vozNaModal("Soprano"));
    esperarSolo({ voz: 0, modo: "sem" });
  });

  it("fechar o app e abrir de novo (remontar, com a Config nova): Desligado segue lembrando a voz no botão e Destacar volta a ela", () => {
    const raiz = montarEscolhendo("Destacar");
    tocar(vozNaModal("Baixo"));
    clicar(opcao(raiz, "Desligado"));
    desmontarTudo();
    reproducao.limpar(); // a memória da sessão some; só o armazenamento fica
    const reaberto = montar(SoMinhaVoz, { hino });
    expect(marcado(reaberto)).toBe("Desligado");
    expect(botaoVoz(reaberto).textContent).toContain("B");
    clicar(opcao(reaberto, "Omitir"));
    esperarSolo({ voz: 1, modo: "sem" });
  });

  it("as setas só movem a seleção (clique sem ponteiro): a modal segue aberta e nada muda; Espaço aplica e fecha", () => {
    montarEscolhendo("Destacar");
    clicar(vozNaModal("Baixo")); // seta: `click` com detail 0
    expect(dialogo()).not.toBeNull();
    expect(reproducao.config(hino).solo).toBeNull();
    vozNaModal("Baixo").dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    flushSync();
    esperarSolo({ voz: 1, modo: "frente" });
  });

  it("fechar a modal sem escolher voz desfaz o modo preparado: o seletor volta a Desligado", () => {
    const raiz = montar(SoMinhaVoz, { hino });
    clicar(opcao(raiz, "Omitir"));
    expect(marcado(raiz)).toBe("Omitir");
    clicar(dialogo()!.querySelector("button.fechar")!);
    expect(marcado(raiz)).toBe("Desligado");
    expect(reproducao.config(hino).solo).toBeNull();
    clicar(opcao(raiz, "Omitir")); // e dá para tocar de novo, a modal reabre
    expect(dialogo()).not.toBeNull();
  });
});
