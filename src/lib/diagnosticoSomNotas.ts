import { FRACAO_DE_QUADROS, MARGEM_VIZINHANCA_DB, NIVEL_MINIMO_DBFS, PISO_ALTO_DBFS, SNR_DETECTADO_DB, SNR_FRACO_DB, goertzelDbfs, mediaDb, percentil, type Piso } from "./diagnosticoSom";

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Segunda etapa: um trecho de música do app (síntese) tocado pelo player e captado pelo microfone. Mede-se em até 3 harmônicos por nota, com vizinhança relativa, e se confere um controle no trítono.

/** O trecho tocado: as 8 primeiras notas do soprano da Ode à Alegria (hino 5 do pacote de exemplo, domínio público). Constante AQUI (o exemplo some quando o hinário completo está instalado); um teste a confere contra `src-tauri/exemplo/hinario.json`. */
export const TRECHO_DO_DIAGNOSTICO = {
  numero: 5,
  /** As notas no formato do pacote: [início em batidas, duração em batidas, MIDI]. */
  notas: [[0, 1, 71], [1, 1, 71], [2, 1, 72], [3, 1, 74], [4, 1, 74], [5, 1, 72], [6, 1, 71], [7, 1, 69]] as readonly (readonly [number, number, number])[],
  /** O instrumento sintetizado e fixo (sem vibrato, fundamental forte, sem carregar amostras com o microfone aberto). */
  instrumento: "orgao_principal",
  /** Uma oitava acima (880 a 1175 Hz): a faixa em que a caixinha do celular rende, a mesma dos bipes. */
  transposicao: 12,
  andamento: 80,
} as const;

/** Quantos harmônicos (k·f0, k = 1 a este valor) se medem por nota, e a faixa de frequências em que valem (Hz). */
export const HARMONICOS_MAXIMO = 3;
export const HARMONICO_MIN_HZ = 500;
export const HARMONICO_MAX_HZ = 4000;
/** A vizinhança é relativa à frequência: ±½ semitom (fator 2^(±1/24)), porque os 60 Hz fixos dos bipes engoliriam a vizinhança de uma nota. */
export const FATOR_VIZINHANCA = 2 ** (1 / 24);
/** Cada bloco só vale para a nota se couber inteiro entre `INICIO_DA_NOTA_S` depois do começo (ataque e eco da anterior) e `FIM_DA_NOTA_S` antes do fim (a solta do órgão). */
export const INICIO_DA_NOTA_S = 0.15;
export const FIM_DA_NOTA_S = 0.08;
/** Com menos blocos válidos a nota fica `sem_janela` e sai do denominador. */
export const BLOCOS_MINIMOS_POR_NOTA = 2;
/** Fração das notas com janela que precisa ser detectada para o trecho valer (`⌈0,75·y⌉`: 6 de 8) e quantas notas com janela são o mínimo. */
export const FRACAO_DE_NOTAS = 0.75;
export const NOTAS_MINIMAS = 5;
/** O controle (trítono) voltou em tantas notas ou mais: o que o microfone ouviu foi ruído, não música. */
export const CONTROLES_MAXIMOS = 2;
/** O intervalo do controle: um trítono (6 semitons) acima da fundamental. */
export const SEMITONS_DO_CONTROLE = 6;

export type ResultadoDaNota = "detectada" | "fraca" | "nao" | "sem_janela";
export type ResultadoDaMusica = "detectada" | "parcial" | "nao" | "inconclusivo" | "pulado" | "erro";
/** `controle` é interno (não vai ao relatório): o trítono dessa nota também "voltou". */
export type MedidaDaNota = { midi: number; nivelDb: number | null; snrDb: number | null; resultado: ResultadoDaNota; controle: boolean };
/** Um bloco lido do microfone com o instante AUDÍVEL do player (s) em que a janela começa e termina. */
export type BlocoDeMusica = { amostras: ArrayLike<number>; ini: number; fim: number };
/** O trecho no formato do player. */
export type TrechoDoDiagnostico = Pick<typeof TRECHO_DO_DIAGNOSTICO, "notas" | "transposicao" | "andamento">;

/** A frequência (Hz) de uma nota MIDI com a transposição. */
export const frequenciaDaNota = (midi: number, transposicao: number): number => 440 * 2 ** ((midi + transposicao - 69) / 12);

