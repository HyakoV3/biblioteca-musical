// O armazenamento das gravações no aparelho (WebView): pedir que o sistema não apague os dados quando faltar espaço (`persist`) e ver quanto o app usa (`estimate`). Os sons baixados têm o pedido
// deles em `sons/armazenamento.ts`; o pedido vale para a origem inteira do app, então um só concedido cobre os dois.

/** Pede ao sistema para não apagar os dados do app quando faltar espaço (o navegador interno pode negar; não é obrigatório). Não pede de novo se já foi concedido. Devolve se está garantido. */
export async function pedirPersistencia(): Promise<boolean> {
  try {
    const a = navigator.storage;
    if (!a?.persist) return false;
    if ((await a.persisted?.()) === true) return true;
    return await a.persist();
  } catch {
    return false; // sem persistência garantida: o que está guardado pode ser perdido num aperto de espaço
  }
}

export type Espaco = { usado: number; cota: number };

const estimativaValida = (e: StorageEstimate): e is { usage: number; quota: number } => typeof e.usage === "number" && typeof e.quota === "number" && e.quota > 0;

/** Quanto o app usa e quanto o navegador interno lhe permite (estimativa; nulo quando o aparelho não informa). */
export async function estimarEspaco(): Promise<Espaco | null> {
  let e: StorageEstimate | undefined;
  try {
    e = await navigator.storage?.estimate?.();
  } catch {
    return null;
  }
  return e && estimativaValida(e) ? { usado: e.usage, cota: e.quota } : null;
}
