// Qual versão (SHA-256 do hinário e das partituras) de cada pacote extra de hinos foi instalada neste aparelho, para o botão "Atualizar". Mesmo molde de
// `partituras/versoes.svelte.ts`: fica em localStorage, por `id`; sem armazenamento nada é lembrado e o pacote instalado conta como desatualizado.
import type { PacoteExtraDoIndice } from "../indice/indice-extras";

export const CHAVE_VERSOES_EXTRAS = "pacotes.versoes";

/** Os SHA-256 instalados: `h` (o `hinario.json`) e `p` (o zip de partituras, se o pacote tem). */
export type VersaoDoExtra = { h: string; p?: string };

const ehSha = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
const ehVersao = (v: unknown): v is VersaoDoExtra => typeof v === "object" && v !== null && ehSha((v as VersaoDoExtra).h) && ((v as VersaoDoExtra).p === undefined || ehSha((v as VersaoDoExtra).p));

const lerTexto = (): string => localStorage.getItem(CHAVE_VERSOES_EXTRAS) ?? "{}";

function lerBruto(): unknown {
  try {
    return JSON.parse(lerTexto());
  } catch {
    return null; // sem armazenamento ou JSON inválido: nada instalado registrado
  }
}

function ler(): Record<string, VersaoDoExtra> {
  const bruto = lerBruto();
  return typeof bruto === "object" && bruto !== null ? Object.fromEntries(Object.entries(bruto).filter(([, v]) => ehVersao(v))) : {};
}

let atuais = $state<Record<string, VersaoDoExtra>>(ler());

function guardar(novas: Record<string, VersaoDoExtra>) {
  atuais = novas;
  try {
    localStorage.setItem(CHAVE_VERSOES_EXTRAS, JSON.stringify(novas));
  } catch {
    // sem armazenamento: vale só nesta abertura
  }
}

export const versoesDosExtras = {
  /** A versão instalada do pacote `id`, ou `undefined` sem registro. */
  de: (id: string): VersaoDoExtra | undefined => atuais[id],
  gravar: (id: string, v: VersaoDoExtra) => guardar({ ...atuais, [id]: v }),
  limpar(id: string) {
    const novas = { ...atuais };
    delete novas[id];
    guardar(novas);
  },
};

/** As versões (SHA-256) que o índice oferece para o pacote: é o que se grava ao instalar. */
export const versaoDoItem = (item: PacoteExtraDoIndice): VersaoDoExtra => (item.partituras ? { h: item.hinario.sha256, p: item.partituras.sha256 } : { h: item.hinario.sha256 });
