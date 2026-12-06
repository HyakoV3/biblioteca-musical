// Separa a letra (lista de linhas, com linha vazia entre estrofes) em estrofes.
// A primeira linha de cada estrofe pode vir como "1. texto": o número vira rótulo e sai do verso.
// Um parágrafo que começa com "Coro. texto" é o coro (refrão): `coro: true`; com "Final. texto", o final (cantado só na última vez): `final: true`.
// Os dois levam `numero: 0` (é o número deles na sincronia; um hino não tem os dois).

export type Estrofe = { numero: number | null; linhas: string[]; coro?: boolean; final?: boolean };

/** Quantas estrofes cantadas o hino tem (o coro e o final não são uma vez a mais). */
export function totalDeEstrofes(letra: string[]): number {
  return estrofes(letra).filter((e) => !e.coro && !e.final).length;
}

/** Os parágrafos da letra: as linhas seguidas, separadas por uma ou mais linhas vazias. */
function paragrafos(letra: string[]): string[][] {
  const grupos: string[][] = [];
  let atual: string[] | null = null;
  for (const linha of letra) {
    if (linha.trim() === "") atual = null;
    else if (atual) atual.push(linha);
    else grupos.push((atual = [linha]));
  }
  return grupos;
}

/** A estrofe que a primeira linha do parágrafo abre (coro, final ou numerada) e o texto do verso, sem o rótulo. */
function aberturaDaEstrofe(linha: string): { estrofe: Estrofe; texto: string } {
  const c = /^Coro\.\s+(.*)$/.exec(linha);
  if (c) return { estrofe: { numero: 0, linhas: [], coro: true }, texto: c[1] };
  const f = /^Final\.\s+(.*)$/.exec(linha);
  if (f) return { estrofe: { numero: 0, linhas: [], final: true }, texto: f[1] };
  const m = /^(\d+)\.\s+(.*)$/.exec(linha);
  return { estrofe: { numero: m ? Number(m[1]) : null, linhas: [] }, texto: m ? m[2] : linha };
}

/** A estrofe de um parágrafo: a primeira linha a abre (sem o rótulo) e as outras seguem como estão. */
function estrofeDoParagrafo([primeira, ...resto]: string[]): Estrofe {
  const { estrofe, texto } = aberturaDaEstrofe(primeira);
  estrofe.linhas.push(texto, ...resto);
  return estrofe;
}

export function estrofes(letra: string[]): Estrofe[] {
  return paragrafos(letra).map(estrofeDoParagrafo);
}
