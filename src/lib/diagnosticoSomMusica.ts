// A segunda etapa do diagnóstico: toca um trecho do soprano (síntese, instância própria do sintetizador) e mede o microfone em blocos alinhados pelo `audivel()` do player.

import type { Nota, Opcoes, Voz } from "./agendamento";
import { silencioDigital, type Piso } from "./diagnosticoSom";
import { TRECHO_DO_DIAGNOSTICO, blocosDaNota, juntarNotas, medirNota, type BlocoDeMusica, type MusicaDoDiagnostico } from "./diagnosticoSomNotas";
import { amostrarNoMeio } from "./diagnosticoSomMemoria";
import { juntarBlocos, lerDoMicrofone } from "./diagnosticoSomAudio";
import { BLOCO, LEITURA_MS, MUSICA_FOLGA_MS, MUSICA_PARADA_MS, MUSICA_PARTIDA_MS, checar, type Execucao, type PlayerDoDiagnostico } from "./diagnosticoSomTipos";

/** O que a etapa da música usa além da rodada: o contexto que já roda, o microfone aberto e o piso medido nos bipes. */
export type AlvoDaMusica = { ctx: AudioContext; stream: MediaStream; piso: Piso };

const origemDe = (p: PlayerDoDiagnostico): "sintetizado" | "gravado" => (p.origens().includes("gravado") ? "gravado" : "sintetizado");

type Base = Pick<typeof TRECHO_DO_DIAGNOSTICO, "instrumento" | "transposicao" | "andamento">;

/** O que o resultado repete do trecho tocado. */
const BASE_DO_TRECHO: Base = {
  instrumento: TRECHO_DO_DIAGNOSTICO.instrumento,
  transposicao: TRECHO_DO_DIAGNOSTICO.transposicao,
  andamento: TRECHO_DO_DIAGNOSTICO.andamento,
};

/** O resultado "inconclusivo: interrompido" (a música parou, ou o microfone morreu: não se culpa a síntese). */
function interrompida(player: PlayerDoDiagnostico, base: Base): MusicaDoDiagnostico {
  return { resultado: "inconclusivo", erro: "interrompido", origem: origemDe(player), ...base };
}

/** O andamento da escuta: os blocos colhidos, a taxa e a duração do trecho (s), quando começou, quando o `audivel()` andou pela última vez e o último valor dele. */
type Escuta = { blocos: BlocoDeMusica[]; taxa: number; fim: number; t0: number; desde: number; anterior: number; meio: boolean };
type Leitura = { b: Float32Array; aud: number; agora: number };

/** A janela do bloco é a REAL: as BLOCO amostras mais recentes, que terminam agora (`aud`). Só entra se o relógio andou: senão o bloco levaria o rótulo de tempo do anterior. */
const blocoDaLeitura = (e: Escuta, l: Leitura): BlocoDeMusica => ({ amostras: l.b, ini: l.aud - BLOCO / e.taxa, fim: l.aud });

/** Registra uma leitura em que o player já soa. Devolve verdadeiro se a música parou de andar por mais que `MUSICA_PARADA_MS`. */
function registrarAudivel(e: Escuta, l: Leitura): boolean {
  if (l.aud > e.anterior + 1e-3) {
    e.anterior = l.aud;
    e.desde = l.agora;
    e.blocos.push(blocoDaLeitura(e, l));
    return false;
  }
  if (e.anterior === 0) e.desde = l.agora; // a primeira leitura audível pode ser ~0: a contagem da parada começa aqui, não em t0
  return l.aud < e.fim && l.agora - e.desde > MUSICA_PARADA_MS;
}

/** Decide o que fazer depois de uma leitura: seguir, terminar (a música chegou ao fim) ou desistir (parou, não partiu ou estourou o prazo). */
function avaliar(e: Escuta, l: Leitura): "seguir" | "fim" | "desistir" {
  const soa = l.aud > 0;
  if (soa ? registrarAudivel(e, l) : l.agora - e.t0 > MUSICA_PARTIDA_MS) return "desistir";
  if (soa && l.aud >= e.fim) return "fim";
  return l.agora - e.t0 > e.fim * 1000 + MUSICA_FOLGA_MS ? "desistir" : "seguir";
}

/** Quem toca e quem escuta: o player e a leitura do microfone. */
type Fonte = { player: PlayerDoDiagnostico; ler: () => Float32Array };

/** Colhe os blocos do microfone até a música acabar (`janela`: taxa real e duração do trecho em s). Devolve `null` se foi preciso desistir. */
async function colherBlocos(x: Execucao, fonte: Fonte, janela: { taxa: number; fim: number }): Promise<BlocoDeMusica[] | null> {
  const t0 = x.d.agora();
  const e: Escuta = { blocos: [], ...janela, t0, desde: t0, anterior: 0, meio: false };
  for (;;) {
    checar(x.c);
    await x.d.esperar(LEITURA_MS);
    const b = fonte.ler();
    const aud = fonte.player.audivel();
    const rumo = avaliar(e, { b, aud, agora: x.d.agora() });
    amostrarNoMeio(x, e);
    if (rumo === "desistir") return null;
    if (rumo === "fim") return e.blocos;
  }
}

