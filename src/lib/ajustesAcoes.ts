// Ações e textos pequenos da tela Ajustes que não dependem do componente: remover o hinário, traduzir o erro de um som e montar as props de andamento de um `LinhaPacote`.
import { biblioteca } from "./biblioteca.svelte";
import { traduzirErro } from "./erros";
import type { Chave } from "./i18n/pt";
import { porcentagemTotal } from "./pacote";
import { reproducao } from "./reproducao.svelte";

export type Tr = (chave: Chave, params?: Record<string, string | number>) => string;
export type ResultadoDaAcao = { tipo: "sucesso" | "erro"; texto: string };

const removerELimparReproducao = async (): Promise<void> => {
  await biblioteca.remover();
  reproducao.limpar();
};

/** Remove o hinário instalado (volta ao pacote de exemplo) e diz, em texto, como foi. */
export const removerHinario = (t: Tr): Promise<ResultadoDaAcao> =>
  removerELimparReproducao().then(
    () => ({ tipo: "sucesso", texto: t("remover.ok") }),
    (err) => ({ tipo: "erro", texto: t("remover.erro", { erro: traduzirErro(String(err), t) }) }),
  );

const ERROS_DO_SOM = new Map<string, Chave>([
  ["rede", "sons.erro_rede"],
  ["armazenamento", "sons.erro_armazenamento"],
  ["outro", "sons.erro_outro"],
]);

/** Código do erro do download de um som -> a chave do texto traduzido (qualquer outro código é problema no arquivo). */
export const erroDoSom = (codigo: string): Chave => ERROS_DO_SOM.get(codigo) ?? "sons.erro_arquivo";

const FASES_COM_BARRA = ["baixando", "conferindo", "instalando"] as const;

/** As props de andamento de um LinhaPacote (fase, progresso e os textos de cada fase) a partir do andamento de um pacote. */
export function andamentoDe(t: Tr, prefixo: "hinario" | "partituras" | "sons", a: { fase: Parameters<typeof porcentagemTotal>[0]; progresso: number }) {
  const fase = FASES_COM_BARRA.find((f) => f === a.fase) ?? "ocioso";
  return {
    fase,
    progresso: a.progresso,
    textoBaixando: t(`${prefixo}.baixando` as const, { n: porcentagemTotal(a.fase, a.progresso) }),
    textoConferindo: t(`${prefixo}.conferindo` as const),
    textoInstalando: t(`${prefixo}.instalando` as const),
  } as const;
}
