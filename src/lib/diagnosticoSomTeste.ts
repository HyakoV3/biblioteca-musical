// O executor do diagnóstico de som (Ajustes): toca os tons, escuta o microfone e entrega a `EntradaDoRelatorio`. A matemática (Goertzel, piso, veredito) está em `diagnosticoSom.ts` e
// `diagnosticoSomNotas.ts`, e o formato do arquivo em `diagnosticoRelatorio.ts`; aqui só se orquestra o áudio, com as dependências do navegador INJETADAS (`Deps`) para testar com um relógio,
// um contexto e um microfone falsos. As etapas ficam em `diagnosticoSomAudio.ts` (contexto, relógio, saída), `diagnosticoSomFase.ts` (silêncio e tons), `diagnosticoSomMusica.ts` e
// `diagnosticoSomMicrofone.ts`; os tipos e as constantes, em `diagnosticoSomTipos.ts`.
//
// Ordem (e por quê): 1) contexto pelo MESMO `criarContexto()` do hino (o modo de buffer da rota pode ser justamente o que falha), com prazo no `resume()` e o relógio conferido contra o real;
// 2) o bipe SEM microfone e a pergunta "ouviu?" (a orelha da pessoa é o sensor mais confiável, e abrir o microfone pode mudar a rota ou o volume do Android); 3) só então o microfone, que
// mede o silêncio e escuta os tons. Só números saem daqui: o áudio gravado pelo laço da fase 2 fica na memória, é medido e descartado. Tudo que se abriu é fechado no `finally`.

import { TONS_HZ, type Acustico } from "./diagnosticoSom";
import { frequenciasDoTrecho } from "./diagnosticoSomNotas";
import type { EntradaDoRelatorio } from "./diagnosticoRelatorio";
import { concluir, fecharTudo, novaExecucao, pularPorFone } from "./diagnosticoSomExecucao";
import { montarSaida, relogio, subir } from "./diagnosticoSomAudio";
import { fase, type Fase } from "./diagnosticoSomFase";
import { abrirMicrofone, estadoDoMic, registrarAjustes } from "./diagnosticoSomMicrofone";
import { etapaDoLaco } from "./diagnosticoSomLaco";
import { musica, type AlvoDaMusica } from "./diagnosticoSomMusica";
import { Cancelado, LEITURA_MS, TOM_MS, checar, type Controle, type Deps, type Execucao } from "./diagnosticoSomTipos";

export * from "./diagnosticoSomTipos";
export { permissaoDoErro } from "./diagnosticoSomMicrofone";

/** O contexto que roda e o microfone aberto. */
type Captura = { ctx: AudioContext; stream: MediaStream };

/** Cria o contexto, sobe com prazo, anota o que ele declara e, se roda, confere o relógio. */
async function prepararContexto(x: Execucao): Promise<AudioContext> {
  const d = x.d;
  const ctx = d.criarContexto();
  x.abertos.push({ fechar: () => void ctx.close().catch(() => undefined) });
  const estado = await subir(ctx);
  const k = x.entrada.contexto;
  k.estado = estado;
  k.sampleRate = ctx.sampleRate;
  k.baseLatencyMs = Number.isFinite(ctx.baseLatency) ? ctx.baseLatency * 1000 : null;
  k.outputLatencyMs = Number.isFinite(ctx.outputLatency) ? ctx.outputLatency * 1000 : null;
  if (estado === "running") {
    const r = await relogio(ctx, x);
    k.razaoRelogio = r.razao;
    x.relogioOk = r.ok;
  }
  return ctx;
}

/** 1) o bipe, SEM microfone: toca os tons em sequência e guarda o pico no fim do grafo do app. */
async function tocarBipe(x: Execucao, ctx: AudioContext) {
  const { d, c } = x;
  c.aoPasso("bipe");
  const saida = montarSaida(ctx);
  let pico = -240;
  const t0 = ctx.currentTime + 0.05;
  TONS_HZ.forEach((hz, i) => saida.tom(hz, t0 + (i * (TOM_MS + 80)) / 1000));
  for (let t = 0; t < TONS_HZ.length * (TOM_MS + 80) + 100; t += LEITURA_MS) {
    checar(c);
    pico = Math.max(pico, saida.pico());
    await d.esperar(LEITURA_MS);
  }
  x.picoDoApp = pico;
  x.entrada.contexto.picoDoAppDb = pico;
}

/** O microfone só entra se a saída é a caixinha (com fone o som não volta para o microfone). */
function saidaEhCaixinha(x: Execucao): boolean {
  const saidas = x.entrada.nativo?.saidas ?? [];
  return (x.d.rota() ?? "alto-falante") === "alto-falante" && !saidas.some((s) => s !== "alto-falante");
}

/** O tom não voltou no modo escolhido E o modo escolhido não é o automático: vale repetir com o contexto padrão. */
const valeRepetir = (x: Execucao, f: Fase): boolean => f.acustico === "nao" && (x.d.modo() ?? "automatico") !== "automatico";

