// O índice remoto dos pacotes (I-25): a validação (só o que o app aceitaria), o plano B embutido e a verificação ao abrir (a cada 48 h, em silêncio; o botão manual a cada 15 min).
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => {
  const dados = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v), removeItem: (k: string) => void dados.delete(k), clear: () => dados.clear() });
  const biblioteca = { pacote: null as { exemplo: boolean; partituras: Record<string, number[]> } | null, importar: vi.fn() };
  return { biblioteca };
});
vi.mock("../src/lib/biblioteca.svelte", () => ({ biblioteca: m.biblioteca }));

import { MANIFESTO_HINARIO } from "../src/lib/hinario/manifesto";
import { hinario } from "../src/lib/hinario/hinario.svelte";
import { versaoDoHinario } from "../src/lib/hinario/versao.svelte";
import { appAceita, hinarioQueVale, lerIndice, somQueVale, tomQueVale, urlPermitida, validar, URL_DO_INDICE } from "../src/lib/indice/indice";
import { CHAVE_CONSULTA, CHAVE_FALHA, CHAVE_INDICE, CHAVE_MANUAL, INTERVALO_MS, PAUSA_MS, devePerguntar, esperaManual, indice } from "../src/lib/indice/indice.svelte";
import { MANIFESTO } from "../src/lib/partituras/manifesto";
import { MANIFESTO as SONS } from "../src/lib/sons/manifesto";

const G = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/";
const sha = (c: string) => c.repeat(64);
const pacote = (nome: string, c = "a") => ({ url: `${G}${nome}/${nome}.json`, arquivo: `${nome}.json`, bytes: 1000, sha256: sha(c) });
const bom = () => ({ versao: 1, hinario: { versao: 1, pacote: pacote("hinario-novo", "b") }, partituras: { versao: 2, pacotes: [{ tom: "sib", ...pacote("partituras-sib-novo", "c") }] } });
const bytes = (o: unknown) => new TextEncoder().encode(JSON.stringify(o));

describe("urlPermitida", () => {
  it("só arquivos do release do repositório de pacotes, sem disfarce", () => {
    expect(urlPermitida(URL_DO_INDICE)).toBe(true);
    for (const ruim of ["https://exemplo.com/x", `${G}`, `${G}x/.\t./.\t./y`, `${G}a\nb/c`, `${G}a/../b`, `${G}a//b`, `${G}a%2fb/x`, `${G}a/b?x=1`, `${G}a/b#c`, `${G}u@h/x`, 5, undefined]) expect(urlPermitida(ruim)).toBe(false);
  });
});

describe("appAceita", () => {
  it("compara os três números e ignora o sufixo -rc", () => {
    expect(appAceita(undefined, "0.3.36")).toBe(true);
    expect(appAceita("0.3.36", "0.3.36-rc1")).toBe(true);
    expect(appAceita("0.3.37", "0.3.36")).toBe(false);
    expect(appAceita("0.4.0", "0.3.99")).toBe(false);
    expect(appAceita("1.0.0", "0.9.9")).toBe(false);
    expect(appAceita("lixo", "0.3.36")).toBe(false);
  });
});

