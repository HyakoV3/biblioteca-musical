// Apoio de tests/pacotesExtras.test.ts: o armazenamento local de mentira e o Rust de mentira (pacotes extras instalados em memória).
import { vi } from "vitest";

export const dados = new Map<string, string>();
vi.stubGlobal("localStorage", { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v), removeItem: (k: string) => void dados.delete(k), clear: () => dados.clear() });

type Instalado = { id: string; pacote: { hinario: { hinario: { id: string; nome: string; faixa: [number, number] }; hinos: unknown[] } } | null; erro: string | null };
export const instalados: Instalado[] = [];

const pacoteDe = (id: string): Instalado => ({ id, pacote: { hinario: { hinario: { id, nome: `Nome ${id}`, faixa: [1001, 1999] }, hinos: [{}, {}] } }, erro: null });

export const tauri = {
  listarPacotesExtras: vi.fn(async () => structuredClone(instalados)),
  importarPacoteExtra: vi.fn(async (id: string) => {
    instalados.push(pacoteDe(id));
    return {};
  }),
  removerPacoteExtra: vi.fn(async (id: string) => {
    instalados.splice(0, instalados.length, ...instalados.filter((e) => e.id !== id));
    return structuredClone(instalados);
  }),
};
export const importarPartituras = vi.fn(async () => ({ recusadas: [] }));

/** A `criarImportacao` de mentira: instala na hora, sem rede. */
export const importacaoDeMentira = () => ({
  andamento: { fase: "ocioso", progresso: 0, erro: null },
  baixar: async (_p: unknown, instalar: (b: Uint8Array, f: (x: number) => void) => Promise<unknown>) => instalar(new TextEncoder().encode("{}"), () => {}),
  remover: async (f: () => Promise<unknown>) => void (await f()),
});
