// Baixa o zip de um pacote pelo lado nativo do Tauri (plugin HTTP). O navegador interno não serve: o link público do File
// Browser não manda os cabeçalhos CORS. A permissão da rede está restrita, em src-tauri/capabilities/default.json, ao
// endereço do servidor dos sons.
import { fetch as fetchNativo } from "@tauri-apps/plugin-http";
import { juntar } from "../bytes";
import { criarControle, type Controle } from "./baixarControle";
import { ErroPacote, LIMITE_ZIP } from "./extrair";

/** Quanto tempo a conexão pode demorar a abrir, e quanto a rede pode ficar sem entregar nenhum pedaço antes de o download ser abortado. */
export const TEMPO_DE_CONEXAO_MS = 15_000;
export const TEMPO_SEM_DADOS_MS = 30_000;

/**
 * Baixa o zip inteiro para a memória, avisando o progresso. `estimativa` (bytes) vale quando o servidor não diz o tamanho.
 * Se a conexão não abre ou nenhum pedaço chega por `semDadosMs`, aborta e falha com `ErroPacote("rede")` (sem isso, uma rede
 * que trava deixaria a tela em "baixando" para sempre).
 */
export async function baixarZip(
  { url, estimativa }: { url: string; estimativa: number },
  /** `limite`: teto do que se aceita baixar, em bytes (passado dele, recusa e solta a conexão); `totalMs`: prazo TOTAL em ms (sem ele, só o relógio de "nenhum dado" vale). */
  { aoProgredir, semDadosMs = TEMPO_SEM_DADOS_MS, limite = LIMITE_ZIP, totalMs }: { aoProgredir?: (fracao: number) => void; semDadosMs?: number; limite?: number; totalMs?: number } = {},
): Promise<Uint8Array> {
  const controle = criarControle({ semDadosMs, limite, totalMs });
  try {
    return await baixarComControle({ url, estimativa, aoProgredir, controle });
  } finally {
    controle.encerrar();
  }
}

/** O que `baixarZip` pede ao download. */
type Pedido = { url: string; estimativa: number; aoProgredir: ((fracao: number) => void) | undefined; controle: Controle };

/** O controle mais o aviso de quantos bytes já chegaram. */
type ControleComAviso = Controle & { aoAvancar: (feito: number) => void };

async function baixarComControle({ url, estimativa, aoProgredir, controle }: Pedido): Promise<Uint8Array> {
  const resposta = await abrirResposta(url, controle);
  controle.aoResponder();
  if (!resposta.ok) throw new ErroPacote("rede", `HTTP ${resposta.status}`);

  const declarado = Number(resposta.headers.get("content-length") ?? 0);
  if (declarado > controle.limite) throw new ErroPacote("tamanho", `zip declara ${declarado} bytes`);
  const total = declarado > 0 ? declarado : estimativa;

  const leitor = resposta.body?.getReader();
  if (!leitor) return lerDeUmaVez(resposta, controle, aoProgredir);
  return lerEmPedacos(leitor, { ...controle, aoAvancar: (feito) => aoProgredir?.(Math.min(1, feito / Math.max(total, 1))) });
}

async function abrirResposta(url: string, { signal, estouro }: Controle): Promise<Response> {
  try {
    return await Promise.race([fetchNativo(url, { method: "GET", signal, connectTimeout: TEMPO_DE_CONEXAO_MS }), estouro]);
  } catch (e) {
    throw comoErroDeRede(e);
  }
}

async function lerDeUmaVez(resposta: Response, { armar, estouro, limite }: Controle, aoProgredir?: (fracao: number) => void): Promise<Uint8Array> {
  armar(); // o relógio das respostas é o de "nenhum dado": recomeça aqui, em vez de contar a conexão junto
  const tudo = new Uint8Array(await Promise.race([resposta.arrayBuffer(), estouro]));
  if (tudo.length > limite) throw new ErroPacote("tamanho", `zip passou de ${limite} bytes`);
  aoProgredir?.(1);
  return tudo;
}

async function lerEmPedacos(leitor: ReadableStreamDefaultReader<Uint8Array>, controle: ControleComAviso): Promise<Uint8Array> {
  let partes: Uint8Array[];
  try {
    partes = await acumular(leitor, controle);
  } catch (e) {
    void leitor.cancel().catch(() => undefined); // solta a conexão (no caso do tempo estourado, ela ainda está aberta)
    throw comoErroDeRede(e);
  }
  return juntar(partes); // fora do try: uma falha ao juntar (memória) sobe como é, sem virar "rede"
}

const comoErroDeRede = (e: unknown): ErroPacote => (e instanceof ErroPacote ? e : new ErroPacote("rede", String(e)));

/** Lê pedaço a pedaço até o fim, devolvendo os pedaços; passa do limite, cancela a leitura e recusa. */
async function acumular(leitor: ReadableStreamDefaultReader<Uint8Array>, controle: ControleComAviso): Promise<Uint8Array[]> {
  const partes: Uint8Array[] = [];
  let feito = 0;
  for (;;) {
    controle.armar(); // o relógio recomeça a cada pedaço: o que conta é ficar parado, não a duração total
    const lido = await Promise.race([leitor.read(), controle.estouro]);
    if (lido.done) return partes;
    partes.push(lido.value);
    feito += lido.value.length;
    if (feito > controle.limite) await recusarPorTamanho(leitor, controle.limite);
    controle.aoAvancar(feito);
  }
}

/** Passou do limite: cancela a leitura e recusa. */
async function recusarPorTamanho(leitor: ReadableStreamDefaultReader<Uint8Array>, limite: number): Promise<never> {
  await leitor.cancel();
  throw new ErroPacote("tamanho", `zip passou de ${limite} bytes`);
}
