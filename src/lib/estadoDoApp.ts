// O "Versão e estado" de Ajustes (I-27): o que quem testa precisa dizer ao relatar um problema (qual APK, qual hinário, quantas partituras). A montagem do texto é PURA:
// recebe os números já prontos e devolve as linhas, para o teste não depender dos estados do app. Nada aqui sai do aparelho: o texto só é copiado se a pessoa tocar em "Copiar".
import type { Chave } from "./i18n/pt";

type Tr = (chave: Chave, params?: Record<string, string | number>) => string;
type Plural = (base: "plural.hinos" | "plural.partituras", n: number) => string;

export type TomDoEstado = { nome: string; partituras: number; versao: string | null; desatualizado: boolean };
export type DadosDoEstado = {
  versao: string;
  commit: string;
  /** O hinário instalado (`null` quando só o pacote de exemplo está no app). */
  hinario: { id: string; nome: string; hinos: number } | null;
  /** O hinário que ESTE APK sabe baixar (o SHA-256 do manifesto; só os 8 primeiros caracteres aparecem), ou `null` sem manifesto. */
  hinarioDoApk: string | null;
  /** Os tons com partitura. `embutidas`: são as do exemplo, que vêm dentro do app. */
  tons: TomDoEstado[];
  embutidas: boolean;
  /** Quantos pacotes de sons gravados estão instalados, de quantos. */
  sons: { instalados: number; total: number };
  idioma: string;
  /** O carregamento do conteúdo falhou (o texto já traduzido) ou `null`. */
  erro: string | null;
};

export type LinhaDoEstado = { rotulo: string; valor: string };

const oito = (sha: string | null | undefined): string | null => (sha ? sha.slice(0, 8) : null);

function textoDoTom(t: Tr, plural: Plural, tom: TomDoEstado, embutidas: boolean): string {
  const partes = [`${tom.nome}: ${plural("plural.partituras", tom.partituras)}`];
  if (embutidas) partes.push(t("estado.embutidas"));
  else {
    const v = oito(tom.versao);
    partes.push(v ? t("estado.pacote", { v }) : t("estado.pacote_sem_registro"));
    if (tom.desatualizado) partes.push(t("estado.atualizacao"));
  }
  return partes.join(" · ");
}

/** As linhas do estado, na ordem em que aparecem na tela e no texto copiado. */
export function linhasDoEstado(t: Tr, plural: Plural, d: DadosDoEstado): LinhaDoEstado[] {
  const hinario = d.hinario ? `${d.hinario.nome} (${d.hinario.id}) · ${plural("plural.hinos", d.hinario.hinos)}` : t("ajustes.hinario_exemplo");
  const linhas: LinhaDoEstado[] = [
    { rotulo: t("estado.versao"), valor: `${d.versao} (${d.commit})` },
    { rotulo: t("estado.hinario"), valor: hinario },
    { rotulo: t("estado.hinario_apk"), valor: oito(d.hinarioDoApk) ?? t("estado.nenhum") },
    { rotulo: t("estado.partituras"), valor: d.tons.length === 0 ? t("estado.nenhuma") : d.tons.map((x) => textoDoTom(t, plural, x, d.embutidas)).join("; ") },
    { rotulo: t("estado.sons"), valor: t("estado.sons_de", { n: d.sons.instalados, total: d.sons.total }) },
    { rotulo: t("estado.idioma"), valor: d.idioma },
  ];
  if (d.erro) linhas.push({ rotulo: t("estado.erro"), valor: d.erro });
  return linhas;
}

/** O texto para colar num relato: o título e uma linha por item. */
export const textoDoEstado = (t: Tr, linhas: LinhaDoEstado[]): string => [t("estado.titulo_relato"), ...linhas.map((l) => `${l.rotulo}: ${l.valor}`)].join("\n");
