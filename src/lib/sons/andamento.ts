// O andamento do download de um pacote de sons (o que a tela mostra) e os atalhos para montá-lo.
import { ErroPacote, type CodigoErro } from "./extrair";

export type Andamento = {
  fase: "ocioso" | "baixando" | "conferindo" | "instalando" | "erro";
  /** 0 a 1, só durante o download. */
  progresso: number;
  /** Código do erro (para a tela traduzir), quando `fase` é "erro". */
  erro: CodigoErro | "outro" | "";
};

export const OCIOSO: Andamento = { fase: "ocioso", progresso: 0, erro: "" };

/** O andamento numa fase, com o progresso (0 a 1) e o código do erro, se houver. */
export const andamentoEm = (fase: Andamento["fase"], progresso = 0, erro: Andamento["erro"] = ""): Andamento => ({ fase, progresso, erro });

/** O código do erro para a tela traduzir: o do `ErroPacote`, ou "outro". */
export const codigoDoErro = (e: unknown): Andamento["erro"] => (e instanceof ErroPacote ? e.codigo : "outro");

/** Há um download, uma conferência ou uma gravação em curso? */
export const emCurso = (a: Andamento | undefined): boolean => ["baixando", "conferindo", "instalando"].includes(a?.fase ?? "");