describe("validar", () => {
  it("aceita um índice bom", () => {
    const i = validar(bom(), "0.3.36")!;
    expect(i.hinario?.sha256).toBe(sha("b"));
    expect(i.partituras?.[0].tom).toBe("sib");
  });
  it("recusa outro formato, outro tipo e app mais antigo que o exigido", () => {
    expect(validar({ ...bom(), versao: 2 }, "0.3.36")).toBeNull();
    expect(validar([], "0.3.36")).toBeNull();
    expect(validar(null, "0.3.36")).toBeNull();
    expect(validar({ ...bom(), appMinimo: "9.0.0" }, "0.3.36")).toBeNull();
  });
  it("descarta só a parte ruim: endereço de outro servidor, SHA curto, tom desconhecido, tamanho absurdo", () => {
    const i = bom();
    i.hinario.pacote.url = "https://outro.exemplo/h.json";
    expect(validar(i, "0.3.36")?.hinario).toBeUndefined();
    expect(validar(i, "0.3.36")?.partituras).toHaveLength(1);
    const j = bom();
    j.partituras.pacotes.push({ tom: "xx", ...pacote("p", "d") }, { tom: "la", ...pacote("p", "e"), sha256: "abc" }, { tom: "re", ...pacote("p", "e"), bytes: 10 ** 12 });
    expect(validar(j, "0.3.36")?.partituras).toHaveLength(1);
  });
  it("sons: só vale com os mesmos instrumentos do embutido", () => {
    const emb = SONS.pacotes[0];
    const do_indice = { ...emb, url: `${G}sons-x/sons-x.zip`, arquivos: emb.arquivos.map((a) => ({ ...a, sha256: sha("f") })) };
    const i = validar({ versao: 1, sons: { versao: 1, pacotes: [do_indice] } }, "0.3.36");
    expect(somQueVale(emb, i)).toEqual(do_indice);
    const menos = validar({ versao: 1, sons: { versao: 1, pacotes: [{ ...do_indice, arquivos: do_indice.arquivos.slice(1) }] } }, "0.3.36");
    expect(somQueVale(emb, menos)).toBe(emb);
  });
});

describe("lerIndice e o plano B", () => {
  it("bytes inválidos, vazios ou grandes demais viram null", () => {
    expect(lerIndice(new Uint8Array(), "0.3.36")).toBeNull();
    expect(lerIndice(new TextEncoder().encode("{não é json"), "0.3.36")).toBeNull();
    expect(lerIndice(new Uint8Array(300 * 1024), "0.3.36")).toBeNull();
    expect(lerIndice(new Uint8Array([0xff, 0xfe]), "0.3.36")).toBeNull();
    expect(lerIndice(bytes(bom()), "0.3.36")).not.toBeNull();
  });
  it("sem índice vale o embutido; com índice, o do índice", () => {
    expect(hinarioQueVale(MANIFESTO_HINARIO, null)).toBe(MANIFESTO_HINARIO.pacote);
    expect(tomQueVale(MANIFESTO.pacotes[0], null)).toBe(MANIFESTO.pacotes[0]);
    const i = validar(bom(), "0.3.36");
    expect(hinarioQueVale(MANIFESTO_HINARIO, i)?.sha256).toBe(sha("b"));
    expect(tomQueVale(MANIFESTO.pacotes.find((p) => p.tom === "sib")!, i).sha256).toBe(sha("c"));
    expect(tomQueVale(MANIFESTO.pacotes.find((p) => p.tom === "do")!, i).tom).toBe("do");
  });
});

