// Os modos de saída de áudio (a escolha da pessoa por rota) e como ela fica guardada. Reexportado por `saidaAudio.ts` (os imports não mudam).

export type Rota = "alto-falante" | "fio" | "usb" | "bluetooth";
export type Modo = "automatico" | "estavel" | "medio" | "atraso";
export const ROTAS: readonly Rota[] = ["alto-falante", "fio", "usb", "bluetooth"];
/** Na ordem da tela: Automático, buffer alto, médio e baixo. */
export const MODOS: readonly Modo[] = ["automatico", "estavel", "medio", "atraso"];
export const MODO_PADRAO: Modo = "automatico";
export const CHAVE_SAIDA_AUDIO = "prefs.saida-audio";

export const rotaValida = (v: unknown): v is Rota => typeof v === "string" && (ROTAS as readonly string[]).includes(v);
export const modoValido = (v: unknown): v is Modo => typeof v === "string" && (MODOS as readonly string[]).includes(v);

/** As escolhas de cada rota (só as que a pessoa mudou do padrão), SEMPRE validadas ao ler. */
export function lerModos(): Partial<Record<Rota, Modo>> {
  let modos: Partial<Record<Rota, Modo>> = {};
  try {
    const bruto = localStorage.getItem(CHAVE_SAIDA_AUDIO);
    modos = modosValidos(JSON.parse(bruto ?? "null") as unknown);
  } catch {
    /* sem armazenamento ou JSON inválido: todas as rotas no padrão */
  }
  return modos;
}

/** Só os modos válidos de cada rota do objeto lido (qualquer outra coisa vira vazio). */
function modosValidos(o: unknown): Partial<Record<Rota, Modo>> {
  const saida: Partial<Record<Rota, Modo>> = {};
  if (!o || typeof o !== "object") return saida;
  for (const r of ROTAS) {
    const v = (o as Record<string, unknown>)[r];
    if (modoValido(v)) saida[r] = v;
  }
  return saida;
}

export const lerModo = (rota: Rota): Modo => lerModos()[rota] ?? MODO_PADRAO;

export function salvarModo(rota: Rota, modo: Modo): void {
  try {
    const todos = lerModos();
    if (modo === MODO_PADRAO) delete todos[rota];
    else todos[rota] = modo;
    localStorage.setItem(CHAVE_SAIDA_AUDIO, JSON.stringify(todos));
  } catch {
    // sem armazenamento: vale a escolha da próxima vez que o app abrir, que volta ao padrão
  }
}
