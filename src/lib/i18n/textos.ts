// Montagem dos textos: troca dos `{nome}` e escolha da forma de plural.
import { pt, type Chave } from "./pt";
import type { Idioma } from "./idiomas";

/** Base de uma chave plural: "plural.hinos" para as chaves "plural.hinos.um" e "plural.hinos.outros". */
export type BasePlural = Chave extends infer K ? (K extends `${infer B}.outros` ? B : never) : never;

/** Os valores que entram nos `{nome}` de um texto. */
export type Parametros = Record<string, string | number>;

// Categorias de plural do CLDR -> sufixo da chave. "outros" é a forma de reserva e é obrigatória.
const SUFIXOS: Record<Intl.LDMLPluralRule, string> = {
  zero: "zero",
  one: "um",
  two: "dois",
  few: "poucos",
  many: "muitos",
  other: "outros",
};

export function preencher(texto: string, params?: Parametros): string {
  let s = texto;
  if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** O texto no plural certo: forma exata, depois ".outros", depois o português. `{n}` recebe o número, a menos que `params` traga outro `n`. */
export function textoPlural(dic: Record<string, string>, { idioma, base, n, params }: { idioma: Idioma; base: BasePlural; n: number; params?: Parametros }): string {
  const categoria = n === 0 && `${base}.zero` in dic ? "zero" : SUFIXOS[new Intl.PluralRules(idioma).select(n)];
  const texto = dic[`${base}.${categoria}`] ?? dic[`${base}.outros`] ?? (pt as Record<string, string>)[`${base}.outros`];
  return preencher(texto, { n, ...params });
}
