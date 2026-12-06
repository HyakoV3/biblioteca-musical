// O estado do índice remoto (I-25): o último índice válido (guardado no aparelho) e a verificação ao abrir o app, no máximo uma vez por dia.
// Sem internet, sem índice publicado ou com índice inválido, nada muda e o app segue com o manifesto embutido (ou com o último índice bom). A consulta é um GET
// simples, sem cabeçalho próprio, sem identificador e sem a versão do app: só o que qualquer download revela (o IP). Nada baixa sozinho além do índice.
import { baixarZip } from "../sons/baixar";
import { lerIndice, URL_DO_INDICE, validar, type Indice } from "./indice";

export const CHAVE_INDICE = "indice.guardado";
export const UM_DIA_MS = 24 * 60 * 60 * 1000;
/** A consulta é curta: sem resposta em 8 s, desiste em silêncio. */
export const TEMPO_DO_INDICE_MS = 8_000;

type Guardado = { em: number; indice: unknown };

function armazenamento(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function lerGuardado(): Guardado | null {
  try {
    const bruto: unknown = JSON.parse(armazenamento()?.getItem(CHAVE_INDICE) ?? "null");
    if (typeof bruto !== "object" || bruto === null || typeof (bruto as Guardado).em !== "number") return null;
    return bruto as Guardado;
  } catch {
    return null;
  }
}

const versaoDoApp = (): string => (typeof __APP_VERSAO__ === "string" ? __APP_VERSAO__ : "0.0.0");

// O guardado é revalidado ao ler (inclusive contra o app de agora: um app que subiu de versão pode aceitar o que antes não aceitava).
let atual = $state.raw<Indice | null>(validar(lerGuardado()?.indice, versaoDoApp()));
let emCurso = false;

/** Dá para consultar de novo? Passou um dia desde a última consulta que deu certo (ou nunca houve). */
export const devePerguntar = (agora: number, ultima: number | undefined): boolean => ultima === undefined || ultima > agora || agora - ultima >= UM_DIA_MS;

export const indice = {
  /** O último índice válido, ou `null` (vale então o manifesto embutido). */
  get atual(): Indice | null {
    return atual;
  },
  /**
   * Consulta o índice, se ainda não consultou hoje. Devolve `true` se trouxe um índice novo. Nunca lança: qualquer falha (rede, tamanho, JSON,
   * formato) é silenciosa e deixa tudo como estava. `baixar` e `agora` existem para o teste.
   */
  async verificar(baixar: (url: string) => Promise<Uint8Array> = (u) => baixarZip(u, 4096, undefined, TEMPO_DO_INDICE_MS), agora: number = Date.now()): Promise<boolean> {
    if (emCurso || !devePerguntar(agora, lerGuardado()?.em)) return false;
    emCurso = true;
    try {
      const novo = lerIndice(await baixar(URL_DO_INDICE), versaoDoApp());
      if (!novo) return false;
      atual = novo;
      try {
        armazenamento()?.setItem(CHAVE_INDICE, JSON.stringify({ em: agora, indice: novo }));
      } catch {
        // sem armazenamento: vale só nesta abertura
      }
      return true;
    } catch {
      return false;
    } finally {
      emCurso = false;
    }
  },
};
