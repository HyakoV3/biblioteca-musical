// O "Versão e estado" de Ajustes (I-27): o que quem testa precisa dizer ao relatar um problema (qual APK, qual hinário, quantas partituras). A montagem do texto é PURA:
// recebe os números já prontos e devolve as linhas, para o teste não depender dos estados do app. Nada aqui sai do aparelho: o texto só é copiado se a pessoa tocar em "Copiar".
import type { Chave } from "./i18n/pt";
import type { Nivel } from "./modoLeve";

type Tr = (chave: Chave, params?: Record<string, string | number>) => string;
type Plural = (base: "plural.hinos" | "plural.partituras", n: number) => string;

export type TomDoEstado = { nome: string; partituras: number; versao: string | null; desatualizado: boolean };
/** Um pacote extra de hinos instalado: sem dados pessoais (só o id, a versão, quantos hinos e a faixa). */
export type ExtraDoEstado = { id: string; hinos: number; faixa: [number, number] | null; versao: string | null; desatualizado: boolean };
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
  /** Os pacotes extras de hinos instalados (lista vazia: nenhum). */
  extras: ExtraDoEstado[];
  /** Quantos pacotes de sons gravados estão instalados, de quantos. */
  sons: { instalados: number; total: number };
  /** O nível de qualidade do som do hino que vale agora (a escolha da pessoa ou o padrão). */
  nivel: Nivel;
  idioma: string;
  /** O carregamento do conteúdo falhou (o texto já traduzido) ou `null`. */
  erro: string | null;
};

export type LinhaDoEstado = { rotulo: string; valor: string };

const oito = (sha: string | null | undefined): string | null => (sha ? sha.slice(0, 8) : null);

/** O que a montagem precisa para falar: a tradução e o plural. */
export type Textos = { t: Tr; plural: Plural };

/** O que se diz do pacote de um tom: a versão (ou que não há registro) e se há atualização. */
function detalheDoPacote({ t }: Textos, tom: TomDoEstado): string[] {
  const v = oito(tom.versao);
  const partes = [v ? t("estado.pacote", { v }) : t("estado.pacote_sem_registro")];
  if (tom.desatualizado) partes.push(t("estado.atualizacao"));
  return partes;
}

function textoDoTom(i: Textos & { embutidas: boolean }, tom: TomDoEstado): string {
  const origem = i.embutidas ? [i.t("estado.embutidas")] : detalheDoPacote(i, tom);
  return [`${tom.nome}: ${i.plural("plural.partituras", tom.partituras)}`, ...origem].join(" · ");
}

function textoDosTons(i: Textos, d: DadosDoEstado): string {
  if (d.tons.length === 0) return i.t("estado.nenhuma");
  return d.tons.map((x) => textoDoTom({ ...i, embutidas: d.embutidas }, x)).join("; ");
}

/** "tradicionais: 4 hinos · faixa 1001-1999 · pacote 1234abcd · atualização disponível". */
function textoDoExtra(i: Textos, x: ExtraDoEstado): string {
  const { t, plural } = i;
  const faixa = x.faixa ? [t("estado.faixa", { a: x.faixa[0], b: x.faixa[1] })] : [];
  const atualizacao = x.desatualizado ? [t("estado.atualizacao")] : [];
  const v = oito(x.versao);
  return [`${x.id}: ${plural("plural.hinos", x.hinos)}`, ...faixa, v ? t("estado.pacote", { v }) : t("estado.pacote_sem_registro"), ...atualizacao].join(" · ");
}

const textoDosExtras = (i: Textos, extras: ExtraDoEstado[]): string => (extras.length === 0 ? i.t("estado.nenhum") : extras.map((x) => textoDoExtra(i, x)).join("; "));

function textoDoHinario({ t, plural }: Textos, h: DadosDoEstado["hinario"]): string {
  return h ? `${h.nome} (${h.id}) · ${plural("plural.hinos", h.hinos)}` : t("ajustes.hinario_exemplo");
}

const linha = (rotulo: string, valor: string): LinhaDoEstado => ({ rotulo, valor });

const linhaDoErro = ({ t }: Textos, erro: string | null): LinhaDoEstado[] => (erro ? [linha(t("estado.erro"), erro)] : []);

/** As linhas do estado, na ordem em que aparecem na tela e no texto copiado. */
export function linhasDoEstado(i: Textos, d: DadosDoEstado): LinhaDoEstado[] {
  const { t } = i;
  return [
    linha(t("estado.versao"), `${d.versao} (${d.commit})`),
    linha(t("estado.hinario"), textoDoHinario(i, d.hinario)),
    linha(t("estado.hinario_apk"), oito(d.hinarioDoApk) ?? t("estado.nenhum")),
    linha(t("estado.partituras"), textoDosTons(i, d)),
    linha(t("estado.extras"), textoDosExtras(i, d.extras)),
    linha(t("estado.sons"), t("estado.sons_de", { n: d.sons.instalados, total: d.sons.total })),
    linha(t("estado.qualidade_som"), t(`leve.nivel.${d.nivel}`)),
    linha(t("estado.idioma"), d.idioma),
    ...linhaDoErro(i, d.erro),
  ];
}

/** O texto para colar num relato: o título e uma linha por item. */
export const textoDoEstado = (t: Tr, linhas: LinhaDoEstado[]): string => [t("estado.titulo_relato"), ...linhas.map((l) => `${l.rotulo}: ${l.valor}`)].join("\n");
