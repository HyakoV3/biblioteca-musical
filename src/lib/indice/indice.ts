// O índice remoto dos pacotes (I-25): um JSON pequeno (`indice.json`, no release `indice` do repositório público de pacotes) com o MESMO desenho dos manifestos
// embutidos no app (hinário, partituras por tom e sons gravados). Lido ao abrir o app, ele deixa o app aceitar um pacote novo SEM APK novo; o manifesto embutido
// continua sendo o plano B (sem internet, sem índice ou com índice inválido o app age como antes). Esta parte é pura (sem rede nem estado): quem busca e guarda é
// `indice.svelte.ts`. O que o app aceita é o que passa por `validar`: o resto é descartado, nunca consertado.
import { ehTom, type ManifestoDeUmPacote, type PacoteDoTom, type PacotePartituras } from "../partituras/tipos";
import type { ArquivoSom, PacoteSom } from "../sons/tipos";

/** O único endereço que o app pode acessar (src-tauri/capabilities/default.json): o release `indice` do repositório de pacotes. */
export const PREFIXO_DOS_PACOTES = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/";
export const URL_DO_INDICE = `${PREFIXO_DOS_PACOTES}indice/indice.json`;
/** Formato do índice que este app entende. Uma mudança incompatível sobe este número; o app ignora um índice de outro formato. */
export const VERSAO_DO_INDICE = 1;
/** O índice é pequeno (poucos KB); acima disto é erro, não índice. */
export const LIMITE_DO_INDICE_BYTES = 256 * 1024;
/** Teto de um pacote (o mesmo de `LIMITE_ZIP` em sons/extrair.ts, repetido aqui para esta parte não depender do Tauri). */
const LIMITE_DO_PACOTE_BYTES = 100 * 1024 * 1024;

/** O que o índice trouxe de válido: cada parte vem só se estiver íntegra; uma parte ruim não derruba as outras. */
export type Indice = {
  hinario?: PacotePartituras;
  /** Por tom (só tons que o app conhece). */
  partituras?: PacoteDoTom[];
  sons?: PacoteSom[];
};

const SHA256 = /^[0-9a-f]{64}$/;
const NOME_DE_ARQUIVO = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const ehBytes = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0 && v <= LIMITE_DO_PACOTE_BYTES;
const ehSha256 = (v: unknown): v is string => typeof v === "string" && SHA256.test(v.toLowerCase());

/** O endereço é de um arquivo do release permitido, sem credencial, "..", "%", "?" nem "#" (o escopo do app compara o texto, e um caminho disfarçado sairia dele). */
export function urlPermitida(url: unknown): url is string {
  if (typeof url !== "string" || !url.startsWith(PREFIXO_DOS_PACOTES)) return false;
  const resto = url.slice(PREFIXO_DOS_PACOTES.length);
  if (/[\u0000-\u0020\u007f%?#\\@:]/.test(resto)) return false; // inclui TAB/CR/LF, que o parser de URL apaga e disfarçaria um ".."
  return resto.split("/").every((p) => p !== "" && p !== "." && p !== "..");
}

function pacoteSimples(v: unknown): PacotePartituras | null {
  if (!ehObjeto(v)) return null;
  const { url, arquivo, bytes, sha256 } = v;
  if (!urlPermitida(url) || typeof arquivo !== "string" || !NOME_DE_ARQUIVO.test(arquivo) || !ehBytes(bytes) || !ehSha256(sha256)) return null;
  return { url, arquivo, bytes, sha256: sha256.toLowerCase() };
}

function arquivoDeSom(v: unknown): ArquivoSom | null {
  if (!ehObjeto(v)) return null;
  const { instrumento, arquivo, bytes, sha256 } = v;
  if (typeof instrumento !== "string" || typeof arquivo !== "string" || !NOME_DE_ARQUIVO.test(arquivo) || !ehBytes(bytes) || !ehSha256(sha256)) return null;
  return { instrumento, arquivo, bytes, sha256: sha256.toLowerCase() };
}

function pacoteDeSom(v: unknown): PacoteSom | null {
  if (!ehObjeto(v) || typeof v.id !== "string" || !urlPermitida(v.url) || !Array.isArray(v.arquivos) || v.arquivos.length === 0) return null;
  if (v.bytesZip !== undefined && !ehBytes(v.bytesZip)) return null;
  const arquivos = v.arquivos.map(arquivoDeSom);
  if (arquivos.some((a) => a === null)) return null;
  const zip = v.bytesZip === undefined ? {} : { bytesZip: v.bytesZip };
  return { id: v.id, url: v.url, ...zip, arquivos: arquivos as ArquivoSom[] };
}

function pacoteDoTom(v: unknown): PacoteDoTom | null {
  const p = pacoteSimples(v);
  return p && ehObjeto(v) && ehTom(v.tom) ? { ...p, tom: v.tom } : null;
}

/** Os itens válidos de uma lista; um item ruim é descartado sozinho (o app volta ao embutido para aquele pacote). */
const validos = <T>(lista: unknown, ler: (v: unknown) => T | null): T[] => (Array.isArray(lista) ? lista.map(ler).filter((x): x is T => x !== null) : []);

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

/** Valida o JSON já lido. `null` se o índice não serve (não é objeto, formato de outra versão ou exige um app mais novo); senão, só as partes íntegras. */
export function validar(bruto: unknown, appVersao: string): Indice | null {
  if (!ehObjeto(bruto) || bruto.versao !== VERSAO_DO_INDICE || !appAceita(bruto.appMinimo, appVersao)) return null;
  const indice: Indice = {};
  const hinario = ehObjeto(bruto.hinario) ? pacoteSimples(bruto.hinario.pacote) : null;
  if (hinario) indice.hinario = hinario;
  const partituras = validos(ehObjeto(bruto.partituras) ? bruto.partituras.pacotes : undefined, pacoteDoTom);
  if (partituras.length > 0) indice.partituras = partituras;
  const sons = validos(ehObjeto(bruto.sons) ? bruto.sons.pacotes : undefined, pacoteDeSom);
  if (sons.length > 0) indice.sons = sons;
  return indice;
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
