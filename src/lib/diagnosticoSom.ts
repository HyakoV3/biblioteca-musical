// O diagnóstico de som (Ajustes): a análise PURA do que o teste mede, sem DOM nem áudio real, para testar com sinais sintéticos no Vitest. O teste toca três tons pela caixinha e escuta o
// microfone; aqui só se decide, com números, se o tom "voltou" (Goertzel contra o piso de ruído), se o microfone está mudo (silêncio digital) e o que o conjunto significa.
// Os limiares abaixo são VALORES INICIAIS (estimados, não medidos): ficam em constantes nomeadas para serem calibrados num aparelho real.

/** Os tons do teste (Hz): a caixinha de um celular barato rende mais acima de ~800 Hz que nos graves (por isso não 440). Longe dos harmônicos de 60 Hz da rede. */
export const TONS_HZ = [1000, 2000, 3150] as const;
/** Um tom que NÃO se toca, para controle: se ele "voltar" junto, o que o microfone ouviu foi ruído de banda larga (fala, palma), não o tom. */
export const CONTROLE_HZ = 1370;
/** Até onde se olha ao lado do tom (Hz) para saber se a energia é estreita (um tom) ou espalhada (ruído). */
export const VIZINHANCA_HZ = 60;

/** SNR mínima (dB) sobre o piso de ruído para dar o tom como ouvido; entre `SNR_FRACO_DB` e este valor é "fraco" (volume baixo ou caixinha tampada). */
export const SNR_DETECTADO_DB = 10;
export const SNR_FRACO_DB = 3;
/** O tom também tem de se destacar da vizinhança por esta margem (dB). */
export const MARGEM_VIZINHANCA_DB = 6;
/** Nível absoluto mínimo (dBFS, pico) de um tom ouvido: abaixo disto é o ruído do próprio microfone. */
export const NIVEL_MINIMO_DBFS = -75;
/** Fração dos quadros do tom que precisa passar. */
export const FRACAO_DE_QUADROS = 0.5;
/** Piso de ruído (RMS, dBFS) acima do qual o ambiente atrapalha demais (TV, conversa) e o resultado é inconclusivo. */
export const PISO_ALTO_DBFS = -35;
/** Quantos dos tons precisam ser ouvidos (de `TONS_HZ.length`). */
export const TONS_MINIMOS = 2;
/**
 * O `currentTime` do contexto contra o relógio real: fora desta faixa o relógio do áudio está parado ou é de uma saída falsa. Calibrada com um celular de som normal (Motorola edge 30 pro,
 * Android 14): o relógio do áudio demora a estabilizar logo depois de ligar e deu 0,59 e 0,62 (janela de 0,5 s, sem esperar a partida) e 0,82 e 0,85 (esperando a partida); um relógio parado dá 0.
 * A faixa só separa "anda" de "não anda": quem diz se o som saiu é a pessoa (e o microfone), não esta razão.
 */
export const RAZAO_RELOGIO = { min: 0.4, max: 1.6 } as const;
/** Pico mínimo (dBFS) no fim do grafo de áudio do app para dizer que "o app gerou o som". */
export const PICO_DO_APP_MIN_DBFS = -40;

const PISO_DBFS = -240; // "nada": evita log10(0)

const paraDb = (amplitude: number): number => (amplitude > 1e-12 ? 20 * Math.log10(amplitude) : PISO_DBFS);

/** O pico (dBFS) de uma janela de amostras (1,0 = 0 dBFS). */
export function picoDbfs(amostras: ArrayLike<number>): number {
  let pico = 0;
  for (let i = 0; i < amostras.length; i++) pico = Math.max(pico, Math.abs(amostras[i]!));
  return paraDb(pico);
}

/** O RMS (dBFS) de uma janela de amostras. */
export function rmsDbfs(amostras: ArrayLike<number>): number {
  if (!amostras.length) return PISO_DBFS;
  let soma = 0;
  for (let i = 0; i < amostras.length; i++) soma += amostras[i]! * amostras[i]!;
  return paraDb(Math.sqrt(soma / amostras.length));
}

/**
 * A amplitude (dBFS: um seno de pico 1,0 dá 0 dBFS) da energia perto de `freq` numa janela, por Goertzel com janela de Hann (o lóbulo principal tolera um desvio de poucos Hz do relógio).
 * `taxa` é a taxa de amostragem REAL do contexto (44,1 ou 48 kHz).
 */
