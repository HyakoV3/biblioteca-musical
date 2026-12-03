// O executor do diagnóstico de som (Ajustes): toca os tons, escuta o microfone e entrega a `EntradaDoRelatorio`. A matemática (Goertzel, piso, veredito) está em `diagnosticoSom.ts` e o formato do
// arquivo em `diagnosticoRelatorio.ts`; aqui só se orquestra o áudio, com as dependências do navegador INJETADAS (`Deps`) para testar com um relógio, um contexto e um microfone falsos.
//
// Ordem (e por quê): 1) contexto pelo MESMO `criarContexto()` do hino (o modo de buffer da rota pode ser justamente o que falha), com prazo no `resume()` e o relógio conferido contra o real;
// 2) o bipe SEM microfone e a pergunta "ouviu?" (a orelha da pessoa é o sensor mais confiável, e abrir o microfone pode mudar a rota ou o volume do Android); 3) só então o microfone, que
// mede o silêncio e escuta os tons. Nada é gravado: só números saem daqui. Tudo que se abriu é fechado no `finally`.

import { CONTROLE_HZ, TONS_HZ, TRECHO_DO_DIAGNOSTICO, blocosDaNota, frequenciasDoTrecho, juntarNotas, juntarTons, medirNota, medirPiso, medirTom, razaoDoRelogio, silencioDigital, veredito, type Acustico, type BlocoDeMusica, type EstadoDoContexto, type EstadoDoMic, type MedidaDoTom, type MusicaDoDiagnostico, type Ouviu, type Piso } from "./diagnosticoSom";
import type { Nota, Opcoes, Voz } from "./agendamento";
import type { EntradaDoRelatorio, EstadoNativo } from "./diagnosticoRelatorio";

/** Quanto o `resume()` pode demorar (ms) e quanto se observa o relógio do contexto (ms). */
export const PRAZO_RESUME_MS = 1500;
export const OBSERVAR_RELOGIO_MS = 1000; // 1 s: dilui o início instável do relógio (a razão sobe com a janela)
/** Depois do `resume()` o `currentTime` fica em 0 por um tempo (a saída de áudio do aparelho leva uns 100 a 300 ms para ligar): espera-se ele PARTIR antes de medir, senão esse atraso vira "relógio parado". */
export const PARTIDA_DO_RELOGIO_MS = 1500;
const PASSO_DA_PARTIDA_MS = 50;
/** Cada tom: duração (ms), rampa de entrada/saída (ms), amplitude (0,5 = -6 dBFS) e quanto do começo se ignora (ms) enquanto o som ainda sobe. */
export const TOM_MS = 500;
export const RAMPA_MS = 10;
export const AMPLITUDE = 0.5;
export const IGNORAR_INICIO_MS = 150;
/** O silêncio medido antes dos tons (ms) e de quanto em quanto se lê o microfone (ms). */
export const SILENCIO_MS = 1000;
export const LEITURA_MS = 60;
/** Tamanho do bloco lido do microfone (amostras): 4096 = ~85 ms a 48 kHz. */
export const BLOCO = 4096;

/** A música para de andar (o `audivel()` do player parado) por mais que isto (ms): o teste desiste, sem inventar um resultado. */
export const MUSICA_PARADA_MS = 300;
/** Quanto o `audivel()` pode demorar a sair de 0 depois do `tocar` (partida da saída de áudio), em ms. */
export const MUSICA_PARTIDA_MS = 1500;
/** Folga (ms) sobre a duração do trecho antes de desistir por tempo, caso o relógio do player ande mais devagar que o real. */
export const MUSICA_FOLGA_MS = 4000;

export type Passo = "preparando" | "bipe" | "pergunta" | "silencio" | "tons" | "musica" | "repetindo" | "pronto";

/** O que a etapa da música usa do sintetizador: uma instância PRÓPRIA (nunca o player global do hino, para não parar um hino pausado nem ligar a notificação de mídia). */
export type PlayerDoDiagnostico = {
  tocar: (vozes: Voz[], opcoes: Opcoes) => Promise<number>;
  /** O tempo OUVIDO (s), descontada a latência de saída: a mesma régua do karaokê. */
  audivel: () => number;
  parar: () => void;
  /** Para e fecha o contexto de áudio do player. */
  fechar: () => void;
  origens: () => ("sintetizado" | "gravado")[];
};

