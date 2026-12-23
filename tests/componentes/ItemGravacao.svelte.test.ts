// @vitest-environment jsdom
// ItemGravacao, diálogo "Enviar com o que eu ouvia": a explicação aparece em uma frase curta e o texto completo só ao tocar no ⓘ (aria-expanded).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushSync } from "svelte";
import { clicar, desmontarTudo, montar } from "./apoio";
import ItemGravacao from "../../src/lib/ItemGravacao.svelte";
import { i18n } from "../../src/lib/i18n/index.svelte";

beforeEach(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.removeAttribute("open"); };
  Object.assign(navigator, { canShare: () => true, share: async () => {} });
});
afterEach(() => {
  desmontarTudo();
  vi.unstubAllGlobals();
});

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

describe("ItemGravacao: contexto aberto em caixa de código", () => {
  const metaHino = { ...meta, contexto: { v: 1, fone: true, origem: "hino", mudouDurante: true, hino: { numero: 454, titulo: "Cidadão dos céus", transposicao: 0, andamento: 52, parte: "tudo", vozes: [{ nome: "Soprano", tocando: true }, { nome: "Contralto", tocando: false }] } } };
  const abrir = () => {
    const c = montar(ItemGravacao, { meta: metaHino, aoApagar: () => {}, aoAtualizar: async () => true });
    clicar(c.querySelector("button.resumo-contexto")!);
    return c;
  };

  it("fechado não há caixa; aberto, a caixa tem o Markdown do envio e a nota fica fora dela", () => {
    const c = montar(ItemGravacao, { meta: metaHino, aoApagar: () => {}, aoAtualizar: async () => true });
    expect(c.querySelector(".caixa-contexto")).toBeNull();
    clicar(c.querySelector("button.resumo-contexto")!);
    const pre = c.querySelector(".caixa-contexto pre.previa")!;
    expect(pre.textContent).toContain("*Gravação com contexto*\n- Com: hino 454");
    expect(pre.textContent).toMatch(/soprano _\(sem contralto\)_/);
    expect(pre.textContent).not.toContain(i18n.t("ctx.mudou"));
    expect(c.querySelector(".nota-contexto")!.textContent).toBe(i18n.t("ctx.mudou"));
    expect(c.querySelector(".caixa-contexto")!.contains(c.querySelector(".nota-contexto"))).toBe(false);
    expect(c.querySelector(".linhas-contexto")).toBeNull();
  });

  it("o resumo e os dados ficam na mesma linha-pai; o painel é irmão do resumo", () => {
    const c = abrir();
    const resumo = c.querySelector("button.resumo-contexto")!;
    expect(resumo.getAttribute("aria-expanded")).toBe("true");
    expect(resumo.parentElement).toBe(c.querySelector(".info")!.parentElement);
    expect(resumo.nextElementSibling!.id).toBe(resumo.getAttribute("aria-controls"));
  });

  it("o botão copiar tem aria-label, fica fora do <pre> e copia o texto Markdown do envio", async () => {
    const escrever = vi.fn(async () => {});
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { clipboard: { writeText: escrever } }));
    const c = abrir();
    const botao = c.querySelector<HTMLButtonElement>(".caixa-contexto button.copiar")!;
    expect(botao.getAttribute("aria-label")).toBe(i18n.t("gravador.copiar_contexto"));
    expect(botao.textContent!.trim()).toBe("");
    expect(c.querySelector("pre")!.contains(botao)).toBe(false);
    clicar(botao);
    await vi.waitFor(() => expect(escrever).toHaveBeenCalledOnce());
    const copiado = (escrever.mock.calls[0] as unknown as string[])[0];
    expect(copiado).toContain("*Gravação com contexto*");
    expect(copiado).toContain(`_${i18n.t("ctx.mudou")}_`);
    await vi.waitFor(() => {
      flushSync();
      expect(c.querySelector('[role="status"]:not(.so-leitor)')!.textContent).toBe(i18n.t("gravador.contexto_copiado_curto"));
    });
  });
});
