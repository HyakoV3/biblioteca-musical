// A terceira etapa do diagnóstico (fase 2, I-58): toca o Lá5 pela caixinha e GRAVA o que o microfone ouve pelo mesmo caminho do Gravador (`gravador.ts`, no formato que `gravadorTexto.ts` escolhe por
// `isTypeSupported`); depois decodifica o arquivo e entrega à análise pura (`diagnosticoLacoAnalise.ts`: a nota está no arquivo? o detector do Afinador a reconhece?). Aqui só se orquestra o áudio,
// com as dependências do navegador injetadas (`Deps.captacao`). No iOS o `getUserMedia` só grava com `navigator.audioSession.type = "play-and-record"` (sonda #455): a sessão é definida antes e restaurada depois.

import { analisarLaco } from "./diagnosticoLacoAnalise";
import { LACO_ANTES_MS, LACO_DEPOIS_MS, LACO_HZ, LACO_NOTA_MS, type Captacao, type LacoDoDiagnostico } from "./diagnosticoLacoTipos";
import { montarSaida } from "./diagnosticoSomAudio";
import { Cancelado, LEITURA_MS, checar, type Execucao } from "./diagnosticoSomTipos";
import { nomeDoFormato } from "./gravadorTexto";

/** Toca o Lá5 por `LACO_NOTA_MS`, com `LACO_ANTES_MS` de silêncio antes (o piso do ambiente gravado) e `LACO_DEPOIS_MS` depois; devolve o maior pico visto no fim do grafo do app. */
async function tocarANota(x: Execucao, ctx: AudioContext): Promise<number> {
  const { d, c } = x;
  const saida = montarSaida(ctx);
  await d.esperar(LACO_ANTES_MS);
  saida.tom(LACO_HZ, ctx.currentTime + 0.05, LACO_NOTA_MS);
  let pico = -240;
  for (let t = 0; t < LACO_NOTA_MS + LACO_DEPOIS_MS; t += LEITURA_MS) {
    checar(c);
    pico = Math.max(pico, saida.pico());
    await d.esperar(LEITURA_MS);
  }
  return pico;
}

/** O que o laço registra do arquivo gravado: o formato (nome curto), a duração e o tamanho. */
const doArquivo = (g: { tipo: string; segundos: number; bytes: number }) => ({ formato: nomeDoFormato(g.tipo).toLowerCase(), segundos: g.segundos, bytes: g.bytes });

/** Liga o gravador e a sessão de áudio; ambos ficam em `abertos` para o cancelamento (e o `finally`) os fecharem. Devolve o tipo da sessão de antes, ou lança se o gravador não abriu. */
async function abrirCaptacao(x: Execucao, cap: Captacao): Promise<string | null> {
  const sessao = cap.sessao.entrar();
  x.abertos.push({ fechar: sessao.restaurar });
  x.abertos.push({ fechar: () => cap.gravador.soltar() });
  await cap.gravador.iniciar();
  checar(x.c);
  return sessao.antes;
}

/** Decodifica o arquivo e o analisa; falha ao decodificar vira "não gravou" (o arquivo não presta). */
async function conferir(x: Execucao, cap: Captacao, ctx: AudioContext, arquivo: { blob: Blob; bytes: number }, pico: number): Promise<Pick<LacoDoDiagnostico, "resultado" | "erro" | "nivelDb" | "snrDb" | "rmsDb" | "leituras" | "corretas" | "midiDetectado" | "centsMediana">> {
  x.c.aoPasso("laco_conferindo");
  try {
    const { amostras, taxa } = await cap.decodificar(arquivo.blob, ctx);
    checar(x.c);
    return analisarLaco({ picoDoAppDb: pico, bytes: arquivo.bytes, amostras, taxa });
  } catch (e) {
    if (e instanceof Cancelado) throw e;
    console.warn("diagnóstico de som: não deu para decodificar a gravação", e);
    return { resultado: "nao_gravou", erro: "decodificar" };
  }
}

/** Toca, grava e confere. Só o cancelamento lança; o resto vira um resultado do laço. */
export async function laco(x: Execucao, ctx: AudioContext): Promise<LacoDoDiagnostico> {
  const cap = x.d.captacao();
  let interrompido = false;
  cap.gravador.aoInterromper = () => (interrompido = true);
  x.c.aoPasso("laco_gravando");
  let sessaoAntes: string | null;
  try {
    sessaoAntes = await abrirCaptacao(x, cap);
  } catch (e) {
    checar(x.c);
    console.warn("diagnóstico de som: o gravador não abriu", e);
    return { resultado: "nao_gravou", erro: "gravador" };
  }
  const pico = await tocarANota(x, ctx);
  const arquivo = await cap.gravador.parar();
  checar(x.c);
  if (!arquivo) return { resultado: "nao_gravou", sessaoAntes, ...(interrompido ? { erro: "interrompido" as const } : {}) };
  const analise = await conferir(x, cap, ctx, arquivo, pico);
  checar(x.c);
  // A gravação que o sistema cortou no meio (ligação, outro app tomou o microfone) não prova nada contra o laço.
  const resultado = interrompido && analise.resultado !== "ok" ? { resultado: "inconclusivo" as const, erro: "interrompido" as const } : analise;
  return { ...doArquivo(arquivo), sessaoAntes, ...resultado };
}

/** Um erro inesperado do laço vira `erro` (o laço é um extra: não derruba o que já se mediu); só o cancelamento sobe. */
function falhou(e: unknown): LacoDoDiagnostico {
  if (e instanceof Cancelado) throw e;
  console.warn("diagnóstico de som: o laço de gravação falhou", e);
  return { resultado: "erro", erro: "contexto" };
}

/** A etapa dentro da rodada: o resultado do laço vai para a entrada do relatório. */
export async function etapaDoLaco(x: Execucao, ctx: AudioContext): Promise<void> {
  x.entrada.laco = await laco(x, ctx).catch(falhou);
}