export type Deps = {
  criarContexto: () => AudioContext;
  /** O contexto SEM opções (o padrão do navegador): se o tom falha no modo escolhido, repete-se com ele para achar a causa. */
  contextoPadrao: () => AudioContext;
  pedirMicrofone: () => Promise<MediaStream>;
  /** Cria o player da etapa da música (no app, `new Sintetizador()`); injetável para testar com um player falso. */
  criarPlayer: () => PlayerDoDiagnostico;
  /** Relógio real em ms (performance.now). */
  agora: () => number;
  esperar: (ms: number) => Promise<void>;
  nativo: () => EstadoNativo | null;
  userAgent: string;
  app: { versao: string; commit: string };
  /** O modo e a rota que o app usa agora (para o relatório e para decidir a repetição). */
  modo: () => string | null;
  rota: () => string | null;
  /** O `AudioContext` precisa ser criado depois de um gesto da pessoa: quem chama garante (o botão "Rodar teste"). */
};

export type Controle = {
  aoPasso: (p: Passo) => void;
  /** Mostra "Ouviu o bipe?" e espera a resposta. `null` = a pessoa cancelou. */
  perguntarOuviu: () => Promise<Ouviu>;
  /** Verdadeiro se a pessoa cancelou ou o app foi para o fundo: o teste para na próxima checagem. */
  cancelado: () => boolean;
};

class Cancelado extends Error {}
const checar = (c: Controle) => {
  if (c.cancelado()) throw new Cancelado();
};

/** Por que o microfone não abriu, numa palavra curta (sem texto livre do navegador). */
export function permissaoDoErro(e: unknown): string {
  const nome = e && typeof e === "object" && "name" in e ? String((e as { name: unknown }).name) : "";
  if (nome === "NotAllowedError" || nome === "SecurityError" || nome === "PermissionDeniedError") return "negada";
  if (nome === "NotFoundError" || nome === "DevicesNotFoundError" || nome === "OverconstrainedError") return "sem-microfone";
  if (nome === "NotSupportedError" || nome === "TypeError") return "indisponivel";
  return "falhou";
}

type Peca = { fechar: () => void };

/** Retoma o contexto com prazo e devolve o estado em que ficou. */
async function subir(ctx: AudioContext): Promise<EstadoDoContexto> {
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([ctx.resume().catch(() => {}), new Promise((r) => (temporizador = setTimeout(r, PRAZO_RESUME_MS)))]);
  } finally {
    clearTimeout(temporizador);
  }
  const s = ctx.state as string;
  return s === "running" || s === "suspended" || s === "interrupted" || s === "closed" ? s : "desconhecido";
}

/**
 * O relógio do contexto contra o real, durante `OBSERVAR_RELOGIO_MS`, MEDIDO DEPOIS de ele partir (ver `PARTIDA_DO_RELOGIO_MS`). Se nunca parte, a razão é 0 e vale "relógio parado".
 * Medir desde o `resume()` dava ~0,6 num celular com som normal (um atraso de partida de ~200 ms numa janela de 500 ms).
 */
async function relogio(ctx: AudioContext, d: Deps, c: Controle) {
  // O prazo conta em tempo REAL (`d.agora()`), não em soma de passos (cada espera dura um pouco mais que o pedido), e o cancelamento é visto a cada passo.
  const inicio = d.agora();
  while (!(ctx.currentTime > 0) && d.agora() - inicio < PARTIDA_DO_RELOGIO_MS) {
    checar(c);
    await d.esperar(PASSO_DA_PARTIDA_MS);
  }
  checar(c);
  const c0 = ctx.currentTime;
  const r0 = d.agora();
  await d.esperar(OBSERVAR_RELOGIO_MS);
  return razaoDoRelogio(ctx.currentTime - c0, (d.agora() - r0) / 1000);
}

