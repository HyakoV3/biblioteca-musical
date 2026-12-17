// O nível de qualidade do som como ESTADO REATIVO (I-69), para as telas que o mostram (cartão "Qualidade do som", "Versão e estado" e o texto de "Copiar estado") se atualizarem juntas.
// A fonte da verdade continua sendo `modoLeve.ts` (localStorage ou memória da sessão), que não depende do Svelte; aqui fica só o espelho reativo. Quem escolhe um nível passa por
// `escolherNivel`; quem monta uma tela que o mostra chama `ressincronizar()`, porque a preferência pode ter mudado fora daqui (ex.: a migração ou outro caminho que grave direto).

import { definirNivel, nivelAtual, type Nivel } from "./modoLeve";

export const qualidadeSom: { nivel: Nivel } = $state({ nivel: nivelAtual() });

/** Relê a preferência (a fonte da verdade) para o espelho reativo. */
export function ressincronizar(): void {
  qualidadeSom.nivel = nivelAtual();
}

/** Grava a escolha da pessoa e atualiza o espelho reativo. */
export function escolherNivel(n: Nivel): void {
  definirNivel(n);
  ressincronizar();
}