/** O microfone pode ter morrido (outro app o tomou) ou mutado depois dos bipes: sem entrada não se culpa a síntese do app. */
function microfoneMorreu(stream: MediaStream, todo: Float32Array): boolean {
  const faixa = stream.getAudioTracks()[0];
  return faixa?.muted === true || faixa?.readyState === "ended" || silencioDigital(todo) !== "nao";
}

/** O trecho no formato do player: uma voz de soprano e as opções fixas do diagnóstico. */
function trechoDoPlayer(): { vozes: Voz[]; opcoes: Opcoes } {
  const trecho = TRECHO_DO_DIAGNOSTICO;
  const vozes: Voz[] = [{ nome: "Soprano", notas: trecho.notas.map(([ini, dur, midi]): Nota => [ini, dur, midi]) }];
  const opcoes: Opcoes = { andamento: trecho.andamento, transposicao: trecho.transposicao, instrumentos: [trecho.instrumento], volumes: [1] };
  return { vozes, opcoes };
}

/** Mede cada nota nos blocos que cabem na janela dela e junta num resultado do trecho. */
function resultadoDoTrecho(blocos: BlocoDeMusica[], player: PlayerDoDiagnostico, janela: { taxa: number; seg: number }, piso: Piso, base: Base): MusicaDoDiagnostico {
  const trecho = TRECHO_DO_DIAGNOSTICO;
  const { taxa, seg } = janela;
  const medidas = trecho.notas.map(([ini, dur, midi]) => medirNota({ blocos: blocosDaNota(blocos, { ini: ini * seg, fim: (ini + dur) * seg }), taxa, midi, transposicao: trecho.transposicao, piso }));
  const j = juntarNotas(medidas, piso);
  return {
    resultado: j.resultado,
    origem: origemDe(player),
    detectadas: j.detectadas,
    validas: j.validas,
    notas: medidas.map(({ midi, nivelDb, snrDb, resultado }) => ({ midi, nivelDb, snrDb, resultado })),
    ...base,
  };
}

const erroDoPlayer = (): MusicaDoDiagnostico => ({ resultado: "erro", erro: "contexto", ...BASE_DO_TRECHO });

/** Toca o trecho no player. Devolve o resultado de erro se ele não tocou (só o cancelamento lança) ou `null` se tocou. */
async function tocarOTrecho(x: Execucao, player: PlayerDoDiagnostico): Promise<MusicaDoDiagnostico | null> {
  const { vozes, opcoes } = trechoDoPlayer();
  try {
    await player.tocar(vozes, opcoes);
  } catch (e) {
    checar(x.c); // um cancelamento no meio (app em segundo plano) não vira "erro" da síntese
    console.warn("diagnóstico de som: o player da música não tocou", e);
    return erroDoPlayer();
  }
  checar(x.c);
  return null;
}

/**
 * A segunda etapa: toca um trecho do soprano (síntese, instância própria do sintetizador) e mede o microfone em blocos alinhados pelo `audivel()` do player. `player.fechar` é registrado em
 * `abertos` ANTES do `await tocar`, para o cancelamento (e o `finally`) o fecharem mesmo no meio. Só o cancelamento lança; o resto vira um resultado.
 */
export async function musica(x: Execucao, alvo: AlvoDaMusica): Promise<MusicaDoDiagnostico> {
  const { ctx, stream, piso } = alvo;
  x.c.aoPasso("musica");
  const player = x.d.criarPlayer();
  x.abertos.push({ fechar: () => player.fechar() });
  const ler = lerDoMicrofone(ctx, stream);
  const taxa = ctx.sampleRate;
  const seg = 60 / TRECHO_DO_DIAGNOSTICO.andamento;
  const fim = Math.max(...TRECHO_DO_DIAGNOSTICO.notas.map(([ini, dur]) => (ini + dur) * seg));
  const falha = await tocarOTrecho(x, player);
  if (falha) return falha;

  const blocos = await colherBlocos(x, { player, ler }, { taxa, fim });
  player.parar();
  if (blocos === null) return interrompida(player, BASE_DO_TRECHO);
  checar(x.c); // cancelar durante a última leitura não deixa salvar um veredito da síntese
  if (microfoneMorreu(stream, juntarBlocos(blocos.map((b) => b.amostras)))) return interrompida(player, BASE_DO_TRECHO);
  return resultadoDoTrecho(blocos, player, { taxa, seg }, piso, BASE_DO_TRECHO);
}
