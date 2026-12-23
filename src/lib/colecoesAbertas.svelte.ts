// Quais coleções da lista de hinos estão abertas. Fica fora do componente porque a tela inicial é desmontada ao abrir um hino, e é lembrado no aparelho
// (`prefs.colecoes-abertas`), então vale depois de fechar o app. A coleção que a pessoa nunca abriu nem fechou segue o padrão dela (o hinário, ou os exemplos, aberto).
import { lerColecoes, limitarColecoes, salvarColecoes, type ColecoesAbertas } from "./preferencias-colecoes";

let escolhas = $state<ColecoesAbertas>(lerColecoes());

export const colecoesAbertas = {
  /** Aberta? A escolha da pessoa, ou `padrao` se ela nunca mexeu nesta coleção. */
  esta: (id: string, padrao: boolean): boolean => (Object.hasOwn(escolhas, id) ? escolhas[id] : padrao), // `hasOwn`: um id como `constructor` não pode ler o do objeto
  /** Grava a escolha da pessoa (abrir ou fechar) para a coleção `id`. */
  definir(id: string, aberta: boolean) {
    const { [id]: _antiga, ...resto } = escolhas;
    escolhas = limitarColecoes({ ...resto, [id]: aberta }); // a escolha nova fica por último: o que passar do limite é a mais antiga
    salvarColecoes(escolhas);
  },
};
