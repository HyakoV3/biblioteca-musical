// O estado do índice remoto (I-25): o último índice válido (guardado no aparelho) e a verificação ao abrir o app, no máximo uma tentativa por dia.
// Sem internet, sem índice publicado ou com índice inválido, nada muda e o app segue com o manifesto embutido (ou com o último índice bom). A consulta é um GET
// simples, sem cabeçalho próprio, sem identificador e sem a versão do app: só o que qualquer download revela (o IP). Nada baixa sozinho além do índice.
import { baixarZip } from "../sons/baixar";
import { LIMITE_DO_INDICE_BYTES, lerJson, URL_DO_INDICE, validar, type Indice } from "./indice";

export const CHAVE_INDICE = "indice.guardado";
/** Quando foi a última TENTATIVA de consulta (deu certo ou não): é ela que limita a uma por dia, para um release `indice` ausente ou com defeito não ser consultado a cada abertura. */
export const CHAVE_TENTATIVA = "indice.tentativa";
/** Um índice guardado há mais que isto não vale mais (o app volta ao manifesto embutido). */
export const VALIDADE_DO_GUARDADO_MS = 30 * 24 * 60 * 60 * 1000;
export const UM_DIA_MS = 24 * 60 * 60 * 1000;
/** A consulta é curta: sem resposta em 8 s, desiste em silêncio. */
export const TEMPO_DO_INDICE_MS = 8_000;

/** O que fica no aparelho: o JSON bruto do índice (o mesmo que `validar` lê), quando foi baixado e com qual versão do app (um app novo traz manifesto embutido mais novo e não herda o índice de antes). */
type Guardado = { em: number; app: string; bruto: unknown };

const versaoDoApp = (): string => (typeof __APP_VERSAO__ === "string" ? __APP_VERSAO__ : "0.0.0");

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
    const g = bruto as Guardado;
    return g.app === versaoDoApp() && Date.now() - g.em < VALIDADE_DO_GUARDADO_MS ? g : null;
  } catch {
    return null;
  }
}


// O guardado é revalidado ao ler (inclusive contra o app de agora: um app que subiu de versão pode aceitar o que antes não aceitava).
let atual = $state.raw<Indice | null>(validar(lerGuardado()?.bruto, versaoDoApp()));
let emCurso = false;

/** Dá para consultar de novo? Passou um dia desde a última consulta que deu certo (ou nunca houve). */
export const devePerguntar = (agora: number, ultima: number | undefined): boolean => ultima === undefined || ultima > agora || agora - ultima >= UM_DIA_MS;

const ultimaTentativa = (): number | undefined => {
  const n = Number(armazenamento()?.getItem(CHAVE_TENTATIVA));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export const indice = {
  /** O último índice válido, ou `null` (vale então o manifesto embutido). */
  get atual(): Indice | null {
    return atual;
  },
  /**
   * Consulta o índice, se ainda não consultou hoje. Devolve `true` se trouxe um índice novo. Nunca lança: qualquer falha (rede, tamanho, JSON,
   * formato) é silenciosa e deixa tudo como estava. `baixar` e `agora` existem para o teste.
   */
  async verificar(baixar: (url: string) => Promise<Uint8Array> = (u) => baixarZip({ url: u, estimativa: 4096 }, { semDadosMs: TEMPO_DO_INDICE_MS, limite: LIMITE_DO_INDICE_BYTES, totalMs: TEMPO_DO_INDICE_MS }), agora: number = Date.now()): Promise<boolean> {
    if (emCurso || !devePerguntar(agora, ultimaTentativa())) return false;
    emCurso = true;
    try {
      try {
        armazenamento()?.setItem(CHAVE_TENTATIVA, String(agora)); // antes de baixar: falha também conta como a consulta do dia
      } catch {
        // sem armazenamento: tenta de novo na próxima abertura
      }
      const bruto = lerJson(await baixar(URL_DO_INDICE));
      const novo = validar(bruto, versaoDoApp());
      if (!novo) return false;
      atual = novo;
      try {
        armazenamento()?.setItem(CHAVE_INDICE, JSON.stringify({ em: agora, app: versaoDoApp(), bruto }));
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