export function goertzelDbfs(amostras: ArrayLike<number>, taxa: number, freq: number): number {
  const n = amostras.length;
  if (n < 2 || !(taxa > 0) || !(freq > 0) || freq >= taxa / 2) return PISO_DBFS;
  const w = (2 * Math.PI * freq) / taxa;
  const coef = 2 * Math.cos(w);
  let s1 = 0;
  let s2 = 0;
  let somaJanela = 0;
  for (let i = 0; i < n; i++) {
    const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1));
    somaJanela += hann;
    const s = amostras[i]! * hann + coef * s1 - s2;
    s2 = s1;
    s1 = s;
  }
  const potencia = Math.max(0, s1 * s1 + s2 * s2 - coef * s1 * s2);
  return paraDb((2 * Math.sqrt(potencia)) / somaJanela);
}

/** O percentil `p` (0 a 1) de uma lista de números (interpolação do vizinho mais próximo, em cima de uma cópia ordenada). */
export function percentil(valores: readonly number[], p: number): number {
  if (!valores.length) return PISO_DBFS;
  const o = [...valores].sort((a, b) => a - b);
  return o[Math.min(o.length - 1, Math.max(0, Math.round(p * (o.length - 1))))]!;
}

export type SilencioDigital = "vazio" | "digital" | "quase" | "nao";

/**
 * O microfone entregou silêncio digital? Zeros exatos (ou, no máximo, 1 LSB de 16 bits em menos de 4 valores distintos) não são ambiente quieto: um microfone de verdade, mesmo numa sala
 * silenciosa, fica em -85 a -95 dBFS com muitos valores distintos. Quase sempre é permissão negada sem erro, microfone bloqueado ou captura presa por outro app.
 */
export function silencioDigital(amostras: ArrayLike<number>): SilencioDigital {
  if (!amostras.length) return "vazio";
  let pico = 0;
  const distintos = new Set<number>();
  for (let i = 0; i < amostras.length; i++) {
    const v = amostras[i]!;
    pico = Math.max(pico, Math.abs(v));
    if (distintos.size < 4) distintos.add(v);
  }
  if (pico === 0) return "digital";
  if (pico <= 1 / 32768 && distintos.size < 4) return "quase";
  return "nao";
}

/** O piso de ruído medido em silêncio: o RMS típico (mediana, dBFS) e, por frequência, o p90 da amplitude de Goertzel nos quadros. */
export type Piso = {
  rmsDb: number;
  porFreqDb: Record<number, number>;
  /** Quantos quadros de silêncio foram medidos: com 0 (o microfone não entregou nada) o piso NÃO vale, e nenhum tom pode ser dado como ouvido contra ele. */
  quadros: number;
};

/** Mede o piso a partir dos quadros de silêncio (cada um um bloco de amostras) para as frequências pedidas. */
export function medirPiso(quadros: readonly ArrayLike<number>[], taxa: number, freqs: readonly number[]): Piso {
  const porFreqDb: Record<number, number> = {};
  for (const f of freqs) porFreqDb[f] = percentil(quadros.map((q) => goertzelDbfs(q, taxa, f)), 0.9);
  return { rmsDb: percentil(quadros.map(rmsDbfs), 0.5), porFreqDb, quadros: quadros.length };
}

export type ResultadoDoTom = "detectado" | "fraco" | "nao";
/** `snrDb` é null quando não há piso medido para comparar. */
export type MedidaDoTom = { hz: number; nivelDb: number; snrDb: number | null; resultado: ResultadoDoTom };

/** Soma de potências em dB (a média das potências de `a` e `b`, como dBFS). */
const mediaDb = (a: number, b: number): number => 10 * Math.log10((10 ** (a / 10) + 10 ** (b / 10)) / 2);

/**
 * Decide se um tom foi ouvido, a partir dos quadros gravados enquanto ele tocava (já sem o começo, em que o som ainda sobe). Passa o quadro cujo nível em `hz` está `SNR_DETECTADO_DB` acima do piso
 * DAQUELA frequência, se destaca da vizinhança e supera o nível absoluto mínimo; "detectado" se metade dos quadros passa, "fraco" se metade passa só o limiar baixo.
 */
