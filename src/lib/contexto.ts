// O contexto de uma gravação (I-38): o que a pessoa ouvia no fone enquanto gravava (o metrônomo ou um hino). Guarda DADOS (fica junto da gravação, com versão) e gera daí um texto
// curto em Markdown, no idioma da tela, para ir abaixo do áudio quando a pessoa o envia (ao professor, por exemplo). Tudo aqui é puro e testado; quem lê o estado do app é o Gravador.
// Aqui ficam os DADOS (montar, comparar, validar); o texto vem de contexto-texto.ts e é reexportado, para que os imports não mudem.

import { VERSAO_DO_CONTEXTO } from "./contextoValido";

export { contextoValido, VERSAO_DO_CONTEXTO } from "./contextoValido";
export { limparParaMarkdown, linhaDoFiltro, linhasDoContexto, resumoDoContexto, textoDoContexto, textoDoEnvio, type LinhaDoContexto, type OpcoesDasLinhas, type Tradutor } from "./contexto-texto";

export type ContextoMetronomo = {
  bpm: number;
  /** Cliques por compasso: 2, 3 e 4 (simples) ou 6, 9 e 12 (compostos, de 3 em 3). */
  cliques: number;
  familia: "simples" | "composto";
  /** Tempos do compasso: 2, 3 ou 4 (nos compostos, os cliques ÷ 3). */
  tempos: number;
};

export type ContextoHino = {
  numero: number;
  titulo: string;
  tonalidade?: string;
  /** Semitons de transposição (−6 a +6). */
  transposicao: number;
  andamento: number;
  /** O andamento do hino no pacote, quando a pessoa o mudou. */
  andamentoOriginal?: number;
  /** "tudo", "intro" ou o número da vez. */
  parte: "tudo" | "intro" | number;
  /** Só em "tudo": as partes por que a gravação passou, na ordem em que apareceram ("intro" e o número de cada vez). Acrescentado ao PARAR; não entra na comparação do "mudou durante". */
  partesTocadas?: ParteTocada[];
  /** O número da vez que é o final do hino (a última, quando o hino tem final); sem ele, nenhuma vez é o final. */
  vezFinal?: number;
  vozes: { nome: string; tocando: boolean }[];
};

/** Uma parte do hino que tocou durante a gravação: a introdução ou o número da vez. */
export type ParteTocada = "intro" | number;

export type ContextoGravacao = {
  v: number;
  /** Sempre verdadeiro: sem fone o app nem deixa o som tocar durante a gravação. */
  fone: true;
  origem: "metronomo" | "hino";
  metronomo?: ContextoMetronomo;
  hino?: ContextoHino;
  /** Algo mudou (andamento, vozes, hino parou) depois de a gravação começar: os valores acima são os do início (a tela diz "Os valores são do início."). */
  mudouDurante?: boolean;
};

/** O que o Gravador lê do app no instante em que começa (ou termina) a gravação. */
export type Entrada = {
  fone: boolean;
  metronomo: { ligado: boolean; bpm: number; compasso: number };
  hino: {
    tocando: boolean;
    numero: number;
    titulo: string;
    tonalidade?: string | null;
    transposicao: number;
    andamento: number;
    andamentoOriginal?: number | null;
    parte: "tudo" | "intro" | number;
    vozes: { nome: string; muda: boolean }[];
  } | null;
};

const COMPOSTOS = [6, 9, 12];

type EntradaHino = NonNullable<Entrada["hino"]>;

function contextoDeHino(h: EntradaHino): ContextoGravacao {
  const original = h.andamentoOriginal ?? undefined;
  const tonalidade = h.tonalidade ? { tonalidade: h.tonalidade } : {};
  const andamentoOriginal = original !== undefined && original !== h.andamento ? { andamentoOriginal: original } : {};
  const vozes = h.vozes.map((v) => ({ nome: v.nome, tocando: !v.muda }));
  const hino: ContextoHino = { numero: h.numero, titulo: h.titulo, ...tonalidade, transposicao: h.transposicao, andamento: h.andamento, ...andamentoOriginal, parte: h.parte, vozes };
  return { v: VERSAO_DO_CONTEXTO, fone: true, origem: "hino", hino };
}

function contextoDeMetronomo(m: Entrada["metronomo"]): ContextoGravacao {
  const composto = COMPOSTOS.includes(m.compasso);
  const metronomo: ContextoMetronomo = { bpm: m.bpm, cliques: m.compasso, familia: composto ? "composto" : "simples", tempos: composto ? m.compasso / 3 : m.compasso };
  return { v: VERSAO_DO_CONTEXTO, fone: true, origem: "metronomo", metronomo };
}

/** O contexto do que está tocando agora, ou nulo se não há fone (o som não toca com a gravação) ou nada está tocando. O hino tem prioridade (os dois não tocam juntos). */
export function montarContexto(e: Entrada): ContextoGravacao | null {
  if (!e.fone) return null;
  if (e.hino?.tocando) return contextoDeHino(e.hino);
  if (e.metronomo.ligado) return contextoDeMetronomo(e.metronomo);
  return null;
}

const semMarca = (c: ContextoGravacao): ContextoGravacao => {
  const { mudouDurante: _, ...resto } = c;
  return resto;
};

/** Compara o contexto do início com o do fim: se mudou, o do início ganha a marca `mudouDurante`. */
export function marcarMudanca(inicio: ContextoGravacao | null, fim: ContextoGravacao | null): ContextoGravacao | null {
  if (!inicio) return null;
  const base = semMarca(inicio);
  return fim !== null && JSON.stringify(base) === JSON.stringify(semMarca(fim)) ? base : { ...base, mudouDurante: true };
}

/** Acrescenta `parte` ao fim da lista se ela ainda não passou (a ordem é a da primeira vez em que cada parte tocou). Nulo (nada tocando) não muda nada. Devolve a MESMA lista quando nada muda. */
export function acrescentarParte(partes: ParteTocada[], parte: ParteTocada | null): ParteTocada[] {
  return parte === null || partes.includes(parte) ? partes : [...partes, parte];
}

/** Põe no contexto do hino as partes por que a gravação passou (só quando ele tocava "tudo"; tocada sozinha, a parte já está em `parte`). Sem partes, o contexto fica como está. */
export function comPartesTocadas(c: ContextoGravacao | null, { partes, vezFinal }: { partes: ParteTocada[]; vezFinal?: number }): ContextoGravacao | null {
  if (!c || c.origem !== "hino" || !c.hino || c.hino.parte !== "tudo" || partes.length === 0) return c;
  const final = vezFinal !== undefined ? { vezFinal } : {};
  const hino = { ...c.hino, partesTocadas: [...partes], ...final };
  return { ...c, hino };
}
