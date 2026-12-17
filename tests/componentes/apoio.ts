// Apoio dos testes de componente: monta um `.svelte` no DOM do jsdom (o arquivo de teste declara `// @vitest-environment jsdom`) e desmonta ao fim.
import { flushSync, mount, unmount } from "svelte";
import type { Component } from "svelte";

const montados: Record<string, unknown>[] = [];

/** Monta `componente` com `props` num <div> novo do body; devolve esse <div>. Tudo é desmontado em `desmontarTudo`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function montar(componente: Component<any>, props: Record<string, unknown> = {}): HTMLElement {
  const alvo = document.createElement("div");
  document.body.append(alvo);
  montados.push(mount(componente, { target: alvo, props }));
  flushSync();
  return alvo;
}

/** Desmonta o que `montar` criou e limpa o body (chamar no `afterEach`). */
export function desmontarTudo(): void {
  for (const m of montados.splice(0)) void unmount(m);
  document.body.replaceChildren();
}

/** Clica e deixa o Svelte aplicar o que mudou no DOM. */
export function clicar(el: Element): void {
  (el as HTMLElement).click();
  flushSync();
}