/** A cadeia de saída do app: oscilador → envelope → mestre → compressor (como no hino) → analisador → destino. Devolve o que se precisa para tocar tons e ler o pico no fim do grafo. */
function montarSaida(ctx: AudioContext) {
  const mestre = ctx.createGain();
  const comp = ctx.createDynamicsCompressor();
  const analisador = ctx.createAnalyser();
  analisador.fftSize = 2048;
  mestre.connect(comp);
  comp.connect(analisador);
  analisador.connect(ctx.destination);
  const buf = new Float32Array(analisador.fftSize);
  return {
    /** Agenda um tom que começa em `inicio` (s do relógio do contexto) e dura `TOM_MS`. */
    tom(hz: number, inicio: number) {
      const osc = ctx.createOscillator();
      osc.frequency.value = hz;
      const g = ctx.createGain();
      const fim = inicio + TOM_MS / 1000;
      const r = RAMPA_MS / 1000;
      g.gain.setValueAtTime(0, inicio);
      g.gain.linearRampToValueAtTime(AMPLITUDE, inicio + r);
      g.gain.setValueAtTime(AMPLITUDE, fim - r);
      g.gain.linearRampToValueAtTime(0, fim);
      osc.connect(g);
      g.connect(mestre);
      osc.start(inicio);
      osc.stop(fim + 0.02);
    },
    /** O pico (dBFS) agora no fim do grafo de áudio do app. */
    pico(): number {
      analisador.getFloatTimeDomainData(buf);
      let p = 0;
      for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i]!));
      return p > 1e-9 ? 20 * Math.log10(p) : -240;
    },
  };
}

/** O que a fase com o microfone devolve. */
type Fase = { piso: Piso; tons: MedidaDoTom[]; controle: MedidaDoTom; acustico: Acustico; picoDoApp: number; silencio: ReturnType<typeof silencioDigital> };

/** Mede o silêncio e escuta os tons, num contexto que já roda, com o microfone `stream`. */
async function fase(ctx: AudioContext, stream: MediaStream, d: Deps, c: Controle, aoPasso: (p: Passo) => void, freqsExtras: readonly number[] = []): Promise<Fase> {
  const saida = montarSaida(ctx);
  const fonte = ctx.createMediaStreamSource(stream);
  const mic = ctx.createAnalyser();
  mic.fftSize = BLOCO;
  fonte.connect(mic); // não vai para o destino: o microfone nunca toca nos alto-falantes
  const taxa = ctx.sampleRate;
  const ler = () => {
    const b = new Float32Array(BLOCO);
    mic.getFloatTimeDomainData(b);
    return b;
  };

  aoPasso("silencio");
  const silencio: Float32Array[] = [];
  for (let t = 0; t < SILENCIO_MS; t += LEITURA_MS) {
    checar(c);
    await d.esperar(LEITURA_MS);
    silencio.push(ler());
  }
  // As frequências da música entram no piso AGORA: `medirTom` e `medirNota` dão "nao" para frequência sem piso medido.
  const piso = medirPiso(silencio, taxa, [...TONS_HZ, CONTROLE_HZ, ...freqsExtras]);
  const todoOSilencio = new Float32Array(silencio.length * BLOCO);
  silencio.forEach((b, i) => todoOSilencio.set(b, i * BLOCO));

  aoPasso("tons");
  const medidas: MedidaDoTom[] = [];
  const quadrosDeControle: Float32Array[] = [];
  let picoDoApp = -240;
  for (const hz of TONS_HZ) {
    checar(c);
    const inicio = ctx.currentTime + 0.05;
    saida.tom(hz, inicio);
    const latencia = Number.isFinite(ctx.outputLatency) ? ctx.outputLatency * 1000 : 0;
    await d.esperar(50 + IGNORAR_INICIO_MS + latencia);
    const quadros: Float32Array[] = [];
    for (let t = IGNORAR_INICIO_MS; t < TOM_MS; t += LEITURA_MS) {
      checar(c);
      picoDoApp = Math.max(picoDoApp, saida.pico());
      await d.esperar(LEITURA_MS);
      quadros.push(ler());
    }
    medidas.push(medirTom(quadros, taxa, hz, piso));
    quadrosDeControle.push(...quadros);
    await d.esperar(80); // um respiro entre os tons
  }
  const controle = medirTom(quadrosDeControle, taxa, CONTROLE_HZ, piso);
  return { piso, tons: medidas, controle, acustico: juntarTons(medidas, piso, controle), picoDoApp, silencio: silencioDigital(todoOSilencio) };
}

