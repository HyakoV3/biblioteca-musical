// A terceira etapa do diagnóstico (fase 2, I-58): toca as notas do laço (Lá3, Lá4, Lá5 e Lá6) em sequência pela caixinha e GRAVA o que o microfone ouve pelo mesmo caminho do Gravador (`gravador.ts`, no formato que `gravadorTexto.ts` escolhe por
// `isTypeSupported`); depois decodifica o arquivo e entrega à análise pura (`diagnosticoLacoAnalise.ts`: a nota está no arquivo? o detector do Afinador a reconhece?). Aqui só se orquestra o áudio,
// com as dependências do navegador injetadas (`Deps.captacao`). No iOS o `getUserMedia` só grava com `navigator.audioSession.type = "play-and-record"` (sonda #455): a sessão é definida antes e restaurada depois.

import { analisarLaco } from "./diagnosticoLacoAnalise";
import { LACO_ANTES_MS, LACO_ENTRE_MS, LACO_NOTAS, LACO_NOTA_MS, LACO_PARTIDA_MS, LACO_TOTAL_MS, type Captacao, type LacoDoDiagnostico } from "./diagnosticoLacoTipos";
import { montarSaida } from "./diagnosticoSomAudio";
import { Cancelado, LEITURA_MS, checar, type Controle, type Execucao } from "./diagnosticoSomTipos";
import { nomeDoFormato } from "./gravadorTexto";

/** Toca as notas do laço em sequência (cada uma por `LACO_NOTA_MS`, com `LACO_ENTRE_MS` de intervalo), depois de `LACO_ANTES_MS` de silêncio (o piso do ambiente gravado) e com `LACO_DEPOIS_MS` de cauda; devolve o maior pico visto no fim do grafo do app. */
async function tocarAsNotas(x: Execucao, ctx: AudioContext): Promise<number> {
  const { d, c } = x;
  const saida = montarSaida(ctx);
  await d.esperar(LACO_ANTES_MS);
  const comeco = ctx.currentTime + LACO_PARTIDA_MS / 1000;
  LACO_NOTAS.forEach((nota, i) => saida.tom(nota.hz, comeco + (i * (LACO_NOTA_MS + LACO_ENTRE_MS)) / 1000, LACO_NOTA_MS));
  let pico = -240;
  const duracao = LACO_TOTAL_MS - LACO_ANTES_MS;
  for (let t = 0; t < duracao; t += LEITURA_MS) {
    checar(c);
    pico = Math.max(pico, saida.pico());
    await d.esperar(LEITURA_MS);
  }
  return pico;
}

/** O que o laço registra do arquivo gravado: o formato (nome curto), a duração e o tamanho. */
const doArquivo = (g: { tipo: string; segundos: number; bytes: number }) => ({ formato: nomeDoFormato(g.tipo).toLowerCase(), segundos: g.segundos, bytes: g.bytes });


/** Liga a sessão de áudio e o gravador. `abertos` é fechado na ordem de inserção: o gravador entra ANTES da restauração da sessão, para o microfone ser solto primeiro (no WebKit, sair de `play-and-record` com a captura viva a interrompe). Lança se o gravador não abriu. */
async function abrirCaptacao(x: Execucao, cap: Captacao, sessao: { restaurar: () => void }): Promise<void> {
  x.abertos.push({ fechar: () => cap.gravador.soltar() });
  x.abertos.push({ fechar: sessao.restaurar });
  await cap.gravador.iniciar();
  checar(x.c);
}

/** Decodifica o arquivo; nulo se ele não decodifica (o arquivo não presta). Só o cancelamento lança. */
async function decodificar(x: Execucao, decodificarArquivo: () => ReturnType<Captacao["decodificar"]>) {
  try {
    const audio = await decodificarArquivo();
    checar(x.c);
    return audio;
  } catch (e) {
    if (e instanceof Cancelado) throw e;
    console.warn("diagnóstico de som: não deu para decodificar a gravação", e);
    return null;
  }
}

/** Decodifica o arquivo e o analisa. Um erro da ANÁLISE não é do arquivo: sobe como erro genérico (`falhou`). */
async function conferir(x: Execucao, cap: Captacao, ctx: AudioContext, arquivo: { blob: Blob; bytes: number }, pico: number): Promise<LacoDoDiagnostico> {
  x.c.aoPasso("laco_conferindo");
  const audio = await decodificar(x, () => cap.decodificar(arquivo.blob, ctx));
  return audio ? analisarLaco({ picoDoAppDb: pico, bytes: arquivo.bytes, ...audio }) : { resultado: "nao_gravou", erro: "decodificar" };
}

/** A gravação que o sistema cortou no meio (ligação, outro app tomou o microfone) não prova nada contra o laço: o que não deu certo vira inconclusivo. */
const comInterrupcao = (analise: LacoDoDiagnostico, interrompido: boolean): LacoDoDiagnostico =>
  interrompido && analise.resultado !== "ok" ? { resultado: "inconclusivo", erro: "interrompido" } : analise;

const gravadorNaoAbriu = (): LacoDoDiagnostico => ({ resultado: "nao_gravou", erro: "gravador" });

/** Abre a captação. Devolve o resultado "não gravou" se o gravador não abriu (só o cancelamento lança) ou `null` se abriu. */
async function abrirOuFalhar(x: Execucao, cap: Captacao, sessao: { restaurar: () => void }): Promise<LacoDoDiagnostico | null> {
  try {
    await abrirCaptacao(x, cap, sessao);
    return null;
  } catch (e) {
    checar(x.c);
    console.warn("diagnóstico de som: o gravador não abriu", e);
    return gravadorNaoAbriu();
  }
}

/** O gravador não devolveu arquivo nenhum. */
const semArquivo = (interrompido: boolean): LacoDoDiagnostico => comInterrupcao({ resultado: "nao_gravou" }, interrompido);

/** Toca, grava e confere. Só o cancelamento lança; o resto vira um resultado do laço. */
export async function laco(x: Execucao, ctx: AudioContext): Promise<LacoDoDiagnostico> {
  const cap = x.d.captacao();
  let interrompido = false;
  cap.gravador.aoInterromper = () => (interrompido = true);
  x.c.aoPasso("laco_gravando");
  const sessao = cap.sessao.entrar();
  const sessaoAntes = sessao.antes;
  const falha = await abrirOuFalhar(x, cap, sessao);
  if (falha) return { ...falha, sessaoAntes };
  const pico = await tocarAsNotas(x, ctx);
  const arquivo = await cap.gravador.parar();
  checar(x.c);
  if (!arquivo) return { ...semArquivo(interrompido), sessaoAntes };
  const analise = comInterrupcao(await conferir(x, cap, ctx, arquivo, pico), interrompido);
  checar(x.c);
  return { ...doArquivo(arquivo), sessaoAntes, ...analise };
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
