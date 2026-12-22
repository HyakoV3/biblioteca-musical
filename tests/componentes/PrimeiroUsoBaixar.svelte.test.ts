// @vitest-environment jsdom
// PrimeiroUsoBaixar (3º passo do primeiro uso, I-74): sugestão de download por item, nenhum marcado, SEM botão que baixe tudo. Os repositórios são trocados por objetos simples.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clicar, desmontarTudo, montar } from "./apoio";

const m = vi.hoisted(() => ({
  pacote: { exemplo: true } as { exemplo: boolean } | null,
  hinario: { andamento: { fase: "ocioso" } as { fase: string; progresso?: number; erro?: { codigo: string } }, bytes: 4_000_000, baixar: undefined as unknown as ReturnType<typeof vi.fn> },
  loja: { tom: "sib", bytes: 20_000_000, instalado: false, andamento: { fase: "ocioso" } as { fase: string; progresso?: number; erro?: { codigo: string } } },
  partituras: { ocupado: false, de: undefined as unknown, marcar: undefined as unknown as ReturnType<typeof vi.fn>, baixarPendentes: undefined as unknown as ReturnType<typeof vi.fn> },
}));
vi.mock("../../src/lib/biblioteca.svelte", () => ({ biblioteca: { get pacote() { return m.pacote; } } }));
vi.mock("../../src/lib/hinario/hinario.svelte", () => ({ hinario: m.hinario }));
vi.mock("../../src/lib/partituras/partituras.svelte", () => ({ partituras: m.partituras }));

import { i18n } from "../../src/lib/i18n/index.svelte";
import PrimeiroUsoBaixar from "../../src/lib/PrimeiroUsoBaixar.svelte";

beforeEach(() => {
  m.pacote = { exemplo: true };
  m.hinario.andamento = { fase: "ocioso" };
  m.hinario.baixar = vi.fn(async () => {});
  m.loja.instalado = false;
  m.loja.andamento = { fase: "ocioso" };
  m.partituras.de = (tom: string) => (tom === "sib" ? m.loja : undefined);
  m.partituras.marcar = vi.fn();
  m.partituras.baixarPendentes = vi.fn(async () => {});
});
afterEach(desmontarTudo);

const montarPasso = (props: { tom: string | null; ocupado?: boolean; aoFechar?: () => void; aoVoltar?: () => void }) => montar(PrimeiroUsoBaixar, { ocupado: false, aoFechar: () => {}, aoVoltar: () => {}, ...props });
const botoes = (raiz: HTMLElement) => [...raiz.querySelectorAll("button")];

