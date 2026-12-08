// A amostragem da memória durante a etapa da música do diagnóstico (LEVE-13): lê no começo, no meio e no fim e guarda o PIOR momento (a RAM livre mínima), mais a contagem de avisos de pressão
// (`onTrimMemory`) que chegaram nesse intervalo. Antes de tudo, no começo do teste (com o app aberto, antes de criar o contexto de áudio), lê a linha de base, para a queda da RAM livre.
// Nada aqui lança: uma leitura que falha só deixa de entrar, e o teste segue. O ouvinte da pressão é fechado no fim da etapa e, se ela for cancelada, pelo `finally` do teste (`abertos`).
import { criarAmostrador, type LeituraDeMemoria, type MemoriaDoDiagnostico } from "./diagnosticoMemoria";
import type { MonitorDeTrims } from "./servicoMemoria";
import type { Deps, Execucao } from "./diagnosticoSomTipos";

const SEM_MONITOR: MonitorDeTrims = { parar: () => null };

function lerSemFalhar(d: Deps): LeituraDeMemoria | null {
  try {
    return d.memoria();
  } catch (e) {
    console.warn("diagnóstico de som: não deu para ler a memória", e);
    return null;
  }
}

function monitorSemFalhar(d: Deps): MonitorDeTrims {
  try {
    return d.iniciarTrims();
  } catch (e) {
    console.warn("diagnóstico de som: não deu para contar a pressão de memória", e);
    return SEM_MONITOR;
  }
}

/** A linha de base da memória, lida no começo do teste (antes do contexto de áudio): a queda da RAM livre da música é medida a partir dela. */
export function lerLinhaDeBase(x: Execucao): void {
  x.memoriaInicial = lerSemFalhar(x.d);
}

/**
 * Começa a amostrar: lê agora, liga a contagem de trims e deixa `x.amostrarMemoria` pronto para a etapa ler no meio. Devolve o `terminar`, que lê pela última vez, para a contagem e devolve o resumo
 * (`null` se nada foi lido). O monitor também vai para `x.abertos`: se a etapa for cancelada antes do `terminar`, o `finally` do teste o fecha.
 */
export function comecarAmostragem(x: Execucao): () => MemoriaDoDiagnostico | null {
  const amostrador = criarAmostrador(x.memoriaInicial);
  const amostrar = () => amostrador.somar(lerSemFalhar(x.d));
  const monitor = monitorSemFalhar(x.d);
  x.abertos.push({ fechar: () => void monitor.parar() });
  x.amostrarMemoria = amostrar;
  amostrar();
  return () => {
    amostrar();
    x.amostrarMemoria = () => undefined;
    return amostrador.resumo(monitor.parar());
  };
}

/** O que `amostrarNoMeio` olha da escuta: se já amostrou, até onde o trecho tocou e a duração dele (s). */
type Andamento = { meio: boolean; anterior: number; fim: number };

/** Lê a memória uma vez, quando a música passa da metade do trecho. */
export function amostrarNoMeio(x: Execucao, e: Andamento): void {
  if (e.meio || e.anterior < e.fim / 2) return;
  e.meio = true;
  x.amostrarMemoria();
}
