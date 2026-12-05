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

function inicial(): Idioma {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (ehIdioma(salvo)) return salvo;
  } catch {
    /* sem armazenamento: usa o idioma do sistema */
  }
  const sistema = (typeof navigator !== "undefined" ? navigator.language : "pt").slice(0, 2).toLowerCase();
  return ehIdioma(sistema) ? sistema : "pt";
}

function preencher(texto: string, params?: Record<string, string | number>): string {
  let s = texto;
  if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

let atual = $state<Idioma>(inicial());
// Os dicionários já carregados. `$state.raw`: trocado inteiro a cada carga, e `t()` relê ao carregar (o texto passa do português ao idioma certo).
let carregados = $state.raw<Partial<Record<Idioma, Dicionario>>>({ pt });
const emCarga = new Map<Idioma, Promise<void>>();

/** Baixa o dicionário do idioma (se ainda não está) e o registra. Falha de rede ou de arquivo: segue no português, sem derrubar o app. */
export function carregarIdioma(id: Idioma): Promise<void> {
  if (carregados[id]) return Promise.resolve();
  const carga =
    emCarga.get(id) ??
    CARGAS[id as Exclude<Idioma, "pt">]()
      .then((dic) => void (carregados = { ...carregados, [id]: dic }))
      .catch(() => {})
      .finally(() => emCarga.delete(id));
  emCarga.set(id, carga);
  return carga;
}

/** Carrega o idioma de agora (o salvo ou o do sistema): chamar antes de montar a tela (o `load` do layout), para não piscar português. */
export const prepararIdioma = (): Promise<void> => carregarIdioma(atual);

export const i18n = {
  get idioma(): Idioma {
    return atual;
  },
  /** Troca o idioma. Se o dicionário ainda não está carregado, a troca espera ele chegar (a tela não passa pelo português no meio). */
  set idioma(v: Idioma) {
    void carregarIdioma(v).then(() => {
      atual = v;
      try {
        localStorage.setItem(CHAVE, v);
      } catch {
        /* preferência não salva */
      }
    });
  },
  /** Texto na língua atual; `{nome}` é substituído pelos parâmetros. Falta de chave cai no português. */
  t(chave: Chave, params?: Record<string, string | number>): string {
    return preencher(carregados[atual]?.[chave] ?? pt[chave], params);
  },
  /**
   * Texto com plural: escolhe a forma pela regra da língua atual (Intl.PluralRules).
   * `{n}` recebe o número, a menos que `params` traga outro `n` (ex.: "+2" com sinal).
   * Ordem de busca: forma exata do plural, depois ".outros", depois o português.
   */
  tn(base: BasePlural, n: number, params?: Record<string, string | number>): string {
    const dic = (carregados[atual] ?? pt) as Record<string, string>;
    const categoria = n === 0 && `${base}.zero` in dic ? "zero" : SUFIXOS[new Intl.PluralRules(atual).select(n)];
    const texto =
      dic[`${base}.${categoria}`] ?? dic[`${base}.outros`] ?? (pt as Record<string, string>)[`${base}.outros`];
    return preencher(texto, { n, ...params });
  },
};