describe("PrimeiroUsoBaixar", () => {
  it("com tom e sem hinário: hinário com o botão, partituras desabilitadas com o motivo, nenhum botão baixa tudo", () => {
    const raiz = montarPasso({ tom: "sib" });
    expect(raiz.querySelector("h2")!.textContent).toBe("Quer baixar conteúdo?");
    const hin = raiz.querySelector<HTMLButtonElement>("#primeiro-uso-baixar-hinario")!;
    const part = raiz.querySelector<HTMLButtonElement>("#primeiro-uso-baixar-partituras")!;
    expect(hin.disabled).toBe(false);
    expect(hin.textContent).toContain("4");
    expect(part.disabled).toBe(true);
    expect(part.textContent).toContain("Si♭");
    expect(raiz.querySelector(`#${part.getAttribute("aria-describedby")}`)!.textContent).toContain("Baixe primeiro o hinário");
    expect(botoes(raiz).some((b) => /tudo/i.test(b.textContent ?? ""))).toBe(false);
    expect(botoes(raiz)).toHaveLength(7);
    expect(raiz.querySelector("#hinario-agora-nao")!.textContent).toBe("Agora não, explorar com os hinos de exemplo");
  });

  it("o botão do hinário baixa só o hinário, sem tocar nas partituras", () => {
    const raiz = montarPasso({ tom: "sib" });
    clicar(raiz.querySelector("#primeiro-uso-baixar-hinario")!);
    expect(m.hinario.baixar).toHaveBeenCalledOnce();
    expect(m.partituras.baixarPendentes).not.toHaveBeenCalled();
  });

  it("com o hinário instalado: ele mostra Instalado, as partituras liberam e o botão baixa só o tom escolhido", () => {
    m.pacote = { exemplo: false };
    const raiz = montarPasso({ tom: "sib" });
    expect(raiz.querySelector("#primeiro-uso-baixar-hinario")).toBeNull();
    expect(raiz.querySelector('[data-item="hinario"]')!.textContent).toContain("Instalado neste aparelho");
    clicar(raiz.querySelector("#primeiro-uso-baixar-partituras")!);
    expect(m.partituras.marcar).toHaveBeenCalledWith("sib", true);
    expect(m.partituras.baixarPendentes).toHaveBeenCalledOnce();
    expect(m.hinario.baixar).not.toHaveBeenCalled();
    expect(raiz.querySelector("#hinario-agora-nao")!.textContent).toBe("Fechar");
  });

  it('a frase "depois, em Ajustes" some quando não há mais o que baixar, e o foco vai para o "Instalado"', () => {
    expect(montarPasso({ tom: "sib" }).textContent).toContain("depois, em Ajustes");
    desmontarTudo();
    m.pacote = { exemplo: false };
    m.loja.instalado = true;
    const raiz = montarPasso({ tom: "sib" });
    expect(raiz.textContent).not.toContain("depois, em Ajustes");
    expect(raiz.querySelectorAll(".instalado")).toHaveLength(2);
  });

  it('sem tom ("Ainda não sei"): só o hinário e a frase de que o tom se escolhe depois em Ajustes', () => {
    const raiz = montarPasso({ tom: null });
    expect(raiz.querySelector("#primeiro-uso-baixar-partituras")).toBeNull();
    expect(raiz.querySelector('[data-item="sem-tom"]')!.textContent).toContain("Ajustes");
    expect(botoes(raiz)).toHaveLength(5);
  });

  it("durante um download os botões ficam desabilitados e o progresso aparece; o erro é mostrado", () => {
    m.hinario.andamento = { fase: "baixando", progresso: 0.5 };
    const raiz = montarPasso({ tom: "sib", ocupado: true });
    expect(botoes(raiz).filter((b) => !b.hasAttribute("aria-expanded")).every((b) => b.disabled)).toBe(true);
    expect(raiz.querySelector("progress")).not.toBeNull();
    expect(raiz.querySelector('[role="status"]')!.textContent).toContain("Baixando");
    desmontarTudo();
    m.hinario.andamento = { fase: "erro", erro: { codigo: "rede" } };
    expect(montarPasso({ tom: null }).querySelector('[data-item="hinario"]')!.textContent).toContain("Não foi possível baixar");
  });

  it("o ⓘ de cada item abre e recolhe a explicação abaixo do item, com aria-expanded e rótulo traduzido", () => {
    const raiz = montarPasso({ tom: "sib" });
    const info = raiz.querySelector<HTMLButtonElement>('[data-item="hinario"] button[aria-expanded]')!;
    expect(info.getAttribute("aria-label")).toContain("explicação");
    expect(info.getAttribute("aria-expanded")).toBe("false");
    expect(raiz.querySelector('[data-item="hinario"]')!.textContent).not.toContain("SHA-256");
    clicar(info);
    expect(info.getAttribute("aria-expanded")).toBe("true");
    expect(raiz.querySelector(`#${info.getAttribute("aria-controls")}`)!.textContent).toContain("SHA-256");
    expect(raiz.querySelector('[data-item="partituras"]')!.textContent).not.toContain("SHA-256");
    clicar(info);
    expect(raiz.querySelector('[data-item="hinario"]')!.textContent).not.toContain("SHA-256");
  });

  it("a frase do topo é curta (uma linha) e o ⓘ abre o texto completo", () => {
    const raiz = montarPasso({ tom: "sib" });
    const curto = i18n.t("primeirouso.baixar_curto");
    const completo = i18n.t("primeirouso.baixar_ajuda");
    expect(raiz.textContent).toContain(curto);
    expect(raiz.textContent).not.toContain(completo);
    const info = raiz.querySelector<HTMLButtonElement>(".linha-info button[aria-expanded]")!;
    expect(info.getAttribute("aria-label")).toContain(curto);
    clicar(info);
    expect(raiz.querySelector(`#${info.getAttribute("aria-controls")}`)!.textContent).toBe(completo);
  });

  it('"Voltar" chama aoVoltar e fica desabilitado durante um download', () => {
    const aoVoltar = vi.fn();
    clicar(montarPasso({ tom: "sib", aoVoltar }).querySelector("#primeiro-uso-voltar")!);
    expect(aoVoltar).toHaveBeenCalledOnce();
    desmontarTudo();
    expect(montarPasso({ tom: "sib", ocupado: true }).querySelector<HTMLButtonElement>("#primeiro-uso-voltar")!.disabled).toBe(true);
  });

  it('"Agora não" chama aoFechar', () => {
    const aoFechar = vi.fn();
    clicar(montarPasso({ tom: "sib", aoFechar }).querySelector("#hinario-agora-nao")!);
    expect(aoFechar).toHaveBeenCalledOnce();
  });
});
