import { prepararIdioma } from "#lib/i18n/index.svelte";

// Tauri doesn't have a Node.js server to do proper SSR
// so we use adapter-static with a fallback to index.html to put the site in SPA mode
// See: https://svelte.dev/docs/kit/single-page-apps
// See: https://v2.tauri.app/start/frontend/sveltekit/ for more info
export const ssr = false;

/** Baixa o dicionário do idioma escolhido antes de montar a tela: o português já vem no código, os outros dois ficam fora da abertura. */
export const load = async () => {
  await prepararIdioma();
};
