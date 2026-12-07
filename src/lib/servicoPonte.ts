// A ponte com o Android (`window.BmServico`, exposta por `PonteServico.kt`) e os dois jeitos de ligar e soltar um serviço por ela. Fora do Android a ponte não existe e tudo isto não faz nada.

export type Ponte = { iniciar(titulo: string): void; parar(): void; iniciarGravacao?(): void; pararGravacao?(): void; temFone?(): boolean; rotaDeSaida?(): string; estadoDoAudio?(): string; memoria?(): string; iniciarMonitorDeMemoria?(): void; pararMonitorDeMemoria?(): number; progresso?(posicaoMs: number, duracaoMs: number): void; manterTela?(ligar: boolean): void; iniciarMetronomo?(): void; pararMetronomo?(): void; pausar?(quem: "hino" | "metronomo"): void; navegacao?(anterior: boolean, proximo: boolean): void; textoDoMetronomo?(texto: string): void };

export const ponte = (): Ponte | null => (globalThis as { BmServico?: Ponte }).BmServico ?? null;

/** Registra em `globalThis[chave]` o aviso que o Android chama; devolve a função que o remove (só se ainda for o mesmo). */
export function registrarAviso<A extends unknown[] = []>(chave: string, quando: (...args: A) => void): () => void {
  const g = globalThis as unknown as Record<string, ((...args: A) => void) | undefined>;
  g[chave] = quando;
  return () => {
    if (g[chave] === quando) delete g[chave];
  };
}

/** Pede à ponte que ligue um serviço pelo método `metodo`: `true` se o Android o assumiu; sem a ponte, com ponte antiga ou com falha, `false` (a falha vai para o console). */
export function ligarPelaPonte(metodo: "iniciarGravacao" | "iniciarMetronomo", quem: string): boolean {
  try {
    const p = ponte();
    if (!p?.[metodo]) return false;
    p[metodo]();
    return true;
  } catch (e) {
    console.warn(`servico: a ponte do serviço ${quem} falhou`, e);
    return false;
  }
}

/** Pede à ponte que solte um serviço pelo método `metodo`; uma falha vai para o console e nunca propaga. */
export function desligarPelaPonte(metodo: "pararGravacao" | "pararMetronomo", quem: string): void {
  try {
    ponte()?.[metodo]?.();
  } catch (e) {
    console.warn(`servico: a ponte do serviço ${quem} falhou`, e);
  }
}
