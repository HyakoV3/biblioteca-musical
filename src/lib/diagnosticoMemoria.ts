// A memória no Diagnóstico de som (LEVE-13), só as peças puras: o que uma leitura traz, as faixas de RAM total (para não identificar o aparelho) e o amostrador que guarda o PIOR momento da
// etapa da música (a RAM livre mínima, o PSS e o heap máximos) e a queda da RAM livre desde o começo do teste.
//
// O que NÃO dá para medir: a memória do processo da WebView. Ela roda num processo isolado (outro uid), e o Android não entrega nada dele ao app: `getRunningAppProcesses` só lista o próprio
// processo, `getProcessMemoryInfo` devolve PSS 0, o `/proc/<pid>` dele nem aparece (hidepid), e no JavaScript `measureUserAgentSpecificMemory` exige `crossOriginIsolated` (não é o caso) e o
// `performance.memory` vem em degraus grosseiros. A queda da RAM livre é o substituto honesto: inclui a WebView, mas também o resto do aparelho. A leitura em si está em `servicoMemoria.ts`; o relatório, em `diagnosticoRelatorioPartes.ts`.
//
// CUIDADO com a conclusão: RAM apertada não prova a causa do estalo (o aparelho de 4 GB também tem CPU mais fraca, e o estalo pode vir de pausa do coletor de lixo ou de falta de dados no
// buffer). Estes números só dão contexto para cruzar com `razaoRelogio` e `baseLatencyMs`.

/** Uma leitura da memória. Tudo pode faltar (fora do Android não há ponte; o `performance.memory` e o `deviceMemory` nem sempre existem). */
export type LeituraDeMemoria = {
  totalBytes: number | null;
  livreBytes: number | null;
  /** O limiar abaixo do qual o Android considera pouca memória (`ActivityManager.MemoryInfo.threshold`). */
  limiarBytes: number | null;
  pouca: boolean | null;
  /** `ActivityManager.isLowRamDevice()`. */
  baixaRam: boolean | null;
  /** O PSS do processo do app, em KB. SUBCONTA: a WebView roda em outro processo, então é estimativa. */
  appKb: number | null;
  /** `performance.memory.usedJSHeapSize` (só no Chromium), em bytes. */
  heapBytes: number | null;
  /** `navigator.deviceMemory` (GB, arredondado e limitado a 8 pelo navegador): só de reserva para a faixa da RAM. */
  deviceGb: number | null;
};

/** O que a etapa da música resume das leituras (valores crus; o relatório os arredonda e valida). */
export type MemoriaDoDiagnostico = {
  /** A RAM total em faixa: 3 (até ~3 GB), 4, 6 ou 8 (8 GB ou mais). */
  ramTotalGb: number | null;
  /** O MÍNIMO da RAM livre entre as amostras, em MB. */
  livreMinMb: number | null;
  /** O PSS máximo do app, em MB (subconta: a WebView é outro processo). */
  appMb: number | null;
  /**
   * Quanto a RAM livre do APARELHO caiu da linha de base (lida no começo do teste, com o app já aberto) até o pior momento da música, em MB; 0 se não caiu. Pega o que a WebView (outro processo,
   * que o Android não deixa o app medir) e o som ocuparam no teste, mas também o que outros apps e o sistema fizeram no período: não é "o app usa X MB". `null` sem a linha de base.
   */
  quedaLivreMb: number | null;
  heapMb: number | null;
  /** O Android disse "pouca memória" em alguma amostra. */
  pocaMemoria: boolean | null;
  baixaRam: boolean | null;
  /** Quantos `onTrimMemory`/`onLowMemory` chegaram durante a etapa; `null` se não deu para contar. */
  trims: number | null;
  /** Quantas amostras entraram (começo, meio e fim = 3). */
  amostras: number;
};

export const FAIXAS_DE_RAM_GB = [3, 4, 6, 8] as const;
const GB = 2 ** 30;
const MB = 2 ** 20;

/** A faixa da RAM em GB: o `totalMem` do Android vem abaixo do nominal (um aparelho de 4 GB reporta ~3,7), então os cortes ficam um pouco abaixo do nominal. Sem número, `null`. */
export function faixaDeRam(gb: number | null): (typeof FAIXAS_DE_RAM_GB)[number] | null {
  if (gb === null || !Number.isFinite(gb) || gb <= 0) return null;
  return gb <= 3.4 ? 3 : gb <= 4.6 ? 4 : gb <= 6.6 ? 6 : 8;
}

const validos = (xs: readonly (number | null)[]): number[] => xs.filter((x): x is number => x !== null && Number.isFinite(x));
const minimo = (xs: readonly (number | null)[]): number | null => (validos(xs).length ? Math.min(...validos(xs)) : null);
const maximo = (xs: readonly (number | null)[]): number | null => (validos(xs).length ? Math.max(...validos(xs)) : null);
const algum = (xs: readonly (boolean | null)[]): boolean | null => (xs.some((x) => x !== null) ? xs.some((x) => x === true) : null);
const emUnidade = (n: number | null, unidade: number): number | null => (n === null ? null : n / unidade);

/** A queda da RAM livre da linha de base até o mínimo (na mesma unidade dos dois); 0 se a livre subiu (outro app soltou memória), `null` se falta um dos dois. */
export function quedaDaLivre(base: number | null, minimoLivre: number | null): number | null {
  return base === null || minimoLivre === null ? null : Math.max(0, base - minimoLivre);
}

/** O resumo das leituras: RAM total da primeira que a tem, o mínimo da livre, os máximos do app e do heap. A queda da livre fica `null` (quem a dá é `comQueda`). Sem nenhuma leitura, `null`. */
export function resumirLeituras(lidas: readonly LeituraDeMemoria[], trims: number | null): MemoriaDoDiagnostico | null {
  if (!lidas.length) return null;
  const total = emUnidade(minimo(lidas.map((l) => l.totalBytes)), GB);
  const reserva = minimo(lidas.map((l) => l.deviceGb));
  return {
    ramTotalGb: faixaDeRam(total ?? reserva),
    livreMinMb: emUnidade(minimo(lidas.map((l) => l.livreBytes)), MB),
    appMb: emUnidade(maximo(lidas.map((l) => l.appKb)), 1024),
    quedaLivreMb: null,
    heapMb: emUnidade(maximo(lidas.map((l) => l.heapBytes)), MB),
    pocaMemoria: algum(lidas.map((l) => l.pouca)),
    baixaRam: algum(lidas.map((l) => l.baixaRam)),
    trims,
    amostras: lidas.length,
  };
}

/** Põe no resumo a queda da RAM livre desde a `base` (a leitura do começo do teste, que não entra nos mínimos e máximos da música). */
export function comQueda(resumo: MemoriaDoDiagnostico | null, base: LeituraDeMemoria | null): MemoriaDoDiagnostico | null {
  return resumo && { ...resumo, quedaLivreMb: quedaDaLivre(emUnidade(base?.livreBytes ?? null, MB), resumo.livreMinMb) };
}

/** O amostrador: `somar` guarda uma leitura (uma leitura que falhou, `null`, não entra) e `resumo` fecha com a contagem de trims e a linha de base do começo do teste. */
export type Amostrador = { somar: (l: LeituraDeMemoria | null) => void; resumo: (trims: number | null) => MemoriaDoDiagnostico | null };

export function criarAmostrador(base: LeituraDeMemoria | null = null): Amostrador {
  const lidas: LeituraDeMemoria[] = [];
  return {
    somar: (l) => void (l && lidas.push(l)),
    resumo: (trims) => comQueda(resumirLeituras(lidas, trims), base),
  };
}
