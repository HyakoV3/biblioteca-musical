// O estado do índice remoto (I-25): o último índice válido (guardado no aparelho) e a verificação ao abrir o app, uma consulta a cada 48 h.
// Sem internet, sem índice publicado ou com índice inválido, nada muda e o app segue com o manifesto embutido (ou com o último índice bom). A consulta é um GET
// simples, sem cabeçalho próprio, sem identificador e sem a versão do app: só o que qualquer download revela (o IP). Nada baixa sozinho além do índice.
import { baixarZip } from "../sons/baixar";
import { armazenamento, gravarData, lerData } from "./armazenamento";
import { LIMITE_DO_INDICE_BYTES, lerJson, URL_DO_INDICE, validar, type Indice } from "./indice";

export const CHAVE_INDICE = "indice.guardado";
/** Quando foi a última consulta AUTOMÁTICA que deu certo (resposta com índice lido). Só o sucesso é gravado: falha de rede não gasta a consulta. */
export const CHAVE_CONSULTA = "indice.consulta";
/** Quando foi a última consulta automática que FALHOU: segura as tentativas por 15 min, para não insistir a cada abertura. */
export const CHAVE_FALHA = "indice.falha";
/** Quando o botão "Verificar agora" foi usado pela última vez (guardado à parte: é o que impõe o intervalo de 15 min). */
export const CHAVE_MANUAL = "indice.manual";
/** Um índice guardado há mais que isto não vale mais (o app volta ao manifesto embutido). */
export const VALIDADE_DO_GUARDADO_MS = 30 * 24 * 60 * 60 * 1000;
/** Intervalo da consulta automática. */
export const INTERVALO_MS = 48 * 60 * 60 * 1000;
/** Pausa entre tentativas automáticas que falharam, e intervalo mínimo entre dois usos do botão manual. */
export const PAUSA_MS = 15 * 60 * 1000;
/** A consulta é curta: sem resposta em 8 s, desiste em silêncio. */
export const TEMPO_DO_INDICE_MS = 8_000;

export type Resultado = "novos" | "em-dia" | "sem-conexao";

/** O que fica no aparelho: o JSON bruto do índice (o mesmo que `validar` lê), quando foi baixado e com qual versão do app (um app novo traz manifesto embutido mais novo e não herda o índice de antes). */
type Guardado = { em: number; app: string; bruto: unknown };

const versaoDoApp = (): string => (typeof __APP_VERSAO__ === "string" ? __APP_VERSAO__ : "0.0.0");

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
let brutoAtual: unknown = lerGuardado()?.bruto; // o JSON de `atual`, em memória: a comparação com o índice novo não depende do armazenamento
let atual = $state.raw<Indice | null>(validar(brutoAtual, versaoDoApp()));
let emCurso: Promise<Resultado> | null = null; // a consulta em andamento (automática ou manual): quem chega durante ela espera por ela
let manualEm: number | undefined; // o último uso do botão, também em memória: vale se o armazenamento falta ou recusa gravar

const passou = (agora: number, desde: number | undefined, minimo: number): boolean => desde === undefined || desde > agora || agora - desde >= minimo;

/** Dá para consultar sozinho? Passaram 48 h da última consulta que deu certo (ou nunca houve) e 15 min da última que falhou. */
export const devePerguntar = (agora: number, ultima: number | undefined, falha?: number): boolean => passou(agora, ultima, INTERVALO_MS) && passou(agora, falha, PAUSA_MS);

/** Quanto falta (ms) para o botão "Verificar agora" voltar; 0 se já pode. */
export function esperaManual(agora: number = Date.now()): number {
  const ultima = Math.max(lerData(CHAVE_MANUAL) ?? 0, manualEm ?? 0) || undefined;
  return ultima === undefined || ultima > agora ? 0 : Math.max(0, PAUSA_MS - (agora - ultima));
}

const baixarIndice = (u: string): Promise<Uint8Array> => baixarZip({ url: u, estimativa: 4096 }, { semDadosMs: TEMPO_DO_INDICE_MS, limite: LIMITE_DO_INDICE_BYTES, totalMs: TEMPO_DO_INDICE_MS });

/** Baixa e confere o índice. `sem-conexao` = não chegou resposta; `em-dia` = chegou mas nada mudou (ou não serve a este app); `novos` = índice válido e diferente do que havia. Nunca lança. */
async function consultar(baixar: (url: string) => Promise<Uint8Array>, agora: number): Promise<Resultado> {
  const bytes = await baixar(URL_DO_INDICE).catch(() => null);
  if (!bytes) return "sem-conexao";
  const bruto = lerJson(bytes); // JSON ruim ou grande demais vira undefined, e `validar` recusa
  const novo = validar(bruto, versaoDoApp());
  if (!novo) return "em-dia";
  gravarData(CHAVE_INDICE, JSON.stringify({ em: agora, app: versaoDoApp(), bruto })); // também renova o prazo de 30 dias do guardado; sem armazenamento, vale só nesta abertura
  if (JSON.stringify(bruto) === JSON.stringify(brutoAtual)) return "em-dia";
  atual = novo;
  brutoAtual = bruto;
  return "novos";
}

export const indice = {
  /** Só para os testes: esquece o que está em memória (o armazenamento o teste limpa por conta própria). */
  reiniciarParaTeste(): void {
    brutoAtual = undefined;
    atual = null;
    emCurso = null;
    manualEm = undefined;
  },
  /** O último índice válido, ou `null` (vale então o manifesto embutido). */
  get atual(): Indice | null {
    return atual;
  },
  /**
   * Consulta automática (ao abrir o app): só se passaram 48 h da última que deu certo e 15 min da última que falhou. Só o sucesso gasta a consulta; a falha
   * grava só a pausa curta. Devolve `true` se trouxe um índice novo. Nunca lança e é silenciosa. `baixar` e `agora` existem para o teste.
   */
  async verificar(baixar: (url: string) => Promise<Uint8Array> = baixarIndice, agora: number = Date.now()): Promise<boolean> {
    if (emCurso || !devePerguntar(agora, lerData(CHAVE_CONSULTA), lerData(CHAVE_FALHA))) return false;
    emCurso = consultar(baixar, agora);
    const r = await emCurso;
    emCurso = null;
    gravarData(r === "sem-conexao" ? CHAVE_FALHA : CHAVE_CONSULTA, agora);
    return r === "novos";
  },
  /**
   * O botão "Verificar agora": consulta na hora, sem a regra de 48 h, mas no máximo uma vez a cada 15 min (todo clique conta, qualquer que seja o resultado). Devolve
   * `null` se ainda está no intervalo (nada é feito). Se já há uma consulta em curso (a automática ao abrir), espera por ela e devolve o resultado dela, com o intervalo já aberto.
   */
  async verificarAgora(baixar: (url: string) => Promise<Uint8Array> = baixarIndice, agora: number = Date.now()): Promise<Resultado | null> {
    if (esperaManual(agora) > 0) return null;
    manualEm = agora; // todo clique abre o intervalo de 15 min na hora, qualquer que seja o resultado
    gravarData(CHAVE_MANUAL, agora);
    if (emCurso) return emCurso; // a automática ainda roda: o resultado dela vale
    emCurso = consultar(baixar, agora);
    const r = await emCurso;
    emCurso = null;
    if (r !== "sem-conexao") gravarData(CHAVE_CONSULTA, agora); // a resposta também vale como a consulta automática
    return r;
  },
};