/** Os harmônicos medidos de uma fundamental: k·f0, k = 1 a `HARMONICOS_MAXIMO`, dentro de `HARMONICO_MIN_HZ`..`HARMONICO_MAX_HZ`. */
export function harmonicosDe(f0: number): number[] {
  const lista: number[] = [];
  for (let k = 1; k <= HARMONICOS_MAXIMO; k++) {
    const f = k * f0;
    if (f >= HARMONICO_MIN_HZ && f <= HARMONICO_MAX_HZ) lista.push(f);
  }
  return lista;
}

/** As frequências a medir de cada nota: os harmônicos da nota e os do controle (trítono). */
export function frequenciasDaNota(midi: number, transposicao: number): { nota: number[]; controle: number[] } {
  const f0 = frequenciaDaNota(midi, transposicao);
  return { nota: harmonicosDe(f0), controle: harmonicosDe(f0 * 2 ** (SEMITONS_DO_CONTROLE / 12)) };
}

/** Todas as frequências do trecho (sem repetir, em ordem): vão ao `medirPiso` ANTES do silêncio, senão toda nota daria "nao" (sem piso medido, nada é detectado). */
export function frequenciasDoTrecho(trecho: TrechoDoDiagnostico = TRECHO_DO_DIAGNOSTICO): number[] {
  const todas = new Set<number>();
  for (const [, , midi] of trecho.notas) {
    const f = frequenciasDaNota(midi, trecho.transposicao);
    for (const x of [...f.nota, ...f.controle]) todas.add(x);
  }
  return [...todas].sort((a, b) => a - b);
}

type StatusDoBloco = "passa" | "fraco" | "nao";
const ordem = (x: StatusDoBloco): number => (x === "passa" ? 2 : x === "fraco" ? 1 : 0);

/** O bloco passa em uma frequência pelas mesmas regras dos bipes, com a vizinhança relativa. Devolve o status e o nível/SNR dessa frequência. */
function blocoNaFrequencia(bloco: { amostras: ArrayLike<number>; taxa: number }, f: number, base: number): { status: StatusDoBloco; nivel: number; snr: number } {
  const { amostras, taxa } = bloco;
  const nivel = goertzelDbfs(amostras, taxa, f);
  const vizinhos = mediaDb(goertzelDbfs(amostras, taxa, f / FATOR_VIZINHANCA), goertzelDbfs(amostras, taxa, f * FATOR_VIZINHANCA));
  const snr = nivel - base;
  if (nivel < NIVEL_MINIMO_DBFS) return { status: "nao", nivel, snr };
  if (snr >= SNR_DETECTADO_DB && nivel - vizinhos >= MARGEM_VIZINHANCA_DB) return { status: "passa", nivel, snr };
  return { status: snr >= SNR_FRACO_DB ? "fraco" : "nao", nivel, snr };
}

/** Mede um conjunto de frequências (os harmônicos de uma nota ou do controle) nos blocos: o bloco vale pelo MELHOR harmônico; a nota, pela fração de blocos que passam. */
function medirHarmonicos(entrada: { blocos: readonly BlocoDeMusica[]; taxa: number; piso: Piso }, freqs: readonly number[]): { resultado: "detectada" | "fraca" | "nao"; nivelDb: number | null; snrDb: number | null } {
  const { blocos, taxa, piso } = entrada;
  const usaveis = freqs.filter((f) => piso.porFreqDb[f] !== undefined);
  // Sem piso medido (nenhum quadro de silêncio, ou frequência não medida) não há contra o que comparar: conservador, "nao".
  if (!usaveis.length || piso.quadros === 0) return { resultado: "nao", nivelDb: null, snrDb: null };
  const niveis: number[] = [];
  const snrs: number[] = [];
  let passam = 0;
  let passamFraco = 0;
  for (const b of blocos) {
    let melhor: { status: StatusDoBloco; nivel: number; snr: number } | null = null;
    for (const f of usaveis) {
      const m = blocoNaFrequencia({ amostras: b.amostras, taxa }, f, piso.porFreqDb[f]!);
      if (!melhor || ordem(m.status) > ordem(melhor.status) || (ordem(m.status) === ordem(melhor.status) && m.snr > melhor.snr)) melhor = m;
    }
    if (!melhor) continue;
    niveis.push(melhor.nivel);
    snrs.push(melhor.snr);
    if (melhor.status === "passa") passam++;
    else if (melhor.status === "fraco") passamFraco++;
  }
  const total = blocos.length;
  const resultado = !total ? "nao" : passam / total >= FRACAO_DE_QUADROS ? "detectada" : (passam + passamFraco) / total >= FRACAO_DE_QUADROS ? "fraca" : "nao";
  return { resultado, nivelDb: percentil(niveis, 0.5), snrDb: percentil(snrs, 0.5) };
}

