// A chave de busca de cada gravação, calculada UMA vez por registro e guardada num cache que se renova quando a língua da tela muda.
import { formatarData, type MetaGravacao } from "./gravacoes";
import { chaveDeBusca, nomeDaGravacao } from "./organizar";

type Tradutor = (chave: string, p?: Record<string, string | number>) => string;

/** O tradutor e o idioma em que a data e o nome saem. */
const naLingua = (t: Tradutor, idioma: string) => ({ t, idioma });

/** Cria o `chaveDe` da lista: `t` traduz, `idiomaAtual` é lido a cada chamada (e, na tela, é reativo). */
export function criarChaveDe(t: Tradutor, idiomaAtual: () => string): (m: MetaGravacao) => string {
  let cache = new WeakMap<MetaGravacao, string>();
  let idiomaDoCache = idiomaAtual();
  const calcular = (m: MetaGravacao, idioma: string): string => {
    const lingua = naLingua(t, idioma);
    const data = formatarData(m.criadaEm, lingua);
    return chaveDeBusca(m, (x) => nomeDaGravacao(x, lingua), () => data);
  };
  return (m) => {
    const idioma = idiomaAtual();
    if (idiomaDoCache !== idioma) [cache, idiomaDoCache] = [new WeakMap(), idioma]; // a língua mudou: o cache velho não vale
    let c = cache.get(m);
    if (c === undefined) cache.set(m, (c = calcular(m, idioma)));
    return c;
  };
}
