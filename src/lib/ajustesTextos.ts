// Os textos de resumo da tela Ajustes (o do cartão Conteúdo, o de cada instrumento e o da ação única das partituras), montados à parte do componente.
// Leem os estados do app (hinário, partituras, sons) direto: chamadas dentro de um `$derived` continuam reativas.
import type { Tr } from "./ajustesAcoes";
import { biblioteca } from "./biblioteca.svelte";
import { hinario } from "./hinario/hinario.svelte";
import { i18n } from "./i18n/index.svelte";
import { porcentagemTotal } from "./pacote";
import type { LojaDoTom } from "./partituras/partituras.svelte";
import { partituras } from "./partituras/partituras.svelte";
import { sons } from "./sons/pacotes.svelte";
import { formatarMB } from "./sons/formato";

export type ResumoDoConteudo = { texto: string; alerta: boolean };
/** O que a página sabe e o resumo precisa: quantos hinos e partituras há e se algum som está instalado. */
export type DadosDoResumo = { instaladas: number; quantosHinos: number; algumSomInstalado: boolean; temErroNasPartituras: boolean };

type Prefixo = "hinario" | "partituras" | "sons";
type Andamento = { fase: Parameters<typeof porcentagemTotal>[0]; progresso: number };

const TITULOS: Record<Prefixo, "ajustes.hinario" | "partituras.titulo" | "sons.titulo"> = { hinario: "ajustes.hinario", partituras: "partituras.titulo", sons: "sons.titulo" };
const FASES_ATIVAS = ["baixando", "conferindo", "instalando"];

const comTexto = (texto: string): ResumoDoConteudo => ({ texto, alerta: false });
const ativa = (a: Andamento): boolean => FASES_ATIVAS.includes(a.fase);

type DownloadAtivo = { prefixo: Prefixo; andamento: Andamento };

/** O primeiro download em andamento, na ordem hinário, partituras, sons (o progresso fica DENTRO do cartão e não se veria com ele fechado). */
function downloadAtivo(): DownloadAtivo | null {
  if (ativa(hinario.andamento)) return { prefixo: "hinario", andamento: hinario.andamento };
  const tom = partituras.tons.find((l) => ativa(l.andamento));
  if (tom) return { prefixo: "partituras", andamento: tom.andamento };
  const som = sons.pacotes.map((p) => sons.andamento(p.id)).find(ativa);
  return som ? { prefixo: "sons", andamento: som } : null;
}

function textoDoDownload(t: Tr, { prefixo, andamento: a }: DownloadAtivo): string {
  const fase = a.fase === "baixando" ? t(`${prefixo}.baixando` as const, { n: porcentagemTotal(a.fase, a.progresso) }) : t(`${prefixo}.${a.fase === "conferindo" ? "conferindo" : "instalando"}` as const);
  return `${t(TITULOS[prefixo])}: ${fase}`;
}

const sonsNoResumo = (t: Tr, d: DadosDoResumo): string => (d.algumSomInstalado ? t("ajustes.resumo_sons") : t("ajustes.resumo_sem_sons"));
const partiturasNoResumo = (t: Tr, d: DadosDoResumo): string => (d.instaladas > 0 ? i18n.tn("plural.partituras", d.instaladas) : t("ajustes.resumo_sem_partituras"));

/** Só as quantidades (o nome do hinário já está no bloco dele): "480 hinos · 480 partituras · sons gravados"; com tantas partituras quanto hinos, junta: "480 hinos/partituras · sons gravados". */
function resumoDasQuantidades(t: Tr, d: DadosDoResumo): string {
  const sonsTexto = sonsNoResumo(t, d);
  if (!biblioteca.pacote) return `… · ${sonsTexto}`;
  if (biblioteca.pacote.exemplo) return `${t("ajustes.resumo_exemplo")} · ${partiturasNoResumo(t, d)} · ${sonsTexto}`;
  const juntas = d.instaladas > 0 && d.instaladas === d.quantosHinos;
  const partes = juntas ? [i18n.tn("plural.hinos_partituras", d.quantosHinos)] : [i18n.tn("plural.hinos", d.quantosHinos), partiturasNoResumo(t, d)];
  return [...partes, sonsTexto].join(" · ");
}

/**
 * O resumo do cartão Conteúdo: o hinário, as partituras e os sons. Durante um download ou depois de um erro, mostra isso (com ícone no erro),
 * porque o progresso e o aviso ficam DENTRO do cartão e não se veriam com ele fechado.
 */
export function resumoDoConteudo(t: Tr, d: DadosDoResumo): ResumoDoConteudo {
  const algumErro = hinario.andamento.fase === "erro" || d.temErroNasPartituras || sons.pacotes.some((p) => sons.andamento(p.id).fase === "erro");
  if (algumErro) return { texto: t("ajustes.resumo_erro"), alerta: true };
  const ativo = downloadAtivo();
  return comTexto(ativo ? textoDoDownload(t, ativo) : resumoDasQuantidades(t, d));
}

/** "clarinete, trompete… · 480 partituras · 19,4 MB · Instalada" ou "… · 19,4 MB · Não instalada" (o de cada tom). `embutidas`: só o exemplo, com as partituras do próprio app. */
export function estadoDoTom(t: Tr, l: LojaDoTom, embutidas: boolean): string {
  const quantas = i18n.tn("plural.partituras", l.numeros.length);
  const instalada = l.desatualizada ? `${t("partituras.instalada")} · ${t("partituras.atualizacao")}` : t("partituras.instalada");
  const estado = !l.instalado ? t("partituras.nao_instalada") : embutidas ? t("partituras.embutidas", { total: quantas }) : instalada;
  return [t(`partituras.instr.${l.tom}`), !embutidas && l.instalado ? quantas : null, formatarMB(l.bytes, i18n.idioma), estado].filter(Boolean).join(" · ");
}

function chaveDaAcao(baixar: LojaDoTom[], atualizar: LojaDoTom[]): "partituras.acao_ambos" | "partituras.acao_baixar" | "partituras.acao_atualizar" {
  if (baixar.length > 0 && atualizar.length > 0) return "partituras.acao_ambos";
  return baixar.length > 0 ? "partituras.acao_baixar" : "partituras.acao_atualizar";
}

/** A ação única das partituras: o que será baixado e/ou atualizado, o tamanho somado e o rótulo do botão. `null` sem nada a fazer. */
export function acaoDasPartituras(t: Tr): { rotulo: string; resumo: string } | null {
  const baixar = partituras.aBaixar;
  const atualizar = partituras.aAtualizar;
  if (baixar.length + atualizar.length === 0) return null;
  const nome = (l: LojaDoTom) => t(`partituras.tom.${l.tom}`);
  const tamanho = formatarMB([...baixar, ...atualizar].reduce((soma, l) => soma + l.bytes, 0), i18n.idioma);
  const partes = [baixar.length > 0 ? t("partituras.vai_baixar", { lista: baixar.map(nome).join(", ") }) : null, atualizar.length > 0 ? t("partituras.vai_atualizar", { lista: atualizar.map(nome).join(", ") }) : null];
  return { rotulo: t(chaveDaAcao(baixar, atualizar), { tamanho }), resumo: partes.filter(Boolean).join(" · ") };
}