export function medirTom(quadros: readonly ArrayLike<number>[], taxa: number, hz: number, piso: Piso): MedidaDoTom {
  const base = piso.porFreqDb[hz];
  // Sem piso medido (nenhum quadro de silêncio, ou esta frequência não foi medida) não há contra o que comparar: conservador, "nao", nunca "detectado" por um piso fabricado.
  if (base === undefined || piso.quadros === 0) return { hz, nivelDb: percentil(quadros.map((q) => goertzelDbfs(q, taxa, hz)), 0.5), snrDb: null, resultado: "nao" };
  const niveis: number[] = [];
  let passam = 0;
  let passamFraco = 0;
  for (const q of quadros) {
    const nivel = goertzelDbfs(q, taxa, hz);
    const vizinhos = mediaDb(goertzelDbfs(q, taxa, hz - VIZINHANCA_HZ), goertzelDbfs(q, taxa, hz + VIZINHANCA_HZ));
    const snr = nivel - base;
    niveis.push(nivel);
    if (nivel < NIVEL_MINIMO_DBFS) continue;
    if (snr >= SNR_DETECTADO_DB && nivel - vizinhos >= MARGEM_VIZINHANCA_DB) passam++;
    else if (snr >= SNR_FRACO_DB) passamFraco++;
  }
  const nivelDb = percentil(niveis, 0.5);
  const total = quadros.length;
  const resultado: ResultadoDoTom = !total ? "nao" : passam / total >= FRACAO_DE_QUADROS ? "detectado" : (passam + passamFraco) / total >= FRACAO_DE_QUADROS ? "fraco" : "nao";
  return { hz, nivelDb, snrDb: nivelDb - base, resultado };
}

export type Acustico = "detectado" | "fraco" | "nao" | "inconclusivo" | "pulado";

/**
 * O resultado do conjunto de tons. Inconclusivo se o ambiente está barulhento demais (piso alto) ou se a frequência de controle (que não foi tocada) também "voltou" (ruído de banda larga).
 * `controle` é a medida da frequência de controle, ou null se não foi medida.
 */
export function juntarTons(tons: readonly MedidaDoTom[], piso: Piso, controle: MedidaDoTom | null): Acustico {
  if (piso.quadros === 0 || piso.rmsDb > PISO_ALTO_DBFS) return "inconclusivo"; // sem piso medido, ou ambiente barulhento demais
  if (controle && controle.resultado === "detectado") return "inconclusivo";
  const bons = tons.filter((t) => t.resultado === "detectado").length;
  const alguns = tons.filter((t) => t.resultado !== "nao").length;
  return bons >= TONS_MINIMOS ? "detectado" : alguns >= TONS_MINIMOS ? "fraco" : "nao";
}

/** O relógio do contexto de áudio contra o real: `null` se algum dos dois não andou ou a razão fugiu de `RAZAO_RELOGIO`. */
export function razaoDoRelogio(deltaContextoS: number, deltaRealS: number): { razao: number | null; ok: boolean } {
  if (!(deltaRealS > 0) || !Number.isFinite(deltaContextoS) || deltaContextoS <= 0) return { razao: deltaContextoS === 0 ? 0 : null, ok: false };
  const razao = deltaContextoS / deltaRealS;
  return { razao, ok: razao >= RAZAO_RELOGIO.min && razao <= RAZAO_RELOGIO.max };
}

export type EstadoDoContexto = "running" | "suspended" | "interrupted" | "closed" | "desconhecido";
export type Ouviu = "sim" | "nao" | null;
export type EstadoDoMic = "ok" | "mudo" | "quase_mudo" | "sem_dados" | "pulado";

export type EntradaDoVeredito = {
  /** O resultado do trecho de música (segunda etapa); ausente ou null = a etapa não existiu. */
  musica?: ResultadoDaMusica | null;
  /** O estado do contexto depois do `resume()` com prazo. */
  estado: EstadoDoContexto;
  /** O relógio do contexto andou como o real (ver `razaoDoRelogio`); null se não foi medido. */
  relogioOk: boolean | null;
  /** O pico (dBFS) no fim do grafo de áudio do app, ou null se não foi medido. */
  picoDoApp: number | null;
  /** A resposta da pessoa ao "ouviu o bipe?" (tocado SEM microfone). */
  ouviu: Ouviu;
  acustico: Acustico;
  mic: EstadoDoMic;
  /** O aparelho aplicou cancelamento de eco, apesar de termos pedido sem: ele pode ter apagado o tom. */
  ecoAplicado: boolean | null;
};

export type CodigoDoVeredito =
  | "tudo_ok"
  | "contexto_nao_sobe"
  | "relogio_parado"
  | "app_nao_gerou"
  | "pessoa_nao_ouviu"
  | "pessoa_nao_ouviu_mic_ouviu"
  | "mic_mudo"
  | "mic_nao_ouve"
  | "inconclusivo_eco"
  | "musica_nao_chega"
  | "musica_parcial"
  | "inconclusivo";

