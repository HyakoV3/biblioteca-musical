// As COLEÇÕES da lista de hinos (o accordion da tela inicial). Puro: recebe o que está instalado e devolve as coleções, sem Svelte e sem armazenamento.
//
// Quatro coisas distinguem uma coleção: o nome, a contagem, se os hinos têm número NA TELA (`numerado`) e a ordem. O número continua sendo a chave técnica de
// tudo (gravações, posição, recentes, favoritos, "Só a minha voz"); `numerado` só decide o que se mostra (docs/FORMATO.md, "Número na tela").
import type { Hino } from "../biblioteca.svelte";
import { tituloDoHino } from "../titulo";

/** `principal` é o hinário (o único numerado por padrão), `extra` é um pacote extra de hinos e `exemplos` são os hinos de exemplo embutidos. */
export type TipoDeColecao = "principal" | "extra" | "exemplos";

export type Colecao = {
  /** `principal` para o hinário (o `id` dele é de qualquer texto, e `principal` o Rust já reserva para os extras, então nunca colide), o `id` do pacote extra (validado) ou `exemplo`. É a chave do estado aberto/fechado e parte dos ids do DOM. */
  id: string;
  tipo: TipoDeColecao;
  /** O nome que vem do hinário ou do pacote ("Hinário 5", "Natal"); vazio nos exemplos (a tela traduz). */
  nome: string;
  /** Os hinos têm número na tela? Só o hinário (salvo `numerado: false`) e os extras sem `numerado: false`; os exemplos nunca. */
  numerado: boolean;
  /** Em ordem: a do pacote nas coleções numeradas (por número, no conteúdo real) e pelo título (no idioma da interface) nas outras. */
  hinos: Hino[];
  /** Aberta quando a pessoa ainda não escolheu: a principal; na falta dela (só os exemplos), a dos exemplos. */
  abertaPorPadrao: boolean;
};

/** O que o modelo lê do conteúdo instalado: o hinário principal ou o de exemplo, e os pacotes extras na ordem em que o índice os traz. */
export type EntradaDeColecoes = {
  principal: { id: string; nome: string; hinos: Hino[]; exemplo: boolean; numerado?: boolean | null } | null;
  extras: { id: string; nome: string; hinos: Hino[]; numerado?: boolean | null }[];
  /** Os `id` dos pacotes do índice remoto, na ordem dele: ordena os pacotes extras que o app não conhece. */
  ordemDoIndice?: readonly string[];
  idioma: string;
};

/** A ordem dos pacotes extras CONHECIDOS: fixa, para a lista não mudar de lugar conforme o índice. Os demais vêm depois, na ordem do índice. */
export const ORDEM_CONHECIDA = ["tradicionais", "natal"] as const;

/** Posição de um pacote extra: os conhecidos pela ordem fixa; os desconhecidos pela do índice; e os instalados que o índice não traz por último (entre si, por `id`). */
function posicao(id: string, indice: readonly string[]): number {
  const conhecido = (ORDEM_CONHECIDA as readonly string[]).indexOf(id);
  if (conhecido >= 0) return conhecido;
  const doIndice = indice.indexOf(id);
  return doIndice >= 0 ? ORDEM_CONHECIDA.length + doIndice : Number.MAX_SAFE_INTEGER;
}

const porId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Os hinos em ordem alfabética do título no idioma da interface (sem distinguir maiúscula nem acento; o número só desempata, e é só uma chave técnica). */
function porTitulo(hinos: readonly Hino[], idioma: string): Hino[] {
  const tit = (h: Hino) => tituloDoHino(h, idioma);
  return [...hinos].sort((a, b) => tit(a).localeCompare(tit(b), idioma, { sensitivity: "base", numeric: true }) || a.numero - b.numero);
}

/** Numerada: a ordem do pacote, como a lista sempre mostrou (o conversor já a entrega por número; reordenar aqui mudaria o que a pessoa vê). */
const doPacote = (hinos: readonly Hino[]): Hino[] => [...hinos];

function doPrincipal(p: NonNullable<EntradaDeColecoes["principal"]>, idioma: string): Colecao {
  if (p.exemplo) return { id: "exemplo", tipo: "exemplos", nome: "", numerado: false, hinos: porTitulo(p.hinos, idioma), abertaPorPadrao: true };
  const numerado = p.numerado !== false;
  return { id: "principal", tipo: "principal", nome: p.nome, numerado, hinos: numerado ? doPacote(p.hinos) : porTitulo(p.hinos, idioma), abertaPorPadrao: true };
}

function doExtra(e: EntradaDeColecoes["extras"][number], idioma: string): Colecao {
  const numerado = e.numerado !== false;
  return { id: e.id, tipo: "extra", nome: e.nome, numerado, hinos: numerado ? doPacote(e.hinos) : porTitulo(e.hinos, idioma), abertaPorPadrao: false };
}

/**
 * As coleções em ordem: o Hinário (principal), os pacotes extras e, por último, os Exemplos.
 *
 * A ordem dos extras é fixa para os conhecidos (`tradicionais`, `natal`) e, para um pacote que o app não conhece, a do índice (o que o catálogo remoto publica
 * primeiro aparece primeiro, e um pacote novo não precisa de uma versão nova do app); o instalado que o índice não traz fecha o grupo, por `id`. Os Exemplos ficam no
 * fim. Coleção sem hinos não aparece.
 * Os exemplos só existem enquanto NENHUM pacote está importado (`exemplo: true` no pacote principal e nenhum extra com hinos): com só um pacote EXTRA instalado e sem o
 * hinário, a lista é simples com os hinos dele e os Exemplos somem (antes da coleção, a lista misturava os exemplos com os extras).
 */
export function montarColecoes(e: EntradaDeColecoes): Colecao[] {
  const indice = e.ordemDoIndice ?? [];
  const extras = [...e.extras].sort((a, b) => posicao(a.id, indice) - posicao(b.id, indice) || porId(a, b)).map((x) => doExtra(x, e.idioma));
  const principal = e.principal ? doPrincipal(e.principal, e.idioma) : null;
  const comHinos = extras.filter((c) => c.hinos.length > 0);
  // Os Exemplos não são um pacote importado: são o conteúdo de quem ainda não importou nada, e somem assim que há um pacote (hinário ou extra).
  const exemplos = principal?.tipo === "exemplos" && comHinos.length === 0 ? [principal] : [];
  const hinario = principal && principal.tipo !== "exemplos" ? [principal] : [];
  return [...hinario, ...comHinos, ...exemplos].filter((c) => c.hinos.length > 0);
}

/** O accordion só existe com DUAS ou mais coleções (como os Exemplos nunca convivem com um pacote, isso é "mais de um pacote importado"): com uma só (ou nenhuma) a lista é direta, sem cabeçalho de coleção. Também decide se a busca rotula o resultado com a coleção. */
export const comAcordeao = (colecoes: readonly Colecao[]): boolean => colecoes.length >= 2;