/** A repetição em si: um contexto padrão, subido com prazo; devolve o resultado acústico, ou `null` se ele não roda. */
async function repetirNoPadrao(x: Execucao, stream: MediaStream): Promise<Acustico | null> {
  const { d, c } = x;
  c.aoPasso("repetindo");
  const padrao = d.contextoPadrao();
  x.abertos.push({ fechar: () => void padrao.close().catch(() => undefined) });
  if ((await subir(padrao)) !== "running") return null;
  return (await fase({ ctx: padrao, stream, d, c, aoPasso: () => undefined })).acustico;
}

/**
 * Se o tom não voltou no modo escolhido, repete uma vez com o contexto padrão: se com ele funciona, achamos a causa (o modo de buffer da rota). A repetição é só um extra: um erro nela
 * (ex.: `new AudioContext()` recusado) não derruba o resultado; só o cancelamento sobe.
 */
async function repetirComPadrao(x: Execucao, stream: MediaStream): Promise<Acustico | null> {
  try {
    return await repetirNoPadrao(x, stream);
  } catch (e) {
    if (e instanceof Cancelado) throw e;
    console.warn("diagnóstico de som: a repetição com o contexto padrão falhou", e);
    return null;
  }
}

/** A segunda etapa só roda com os tons detectados (então não há repetição pendente): ela prova que a SÍNTESE do app chega, não só o bipe. */
async function etapaDaMusica(x: Execucao, alvo: AlvoDaMusica) {
  try {
    x.entrada.musica = await musica(x, alvo);
  } catch (e) {
    x.entrada.musica = falhaDaMusica(e);
  }
}

/** A etapa da música que falhou vira "inconclusivo", menos o cancelamento, que segue subindo. */
function falhaDaMusica(e: unknown) {
  if (e instanceof Cancelado) throw e;
  console.warn("diagnóstico de som: a etapa da música falhou", e);
  return { resultado: "inconclusivo" as const };
}

/** 2) o microfone: silêncio e tons, a repetição com o contexto padrão (se o tom não voltou), a música e o laço de gravação (se os tons foram detectados). */
async function medirComMicrofone(x: Execucao, captura: Captura) {
  const { d, c } = x;
  const { ctx, stream } = captura;
  const faixa = registrarAjustes(x, stream);
  const f = await fase({ ctx, stream, d, c, aoPasso: c.aoPasso, freqsExtras: frequenciasDoTrecho() });
  // O resultado principal fica registrado ANTES da repetição: se ela falhar, a medição que já deu certo não se perde.
  x.entrada.tons = f.tons;
  x.entrada.acustico = f.acustico;
  x.entrada.mic.pisoRmsDb = f.piso.rmsDb;
  x.mic = estadoDoMic(faixa?.muted === true, f.silencio);
  x.entrada.contexto.repeticaoPadrao = valeRepetir(x, f) ? await repetirComPadrao(x, stream) : null;
  if (f.acustico !== "detectado") return;
  await etapaDaMusica(x, { ...captura, piso: f.piso });
  await etapaDoGravador(x, captura);
}

/** A terceira etapa (fase 2, I-58): o microfone do teste já cumpriu o papel e é solto ANTES, para o gravador abrir o dele (o iOS não entrega dois microfones ao mesmo tempo). */
async function etapaDoGravador(x: Execucao, captura: Captura) {
  captura.stream.getTracks().forEach((t) => t.stop());
  await etapaDoLaco(x, captura.ctx);
}

/** Depois que o app provou que gera som: o bipe, a pergunta "ouviu?" e, na caixinha, o microfone. */
async function escutar(x: Execucao, ctx: AudioContext) {
  const { c } = x;
  await tocarBipe(x, ctx);
  c.aoPasso("pergunta");
  x.entrada.ouviu = await c.perguntarOuviu();
  checar(c);
  if (!saidaEhCaixinha(x)) {
    pularPorFone(x);
    return;
  }
  const stream = await abrirMicrofone(x);
  if (stream) await medirComMicrofone(x, { ctx, stream });
}

/** Prepara o contexto e, se o app consegue gerar som, escuta. */
async function medirTudo(x: Execucao) {
  x.c.aoPasso("preparando");
  checar(x.c);
  const ctx = await prepararContexto(x);
  checar(x.c);
  // Só segue se o app consegue gerar som: sem contexto rodando ou com o relógio parado, o veredito já está dado.
  if (x.entrada.contexto.estado === "running" && x.relogioOk) await escutar(x, ctx);
}

/**
 * Roda o teste inteiro. Devolve a entrada do relatório, ou `null` se foi cancelado. Nunca lança por causa do áudio: o que falha vira um código no veredito. Tudo que abriu (contextos, faixas
 * do microfone) é fechado no `finally`.
 */
export async function rodarDiagnostico(d: Deps, c: Controle): Promise<EntradaDoRelatorio | null> {
  const x = novaExecucao(d, c);
  try {
    await medirTudo(x);
    const entrada = concluir(x);
    c.aoPasso("pronto");
    return entrada;
  } catch (e) {
    if (e instanceof Cancelado) return null;
    // O áudio falhou de um jeito que não previmos: o relatório sai com o que há (estado desconhecido), em vez de a tela travar sem resposta.
    console.warn("diagnóstico de som: o teste falhou", e);
    return concluir(x);
  } finally {
    fecharTudo(x);
  }
}
