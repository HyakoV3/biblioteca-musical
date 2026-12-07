// O "modo leve" (LEVE-08): um jeito de o som pesar menos em aparelho com pouca RAM. Ele SÓ É SUGERIDO, nunca liga sozinho: em aparelho com pouca memória
// (`navigator.deviceMemory` até 4 GB, quando o WebView informa) Ajustes pergunta "Ativar modo leve?"; a pessoa liga se quiser. Fica DESLIGADO por padrão.
//
// O que ele muda (só no som do HINO, o `Sintetizador`): o contexto de áudio a 24 kHz com `latencyHint: "playback"`, e no máximo `LIMITE_GRAVADOS_LEVE` vozes
// com instrumento gravado (as outras tocam na síntese equivalente). O gravador (48 kHz), o afinador, o metrônomo e o diagnóstico NÃO mudam. Muda o som: conferir de ouvido.
// A preferência fica no aparelho (localStorage) e é SEMPRE validada ao ler; uma falha de armazenamento é ignorada (o modo fica desligado).

export const CHAVE_MODO_LEVE = "prefs.modo-leve";
/** Até quantos GB de RAM (o `deviceMemory` é arredondado e chega a no máximo 8) o aparelho é considerado de pouca memória. */
export const RAM_MAXIMA_GB = 4;
/** A taxa de amostragem do contexto do hino no modo leve. */
export const TAXA_LEVE = 24000;
/** Quantas vozes, no máximo, carregam instrumento gravado no modo leve (o resto toca sintetizado). */
export const LIMITE_GRAVADOS_LEVE = 2;

/** `ligado`: a pessoa ativou o modo; `dispensado`: ela já decidiu (disse "agora não" ou mexeu no interruptor), então a sugestão não volta. */
export type PrefLeve = { ligado: boolean; dispensado: boolean };

const padrao = (): PrefLeve => ({ ligado: false, dispensado: false });

/** Só `true` liga; qualquer outra coisa (lixo, objeto errado) é desligado. */
function normalizar(o: unknown): PrefLeve {
  const { ligado, dispensado } = (o && typeof o === "object" ? o : {}) as Record<string, unknown>;
  return { ligado: ligado === true, dispensado: dispensado === true };
}

/** A preferência guardada; sem nada (ou com lixo), tudo desligado. */
export function lerModoLeve(): PrefLeve {
  if (emMemoria) return emMemoria;
  try {
    return normalizar(JSON.parse(localStorage.getItem(CHAVE_MODO_LEVE) ?? "null"));
  } catch {
    return padrao();
  }
}

/** A escolha da sessão quando o armazenamento recusa (cheio ou indisponível): vale até fechar o app, como as outras preferências, e a tela e o som seguem de acordo. */
let emMemoria: PrefLeve | null = null;

function salvar(p: PrefLeve): void {
  try {
    localStorage.setItem(CHAVE_MODO_LEVE, JSON.stringify(p));
    emMemoria = null;
  } catch {
    emMemoria = p; // fora da sessão, o modo volta ao padrão (desligado) na próxima abertura
  }
}

export const modoLeveLigado = (): boolean => lerModoLeve().ligado;

/** Liga ou desliga o modo. Mexer no interruptor também encerra a sugestão (a pessoa já decidiu). */
export function definirModoLeve(ligado: boolean): void {
  salvar({ ligado, dispensado: true });
}

/** "Agora não": a sugestão não volta. O modo continua como estava. */
export function dispensarSugestao(): void {
  salvar({ ...lerModoLeve(), dispensado: true });
}

/** A RAM que o WebView informa, em GB, ou `null` se não informa (ou informa lixo). */
export function memoriaDoAparelho(): number | null {
  const m = (globalThis.navigator as { deviceMemory?: unknown } | undefined)?.deviceMemory;
  return typeof m === "number" && Number.isFinite(m) && m > 0 ? m : null;
}

/** A sugestão aparece só com a RAM conhecida e baixa, e some depois de ligada ou dispensada. */
export function deveSugerir({ memoria, pref }: { memoria: number | null; pref: PrefLeve }): boolean {
  return memoria !== null && memoria <= RAM_MAXIMA_GB && !pref.ligado && !pref.dispensado;
}
