// Idiomas da interface. Para adicionar um idioma: crie <codigo>.ts (copie pt.ts, traduza os
// valores e mantenha as chaves) e registre em IDIOMAS e em CARGAS abaixo. Veja docs/TRADUCOES.md.
//
// Só o português vem junto do código (é a reserva de `t()`: chave que falta em outro idioma cai nele). Os outros dicionários (~45 KB cada,
// minificados) são baixados sob demanda, só o do idioma escolhido: ver `carregarIdioma`.
import { pt, type Chave, type Dicionario } from "./pt";

export const IDIOMAS = {
  pt: { nome: "Português" },
  es: { nome: "Español" },
  en: { nome: "English" },
} satisfies Record<string, { nome: string }>;

/** Como baixar o dicionário de cada idioma (o `pt` já está carregado). */
const CARGAS: Record<Exclude<Idioma, "pt">, () => Promise<Dicionario>> = {
  es: () => import("./es").then((m) => m.es),
  en: () => import("./en").then((m) => m.en),
};

export type Idioma = keyof typeof IDIOMAS;
const CHAVE = "idioma";

/** Base de uma chave plural: "plural.hinos" para as chaves "plural.hinos.um" e "plural.hinos.outros". */
export type BasePlural = Chave extends infer K ? (K extends `${infer B}.outros` ? B : never) : never;

// Categorias de plural do CLDR -> sufixo da chave. "outros" é a forma de reserva e é obrigatória.
const SUFIXOS: Record<Intl.LDMLPluralRule, string> = {
  zero: "zero",
  one: "um",
  two: "dois",
  few: "poucos",
  many: "muitos",
  other: "outros",
};

const ehIdioma = (x: unknown): x is Idioma => typeof x === "string" && Object.hasOwn(IDIOMAS, x);

/** O idioma que a pessoa escolheu em Ajustes (guardado no aparelho), ou `null` se nunca escolheu (ou apagou a escolha: "Automático"). */
function salvo(): Idioma | null {
  try {
    const v = localStorage.getItem(CHAVE);
    if (ehIdioma(v)) return v;
  } catch {
    /* sem armazenamento: vale o idioma do sistema */
  }
  return null;
}

/** O idioma do aparelho, se for um dos disponíveis; senão o inglês (decidido em 2026-12-18: quem não vem em pt, es nem en recebe inglês). */
function doSistema(): Idioma {
  const sistema = (typeof navigator !== "undefined" ? navigator.language : "en").slice(0, 2).toLowerCase();
  return ehIdioma(sistema) ? sistema : "en";
}

function inicial(): Idioma {
  return salvo() ?? doSistema();
}

/** Os valores que entram nos `{nome}` de um texto. */
type Parametros = Record<string, string | number>;

function preencher(texto: string, params?: Parametros): string {
  let s = texto;
  if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

let atual = $state<Idioma>(inicial());
/** `true` enquanto o idioma segue o do aparelho (nada foi escolhido em Ajustes, ou a pessoa voltou a "Automático"). */
let automatico = $state<boolean>(salvo() === null);
// Os dicionários já carregados. `$state.raw`: trocado inteiro a cada carga, e `t()` relê ao carregar (o texto passa do português ao idioma certo).
let carregados = $state.raw<Partial<Record<Idioma, Dicionario>>>({ pt });
const emCarga = new Map<Idioma, Promise<boolean>>();
/** Um pedido de troca de idioma (`auto`: seguir o aparelho). */
type Pedido = { id: Idioma; auto: boolean };
/** A última troca de idioma pedida em Ajustes: uma carga lenta de uma escolha antiga não pode sobrescrever a escolha mais nova. */
let ultimaEscolha: Pedido | null = null;

/** Registra o dicionário que chegou. */
function guardarDicionario(id: Idioma, dic: Dicionario): true {
  carregados = { ...carregados, [id]: dic };
  return true;
}

function avisarFalhaDeCarga(id: Idioma, e: unknown): false {
  console.error(`não foi possível carregar o idioma ${id}`, e);
  return false;
}

/** Depois da carga: vale o pedido se o dicionário veio e ninguém pediu outra coisa no meio; a escolha é salva (ou apagada, em "Automático") se o armazenamento deixar. */
function aplicarIdioma(pedido: Pedido, ok: boolean): void {
  if (!ok || ultimaEscolha !== pedido) return;
  atual = pedido.id;
  automatico = pedido.auto;
  try {
    if (pedido.auto) localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, pedido.id);
  } catch {
    /* preferência não salva */
  }
}

