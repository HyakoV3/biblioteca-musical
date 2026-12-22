// @vitest-environment jsdom
// ItemGravacao, diálogo "Enviar com o que eu ouvia": a explicação aparece em uma frase curta e o texto completo só ao tocar no ⓘ (aria-expanded).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clicar, desmontarTudo, montar } from "./apoio";
import ItemGravacao from "../../src/lib/ItemGravacao.svelte";
import { i18n } from "../../src/lib/i18n/index.svelte";

beforeEach(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); };
  Object.assign(navigator, { canShare: () => true, share: async () => {} });
});
afterEach(desmontarTudo);

const meta = { id: "g1", criadaEm: 1_700_000_000_000, segundos: 5, tipo: "audio/webm", bytes: 1000, contexto: { v: 1, fone: true, origem: "metronomo", metronomo: { bpm: 80, cliques: 4, familia: "simples", tempos: 4 } } };

function abrirDialogo() {
  const c = montar(ItemGravacao, { meta, aoApagar: () => {}, aoAtualizar: async () => true });
  clicar(c.querySelector("button.enviar")!);
  return c;
}

describe("ItemGravacao: explicação do contexto no envio", () => {
  it("mostra só a frase curta; o ⓘ abre e fecha o texto completo", () => {
    const c = abrirDialogo();
    const info = c.querySelector<HTMLButtonElement>("dialog button.info")!;
    expect(c.querySelector("dialog")!.textContent).toContain(i18n.t("gravador.contexto_curto"));
    expect(c.textContent).not.toContain(i18n.t("gravador.contexto_explica"));
    expect(info.getAttribute("aria-expanded")).toBe("false");
    clicar(info);
    expect(c.querySelector(`#${info.getAttribute("aria-controls")}`)!.textContent).toBe(i18n.t("gravador.contexto_explica"));
    clicar(info);
    expect(c.textContent).not.toContain(i18n.t("gravador.contexto_explica"));
  });

  it("os botões do envio continuam no diálogo (com, sem, cancelar)", () => {
    const c = abrirDialogo();
    expect(c.querySelectorAll("dialog .botoes button")).toHaveLength(3);
  });
});