/**
 * A segunda etapa: toca um trecho do soprano (síntese, instância própria do sintetizador) e mede o microfone em blocos alinhados pelo `audivel()` do player. `player.fechar` é registrado em
 * `abertos` ANTES do `await tocar`, para o cancelamento (e o `finally`) o fecharem mesmo no meio. Só o cancelamento lança; o resto vira um resultado.
 */
async function musica(ctx: AudioContext, stream: MediaStream, piso: Piso, d: Deps, c: Controle, abertos: Peca[]): Promise<MusicaDoDiagnostico> {
  const trecho = TRECHO_DO_DIAGNOSTICO;
  const base = { instrumento: trecho.instrumento, transposicao: trecho.transposicao, andamento: trecho.andamento };
  c.aoPasso("musica");
  const player = d.criarPlayer();
  abertos.push({ fechar: () => player.fechar() });
  const fonte = ctx.createMediaStreamSource(stream);
  const mic = ctx.createAnalyser();
  mic.fftSize = BLOCO;
  fonte.connect(mic);
  const taxa = ctx.sampleRate;
  const seg = 60 / trecho.andamento;
  const fim = Math.max(...trecho.notas.map(([ini, dur]) => (ini + dur) * seg));
  const vozes: Voz[] = [{ nome: "Soprano", notas: trecho.notas.map(([ini, dur, midi]): Nota => [ini, dur, midi]) }];
  const opcoes: Opcoes = { andamento: trecho.andamento, transposicao: trecho.transposicao, instrumentos: [trecho.instrumento], volumes: [1] };
  try {
    await player.tocar(vozes, opcoes);
  } catch (e) {
    checar(c); // um cancelamento no meio (app em segundo plano) não vira "erro" da síntese
    console.warn("diagnóstico de som: o player da música não tocou", e);
    return { resultado: "erro", erro: "contexto", ...base };
  }
  checar(c);

  const blocos: BlocoDeMusica[] = [];
  const t0 = d.agora();
  let desde = t0; // quando o `audivel()` andou pela última vez
  let anterior = 0;
  for (;;) {
    checar(c);
    await d.esperar(LEITURA_MS);
    const b = new Float32Array(BLOCO);
    mic.getFloatTimeDomainData(b);
    const aud = player.audivel();
    const agora = d.agora();
    if (aud > 0) {
      if (aud > anterior + 1e-3) {
        anterior = aud;
        desde = agora;
        // a janela do bloco é a REAL: as BLOCO amostras mais recentes, que terminam agora (`aud`). Só entra se o relógio andou: senão o bloco levaria o rótulo de tempo do anterior.
        blocos.push({ amostras: b, ini: aud - BLOCO / taxa, fim: aud });
      } else {
        if (anterior === 0) desde = agora; // a primeira leitura audível pode ser ~0: a contagem da parada começa aqui, não em t0
        if (aud < fim && agora - desde > MUSICA_PARADA_MS) {
          player.parar();
          return { resultado: "inconclusivo", erro: "interrompido", origem: origemDe(player), ...base };
        }
      }
      if (aud >= fim) break;
    } else if (agora - t0 > MUSICA_PARTIDA_MS) {
      player.parar();
      return { resultado: "inconclusivo", erro: "interrompido", origem: origemDe(player), ...base };
    }
    if (agora - t0 > fim * 1000 + MUSICA_FOLGA_MS) {
      player.parar();
      return { resultado: "inconclusivo", erro: "interrompido", origem: origemDe(player), ...base };
    }
  }
  player.parar();
  checar(c); // cancelar durante a última leitura não deixa salvar um veredito da síntese
  // O microfone pode ter morrido (outro app o tomou) ou mutado depois dos bipes: sem entrada não se culpa a síntese do app.
  const faixa = stream.getAudioTracks()[0];
  const todo = new Float32Array(blocos.length * BLOCO);
  blocos.forEach((x, i) => todo.set(x.amostras as ArrayLike<number>, i * BLOCO));
  if (faixa?.muted === true || faixa?.readyState === "ended" || silencioDigital(todo) !== "nao") return { resultado: "inconclusivo", erro: "interrompido", origem: origemDe(player), ...base };
  const medidas = trecho.notas.map(([ini, dur, midi]) => medirNota(blocosDaNota(blocos, ini * seg, (ini + dur) * seg), taxa, midi, trecho.transposicao, piso));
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

const origemDe = (p: PlayerDoDiagnostico): "sintetizado" | "gravado" => (p.origens().includes("gravado") ? "gravado" : "sintetizado");

/**
 * Roda o teste inteiro. Devolve a entrada do relatório, ou `null` se foi cancelado. Nunca lança por causa do áudio: o que falha vira um código no veredito. Tudo que abriu (contextos, faixas
 * do microfone) é fechado no `finally`.
 */
export async function rodarDiagnostico(d: Deps, c: Controle): Promise<EntradaDoRelatorio | null> {
  const abertos: Peca[] = [];
  const fechar = () => {
    for (const p of abertos.splice(0)) {
      try {
        p.fechar();
      } catch {
        /* já fechado */
      }
    }
  };
  const entrada: EntradaDoRelatorio = {
    quando: new Date().toISOString(),
    app: d.app,
    userAgent: d.userAgent,
    contexto: { modo: d.modo(), rota: d.rota(), estado: "desconhecido", sampleRate: null, baseLatencyMs: null, outputLatencyMs: null, razaoRelogio: null, picoDoAppDb: null },
    ouviu: null,
    mic: { estado: "pulado", permissao: null, muted: null, readyState: null, echoCancellation: null, noiseSuppression: null, autoGainControl: null, sampleRate: null, pisoRmsDb: null },
    tons: [],
    acustico: "pulado",
    musica: { resultado: "pulado", motivo: "tons" },
    veredito: "inconclusivo",
    nativo: d.nativo(),
  };
  let relogioOk: boolean | null = null;
  let picoDoApp: number | null = null;
  let mic: EstadoDoMic = "pulado";
  let eco: boolean | null = null;

  try {
    c.aoPasso("preparando");
    checar(c);
    const ctx = d.criarContexto();
    abertos.push({ fechar: () => void ctx.close().catch(() => {}) });
    const estado = await subir(ctx);
    entrada.contexto.estado = estado;
    entrada.contexto.sampleRate = ctx.sampleRate;
    entrada.contexto.baseLatencyMs = Number.isFinite(ctx.baseLatency) ? ctx.baseLatency * 1000 : null;
    entrada.contexto.outputLatencyMs = Number.isFinite(ctx.outputLatency) ? ctx.outputLatency * 1000 : null;
    if (estado === "running") {
      const r = await relogio(ctx, d, c);
      entrada.contexto.razaoRelogio = r.razao;
      relogioOk = r.ok;
    }
    checar(c);

    // Só segue se o app consegue gerar som: sem contexto rodando ou com o relógio parado, o veredito já está dado.
    if (estado === "running" && relogioOk) {
      // 1) o bipe, SEM microfone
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
      picoDoApp = pico;
      entrada.contexto.picoDoAppDb = pico;
      c.aoPasso("pergunta");
      entrada.ouviu = await c.perguntarOuviu();
      checar(c);

      // 2) o microfone, só se a saída é a caixinha (com fone o som não volta para o microfone)
      const saidas = entrada.nativo?.saidas ?? [];
      const naCaixinha = (d.rota() ?? "alto-falante") === "alto-falante" && !saidas.some((s) => s !== "alto-falante");
      if (naCaixinha) {
        let stream: MediaStream | null = null;
        try {
          stream = await d.pedirMicrofone();
          // Registra as faixas NA HORA, antes de qualquer `checar`: o diálogo de permissão pode ficar aberto por muito tempo e, se a pessoa cancelar nesse intervalo, o `finally` precisa parar o microfone.
          const obtido = stream;
          abertos.push({ fechar: () => obtido.getTracks().forEach((t) => t.stop()) });
          entrada.mic.permissao = "concedida";
        } catch (e) {
          entrada.mic.permissao = permissaoDoErro(e);
          mic = "sem_dados";
        }
        checar(c);
        if (stream) {
          const aberta = stream;
          const faixa = aberta.getAudioTracks()[0];
          const ajustes = (faixa?.getSettings?.() ?? {}) as MediaTrackSettings;
          entrada.mic.muted = typeof faixa?.muted === "boolean" ? faixa.muted : null;
          entrada.mic.readyState = typeof faixa?.readyState === "string" ? faixa.readyState : null;
          const logico = (v: unknown): boolean | null => (typeof v === "boolean" ? v : null); // alguns WebViews devolvem texto ("all", "remote-only"): só booleano de verdade vale
          entrada.mic.echoCancellation = logico(ajustes.echoCancellation);
          entrada.mic.noiseSuppression = logico(ajustes.noiseSuppression);
          entrada.mic.autoGainControl = logico(ajustes.autoGainControl);
          entrada.mic.sampleRate = typeof ajustes.sampleRate === "number" ? ajustes.sampleRate : null;
          eco = entrada.mic.echoCancellation;

          const f = await fase(ctx, aberta, d, c, c.aoPasso, frequenciasDoTrecho());
          // O resultado principal fica registrado ANTES da repetição: se ela falhar, a medição que já deu certo não se perde.
          entrada.tons = f.tons;
          entrada.acustico = f.acustico;
          entrada.mic.pisoRmsDb = f.piso.rmsDb;
          mic = faixa?.muted === true || f.silencio === "digital" ? "mudo" : f.silencio === "quase" ? "quase_mudo" : f.silencio === "vazio" ? "sem_dados" : "ok";
          // Se o tom não voltou no modo escolhido, repete uma vez com o contexto padrão: se com ele funciona, achamos a causa (o modo de buffer da rota). A repetição é só um extra: um erro nela
          // (ex.: `new AudioContext()` recusado) não derruba o resultado; só o cancelamento sobe.
          let repeticao: Acustico | null = null;
          if (f.acustico === "nao" && (d.modo() ?? "automatico") !== "automatico") {
            try {
              c.aoPasso("repetindo");
              const padrao = d.contextoPadrao();
              abertos.push({ fechar: () => void padrao.close().catch(() => {}) });
              if ((await subir(padrao)) === "running") repeticao = (await fase(padrao, aberta, d, c, () => {})).acustico;
            } catch (e) {
              if (e instanceof Cancelado) throw e;
              console.warn("diagnóstico de som: a repetição com o contexto padrão falhou", e);
            }
          }
          entrada.contexto.repeticaoPadrao = repeticao;
          // A segunda etapa só roda com os tons detectados (então não há repetição pendente): ela prova que a SÍNTESE do app chega, não só o bipe.
          if (f.acustico === "detectado") {
            try {
              entrada.musica = await musica(ctx, aberta, f.piso, d, c, abertos);
            } catch (e) {
              if (e instanceof Cancelado) throw e;
              console.warn("diagnóstico de som: a etapa da música falhou", e);
              entrada.musica = { resultado: "inconclusivo" };
            }
          }
        }
      } else {
        entrada.acustico = "pulado";
        entrada.musica = { resultado: "pulado", motivo: "fone" };
      }
    }
    entrada.mic.estado = mic;
    entrada.veredito = veredito({ estado: entrada.contexto.estado, relogioOk, picoDoApp, ouviu: entrada.ouviu, acustico: entrada.acustico, mic, ecoAplicado: eco, musica: entrada.musica?.resultado ?? null });
    c.aoPasso("pronto");
    return entrada;
  } catch (e) {
    if (e instanceof Cancelado) return null;
    // O áudio falhou de um jeito que não previmos: o relatório sai com o que há (estado desconhecido), em vez de a tela travar sem resposta.
    console.warn("diagnóstico de som: o teste falhou", e);
    entrada.mic.estado = mic;
    entrada.veredito = veredito({ estado: entrada.contexto.estado, relogioOk, picoDoApp, ouviu: entrada.ouviu, acustico: entrada.acustico, mic, ecoAplicado: eco, musica: entrada.musica?.resultado ?? null });
    return entrada;
  } finally {
    fechar();
  }
}
