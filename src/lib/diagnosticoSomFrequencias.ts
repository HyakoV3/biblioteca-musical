// O trecho de música do diagnóstico de som e as frequências que se medem nele (constantes e contas puras). Separado de `diagnosticoSomNotas.ts`, que o reexporta.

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
