// Os idiomas disponíveis e a escolha do idioma inicial: o salvo em Ajustes ou, sem escolha, o do aparelho.
export const IDIOMAS = {
  pt: { nome: "Português" },
  es: { nome: "Español" },
  en: { nome: "English" },
} satisfies Record<string, { nome: string }>;

export type Idioma = keyof typeof IDIOMAS;
const CHAVE = "idioma";

export const ehIdioma = (x: unknown): x is Idioma => typeof x === "string" && Object.hasOwn(IDIOMAS, x);

/** O idioma que a pessoa escolheu em Ajustes (guardado no aparelho), ou `null` se nunca escolheu (ou apagou a escolha: "Automático"). */
export function salvo(): Idioma | null {
  try {
    const v = localStorage.getItem(CHAVE);
    if (ehIdioma(v)) return v;
  } catch {
    /* sem armazenamento: vale o idioma do sistema */
  }
  return null;
}

/** O idioma do aparelho, se for um dos disponíveis; senão o inglês (decidido em 2026-12-18: quem não vem em pt, es nem en recebe inglês). */
export function doSistema(): Idioma {
  const sistema = (typeof navigator !== "undefined" ? navigator.language : "en").slice(0, 2).toLowerCase();
  return ehIdioma(sistema) ? sistema : "en";
}

/** O idioma de abertura: o salvo ou o do aparelho. */
export const inicial = (): Idioma => salvo() ?? doSistema();

/** Guarda a escolha (ou apaga, em "Automático") se o armazenamento deixar. */
export function guardarEscolha(id: Idioma, auto: boolean): void {
  try {
    if (auto) localStorage.removeItem(CHAVE);
    else localStorage.setItem(CHAVE, id);
  } catch {
    /* preferência não salva */
  }
}
