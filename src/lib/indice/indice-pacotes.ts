// Os validadores dos pacotes do índice remoto (I-25): cada um devolve o pacote íntegro ou `null` (o que não passa é descartado, nunca consertado). Separado de `indice.ts`, que os usa e reexporta o endereço permitido.
import { ehTom, type PacoteDoTom, type PacotePartituras } from "../partituras/tipos";
import type { ArquivoSom, PacoteSom } from "../sons/tipos";

/** O único endereço que o app pode acessar (src-tauri/capabilities/default.json): o release `indice` do repositório de pacotes. */
export const PREFIXO_DOS_PACOTES = "https://github.com/HyakoV3/biblioteca-musical-pacotes/releases/download/";
/** Teto de um pacote (o mesmo de `LIMITE_ZIP` em sons/extrair.ts, repetido aqui para esta parte não depender do Tauri). */
const LIMITE_DO_PACOTE_BYTES = 100 * 1024 * 1024;

const SHA256 = /^[0-9a-f]{64}$/;
const NOME_DE_ARQUIVO = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const ehBytes = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0 && v <= LIMITE_DO_PACOTE_BYTES;
const ehSha256 = (v: unknown): v is string => typeof v === "string" && SHA256.test(v.toLowerCase());

/** O endereço é de um arquivo do release permitido, sem credencial, "..", "%", "?" nem "#" (o escopo do app compara o texto, e um caminho disfarçado sairia dele). */
export function urlPermitida(url: unknown): url is string {
  if (typeof url !== "string" || !url.startsWith(PREFIXO_DOS_PACOTES)) return false;
  const resto = url.slice(PREFIXO_DOS_PACOTES.length);
  if (/[\u0000-\u0020\u007f%?#\\@:]/.test(resto)) return false; // inclui TAB/CR/LF, que o parser de URL apaga e disfarçaria um ".."
  return resto.split("/").every((p) => p !== "" && p !== "." && p !== "..");
}

export function pacoteSimples(v: unknown): PacotePartituras | null {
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

export function pacoteDeSom(v: unknown): PacoteSom | null {
  if (!ehObjeto(v) || typeof v.id !== "string" || !urlPermitida(v.url) || !Array.isArray(v.arquivos) || v.arquivos.length === 0) return null;
  if (v.bytesZip !== undefined && !ehBytes(v.bytesZip)) return null;
  const arquivos = v.arquivos.map(arquivoDeSom);
  if (arquivos.some((a) => a === null)) return null;
  const zip = v.bytesZip === undefined ? {} : { bytesZip: v.bytesZip };
  return { id: v.id, url: v.url, ...zip, arquivos: arquivos as ArquivoSom[] };
}

export function pacoteDoTom(v: unknown): PacoteDoTom | null {
  const p = pacoteSimples(v);
  return p && ehObjeto(v) && ehTom(v.tom) ? { ...p, tom: v.tom } : null;
}

/** Os itens válidos de uma lista; um item ruim é descartado sozinho (o app volta ao embutido para aquele pacote). */
export const validos = <T>(lista: unknown, ler: (v: unknown) => T | null): T[] => (Array.isArray(lista) ? lista.map(ler).filter((x): x is T => x !== null) : []);
