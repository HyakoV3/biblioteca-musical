// O armazenamento do aparelho para o índice (localStorage, que pode faltar ou recusar): leitura e gravação que nunca lançam.

export function armazenamento(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Um instante (ms) guardado sob `chave`, ou `undefined` se não há ou está estragado. */
export function lerData(chave: string): number | undefined {
  const n = Number(armazenamento()?.getItem(chave));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Grava sem lançar: sem armazenamento (ou cheio), o valor simplesmente não persiste. */
export function gravarData(chave: string, valor: number | string): void {
  try {
    armazenamento()?.setItem(chave, String(valor));
  } catch {
    // sem armazenamento: vale só nesta abertura
  }
}
