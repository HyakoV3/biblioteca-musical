// O índice remoto dos pacotes (I-25): um JSON pequeno (`indice.json`, no release `indice` do repositório público de pacotes) com o MESMO desenho dos manifestos
// embutidos no app (hinário, partituras por tom e sons gravados). Lido ao abrir o app, ele deixa o app aceitar um pacote novo SEM APK novo; o manifesto embutido
// continua sendo o plano B (sem internet, sem índice ou com índice inválido o app age como antes). Esta parte é pura (sem rede nem estado): quem busca e guarda é
// `indice.svelte.ts`. O que o app aceita é o que passa por `validar`: o resto é descartado, nunca consertado.
import type { ManifestoDeUmPacote, PacoteDoTom, PacotePartituras } from "../partituras/tipos";
import type { PacoteSom } from "../sons/tipos";
import { pacotesExtras, type PacoteExtraDoIndice } from "./indice-extras";
import { PREFIXO_DOS_PACOTES, ehObjeto, pacoteDeSom, pacoteDoTom, pacoteSimples, validos } from "./indice-pacotes";

export { PREFIXO_DOS_PACOTES, urlPermitida } from "./indice-pacotes";

export const URL_DO_INDICE = `${PREFIXO_DOS_PACOTES}indice/indice.json`;
/** Formato do índice que este app entende. Uma mudança incompatível sobe este número; o app ignora um índice de outro formato. */
export const VERSAO_DO_INDICE = 1;
/** O índice é pequeno (poucos KB); acima disto é erro, não índice. */
export const LIMITE_DO_INDICE_BYTES = 256 * 1024;

/** O que o índice trouxe de válido: cada parte vem só se estiver íntegra; uma parte ruim não derruba as outras. */
export type Indice = {
  hinario?: PacotePartituras;
  /** Por tom (só tons que o app conhece). */
  partituras?: PacoteDoTom[];
  sons?: PacoteSom[];
  /** Pacotes extras de hinos (campo opcional `pacotes`; ausente em índice antigo). */
  pacotes?: PacoteExtraDoIndice[];
};

/** Compara "0.3.36" com "0.3.37-rc1": só os três primeiros números contam (o sufixo de candidata é ignorado). Texto que não é versão conta como "não aceita". */
export function appAceita(appMinimo: unknown, appVersao: string): boolean {
  if (appMinimo === undefined) return true;
  const numeros = (s: unknown) => (typeof s === "string" ? /^(\d+)\.(\d+)\.(\d+)/.exec(s)?.slice(1).map(Number) : undefined);
  const minimo = numeros(appMinimo);
  const atual = numeros(appVersao);
  if (!minimo || !atual) return false;
  for (let i = 0; i < 3; i++) if (atual[i] !== minimo[i]) return atual[i] > minimo[i];
  return true;
}

/** Só as partes que trouxeram algo (uma lista vazia não conta). */
const comAlgo = (partes: Indice): Indice => Object.fromEntries(Object.entries(partes).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)));

/** Valida o JSON já lido. `null` se o índice não serve (não é objeto, formato de outra versão ou exige um app mais novo); senão, só as partes íntegras. */
export function validar(bruto: unknown, appVersao: string): Indice | null {
  if (!ehObjeto(bruto) || bruto.versao !== VERSAO_DO_INDICE || !appAceita(bruto.appMinimo, appVersao)) return null;
  return comAlgo({
    hinario: (ehObjeto(bruto.hinario) ? pacoteSimples(bruto.hinario.pacote) : null) ?? undefined,
    partituras: validos(ehObjeto(bruto.partituras) ? bruto.partituras.pacotes : undefined, pacoteDoTom),
    sons: validos(ehObjeto(bruto.sons) ? bruto.sons.pacotes : undefined, pacoteDeSom),
    pacotes: pacotesExtras(bruto.pacotes, (minimo) => appAceita(minimo, appVersao)),
  });
}

/** Decodifica UTF-8 e falha (em vez de trocar por "?") se o arquivo não for UTF-8. */
const UTF8_ESTRITO = new TextDecoder("utf-8", { fatal: true });

/** Os bytes baixados como JSON: UTF-8 e dentro do tamanho. `undefined` se não serve. */
export function lerJson(bytes: Uint8Array): unknown {
  if (bytes.length === 0 || bytes.length > LIMITE_DO_INDICE_BYTES) return undefined;
  try {
    return JSON.parse(UTF8_ESTRITO.decode(bytes));
  } catch {
    return undefined;
  }
}

/** Lê os bytes baixados como índice: UTF-8, JSON e `validar`. `null` se não serve. */
export const lerIndice = (bytes: Uint8Array, appVersao: string): Indice | null => validar(lerJson(bytes), appVersao);

/** O pacote que vale para o hinário: o do índice, ou o embutido. */
export const hinarioQueVale = (embutido: ManifestoDeUmPacote, indice: Indice | null): PacotePartituras | null => indice?.hinario ?? embutido.pacote;

/** O pacote que vale para um tom: o do índice, ou o embutido. */
export const tomQueVale = (embutido: PacoteDoTom, indice: Indice | null): PacoteDoTom => indice?.partituras?.find((p) => p.tom === embutido.tom) ?? embutido;

/** O pacote de sons que vale: o do índice só se tiver EXATAMENTE os mesmos arquivos do embutido (o app só sabe tocar os instrumentos que conhece), senão o embutido. */
export function somQueVale(embutido: PacoteSom, indice: Indice | null): PacoteSom {
  const novo = indice?.sons?.find((p) => p.id === embutido.id);
  const mesmos = novo && novo.arquivos.length === embutido.arquivos.length && embutido.arquivos.every((a) => novo.arquivos.some((n) => n.arquivo === a.arquivo && n.instrumento === a.instrumento));
  return mesmos ? novo : embutido;
}
