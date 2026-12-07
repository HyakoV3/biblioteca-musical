// A saída de áudio: de onde o som sai (alto-falante, fone com fio, USB ou Bluetooth) e como o app cria o AudioContext para ela.
//
// Todo celular tem um conversor de áudio; sem a entrada de fone de 3,5 mm, o som sai DIGITAL pela USB-C e o conversor fica no cabo. Cada rota tem o
// seu buffer, e o que estala numa não estala na outra (um buffer maior estalou MAIS no fone USB do autor, então não há regra segura): por isso a escolha
// é da pessoa, GUARDADA POR ROTA, e as medidas do contexto aparecem em Ajustes para comparar com números.
//
// Modos: "automatico" (o padrão do navegador, igual ao que o app sempre fez), "estavel" (`latencyHint: "playback"`, buffer alto), "medio"
// (`latencyHint: "balanced"`, buffer médio) e "atraso" (`latencyHint: "interactive"`, buffer baixo). Os nomes guardados (`estavel`, `atraso`) são os de antes, para não perder a escolha de quem já tinha uma. O navegador pode tratar o `latencyHint` como um simples pedido; as medidas mostram o que valeu.
import { TAXA_LEVE } from "./modoLeve";
import { lerModo, type Modo, type Rota, rotaValida } from "./saidaAudioModos";
import { rotaDeSaida as rotaDoAndroid } from "./servico";

export * from "./saidaAudioModos";

/** O que o modo pede ao `AudioContext`. O automático não pede nada: é o comportamento de sempre. */
export function opcoesDoModo(modo: Modo): AudioContextOptions {
  return modo === "estavel" ? { latencyHint: "playback" } : modo === "medio" ? { latencyHint: "balanced" } : modo === "atraso" ? { latencyHint: "interactive" } : {};
}

/** As opções do contexto do modo leve (LEVE-08): 24 kHz, e buffer alto no automático (uma escolha explícita da pessoa para a rota continua valendo). Fora do modo leve, só as do modo. */
export function opcoesDoContexto({ modo, leve }: { modo: Modo; leve: boolean }): AudioContextOptions {
  if (!leve) return opcoesDoModo(modo);
  return { ...(modo === "automatico" ? { latencyHint: "playback" as const } : opcoesDoModo(modo)), sampleRate: TAXA_LEVE };
}

/** A rota de saída agora. Fora do Android (ou sem a ponte), o alto-falante. */
export function rotaAtual(): Rota {
  const r = rotaDoAndroid();
  return rotaValida(r) ? r : "alto-falante";
}

/** O que o último contexto criado mediu. `saida` é `null` nos aparelhos que não informam `outputLatency`. */
export type Medida = { rota: Rota; modo: Modo; taxa: number; base: number | null; saida: number | null };
let ultima: Medida | null = null;
const ouvintes = new Set<() => void>();
export const ultimaMedida = (): Medida | null => ultima;
/** Avisa quando um contexto novo é criado (Ajustes mostra as medidas). Devolve o cancelamento. */
export function aoMedir(fn: () => void): () => void {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

const ms = (s: unknown): number | null => (typeof s === "number" && Number.isFinite(s) && s > 0 ? Math.round(s * 1000) : null);

/** A chave do que vale agora (rota e modo): quem guarda um contexto o refaz quando ela muda. */
export const chaveAtual = (): string => {
  const r = rotaAtual();
  return `${r}:${lerModo(r)}`;
};

/** Tenta criar o contexto com estas opções; `null` se o navegador as recusar. */
function tentar(opcoes: AudioContextOptions): AudioContext | null {
  try {
    return new AudioContext(opcoes);
  } catch (e) {
    console.warn("saidaAudio: o navegador recusou as opções do áudio", opcoes, e);
    return null;
  }
}

/** O `AudioContext` do modo; se o navegador recusar a opção (um valor que não conhece), tenta de novo sem a taxa do modo leve (mantém o modo de saída da pessoa) e só então cai no contexto padrão. */
function contextoDoModo({ modo, leve }: { modo: Modo; leve: boolean }): AudioContext {
  return tentar(opcoesDoContexto({ modo, leve })) ?? (leve ? tentar(opcoesDoModo(modo)) : null) ?? new AudioContext();
}

/** Chama um ouvinte das medidas; o erro dele fica de fora, para o contexto criado ser devolvido e o som tocar. */
function avisarOuvinte(fn: () => void): void {
  try {
    fn();
  } catch (e) {
    console.warn("saidaAudio: um ouvinte das medidas falhou", e);
  }
}

/**
 * Cria o AudioContext para a rota e o modo de agora e guarda as medidas dele. Um navegador que recuse a opção (um valor que não conhece) cai no
 * contexto padrão: o som nunca deixa de tocar por causa disto. `leve` (o modo leve, só o hino pede) usa 24 kHz.
 */
export function criarContexto({ leve = false }: { leve?: boolean } = {}): AudioContext {
  const rota = rotaAtual();
  const modo = lerModo(rota);
  const ctx = contextoDoModo({ modo, leve });
  ultima = { rota, modo, taxa: ctx.sampleRate, base: ms(ctx.baseLatency), saida: ms(ctx.outputLatency) };
  ouvintes.forEach(avisarOuvinte); // quem escuta é só a tela de Ajustes
  return ctx;
}

/** Uma onda periódica só de harmônicos (sem parte imaginária), no contexto dado. */
export const criarOnda = (ctx: BaseAudioContext, harmonicos: number[]): PeriodicWave => ctx.createPeriodicWave(new Float32Array(harmonicos.length), Float32Array.from(harmonicos));