/** Pede a troca e a aplica quando o dicionário chegar. */
function pedir(pedido: Pedido): void {
  ultimaEscolha = pedido;
  void carregarIdioma(pedido.id).then((ok) => aplicarIdioma(pedido, ok));
}

/**
 * Baixa o dicionário do idioma (se ainda não está) e o registra. Devolve se o dicionário está disponível: falha de rede ou de arquivo
 * vai para o console e devolve `false`, sem derrubar o app (o texto segue no português).
 */
export function carregarIdioma(id: Idioma): Promise<boolean> {
  if (carregados[id]) return Promise.resolve(true);
  const carga =
    emCarga.get(id) ??
    CARGAS[id as Exclude<Idioma, "pt">]()
      .then((dic) => guardarDicionario(id, dic))
      .catch((e: unknown) => avisarFalhaDeCarga(id, e))
      .finally(() => emCarga.delete(id));
  emCarga.set(id, carga);
  return carga;
}

/**
 * Carrega o idioma de agora (o salvo ou o do sistema): chamar antes de montar a tela (o `load` do layout), para não piscar português.
 * Se o dicionário não vier, a tela abre em português e o idioma volta a `pt` (sem apagar a preferência salva: a próxima abertura tenta de novo).
 */
export async function prepararIdioma(): Promise<void> {
  if (!(await carregarIdioma(atual))) atual = "pt";
}

export const i18n = {
  get idioma(): Idioma {
    return atual;
  },
  /**
   * Troca o idioma. Se o dicionário ainda não está carregado, a troca espera ele chegar (a tela não passa pelo português no meio);
   * se ele não vier, o idioma não muda nem é salvo; e só vale a ÚLTIMA escolha (uma carga lenta de uma escolha antiga é descartada).
   */
  set idioma(v: Idioma) {
    pedir({ id: v, auto: false });
  },
  /** `true` se o idioma segue o do aparelho (nada escolhido em Ajustes). */
  get automatico(): boolean {
    return automatico;
  },
  /** Volta a seguir o idioma do aparelho ("Automático"): apaga a escolha salva. Vale as mesmas regras de carga de uma troca comum. */
  seguirAparelho(): void {
    pedir({ id: doSistema(), auto: true });
  },
  /** Texto na língua atual; `{nome}` é substituído pelos parâmetros. Falta de chave cai no português. */
  t(chave: Chave, params?: Parametros): string {
    return preencher(carregados[atual]?.[chave] ?? pt[chave], params);
  },
  /**
   * Texto com plural: escolhe a forma pela regra da língua atual (Intl.PluralRules).
   * `{n}` recebe o número, a menos que `params` traga outro `n` (ex.: "+2" com sinal).
   * Com parâmetros extras, passe `{ n, params }` no lugar do número.
   * Ordem de busca: forma exata do plural, depois ".outros", depois o português.
   */
  tn(base: BasePlural, quanto: number | { n: number; params: Parametros }): string {
    const { n, params } = typeof quanto === "number" ? { n: quanto, params: undefined } : quanto;
    const dic = (carregados[atual] ?? pt) as Record<string, string>;
    const categoria = n === 0 && `${base}.zero` in dic ? "zero" : SUFIXOS[new Intl.PluralRules(atual).select(n)];
    const texto =
      dic[`${base}.${categoria}`] ?? dic[`${base}.outros`] ?? (pt as Record<string, string>)[`${base}.outros`];
    return preencher(texto, { n, ...params });
  },
};
