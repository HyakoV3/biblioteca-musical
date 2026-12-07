// A leitura da memória do aparelho para o Diagnóstico de som (LEVE-13), pela ponte `window.BmServico` (`PonteDaMemoria.kt`) e pelo que o navegador oferece. Fora do Android, num APK antigo (sem os
// métodos) ou se a ponte falhar, os campos nativos ficam `null`; nada aqui lança.
//
// O PSS do app (`appKb`) SUBCONTA: a WebView roda em outro processo. `performance.memory` (Chromium) e `navigator.deviceMemory` (GB arredondado, até 8) são complementos; juntos ainda são estimativa.
import type { LeituraDeMemoria } from "./diagnosticoMemoria";
import { ponte } from "./servicoPonte";

const numero = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : null);
const booleano = (x: unknown): boolean | null => (typeof x === "boolean" ? x : null);

type Nativa = Pick<LeituraDeMemoria, "totalBytes" | "livreBytes" | "limiarBytes" | "pouca" | "baixaRam" | "appKb">;
const SEM_NATIVA: Nativa = { totalBytes: null, livreBytes: null, limiarBytes: null, pouca: null, baixaRam: null, appKb: null };

/** Lê o JSON da ponte com desconfiança: cada campo só vale com o tipo certo. JSON que não é um objeto dá tudo `null`; texto que não é JSON lança (quem chama trata). */
export function lerMemoriaNativa(bruto: string): Nativa {
  const v: unknown = JSON.parse(bruto);
  if (!v || typeof v !== "object" || Array.isArray(v)) return SEM_NATIVA;
  const o = v as Record<string, unknown>;
  return { totalBytes: numero(o.totalBytes), livreBytes: numero(o.livreBytes), limiarBytes: numero(o.limiarBytes), pouca: booleano(o.pouca), baixaRam: booleano(o.baixaRam), appKb: numero(o.appKb) };
}

function nativa(): Nativa {
  try {
    const bruto = ponte()?.memoria?.();
    return typeof bruto === "string" ? lerMemoriaNativa(bruto) : SEM_NATIVA;
  } catch (e) {
    console.warn("servico: não deu para ler a memória do aparelho", e);
    return SEM_NATIVA;
  }
}

type ComHeap = { memory?: { usedJSHeapSize?: unknown } };
type ComDeviceMemory = { deviceMemory?: unknown };

/** `performance.memory` só existe no Chromium (e não é padrão): o heap do JavaScript usado, em bytes. */
function heapDoJs(): number | null {
  const desempenho = globalThis.performance as unknown as ComHeap | undefined;
  return numero(desempenho?.memory?.usedJSHeapSize);
}

/** `navigator.deviceMemory` (GB, arredondado e limitado a 8): só de reserva. */
function memoriaDoNavegador(): number | null {
  const navegador = globalThis.navigator as unknown as ComDeviceMemory | undefined;
  return numero(navegador?.deviceMemory);
}

/** Uma leitura da memória (nativa, heap do JavaScript e `deviceMemory`), ou `null` se nada pôde ser lido (ex.: navegador sem nenhum dos três). */
export function lerMemoria(): LeituraDeMemoria | null {
  const leitura: LeituraDeMemoria = { ...nativa(), heapBytes: heapDoJs(), deviceGb: memoriaDoNavegador() };
  return Object.values(leitura).some((v) => v !== null) ? leitura : null;
}

/** Quem conta os avisos de pressão (`onTrimMemory`) desde que foi criado: `parar` remove o ouvinte e devolve a contagem, ou `null` se não deu para contar. Pode ser chamado mais de uma vez. */
export type MonitorDeTrims = { parar: () => number | null };

const SEM_MONITOR: MonitorDeTrims = { parar: () => null };

/** Liga a contagem pela ponte. Sem a ponte, com ponte antiga ou se ela falhar, devolve um monitor que só responde `null`. */
export function iniciarMonitorDeTrims(): MonitorDeTrims {
  const p = ponte();
  if (!p?.iniciarMonitorDeMemoria || !p.pararMonitorDeMemoria) return SEM_MONITOR;
  try {
    p.iniciarMonitorDeMemoria();
  } catch (e) {
    console.warn("servico: não deu para começar a contar a pressão de memória", e);
    return SEM_MONITOR;
  }
  let resultado: number | null | undefined;
  return { parar: () => (resultado ??= pararMonitor(() => p.pararMonitorDeMemoria!())) };
}

/** Para a contagem e lê o número; a falha vai para o console e vira `null`. */
function pararMonitor(parar: () => number): number | null {
  try {
    return numero(parar());
  } catch (e) {
    console.warn("servico: não deu para parar a contagem da pressão de memória", e);
    return null;
  }
}
