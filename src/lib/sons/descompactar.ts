// Descompacta o zip num Web Worker, caindo na versão síncrona quando o worker não responde ou não pode ser criado.
import type { Unzipped, UnzipFileFilter } from "fflate";
import { ErroPacote } from "./erro";

/** Quanto o worker pode levar para responder (descompactar ~30 MB leva cerca de 1 s): passado isso, vale a versão síncrona. */
export const TEMPO_DO_WORKER_MS = 15_000;

/** Marca de erro que não é do zip: o worker não respondeu (cai na versão síncrona). */
const SEM_WORKER = Symbol("semWorker");
/** O código do descompactador (fflate) não carregou: não diz nada sobre o zip, então não vira `ErroPacote("zip")` (a tela mostra "algo deu errado, tente de novo"). */
export const FALHA_AO_CARREGAR = Symbol("falhaAoCarregar");

const erroMarcado = (marca: symbol, mensagem: string): Error => Object.assign(new Error(mensagem), { [marca]: true });
export const temMarca = (e: unknown, marca: symbol): boolean => typeof e === "object" && e !== null && marca in e;

/**
 * Descompacta num Web Worker (`unzip` assíncrono do fflate), para os ~30 MB não travarem a tela. O fflate só escuta o `onmessage` do worker
 * (não o `onerror`): um worker que a CSP ou o WebView bloqueia depois de criado nunca responde, e a promessa ficaria parada para sempre. Por isso há
 * um limite de tempo, e um resultado vazio também conta como worker indisponível. Nesses casos, e quando o worker nem pode ser criado, cai na versão
 * síncrona; um erro do zip em si (ErroPacote do filtro, zip corrompido) NÃO cai, porque a versão síncrona falharia igual.
 */
export async function descompactar(zip: Uint8Array, novoFiltro: () => UnzipFileFilter): Promise<Unzipped> {
  const opcoes = () => ({ filter: novoFiltro() });
  const { unzip, unzipSync } = await carregarFflate();
  const pedido = { zip, opcoes: opcoes() };
  const prazo = criarPrazoDoWorker();
  try {
    return await Promise.race([descompactarNoWorker(unzip, pedido), prazo.estouro]);
  } catch (e) {
    repassarSeNaoForDoWorker(e);
    return unzipSync(zip, opcoes());
  } finally {
    prazo.cancelar();
  }
}

/** O fflate (~8 KB minificado) só entra quando se instala um pacote (LEVE-05b); fica fora do limite de tempo do worker, que mede só o worker. */
async function carregarFflate(): Promise<Fflate> {
  try {
    return await import("fflate");
  } catch (e) {
    throw erroMarcado(FALHA_AO_CARREGAR, String(e));
  }
}

type Fflate = typeof import("fflate");

/** O `unzip` assíncrono do fflate como promessa; sem resposta de dados, conta como worker indisponível. */
function descompactarNoWorker(unzip: Fflate["unzip"], { zip, opcoes }: { zip: Uint8Array; opcoes: { filter: UnzipFileFilter } }): Promise<Unzipped> {
  return new Promise<Unzipped>((resolve, rejeitar) => {
    try {
      unzip(zip, opcoes, (erro, dados) => (erro ? rejeitar(erro) : dados ? resolve(dados) : rejeitar(erroMarcado(SEM_WORKER, "worker sem resposta"))));
    } catch (e) {
      rejeitar(e); // o filtro roda aqui, na chamada
    }
  });
}

/** O limite de tempo do worker: `estouro` rejeita quando passa do prazo; `cancelar` desarma o relógio. */
function criarPrazoDoWorker(): { estouro: Promise<never>; cancelar: () => void } {
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const estouro = new Promise<never>((_, rejeitar) => {
    relogio = setTimeout(() => rejeitar(erroMarcado(SEM_WORKER, `worker sem resposta em ${TEMPO_DO_WORKER_MS / 1000} s`)), TEMPO_DO_WORKER_MS);
  });
  return { estouro, cancelar: () => clearTimeout(relogio) };
}

/** Só um erro do worker (sem resposta, ou impossível de criar) segue para a versão síncrona; qualquer outro é lançado de novo. */
function repassarSeNaoForDoWorker(e: unknown): void {
  if (e instanceof ErroPacote || !(temMarca(e, SEM_WORKER) || semWorker(e))) throw e;
}

/** O erro de quem não conseguiu criar o worker (ambiente sem Worker ou com a CSP recusando o blob), e não de um zip ruim. */
function semWorker(e: unknown): boolean {
  const msg = String(e instanceof Error ? e.message : e);
  return /worker|blob|securityerror|csp|content security/i.test(msg);
}
