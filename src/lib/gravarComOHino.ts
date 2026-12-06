// "Gravar com este hino" (I-49, fase 2: D): o que o botão faz, decidido por uma função pura (sem o estado do app, para testar), no molde de `alvoDoAlternar.ts`.
import type { ResultadoDeIniciar } from "./gravacaoEmCursoDeps";
import type { Estado } from "./reproducaoPlano";

export type EntradaDaDecisao = {
  /** Já há uma gravação em curso (começada aqui ou no Gravador). */
  gravando: boolean;
  /** Há fone ligado: só com ele o hino pode tocar junto (sem fone o alto-falante entraria na gravação). */
  fone: boolean;
  /** O "Qual nota é essa?" está com o microfone aberto (dois microfones ao mesmo tempo esbarram no WebView). */
  escutando: boolean;
  /** O estado DESTE hino; outro hino tocando conta como parado (começar este o substitui). */
  hino: Estado;
};

/** O que fazer com o hino antes de gravar: nada (sem fone), deixá-lo como está (já toca), começá-lo do início ou continuar o pausado. */
export type ComOHino = "nao-tocar" | "ja-tocando" | "iniciar" | "continuar";

export type Decisao = { tipo: "parar" } | { tipo: "bloqueado"; motivo: "escutando" } | { tipo: "gravar"; hino: ComOHino };

/** O que fazer com o hino quando há fone: o que já toca fica como está, o pausado continua e o resto começa do início. */
const comOHinoQueJaEsta: Partial<Record<Estado, ComOHino>> = { tocando: "ja-tocando", pausado: "continuar" };

/** Parar se já grava; bloquear se o "Qual nota" ouve; sem fone, gravar sem tocar; com fone, tocar (ou continuar) o hino e gravar com ele. */
export function decidirGravarComOHino(e: EntradaDaDecisao): Decisao {
  if (e.gravando) return { tipo: "parar" };
  if (e.escutando) return { tipo: "bloqueado", motivo: "escutando" };
  if (!e.fone) return { tipo: "gravar", hino: "nao-tocar" };
  return { tipo: "gravar", hino: comOHinoQueJaEsta[e.hino] ?? "iniciar" };
}

/** O que o hino precisa fazer para desfazer o que o botão fez com ele: parar o que começou, pausar o que continuou. */
export const desfazerDoHino = (c: ComOHino): "parar" | "pausar" | null => (c === "iniciar" ? "parar" : c === "continuar" ? "pausar" : null);

/** Como terminou o toque em "Gravar com este hino" (a tela só mostra). */
export type Desfecho =
  | { tipo: "gravando" }
  | { tipo: "servico-recusou" }
  | { tipo: "nao-tocou" }
  | { tipo: "nao-comecou"; resultado: ResultadoDeIniciar };

/** O que a ação precisa do resto do app (o hino e a gravação), trocado por falsos nos testes. */
export type Atores = {
  hino: { iniciar: () => Promise<void>; continuar: () => Promise<void>; parar: () => void; pausar: () => Promise<void>; tocando: () => boolean };
  gravar: (opcoes: { exigirServico: boolean }) => Promise<ResultadoDeIniciar | null>;
  /** O serviço do Android existe neste aparelho (então ele TEM de assumir a gravação). */
  servicoExiste: boolean;
};

async function prepararOHino(c: ComOHino, hino: Atores["hino"]): Promise<boolean> {
  if (c === "iniciar") await hino.iniciar();
  else if (c === "continuar") await hino.continuar();
  return c === "nao-tocar" || hino.tocando(); // o áudio pode não ter iniciado (o Player mostra o erro)
}

async function desfazerOQueFezComOHino(c: ComOHino, hino: Atores["hino"]): Promise<void> {
  const desfazer = desfazerDoHino(c);
  if (desfazer === "parar") hino.parar();
  else if (desfazer === "pausar") await hino.pausar();
}

/** Toca o hino (se preciso) e começa a gravar, nesta ordem: o contexto (I-38) é lido quando o microfone chega, e o hino já tem de estar tocando. Desfaz o hino se a gravação não começou. */
export async function gravarComOHino(c: ComOHino, a: Atores): Promise<Desfecho> {
  if (!(await prepararOHino(c, a.hino))) return { tipo: "nao-tocou" };
  const r = await a.gravar({ exigirServico: a.servicoExiste });
  if (r && !r.cancelada && !r.erro && !r.servicoRecusou) return { tipo: "gravando" };
  await desfazerOQueFezComOHino(c, a.hino);
  return desfechoSemGravar(r);
}

/** Como terminou o toque quando a gravação não começou (o serviço do Android recusou, ou o resultado traz o motivo). */
const desfechoSemGravar = (r: ResultadoDeIniciar | null): Desfecho =>
  r?.servicoRecusou ? { tipo: "servico-recusou" } : { tipo: "nao-comecou", resultado: r ?? { cancelada: true, erro: null, filtroFalhou: null } };