/**
 * O que o conjunto de medidas significa, em um código que a tela traduz. A ordem importa: primeiro o que impede o app de gerar som, depois o que a pessoa ouviu, por último o microfone.
 * "O app gerou o som" não prova que ele SAIU (o Chromium pode cair numa saída falsa em que o relógio anda): quem prova é a pessoa ouvindo, ou o microfone.
 */
export function veredito(e: EntradaDoVeredito): CodigoDoVeredito {
  if (e.estado !== "running") return "contexto_nao_sobe";
  if (e.relogioOk === false) return "relogio_parado";
  if (e.picoDoApp !== null && e.picoDoApp < PICO_DO_APP_MIN_DBFS) return "app_nao_gerou";
  if (e.ouviu === "nao") return e.acustico === "detectado" ? "pessoa_nao_ouviu_mic_ouviu" : "pessoa_nao_ouviu";
  if (e.mic === "mudo" || e.mic === "quase_mudo") return "mic_mudo";
  if (e.acustico === "detectado" && e.ouviu === "sim") {
    // Os bipes voltaram e a pessoa ouviu: o caminho de áudio está provado; a música diz se a SÍNTESE do app também chega (ver `juntarNotas`).
    if (e.musica === "erro") return "musica_nao_chega";
    if (e.musica === "nao") return e.ecoAplicado ? "inconclusivo_eco" : "musica_nao_chega"; // o cancelamento de eco pode apagar a música, que vem uns 3 s depois dos bipes
    if (e.musica === "parcial") return "musica_parcial";
    return "tudo_ok"; // detectada, inconclusivo (o bipe já provou o caminho), pulado ou sem a etapa
  }
  if (e.acustico === "detectado" || e.acustico === "pulado") return e.ouviu === "sim" ? "tudo_ok" : "inconclusivo";
  if (e.acustico === "nao" && e.ecoAplicado) return "inconclusivo_eco";
  if (e.acustico === "nao" || e.acustico === "fraco") return e.ouviu === "sim" ? "mic_nao_ouve" : "inconclusivo";
  return "inconclusivo";
}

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
function blocoNaFrequencia(amostras: ArrayLike<number>, taxa: number, f: number, base: number): { status: StatusDoBloco; nivel: number; snr: number } {
  const nivel = goertzelDbfs(amostras, taxa, f);
  const vizinhos = mediaDb(goertzelDbfs(amostras, taxa, f / FATOR_VIZINHANCA), goertzelDbfs(amostras, taxa, f * FATOR_VIZINHANCA));
  const snr = nivel - base;
  if (nivel < NIVEL_MINIMO_DBFS) return { status: "nao", nivel, snr };
  if (snr >= SNR_DETECTADO_DB && nivel - vizinhos >= MARGEM_VIZINHANCA_DB) return { status: "passa", nivel, snr };
  return { status: snr >= SNR_FRACO_DB ? "fraco" : "nao", nivel, snr };
}

/** Mede um conjunto de frequências (os harmônicos de uma nota ou do controle) nos blocos: o bloco vale pelo MELHOR harmônico; a nota, pela fração de blocos que passam. */
function medirHarmonicos(blocos: readonly BlocoDeMusica[], taxa: number, freqs: readonly number[], piso: Piso): { resultado: "detectada" | "fraca" | "nao"; nivelDb: number | null; snrDb: number | null } {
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
      const m = blocoNaFrequencia(b.amostras, taxa, f, piso.porFreqDb[f]!);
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

/**
 * Decide se uma nota foi ouvida, a partir dos blocos que já cabem na janela dela (ver `blocosDaNota`): até 3 harmônicos, a nota conta se QUALQUER um passa. Mede também o controle no trítono, que não
 * foi tocado: se ele "volta", o que passou pode ser ruído de banda larga. Com menos de `BLOCOS_MINIMOS_POR_NOTA` blocos, `sem_janela`.
 */
export function medirNota(blocos: readonly BlocoDeMusica[], taxa: number, midi: number, transposicao: number, piso: Piso): MedidaDaNota {
  if (blocos.length < BLOCOS_MINIMOS_POR_NOTA) return { midi, nivelDb: null, snrDb: null, resultado: "sem_janela", controle: false };
  const f = frequenciasDaNota(midi, transposicao);
  const nota = medirHarmonicos(blocos, taxa, f.nota, piso);
  const controle = medirHarmonicos(blocos, taxa, f.controle, piso);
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
