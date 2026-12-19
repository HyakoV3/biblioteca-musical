// O apoio do `Sintetizador`: o que não depende do estado dele (o prazo do `resume()`, a cadeia de ganhos e a carga dos sons gravados).

import { agendarGravada, agendarSintetizada, notasAPartirDe, type Cena, type Opcoes, type Voz } from "./agendamento";
import { soarClique } from "./metronomoClique";
import { notasDistintas, type Gravados, type InstrumentoGravado } from "./gravados";
import { INSTRUMENTOS, PADRAO, type SinteticoId } from "./instrumentos";
import { ehRealista, sinteticoEquivalente } from "./realista";

/** Quanto o `resume()` do contexto de áudio pode demorar antes de o hino desistir e avisar (ms). */
const PRAZO_DO_AUDIO_MS = 1500;

/** Como `tocar` deve começar: o que o contexto precisa saber (se o relógio fica suspenso). */
type Partida = { pausado?: boolean };

/**
 * Retoma o contexto, ou o suspende se a partida é pausada. Devolve `null` se deu certo e o motivo da falha se o contexto não ficou rodando.
 * Em iOS/WebView o áudio só inicia após um gesto do usuário (clique em "Tocar"). O `resume()` pode nunca resolver (WebView com o áudio travado) ou resolver com o contexto
 * ainda suspenso: com prazo, e conferindo o estado, o hino AVISA ("player.erro_audio") em vez de ficar mudo em silêncio, como o metrônomo já faz.
 */
export async function retomarOuSuspender(ctx: AudioContext, partida: Partida): Promise<{ motivo: unknown } | null> {
  if (!partida.pausado) {
    let motivo: unknown;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([ctx.resume().catch((e: unknown) => void (motivo = e)), new Promise((r) => (temporizador = setTimeout(r, PRAZO_DO_AUDIO_MS)))]);
    } finally {
      clearTimeout(temporizador); // o caso normal (resume() rápido) não deixa um temporizador de 1,5 s pendurado a cada Tocar
    }
    if (ctx.state !== "running") return { motivo };
  }
  // Pedido de um ponto COM o hino pausado (arrastar a barra depois de trocar de saída): o contexto novo nasce rodando, e a tela diz "pausado".
  if (partida.pausado && ctx.state === "running") await ctx.suspend();
  return null;
}

/** Compressor no fim da cadeia (várias vozes somadas não estouram o volume), o volume mestre e um ganho por voz. */
export function montarCadeia(ctx: AudioContext, { vozes, volumes }: { vozes: Voz[]; volumes: number[] }): { mestre: GainNode; ganhos: GainNode[] } {
  const compressor = ctx.createDynamicsCompressor();
  compressor.connect(ctx.destination);
  const mestre = ctx.createGain();
  mestre.gain.value = 0.9;
  mestre.connect(compressor);
  // Todas as vozes são agendadas; silenciar é só baixar o volume da voz (vale ao vivo).
  const ganhos = vozes.map((_, i) => {
    const g = ctx.createGain();
    g.gain.value = volumes[i] ?? 1;
    g.connect(mestre);
    return g;
  });
  return { mestre, ganhos };
}

/**
 * As vozes que podem carregar instrumento gravado: todas sem `limite`; com ele (níveis abaixo do Alto), só as `limite` primeiras que pedem um E SÃO AUDÍVEIS (as outras tocam sintetizadas).
 * `comNotas` tira do páreo a voz vazia, que não ocuparia vaga nenhuma de verdade. `audivel` (volume > 0: a voz muda e o "Só a minha voz" zeram o ganho) não gasta vaga com quem não se ouve.
 * Reativar uma voz no meio do hino a deixa sintetizada até o próximo `tocar`, que refaz a escolha. Sem `limite` (Alto) as mudas também carregam, para reativá-las soar gravado de imediato.
 */
export function vozesComGravado({ instrumentos, quantas, limite, comNotas = () => true, audivel = () => true }: { instrumentos: readonly (string | undefined)[]; quantas: number; limite?: number; comNotas?: (voz: number) => boolean; audivel?: (voz: number) => boolean }): Set<number> {
  const pedem = Array.from({ length: quantas }, (_, i) => i).filter((i) => {
    const id = instrumentos[i];
    return !!id && ehRealista(id) && comNotas(i);
  });
  return new Set(limite === undefined ? pedem : pedem.filter(audivel).slice(0, limite));
}

