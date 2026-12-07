// A loja de UM tom de partituras: o download (com as recusadas da instalação), a remoção e a pergunta "há pacote mais novo?". `partituras.svelte.ts` junta as lojas dos tons.
import { biblioteca, type Recusada } from "../biblioteca.svelte";
import { criarImportacao } from "../importacao.svelte";
import { instalando } from "../instalando.svelte";
import type { Andamento } from "./baixar";
import type { PacoteDoTom, Tom } from "./tipos";
import { indice } from "../indice/indice.svelte";
import { tomQueVale } from "../indice/indice";
import { desatualizado, versoes } from "./versoes.svelte";

type Importacao = ReturnType<typeof criarImportacao>;

/** As partituras que o Rust recusou na última instalação do tom (não passaram na verificação do SVG), para a tela avisar. */
class Recusadas {
  lista = $state<Recusada[]>([]);
}

/** Tipada pela fase do andamento: um nome de fase errado ou renomeado não compila. */
export const FASES_OCUPADAS: readonly Andamento["fase"][] = ["baixando", "conferindo", "instalando"];

/** Algum download de partituras está em andamento nesta importação? */
export const importacaoOcupada = (importacao: Importacao): boolean => FASES_OCUPADAS.includes(importacao.andamento.fase);

const instaladoNoTom = (tom: Tom): boolean => (biblioteca.pacote?.partituras[tom]?.length ?? 0) > 0;

/** Há um pacote mais novo que o instalado (o do manifesto do app)? Não vale para as partituras embutidas do exemplo, que são do app. */
const temPacoteMaisNovo = (pacote: PacoteDoTom): boolean =>
  instaladoNoTom(pacote.tom) && biblioteca.pacote?.exemplo === false && desatualizado(versoes.de(pacote.tom), pacote.sha256);

/**
 * Baixa e instala o pacote de um tom, se der: com só o exemplo instalado, com outro download em curso ou já baixando este, não faz nada.
 * Entrega as recusadas a `recusadas` (vazias ao começar) e, se instalou, grava a versão.
 */
async function baixarPacote({ pacote, importacao, recusadas }: { pacote: PacoteDoTom; importacao: Importacao; recusadas: Recusadas }): Promise<void> {
  // Sem link, com outro download de partituras em curso ou sem hinário instalado: nada a fazer. As partituras só entram em um hinário JÁ instalado (o Rust recusa
  // com `partituras_sem_hinario`): com só o pacote de exemplo não dá para baixar. `instalando.ocupado`: outro download (hinário ou outro tom) em andamento, um de cada vez.
  if (!pacote.url || importacaoOcupada(importacao) || !biblioteca.pacote || biblioteca.pacote.exemplo || instalando.ocupado) return;
  const r = await importacao.baixar(pacote, (zip, aoProgredir) => biblioteca.importarPartituras(zip, { tom: pacote.tom, aoProgredir }), () => (recusadas.lista = []));
  if (!r) return;
  recusadas.lista = r.recusadas;
  versoes.gravar(pacote.tom, pacote.sha256);
}

/** Remove o pacote de um tom e, se deu certo, esquece a versão que estava instalada. */
async function removerPacote(pacote: PacoteDoTom, importacao: Importacao): Promise<void> {
  await importacao.remover(() => biblioteca.removerPartituras(pacote.tom));
  if (importacao.andamento.fase !== "erro") versoes.limpar(pacote.tom);
}

/** O objeto público da loja de um tom (lido ao vivo: os getters seguem o estado de agora). */
function montarLoja({ embutido, vigente, importacao, recusadas }: { embutido: PacoteDoTom; vigente: () => PacoteDoTom; importacao: Importacao; recusadas: Recusadas }) {
  return importacao.publico({
    tom: embutido.tom,
    get numeros(): number[] { return biblioteca.pacote?.partituras[embutido.tom] ?? []; },
    get instalado() { return instaladoNoTom(embutido.tom); },
    get desatualizada() { return temPacoteMaisNovo(vigente()); },
    get recusadas() { return recusadas.lista; },
    // `vigente()` vale uma vez só: o mesmo pacote que foi baixado é o que se grava, mesmo que o índice mude no meio
    baixar: () => baixarPacote({ pacote: vigente(), importacao, recusadas }),
    async remover() {
      recusadas.lista = [];
      await removerPacote(embutido, importacao);
    },
  });
}

/** A loja de um tom. `numeros` são os hinos com partitura instalada (vazio se não está instalado); `recusadas` guarda as partituras que o Rust recusou na última instalação (não passaram na verificação do SVG), para a tela avisar. */
export function criarLoja(embutido: PacoteDoTom) {
  /** O pacote que vale agora: o do índice remoto (I-25), se trouxe este tom, senão o do manifesto do app. */
  const vigente = (): PacoteDoTom => tomQueVale(embutido, indice.atual);
  const importacao = criarImportacao(vigente);
  return montarLoja({ embutido, vigente, importacao, recusadas: new Recusadas() });
}

export type LojaDoTom = ReturnType<typeof criarLoja>;
