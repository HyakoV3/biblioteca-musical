// Os pacotes extras de hinos do índice remoto (campo opcional `pacotes[]`, docs/FORMATO.md, "Pacotes extras de hinos"). Cada item passa por `pacoteExtra`: íntegro ou descartado,
// nunca consertado. Separado de `indice.ts`, que o chama. O índice antigo (sem o campo) continua válido, e o app antigo ignora o campo.
import type { PacotePartituras } from "../partituras/tipos";
import { ehObjeto, pacoteSimples } from "./indice-pacotes";

/** Um pacote extra como o índice o descreve (a prévia: o que vale depois de instalado é o `hinario.json` do próprio pacote). */
export type PacoteExtraDoIndice = {
  id: string;
  nome: string;
  /** A faixa `[inicio, fim]` de números de hino reservada ao pacote (dentro de um bloco `k*1000+1 ... k*1000+999`, com k >= 1). */
  faixa: [number, number];
  /** Quantos hinos tem (só para mostrar antes de baixar). */
  hinos?: number;
  licenca?: string;
  /** O `hinario.json` do pacote. */
  hinario: PacotePartituras;
  /** O zip com as partituras (instaladas como o tom `do`). */
  partituras?: PacotePartituras;
};

export const ID_DE_PACOTE = /^[a-z0-9][a-z0-9-]{1,31}$/;
/** Ids que não podem ser de pacote extra. */
export const IDS_RESERVADOS = ["exemplo", "principal"];
export const MAX_NOME_DO_PACOTE = 60;
export const MAX_LICENCA_DO_PACOTE = 300;
/** O hinário principal usa os números de 1 a 999; cada pacote extra, um bloco de 999 números a partir de 1001. */
export const TAMANHO_DO_BLOCO = 1000;

const inteiro = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v);
const textoAte = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;

/** A faixa de um bloco: `inicio = k*1000+1` (k >= 1) e `inicio <= fim <= k*1000+999`. */
export function faixaValida(v: unknown): v is [number, number] {
  if (!Array.isArray(v) || v.length !== 2 || !inteiro(v[0]) || !inteiro(v[1])) return false;
  const [inicio, fim] = v;
  return inicio >= TAMANHO_DO_BLOCO + 1 && (inicio - 1) % TAMANHO_DO_BLOCO === 0 && fim >= inicio && fim <= inicio + TAMANHO_DO_BLOCO - 2;
}

/** O pacote extra íntegro, ou `null`. O `appMinimo` é conferido por quem chama (precisa da versão do app). */
export function pacoteExtra(v: unknown): PacoteExtraDoIndice | null {
  if (!ehObjeto(v) || typeof v.id !== "string" || !ID_DE_PACOTE.test(v.id) || IDS_RESERVADOS.includes(v.id)) return null;
  if (!textoAte(v.nome, MAX_NOME_DO_PACOTE) || !faixaValida(v.faixa)) return null;
  const hinario = pacoteSimples(v.hinario);
  if (!hinario) return null;
  const extras = opcionais(v);
  return extras && { id: v.id, nome: v.nome.trim(), faixa: [v.faixa[0], v.faixa[1]], hinario, ...extras };
}

const hinosOk = (v: unknown) => v === undefined || (inteiro(v) && v > 0 && v < TAMANHO_DO_BLOCO);
const licencaOk = (v: unknown) => v === undefined || textoAte(v, MAX_LICENCA_DO_PACOTE);

/** `hinos`, `licenca` e `partituras`: ausentes valem, malformados descartam o pacote (devolve `null`). */
function opcionais(v: Record<string, unknown>): Pick<PacoteExtraDoIndice, "hinos" | "licenca" | "partituras"> | null {
  const partituras = v.partituras === undefined ? undefined : pacoteSimples(v.partituras);
  if (partituras === null || !hinosOk(v.hinos) || !licencaOk(v.licenca)) return null;
  const licenca = typeof v.licenca === "string" ? v.licenca.trim() : undefined;
  const pares = Object.entries({ partituras, hinos: v.hinos, licenca }).filter(([, valor]) => valor !== undefined);
  return Object.fromEntries(pares);
}

/** Os pacotes extras válidos da lista: item ruim ou com `appMinimo` acima do app é descartado sozinho; de `id` repetido ou de faixa já ocupada, vale o primeiro. */
export function pacotesExtras(lista: unknown, aceita: (appMinimo: unknown) => boolean): PacoteExtraDoIndice[] {
  const itens = Array.isArray(lista) ? lista : [];
  const lidos = itens.map((item) => (ehObjeto(item) && aceita(item.appMinimo) ? pacoteExtra(item) : null)).filter((p): p is PacoteExtraDoIndice => p !== null);
  return lidos.filter((p, i) => lidos.findIndex((q) => q.id === p.id || q.faixa[0] === p.faixa[0]) === i);
}
