// Os pacotes extras de hinos que estão instalados (vêm do Rust: `listar_pacotes_extras`) e a busca de um hino neles. O estado vive aqui, e não em `extras.svelte.ts`,
// para `biblioteca.hino()` poder achar também os hinos dos pacotes extras sem importar o ciclo de baixar e remover.
import type { Hino } from "../biblioteca.svelte";
import type { PartiturasInstaladas } from "../partituras/tipos";
import type { PacoteExtraInstalado } from "./extras-api";

/** Um hino de pacote extra com o pacote a que pertence. */
export type HinoDeExtra = { hino: Hino; id: string; nome: string; idioma: string | null; partituras: PartiturasInstaladas;
  /** Os hinos do pacote têm número na tela? (`hinario.numerado`; ausente = sim.) */ numerado: boolean };

const dePacote = (e: PacoteExtraInstalado): HinoDeExtra[] =>
  e.pacote ? e.pacote.hinario.hinos.map((hino) => ({ hino, id: e.id, nome: e.pacote!.hinario.hinario.nome, idioma: e.pacote!.hinario.hinario.idioma ?? null, partituras: e.pacote!.partituras, numerado: e.pacote!.hinario.hinario.numerado !== false })) : [];

/** O que se consulta o tempo todo (a lista de hinos roda isto por linha): montado UMA vez, quando os pacotes mudam, e não a cada consulta. */
type Montado = { lista: readonly PacoteExtraInstalado[]; hinos: HinoDeExtra[]; porNumero: Map<number, HinoDeExtra> };

function montar(lista: readonly PacoteExtraInstalado[]): Montado {
  const hinos = lista.flatMap(dePacote);
  return { lista, hinos, porNumero: new Map(hinos.map((x) => [x.hino.numero, x])) };
}

let atual = $state.raw<Montado>(montar([]));

export const extrasInstalados = {
  get lista(): readonly PacoteExtraInstalado[] {
    return atual.lista;
  },
  definir(novos: PacoteExtraInstalado[]) {
    atual = montar(novos);
  },
  /** Todos os hinos dos pacotes extras instalados, com o pacote de cada um. */
  get hinos(): HinoDeExtra[] {
    return atual.hinos;
  },
  /** O hino `numero` e o pacote extra de onde vem; `null` se o número não é de nenhum pacote extra instalado (os números não se repetem: cada pacote tem a sua faixa). */
  achar: (numero: number): HinoDeExtra | null => atual.porNumero.get(numero) ?? null,
};