describe("verificar ao abrir", () => {
  beforeEach(() => {
    localStorage.clear();
    indice.reiniciarParaTeste();
  });
  const t0 = 1_800_000_000_000;

  it("devePerguntar: nunca perguntou, passaram 48 h, relógio voltou, pausa de 15 min após falha", () => {
    expect(devePerguntar(t0, undefined)).toBe(true);
    expect(devePerguntar(t0, t0 - 1000)).toBe(false);
    expect(devePerguntar(t0, t0 - INTERVALO_MS + 1)).toBe(false);
    expect(devePerguntar(t0, t0 - INTERVALO_MS)).toBe(true);
    expect(devePerguntar(t0, t0 + 5)).toBe(true);
    expect(devePerguntar(t0, undefined, t0 - PAUSA_MS + 1)).toBe(false);
    expect(devePerguntar(t0, undefined, t0 - PAUSA_MS)).toBe(true);
  });

  it("sem internet: nada muda, a consulta de 48 h não é gasta e só há a pausa de 15 min", async () => {
    const baixar = vi.fn().mockRejectedValue(new Error("rede"));
    expect(await indice.verificar(baixar, t0)).toBe(false);
    expect(indice.atual).toBeNull();
    expect(localStorage.getItem(CHAVE_INDICE)).toBeNull();
    expect(localStorage.getItem(CHAVE_CONSULTA)).toBeNull();
    expect(localStorage.getItem(CHAVE_FALHA)).toBe(String(t0));
    expect(await indice.verificar(baixar, t0 + 1000)).toBe(false); // dentro da pausa
    expect(baixar).toHaveBeenCalledTimes(1);
    expect(await indice.verificar(baixar, t0 + PAUSA_MS)).toBe(false); // passou a pausa: tenta de novo
    expect(baixar).toHaveBeenCalledTimes(2);
    const bom1 = vi.fn().mockResolvedValue(bytes(bom()));
    expect(await indice.verificar(bom1, t0 + 2 * PAUSA_MS)).toBe(true); // a falha não gastou a consulta
  });

  it("índice inválido é ignorado e a consulta pede só o endereço do índice", async () => {
    const baixar = vi.fn().mockResolvedValue(bytes({ versao: 99 }));
    expect(await indice.verificar(baixar, t0)).toBe(false);
    expect(baixar).toHaveBeenCalledWith(URL_DO_INDICE);
    expect(indice.atual).toBeNull();
  });

  it("índice bom é guardado e a consulta só se repete depois de 48 h", async () => {
    const baixar = vi.fn().mockResolvedValue(bytes(bom()));
    expect(await indice.verificar(baixar, t0)).toBe(true);
    expect(indice.atual?.hinario?.sha256).toBe(sha("b"));
    expect(JSON.parse(localStorage.getItem(CHAVE_INDICE)!)).toMatchObject({ em: t0, app: "0.0.0", bruto: bom() });
    expect(await indice.verificar(baixar, t0 + 1000)).toBe(false);
    expect(await indice.verificar(baixar, t0 + INTERVALO_MS - 1)).toBe(false);
    expect(baixar).toHaveBeenCalledTimes(1);
    expect(await indice.verificar(baixar, t0 + INTERVALO_MS)).toBe(false); // consultou, mas é o mesmo índice
    expect(baixar).toHaveBeenCalledTimes(2);
  });

  it("verificarAgora: ignora as 48 h, devolve o resultado e impõe 15 min entre usos", async () => {
    const baixar = vi.fn().mockResolvedValue(bytes(bom()));
    expect(await indice.verificar(baixar, t0)).toBe(true); // a automática acabou de rodar
    expect(await indice.verificarAgora(baixar, t0 + 1000)).toBe("em-dia"); // mesmo índice
    expect(localStorage.getItem(CHAVE_MANUAL)).toBe(String(t0 + 1000));
    expect(esperaManual(t0 + 1000 + 60_000)).toBe(PAUSA_MS - 60_000);
    expect(await indice.verificarAgora(baixar, t0 + 2000)).toBeNull(); // dentro dos 15 min: nada é feito
    expect(baixar).toHaveBeenCalledTimes(2);
    const outro = { ...bom(), hinario: { versao: 1, pacote: pacote("hinario-outro", "d") } };
    expect(await indice.verificarAgora(vi.fn().mockResolvedValue(bytes(outro)), t0 + 1000 + PAUSA_MS)).toBe("novos");
    expect(indice.atual?.hinario?.sha256).toBe(sha("d"));
    expect(esperaManual(t0 + 1000 + PAUSA_MS)).toBe(PAUSA_MS);
    expect(esperaManual(t0 + 1000 + 2 * PAUSA_MS)).toBe(0);
  });

  it("índice igual ao guardado renova o prazo de 30 dias do guardado, sem 'novos'", async () => {
    const baixar = vi.fn().mockResolvedValue(bytes(bom()));
    await indice.verificarAgora(baixar, t0);
    expect(await indice.verificarAgora(baixar, t0 + 2 * PAUSA_MS)).toBe("em-dia");
    expect(JSON.parse(localStorage.getItem(CHAVE_INDICE)!).em).toBe(t0 + 2 * PAUSA_MS);
  });

  it("sem armazenamento que grave, o mesmo índice não vira 'novos' de novo e o intervalo de 15 min vale", async () => {
    const baixar = vi.fn().mockResolvedValue(bytes(bom()));
    await indice.verificarAgora(baixar, t0);
    const setItem = vi.spyOn(localStorage, "setItem").mockImplementation(() => { throw new Error("cota"); });
    localStorage.clear();
    expect(await indice.verificarAgora(baixar, t0 + PAUSA_MS)).toBe("em-dia");
    expect(esperaManual(t0 + PAUSA_MS + 1000)).toBeGreaterThan(0);
    expect(await indice.verificarAgora(baixar, t0 + PAUSA_MS + 1000)).toBeNull();
    setItem.mockRestore();
  });

  it("verificarAgora durante a consulta automática espera por ela e já abre o intervalo de 15 min", async () => {
    let fim!: (b: Uint8Array) => void;
    const lenta = vi.fn().mockReturnValue(new Promise<Uint8Array>((r) => (fim = r)));
    const auto = indice.verificar(lenta, t0);
    const manual = indice.verificarAgora(lenta, t0 + 1);
    fim(bytes({ versao: 99 }));
    expect(await manual).toBe("em-dia");
    expect(await auto).toBe(false);
    expect(lenta).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(CHAVE_MANUAL)).toBe(String(t0 + 1));
    expect(esperaManual(t0 + 2)).toBeGreaterThan(0);
  });

  it("verificarAgora sem rede: 'sem-conexao', o uso conta, a consulta automática não é gasta e nada muda", async () => {
    const r = await indice.verificarAgora(vi.fn().mockRejectedValue(new Error("rede")), t0);
    expect(r).toBe("sem-conexao");
    expect(localStorage.getItem(CHAVE_MANUAL)).toBe(String(t0));
    expect(localStorage.getItem(CHAVE_CONSULTA)).toBeNull();
    expect(esperaManual(t0 + 1)).toBeGreaterThan(0);
  });

  it("verificarAgora com índice inválido: 'em-dia' e nada é guardado", async () => {
    expect(await indice.verificarAgora(vi.fn().mockResolvedValue(bytes({ versao: 99 })), t0)).toBe("em-dia");
    expect(localStorage.getItem(CHAVE_INDICE)).toBeNull();
  });

  it("o que fica guardado é o JSON bruto, que `validar` lê de volta igual", async () => {
    await indice.verificar(vi.fn().mockResolvedValue(bytes(bom())), t0 + 5 * INTERVALO_MS);
    expect(validar(JSON.parse(localStorage.getItem(CHAVE_INDICE)!).bruto, "0.0.0")).toEqual(indice.atual);
  });

  it("depois de uma falha, o último índice bom segue valendo", async () => {
    await indice.verificar(vi.fn().mockResolvedValue(bytes(bom())), t0 + 10 * INTERVALO_MS);
    await indice.verificar(vi.fn().mockRejectedValue(new Error("rede")), t0 + 12 * INTERVALO_MS);
    expect(indice.atual?.hinario?.sha256).toBe(sha("b"));
  });
});

describe("o botão Atualizar do hinário", () => {
  beforeEach(() => {
    versaoDoHinario.limpar();
    m.biblioteca.pacote = { exemplo: false, partituras: {} };
  });
  it("com o índice trazendo outro hinário, o instalado (sem registro = o do app) fica desatualizado; instalar o novo registra e some o aviso", () => {
    // o índice do teste anterior continua guardado em memória: o hinário vigente é o do índice
    expect(hinario.desatualizado).toBe(true);
    versaoDoHinario.gravar(sha("b"));
    expect(hinario.desatualizado).toBe(false);
    versaoDoHinario.limpar();
    expect(versaoDoHinario.atual).toBeUndefined();
  });
  it("sem hinário instalado (só o exemplo) não há o que atualizar", () => {
    m.biblioteca.pacote = { exemplo: true, partituras: {} };
    expect(hinario.desatualizado).toBe(false);
  });
});
