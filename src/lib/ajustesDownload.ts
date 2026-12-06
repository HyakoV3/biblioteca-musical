// O texto do download em andamento no resumo do cartão Conteúdo (hinário, partituras ou sons). Separado de `ajustesTextos.ts`.
// Lê os estados do app direto: chamadas dentro de um `$derived` continuam reativas.
import type { Tr } from "./ajustesAcoes";
import { hinario } from "./hinario/hinario.svelte";
import { porcentagemTotal } from "./pacote";
import { partituras } from "./partituras/partituras.svelte";
import { sons } from "./sons/pacotes.svelte";

type Prefixo = "hinario" | "partituras" | "sons";
type Andamento = { fase: Parameters<typeof porcentagemTotal>[0]; progresso: number };

const TITULOS: Record<Prefixo, "ajustes.hinario" | "partituras.titulo" | "sons.titulo"> = { hinario: "ajustes.hinario", partituras: "partituras.titulo", sons: "sons.titulo" };
const FASES_ATIVAS = ["baixando", "conferindo", "instalando"];

const ativa = (a: Andamento): boolean => FASES_ATIVAS.includes(a.fase);

type DownloadAtivo = { prefixo: Prefixo; andamento: Andamento };

/** O primeiro download em andamento, na ordem hinário, partituras, sons (o progresso fica DENTRO do cartão e não se veria com ele fechado). */
export function downloadAtivo(): DownloadAtivo | null {
  if (ativa(hinario.andamento)) return { prefixo: "hinario", andamento: hinario.andamento };
  const tom = partituras.tons.find((l) => ativa(l.andamento));
  if (tom) return { prefixo: "partituras", andamento: tom.andamento };
  const som = sons.pacotes.map((p) => sons.andamento(p.id)).find(ativa);
  return som ? { prefixo: "sons", andamento: som } : null;
}

export function textoDoDownload(t: Tr, { prefixo, andamento: a }: DownloadAtivo): string {
  const fase = a.fase === "baixando" ? t(`${prefixo}.baixando` as const, { n: porcentagemTotal(a.fase, a.progresso) }) : t(`${prefixo}.${a.fase === "conferindo" ? "conferindo" : "instalando"}` as const);
  return `${t(TITULOS[prefixo])}: ${fase}`;
}
