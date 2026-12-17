// Quais painéis ficam abertos, guardados no aparelho (localStorage): os cards do player e os cartões de Ajustes.
// O que estiver inválido no armazenamento volta ao padrão, e qualquer falha de armazenamento é ignorada.
import { gravarJson, lerJson } from "./armazenamento";

/** Quais cards do player ficam abertos. O card "Tocar" é fixo e não entra aqui. */
export type Cartoes = { ajustes: boolean; solo: boolean; vozes: boolean; instrumentos: boolean };

const CHAVE_CARTOES = "prefs.cartoes";

/** Padrão: só as vozes (volume e silenciar, que se usa tocando) ficam abertas. Só um card fica aberto por vez. */
export const cartoesPadrao = (): Cartoes => ({ ajustes: false, solo: false, vozes: true, instrumentos: false });

/** Copia para `alvo` os campos booleanos que `salvo` traz com o mesmo nome; o resto (e um `salvo` que não é objeto) é ignorado. */
function aplicarBooleanos<T extends Record<string, boolean>>(alvo: T, salvo: unknown): void {
  if (!salvo || typeof salvo !== "object" || Array.isArray(salvo)) return;
  const o = salvo as Record<string, unknown>;
  for (const k of Object.keys(alvo) as (keyof T & string)[]) {
    const v = o[k];
    if (typeof v === "boolean") alvo[k] = v as T[typeof k];
  }
}

/**
 * Os cards são um grupo exclusivo: se o salvo tiver mais de um aberto (de uma versão anterior), vale o primeiro por
 * prioridade (vozes, só a minha voz, andamento e tom, instrumentos). Nenhum aberto é permitido.
 */
function deixarUmAberto(c: Cartoes, comSolo: boolean): void {
  const ordem: (keyof Cartoes)[] = comSolo ? ["vozes", "solo", "ajustes", "instrumentos"] : ["vozes", "ajustes", "instrumentos"];
  const primeiro = ordem.find((k) => c[k]);
  for (const k of ordem) c[k] = k === primeiro;
  if (!comSolo) c.solo = false;
}

/**
 * `comSolo` diz se o cartão "Só a minha voz" é exibido (só em hino de várias vozes). Sem ele, o `solo` salvo não conta: se era o único
 * aberto, vale o padrão dos demais (vozes aberta), em vez de deixar o player sem cartão aberto.
 */
export function lerCartoes(comSolo = true): Cartoes {
  const p = cartoesPadrao();
  try {
    const salvo = lerJson(CHAVE_CARTOES);
    aplicarBooleanos(p, salvo);
    const soloEraOAberto = !comSolo && p.solo && !p.ajustes && !p.instrumentos && !p.vozes;
    deixarUmAberto(p, comSolo);
    if (soloEraOAberto) p.vozes = true;
  } catch {
    /* sem armazenamento ou JSON inválido: vale o padrão */
  }
  return p;
}

/** Com `comSolo` falso, o `solo` que já estava salvo é mantido (o cartão não existe neste hino, e a escolha vale para o próximo de várias vozes). */
export function salvarCartoes(c: Cartoes, comSolo = true) {
  if (comSolo) return gravarJson(CHAVE_CARTOES, c);
  let solo = false;
  try {
    const salvo = lerJson(CHAVE_CARTOES);
    solo = !!salvo && typeof salvo === "object" && (salvo as Record<string, unknown>).solo === true;
  } catch {
    /* sem armazenamento: nada a manter */
  }
  gravarJson(CHAVE_CARTOES, { ...c, solo });
}

/** Quais cartões de Ajustes ficam abertos. Sobre e Créditos não entram: abrem sempre fechados. */
export type AjustesAbertos = { aparencia: boolean; idioma: boolean; conteudo: boolean };

const CHAVE_AJUSTES = "prefs.ajustes";

/** Padrão: todos fechados, cada um com o estado na linha de cima. */
export const ajustesPadrao = (): AjustesAbertos => ({ aparencia: false, idioma: false, conteudo: false });

export function lerAjustes(): AjustesAbertos {
  const p = ajustesPadrao();
  try {
    aplicarBooleanos(p, lerJson(CHAVE_AJUSTES));
  } catch {
    /* sem armazenamento ou JSON inválido: vale o padrão */
  }
  return p;
}

export function salvarAjustes(a: AjustesAbertos) {
  const { aparencia, idioma, conteudo } = a;
  gravarJson(CHAVE_AJUSTES, { aparencia, idioma, conteudo });
}