/** Instrumentos gravados: carrega antes de marcar o início (a primeira vez demora; depois ficam guardados). `null` na voz que toca sintetizada. */
export function carregarGravados(reais: Gravados, ctx: AudioContext, pedido: { vozes: Voz[]; opcoes: Opcoes; ganhos: GainNode[]; limite?: number }): Promise<(InstrumentoGravado | null)[]> {
  const { vozes, opcoes, ganhos } = pedido;
  const permitidas = vozesComGravado({ instrumentos: opcoes.instrumentos, quantas: vozes.length, limite: pedido.limite, comNotas: (i) => vozes[i]!.notas.length > 0, audivel: (i) => (opcoes.volumes[i] ?? 1) > 0 });
  return Promise.all(
    vozes.map((_, i) => {
      const instrumento = opcoes.instrumentos[i];
      if (!instrumento || !ehRealista(instrumento) || !permitidas.has(i)) return null;
      // Só as notas que a voz toca neste hino (com a transposição); sem nenhuma (voz vazia), não há o que carregar.
      const notas = notasDistintas(vozes[i]!.notas.map((n) => n[2] + opcoes.transposicao));
      if (notas.length === 0) return null;
      // Se o som gravado não carregar (pacote removido, sem arquivo), a voz toca na síntese padrão.
      return reais.carregar({ ctx, id: instrumento, voz: i, destino: ganhos[i]!, notas }).catch(() => null);
    }),
  );
}

/** O sintetizado que toca o instrumento pedido: ele mesmo; se é um gravado (que falhou ao carregar), o equivalente dele; sem par, o padrão. */
export function sinteticoParaTocar(pedido: string | undefined): SinteticoId {
  if (pedido && pedido in INSTRUMENTOS) return pedido as SinteticoId;
  if (pedido && ehRealista(pedido)) return sinteticoEquivalente(pedido) ?? PADRAO;
  return PADRAO;
}

/** I-68: agenda os cliques da voz `clique` (o 1º tempo do compasso forte, os outros fracos), no mesmo relógio das notas, e os registra em `fontes` para Parar os calar. Devolve o fim do último, em segundos desde o início. */
function agendarCliques(cena: Cena, { voz, destino, fontes }: { voz: Voz; destino: AudioNode; fontes: AudioScheduledSourceNode[] }): number {
  let fim = 0;
  for (const [ini, , forte] of notasAPartirDe(voz.notas, cena.aPartirDe)) {
    const tempo = cena.inicio + ini * cena.seg;
    fontes.push(soarClique({ ctx: cena.ctx, c: { tempo, indice: forte ? 0 : 1, n: 1 }, compasso: 4, destino }).osc);
    fim = Math.max(fim, tempo - cena.inicio);
  }
  return fim;
}

/** Onde `agendarVozes` registra, voz a voz, o que for preciso para parar depois. */
export type Registro = { fontes: AudioScheduledSourceNode[]; reaisAtivos: InstrumentoGravado[] };

/**
 * Agenda cada voz (no instrumento gravado, se carregou; senão na síntese) e devolve o fim (s) da mais longa. Cada voz é registrada em `registro` logo depois de agendada:
 * se a voz seguinte lançar, as anteriores já estão registradas e `calarFontes` ainda as para.
 */
export function agendarVozes(pedido: { cena: Cena; vozes: Voz[]; reais: (InstrumentoGravado | null)[]; ganhos: GainNode[]; registro: Registro }): number {
  const { cena, vozes, reais, ganhos, registro } = pedido;
  let fim = 0;
  vozes.forEach((voz, i) => {
    if (voz.clique) {
      fim = Math.max(fim, agendarCliques(cena, { voz, destino: ganhos[i]!, fontes: registro.fontes }));
      return;
    }
    const real = reais[i];
    if (real) {
      fim = Math.max(fim, agendarGravada(cena, { voz, real }));
      registro.reaisAtivos.push(real);
    } else {
      const sintetizada = agendarSintetizada(cena, { voz, id: sinteticoParaTocar(cena.opcoes.instrumentos[i]), destino: ganhos[i]! });
      registro.fontes.push(...sintetizada.fontes);
      fim = Math.max(fim, sintetizada.fim);
    }
  });
  return fim;
}

/** Executa `fn` ignorando o erro (o que se quer parar já estava parado, ou não existe). */
function tentar(fn: () => void): void {
  try {
    fn();
  } catch {
    /* já parado, ou sem agendador */
  }
}

/** Para as fontes sintetizadas e esvazia a fila dos gravados. */
export function calarFontes(fontes: AudioScheduledSourceNode[], reaisAtivos: InstrumentoGravado[]): void {
  for (const o of fontes) tentar(() => o.stop());
  for (const inst of reaisAtivos) {
    // `stop()` só cala as notas que já estão soando. As notas futuras ficam na fila do agendador do smplr e
    // seguiriam disparando no andamento antigo por cima do novo: é preciso esvaziar a fila também.
    tentar(() => inst.scheduler.stop());
    tentar(() => inst.stop());
  }
}
