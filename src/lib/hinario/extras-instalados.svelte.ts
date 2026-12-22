// Os pacotes extras de hinos que estão instalados (vêm do Rust: `listar_pacotes_extras`) e a busca de um hino neles. O estado vive aqui, e não em `extras.svelte.ts`,
// para `biblioteca.hino()` poder achar também os hinos dos pacotes extras sem importar o ciclo de baixar e remover.
import type { Hino } from "../biblioteca.svelte";
import type { PartiturasInstaladas } from "../partituras/tipos";
import type { PacoteExtraInstalado } from "./extras-api";

let instalados = $state.raw<PacoteExtraInstalado[]>([]);

/** Um hino de pacote extra com o pacote a que pertence. */
export type HinoDeExtra = { hino: Hino; id: string; nome: string; idioma: string | null; partituras: PartiturasInstaladas };

const dePacote = (e: PacoteExtraInstalado): HinoDeExtra[] =>
  e.pacote ? e.pacote.hinario.hinos.map((hino) => ({ hino, id: e.id, nome: e.pacote!.hinario.hinario.nome, idioma: e.pacote!.hinario.hinario.idioma ?? null, partituras: e.pacote!.partituras })) : [];

export const extrasInstalados = {
  get lista(): readonly PacoteExtraInstalado[] {
    return instalados;
  },
  definir(novos: PacoteExtraInstalado[]) {
    instalados = novos;
  },
  /** Todos os hinos dos pacotes extras instalados, com o pacote de cada um. */
  get hinos(): HinoDeExtra[] {
    return instalados.flatMap(dePacote);
  },
  /** O hino `numero` e o pacote extra de onde vem; `null` se o número não é de nenhum pacote extra instalado (os números não se repetem: cada pacote tem a sua faixa). */
  achar: (numero: number): HinoDeExtra | null => instalados.flatMap(dePacote).find((x) => x.hino.numero === numero) ?? null,
};
