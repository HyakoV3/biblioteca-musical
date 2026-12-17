// A escuta do Afinador ("Ouvir") e o metrônomo (PR do "Ouvir para o metrônomo"): o metrônomo só para sem fone, e SÓ DEPOIS de o microfone abrir. Se a permissão for negada ou o microfone falhar, a escuta nunca
// começou: o metrônomo continua como estava, e o aviso não fica pendurado. `foneConectado` e o metrônomo são trocados; o microfone é um objeto de teste (a escuta aceita um no construtor).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fone = vi.hoisted(() => ({ valor: false }));
vi.mock("../src/lib/servico", async (original) => ({ ...(await original<typeof import("../src/lib/servico")>()), foneConectado: () => fone.valor }));

import { EscutaDaNota } from "../src/lib/escutaDaNota.svelte";
import { metronomo } from "../src/lib/metronomo.svelte";

type Mic = { iniciar: (a: unknown, b?: unknown) => Promise<void>; parar: () => void };
const dono = () => ({ definirOuvindo: vi.fn(), aoComecar: vi.fn() });
const microfone = (iniciar: Mic["iniciar"]): Mic => ({ iniciar, parar: vi.fn() });

describe("a escuta do Afinador e o metrônomo", () => {
  let parou: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    fone.valor = false;
    metronomo.ligado = true;
    parou = vi.spyOn(metronomo, "parar").mockImplementation(() => void (metronomo.ligado = false));
  });
  afterEach(() => {
    parou.mockRestore();
    metronomo.ligado = false;
  });

  it("sem fone, o metrônomo para depois que o microfone abre, e o aviso fica", async () => {
    const escuta = new EscutaDaNota(dono(), microfone(async () => undefined) as never);
    await escuta.iniciar();
    expect(parou).toHaveBeenCalledTimes(1);
    expect(escuta.metronomoParou).toBe(true);
  });

  it("com fone, o metrônomo segue tocando", async () => {
    fone.valor = true;
    const escuta = new EscutaDaNota(dono(), microfone(async () => undefined) as never);
    await escuta.iniciar();
    expect(parou).not.toHaveBeenCalled();
    expect(escuta.metronomoParou).toBe(false);
  });

  it("se o microfone falha (permissão negada), o metrônomo NÃO é parado e não sobra aviso", async () => {
    const negou = Object.assign(new Error("negado"), { name: "NotAllowedError" });
    const escuta = new EscutaDaNota(dono(), microfone(async () => Promise.reject(negou)) as never);
    await escuta.iniciar();
    expect(parou).not.toHaveBeenCalled();
    expect(metronomo.ligado).toBe(true);
    expect(escuta.metronomoParou).toBe(false);
    expect(escuta.erro).not.toBeNull();
  });

  it("parar de ouvir não religa o metrônomo e apaga o aviso", async () => {
    const escuta = new EscutaDaNota(dono(), microfone(async () => undefined) as never);
    await escuta.iniciar();
    escuta.parar();
    expect(metronomo.ligado).toBe(false);
    expect(escuta.metronomoParou).toBe(false);
  });
});
