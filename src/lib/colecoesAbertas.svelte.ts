// Quais coleções da lista de hinos estão abertas. Fica fora do componente porque a tela inicial é desmontada ao abrir um hino, e é lembrado no aparelho
// (`prefs.colecoes-abertas`), então vale depois de fechar o app. A coleção que a pessoa nunca abriu nem fechou segue o padrão dela (o hinário, ou os exemplos, aberto).
import { lerColecoes, salvarColecoes, type ColecoesAbertas } from "./preferencias-colecoes";

let escolhas = $state<ColecoesAbertas>(lerColecoes());

export const colecoesAbertas = {
  /** Aberta? A escolha da pessoa, ou `padrao` se ela nunca mexeu nesta coleção. */
  esta: (id: string, padrao: boolean): boolean => escolhas[id] ?? padrao,
  /** Grava a escolha da pessoa (abrir ou fechar) para a coleção `id`. */
  definir(id: string, aberta: boolean) {
    escolhas = { ...escolhas, [id]: aberta };
    salvarColecoes(escolhas);
  },
};
