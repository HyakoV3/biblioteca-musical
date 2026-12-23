// Organizar muitas gravações (I-39): busca, filtro, agrupar por dia, "mostrar mais" e a mesclagem da leitura completa com o que mudou durante ela. Tudo PURO (sem tela e sem banco), para se
// testar no Vitest com milhares de registros. A lista inteira de `meta` fica na memória (o áudio fica fora, em outra loja); só o que se desenha é paginado.
import { numeroDaConsulta, normalizar } from "./busca-hinos";
import { contextoValido } from "./contexto";
import { numeroNaTela } from "./numeroNaTela";
import { formatarData, type MetaGravacao, type Resumo } from "./gravacoes";

/** Quantas gravações aparecem por vez (e quantas mais cada "Mostrar mais" traz). */
export const PAGINA = 20;

export type Filtro = "todas" | "favoritas" | "hino" | "metronomo";
export type Consulta = { filtro: Filtro; busca: string };
export const SEM_FILTRO: Consulta = { filtro: "todas", busca: "" };

/** Da mais nova para a mais antiga; empata pelo id (a mesma ordem do índice `porData`). */
export const maisNovaPrimeiro = (a: MetaGravacao, b: MetaGravacao): number => b.criadaEm - a.criadaEm || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);

/** As versões locais (por id) de gravações cujo nome ou estrela mudou durante uma leitura. */
type Alteradas = ReadonlyMap<string, MetaGravacao>;

/** O que mudou desde o início da leitura: o salvo, o apagado e o alterado (nome ou estrela). */
export type MudancasDuranteALeitura = { salvas: readonly MetaGravacao[]; apagadas: ReadonlySet<string>; alteradas?: Alteradas };

/**
 * O que a lista mostra depois de uma leitura completa que começou antes de mudanças: o que foi LIDO e não foi apagado desde o início, mais o que foi SALVO desde o início e a leitura
 * não trouxe. Quem foi salvo e também foi lido entra uma vez só. A ordem é da mais nova para a mais antiga.
 */
export function mesclar(lidas: readonly MetaGravacao[], { salvas, apagadas, alteradas = new Map() }: MudancasDuranteALeitura): MetaGravacao[] {
  const porId = new Map<string, MetaGravacao>();
  for (const m of lidas) if (!apagadas.has(m.id)) porId.set(m.id, m);
  for (const m of salvas) if (!apagadas.has(m.id)) porId.set(m.id, m); // a versão salva vale (é a mais nova)
  // Nome ou estrela mudados DURANTE a leitura: a versão local vale (a leitura pode ter lido o valor antigo). Só vale para quem ainda existe.
  for (const [id, m] of alteradas) if (porId.has(id) && !apagadas.has(id)) porId.set(id, m);
  return [...porId.values()].sort(maisNovaPrimeiro);
}

/** Quantidade e espaço de uma lista (o resumo do cabeçalho, derivado da memória em vez de um cursor no banco). */
export function resumir(lista: readonly MetaGravacao[]): Resumo {
  let bytes = 0;
  for (const m of lista) bytes += Number.isFinite(m.bytes) ? m.bytes : 0;
  return { quantidade: lista.length, bytes };
}

/**
 * O texto onde a busca procura, já normalizado (sem acento, minúsculas): o nome mostrado, o hino do contexto (número e título) ou o metrônomo, e a data. `nomeDe` devolve o nome na
 * língua da tela. Calcular UMA vez por registro (quem chama guarda), e não a cada tecla.
 */
export function chaveDeBusca(m: MetaGravacao, nomeDe: (m: MetaGravacao) => string, dataDe: (m: MetaGravacao) => string): string {
  const c = contextoValido(m.contexto);
  // A palavra da origem entra nas três línguas da tela (pt, en e es): quem usa o app em inglês busca "metronome" ou "hymn 10".
  const contexto = c?.origem === "hino" && c.hino ? `hino hymn himno ${numeroNaTela(c.hino.numero) ? c.hino.numero : ""} ${c.hino.titulo}` : c?.origem === "metronomo" && c.metronomo ? `metronomo metronome ${c.metronomo.bpm} bpm` : "";
  return normalizar(`${nomeDe(m)} ${contexto} ${dataDe(m)}`);
}

/** A gravação entra no filtro de origem? */
export function passaNoFiltro(m: MetaGravacao, filtro: Filtro): boolean {
  if (filtro === "todas") return true;
  if (filtro === "favoritas") return m.favorita === true;
  return contextoValido(m.contexto)?.origem === filtro;
}

/**
 * As gravações que passam no filtro e na busca. Busca só de número ("10", "hino 10") vale como NÚMERO DE HINO (e não casa com a data "10/11" nem com "0:10"); senão, cada palavra da
 * busca tem de aparecer na chave (nome, hino, data). `chaveDe` devolve a chave já normalizada de cada registro.
 */
export function filtrar(lista: readonly MetaGravacao[], { consulta: c, chaveDe }: { consulta: Consulta; chaveDe: (m: MetaGravacao) => string }): MetaGravacao[] {
  const busca = normalizar(c.busca);
  const numero = busca ? numeroDaConsulta(c.busca) : null;
  const palavras = busca && numero === null ? busca.split(" ").filter(Boolean) : [];
  return lista.filter((m) => {
    if (!passaNoFiltro(m, c.filtro)) return false;
    const x = numero === null ? null : contextoValido(m.contexto);
    if (numero !== null) return x?.origem === "hino" && x.hino?.numero === numero && numeroNaTela(numero); // o número escondido não acha a gravação
    const chave = palavras.length === 0 ? "" : chaveDe(m); // sem palavras, `every` já dá `true`
    return palavras.every((p) => chave.includes(p));
  });
}

/** As primeiras `quantas` (a janela que se desenha). */
export const janela = <T>(lista: readonly T[], quantas: number): T[] => lista.slice(0, Math.max(0, Math.floor(quantas)));

// ---------- o nome mostrado ----------

type Tradutor = (chave: string, p?: Record<string, string | number>) => string;

/**
 * O nome que a tela mostra: o que a pessoa deu, ou um padrão com a data (com o ANO quando não é o corrente: sem ele, depois de um ano os nomes se repetem). Com contexto, o padrão diz o que
 * tocava: "Hino 10 · 25/11 14:30" ou "Metrônomo 65 bpm · 25/11 14:30". Nada disso é gravado: é derivado na exibição, então muda com o idioma.
 */
export function nomeDaGravacao(m: MetaGravacao, { t, idioma, agora = Date.now() }: { t: Tradutor; idioma: string; agora?: number }): string {
  if (m.titulo) return m.titulo;
  const data = formatarData(m.criadaEm, { idioma, comAno: new Date(m.criadaEm).getFullYear() !== new Date(agora).getFullYear() });
  const c = contextoValido(m.contexto);
  if (c?.origem === "hino" && c.hino) return numeroNaTela(c.hino.numero) ? t("gravador.nome_hino", { numero: c.hino.numero, data }) : t("gravador.nome_hino_sem_numero", { titulo: c.hino.titulo, data });
  if (c?.origem === "metronomo" && c.metronomo) return t("gravador.nome_metronomo", { bpm: c.metronomo.bpm, data });
  return t("gravador.nome", { data });
}

// O agrupamento por dia e a limpeza por idade ficam em organizarDias.ts; reexportados para quem já importa daqui.
export { PRAZOS_DE_LIMPEZA, agrupar, diaCivil, grupoDe, maisAntigasQue, type Grupo, type TipoDeGrupo } from "./organizarDias";