/** Os blocos que cabem inteiros na janela útil da nota `[ini + INICIO_DA_NOTA_S, fim − FIM_DA_NOTA_S]` (instantes audíveis, em segundos desde o início do trecho). */
export function blocosDaNota(blocos: readonly BlocoDeMusica[], ini: number, fim: number): BlocoDeMusica[] {
  const de = ini + INICIO_DA_NOTA_S;
  const ate = fim - FIM_DA_NOTA_S;
  return blocos.filter((b) => b.ini >= de - 1e-9 && b.fim <= ate + 1e-9);
}

/** O que `medirNota` precisa: os blocos já recortados para a janela da nota, a taxa real, a nota (MIDI) e a transposição, e o piso medido. */
export type EntradaDaNota = { blocos: readonly BlocoDeMusica[]; taxa: number; midi: number; transposicao: number; piso: Piso };

/**
 * Decide se uma nota foi ouvida, a partir dos blocos que já cabem na janela dela (ver `blocosDaNota`): até 3 harmônicos, a nota conta se QUALQUER um passa. Mede também o controle no trítono, que não
 * foi tocado: se ele "volta", o que passou pode ser ruído de banda larga. Com menos de `BLOCOS_MINIMOS_POR_NOTA` blocos, `sem_janela`.
 */
export function medirNota(entrada: EntradaDaNota): MedidaDaNota {
  const { blocos, midi, transposicao } = entrada;
  if (blocos.length < BLOCOS_MINIMOS_POR_NOTA) return { midi, nivelDb: null, snrDb: null, resultado: "sem_janela", controle: false };
  const f = frequenciasDaNota(midi, transposicao);
  const nota = medirHarmonicos(entrada, f.nota);
  const controle = medirHarmonicos(entrada, f.controle);
  return { midi, nivelDb: nota.nivelDb, snrDb: nota.snrDb, resultado: nota.resultado, controle: controle.resultado === "detectada" };
}

/**
 * O resultado do trecho. `inconclusivo` se menos de `NOTAS_MINIMAS` notas têm janela, se o piso não vale ou está alto, ou se o controle voltou em `CONTROLES_MAXIMOS` notas ou mais; senão
 * `detectada` com ⌈0,75·y⌉ notas detectadas (6 de 8), `parcial` com detectadas + fracas ≥ ⌈y/2⌉ e `nao` no resto. `y` são as notas com janela.
 */
export function juntarNotas(notas: readonly MedidaDaNota[], piso: Piso): { resultado: "detectada" | "parcial" | "nao" | "inconclusivo"; detectadas: number; validas: number } {
  const validas = notas.filter((n) => n.resultado !== "sem_janela");
  const y = validas.length;
  const detectadas = validas.filter((n) => n.resultado === "detectada").length;
  const fracas = validas.filter((n) => n.resultado === "fraca").length;
  const controles = validas.filter((n) => n.controle).length;
  const base = { detectadas, validas: y };
  if (y < NOTAS_MINIMAS || piso.quadros === 0 || piso.rmsDb > PISO_ALTO_DBFS || controles >= CONTROLES_MAXIMOS) return { resultado: "inconclusivo", ...base };
  if (detectadas >= Math.ceil(FRACAO_DE_NOTAS * y - 1e-9)) return { resultado: "detectada", ...base };
  if (detectadas + fracas >= Math.ceil(y / 2)) return { resultado: "parcial", ...base };
  return { resultado: "nao", ...base };
}

/** O que a segunda etapa devolve ao relatório (os textos são de listas fechadas; ver a lista branca em `diagnosticoRelatorio.ts`). */
export type MusicaDoDiagnostico = {
  resultado: ResultadoDaMusica;
  motivo?: "tons" | "fone";
  erro?: "contexto" | "interrompido";
  origem?: "sintetizado" | "gravado";
  instrumento?: string;
  transposicao?: number;
  andamento?: number;
  detectadas?: number;
  validas?: number;
  notas?: { midi: number; nivelDb: number | null; snrDb: number | null; resultado: ResultadoDaNota }[];
};
