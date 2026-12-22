// O estado dos pacotes extras de hinos (docs/FORMATO.md, "Pacotes extras de hinos"): o que está instalado (vem do Rust), o que o índice remoto oferece e o ciclo de
// baixar, atualizar e remover UM pacote por vez, sem tocar no hinário principal nem nos outros. Não há manifesto embutido: sem índice, nada é oferecido.
import { biblioteca } from "../biblioteca.svelte";
import { criarImportacao } from "../importacao.svelte";
import { indice } from "../indice/indice.svelte";
import type { PacoteExtraDoIndice } from "../indice/indice-extras";
import { instalando } from "../instalando.svelte";
import { desatualizado } from "../partituras/versoes.svelte";
import { reproducao } from "../reproducao.svelte";
import { importarPacoteExtra, listarPacotesExtras, removerPacoteExtra, type PacoteExtraInstalado } from "./extras-api";
import { versaoDoItem, versoesDosExtras } from "./extras-versao.svelte";
import { textoDoHinario } from "./texto";

type Importacao = ReturnType<typeof criarImportacao>;
/** As duas importações de um pacote: o `hinario.json` e o zip de partituras (cada uma com o seu andamento). */
type Lojas = { hinario: Importacao; partituras: Importacao };

let instalados = $state.raw<PacoteExtraInstalado[]>([]);
const lojas = new Map<string, Lojas>();

const oferecido = (id: string): PacoteExtraDoIndice | undefined => indice.atual?.pacotes?.find((p) => p.id === id);
const lojaDe = (id: string): Lojas => {
  let l = lojas.get(id);
  if (!l) lojas.set(id, (l = { hinario: criarImportacao(() => oferecido(id)?.hinario ?? null), partituras: criarImportacao(() => oferecido(id)?.partituras ?? null) }));
  return l;
};

const instaladoDe = (id: string) => instalados.find((e) => e.id === id);

async function recarregar() {
  try {
    instalados = await listarPacotesExtras();
  } catch {
    instalados = []; // sem o Rust (navegador) ou pasta ilegível: nada instalado
  }
}

/** O pacote instalado ficou para trás do publicado? Sem registro conta como desatualizado. */
function temVersaoMaisNova(id: string): boolean {
  const item = oferecido(id);
  const v = versoesDosExtras.de(id);
  if (!item || !instaladoDe(id)?.pacote) return false;
  return desatualizado(v?.h, item.hinario.sha256) || (!!item.partituras && desatualizado(v?.p, item.partituras.sha256));
}

/** Baixa o zip de partituras do pacote (se ele tem) para a pasta dele; devolve se deu certo ou não havia o que baixar. */
async function baixarPartituras(item: PacoteExtraDoIndice, loja: Importacao): Promise<boolean> {
  if (!item.partituras) return true;
  const zip = item.partituras;
  const r = await loja.baixar(zip, (bytes, aoProgredir) => biblioteca.importarPartituras(bytes, { tom: "do", pacote: item.id, aoProgredir }));
  return !!r;
}

async function baixar(id: string) {
  const item = oferecido(id);
  if (!item || instalando.ocupado) return; // um escritor do conteúdo por vez (ver `instalando.svelte.ts`)
  const { hinario, partituras } = lojaDe(id);
  const instalou = await hinario.baixar(item.hinario, (bytes) => importarPacoteExtra(id, textoDoHinario(bytes)));
  if (!instalou) return;
  const ok = await baixarPartituras(item, partituras);
  await recarregar();
  if (ok) versoesDosExtras.gravar(id, versaoDoItem(item));
}

async function remover(id: string) {
  await lojaDe(id).hinario.remover(async () => {
    instalados = await removerPacoteExtra(id);
    reproducao.limpar(); // um hino do pacote pode estar tocando
  });
  if (lojaDe(id).hinario.andamento.fase !== "erro") versoesDosExtras.limpar(id);
}

/** Um pacote para a tela: o que se oferece (índice) e/ou o que está instalado. */
export type VistaDoExtra = { id: string; nome: string; hinos: number | null; bytes: number; instalado: boolean; erro: string | null; oferecido: boolean; desatualizado: boolean; faixa: [number, number] | null };

function vista(id: string): VistaDoExtra {
  const item = oferecido(id);
  const inst = instaladoDe(id);
  const hinario = inst?.pacote?.hinario;
  return {
    id,
    nome: hinario?.hinario.nome ?? item?.nome ?? id,
    hinos: hinario ? hinario.hinos.length : (item?.hinos ?? null),
    bytes: (item?.hinario.bytes ?? 0) + (item?.partituras?.bytes ?? 0),
    instalado: !!inst?.pacote,
    erro: inst?.erro ?? null,
    oferecido: !!item,
    desatualizado: temVersaoMaisNova(id),
    faixa: hinario?.hinario.faixa ?? item?.faixa ?? null,
  };
}

export const pacotesExtras = {
  /** Carrega os pacotes instalados (uma vez ao abrir o app e depois de cada instalação ou remoção). */
  carregar: recarregar,
  get instalados(): readonly PacoteExtraInstalado[] {
    return instalados;
  },
  /** Os pacotes que a tela lista: os do índice mais os instalados que o índice não traz (ordem de `id`). */
  get lista(): VistaDoExtra[] {
    const ids = new Set([...(indice.atual?.pacotes ?? []).map((p) => p.id), ...instalados.map((e) => e.id)]);
    return [...ids].sort().map(vista);
  },
  andamento: (id: string) => {
    const { hinario, partituras } = lojaDe(id);
    return hinario.andamento.fase !== "ocioso" || hinario.andamento.erro ? hinario.andamento : partituras.andamento;
  },
  baixar,
  remover,
};
