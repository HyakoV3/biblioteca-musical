// O que a gravação em curso lê do app para guardar com a gravação: o que toca no fone (metrônomo ou hino) e por que partes do hino ela passou. Separado de `gravacaoEmCursoDeps.ts`.
import { biblioteca } from "./biblioteca.svelte";
import { montarContexto, type ContextoGravacao, type Entrada, type ParteTocada } from "./contexto";
import { metronomo } from "./metronomo.svelte";
import { reproducao } from "./reproducao.svelte";
import { mudaOuvida, type Config } from "./reproducaoPlano";
import { foneConectado } from "./servico";

/** O hino que toca agora (com a configuração dele), para o contexto da gravação. Nulo se nada toca. */
function hinoTocandoParaContexto(): Entrada["hino"] {
  const atual = reproducao.atual;
  if (!atual || reproducao.estado !== "tocando") return null;
  const hino = biblioteca.pacote?.hinario.hinos.find((h) => h.numero === atual.numero);
  const c = hino ? reproducao.config(hino) : null;
  if (!hino || !c) return null;
  return {
    tocando: true,
    numero: atual.numero,
    titulo: atual.titulo,
    tonalidade: hino.tonalidade,
    transposicao: c.transposicao,
    andamento: c.andamento,
    andamentoOriginal: hino.andamento,
    parte: atual.parte,
    vozes: vozesDoContexto(hino.vozes, c),
  };
}

// A voz como é ouvida: com o atalho "Só a minha voz" (I-67), a voz tirada conta como muda (as que ficam baixas, não).
const vozesDoContexto = (vozes: readonly { nome: string }[], c: Config) => vozes.map((v, i) => ({ nome: v.nome, muda: mudaOuvida(c, i) }));

/** O que a pessoa ouve no fone agora (metrônomo ou hino), para guardar com a gravação (I-38). Nulo sem fone ou sem nada tocando. */
export function lerContextoReal(): ContextoGravacao | null {
  return montarContexto({ fone: foneConectado(), metronomo: metronomoAgora(), hino: hinoTocandoParaContexto() });
}

const metronomoAgora = () => ({ ligado: metronomo.ligado, bpm: metronomo.bpm, compasso: metronomo.compasso });

/** Uma leitura do que toca: a parte, de qual hino (para ignorar outro hino aberto durante a gravação) e qual vez é o final. */
export type AmostraDeParte = { parte: ParteTocada | null; numero?: number; vezFinal?: number };

/** A parte do hino que toca agora e qual vez é o final (a última, se o hino tem final), para registrar por que partes a gravação passou. */
export function partesDoHinoReais(): AmostraDeParte {
  const atual = reproducao.atual;
  if (!atual || atual.parte !== "tudo") return { parte: null }; // nada toca, ou toca uma parte só: não é o hino inteiro
  return { parte: reproducao.parteTocando, numero: atual.numero, ...vezFinalDe(atual) };
}

const vezFinalDe = (atual: NonNullable<typeof reproducao.atual>) => (atual.comFinal ? { vezFinal: atual.total } : {});
