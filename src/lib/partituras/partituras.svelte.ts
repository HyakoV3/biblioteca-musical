// Estado dos pacotes de partituras: um por tom (instrumento). Cada tom guarda o andamento do download e o que foi recusado na instalação; o que está
// INSTALADO vem do Rust (`biblioteca.pacote.partituras`, por tom). Usado pela tela Ajustes (Baixar e Remover por tom, e a escolha do tom mostrado), no mesmo
// molde dos sons gravados. Só um download de cada vez (a trava `instalando` é uma só).
import { biblioteca } from "../biblioteca.svelte";
import { tomAtivo, tonsInstalados } from "../partitura";
import { escolhaDoTom } from "./escolha.svelte";
import { criarLoja, type LojaDoTom } from "./loja.svelte";
import { MANIFESTO } from "./manifesto";
import type { Tom } from "./tipos";

export type { LojaDoTom };

/** Os tons que o manifesto publica, na ordem do manifesto (a ordem dos tons). */
const lojas = MANIFESTO.pacotes.map(criarLoja);

/** Os tons que a pessoa marcou em Ajustes para baixar (a lista só guarda a intenção; o que já está instalado é ignorado). */
let marcados = $state<Tom[]>([]);

/** O que o botão único de Ajustes faz: baixar os marcados que não estão instalados e atualizar os instalados desatualizados, na ordem dos tons. */
const pendentes = () => lojas.filter((l) => l.desatualizada || (marcados.includes(l.tom) && !l.instalado));

export const partituras = {
  /** Os tons que dá para baixar. */
  get tons(): readonly LojaDoTom[] {
    return lojas;
  },
  /** O tom de um pacote publicado, ou `undefined`. */
  de(tom: Tom): LojaDoTom | undefined {
    return lojas.find((l) => l.tom === tom);
  },
  /** Os tons marcados para baixar que ainda não estão instalados. */
  get aBaixar(): LojaDoTom[] {
    return lojas.filter((l) => marcados.includes(l.tom) && !l.instalado);
  },
  /** Os tons instalados com pacote mais novo disponível. */
  get aAtualizar(): LojaDoTom[] {
    return lojas.filter((l) => l.desatualizada);
  },
  marcado: (tom: Tom): boolean => marcados.includes(tom),
  marcar(tom: Tom, sim: boolean) {
    marcados = sim ? [...marcados.filter((t) => t !== tom), tom] : marcados.filter((t) => t !== tom);
  },
  /** Baixa e atualiza tudo o que está pendente, um tom de cada vez; para no primeiro erro (o que sobrou segue marcado). */
  async baixarPendentes() {
    for (const l of pendentes()) {
      await l.baixar();
      if (l.andamento.fase === "erro" || !l.instalado || l.desatualizada) break;
      marcados = marcados.filter((t) => t !== l.tom);
    }
  },
  /** Algum tom está baixando, conferindo ou instalando agora? */
  get ocupado(): boolean {
    return lojas.some((l) => ["baixando", "conferindo", "instalando"].includes(l.andamento.fase));
  },
  /** Os tons com alguma partitura instalada (inclusive as embutidas do exemplo, que são o tom Dó), na ordem dos tons. */
  get instalados(): Tom[] {
    return tonsInstalados(biblioteca.pacote?.partituras ?? {});
  },
  /** O tom que as partituras mostram: o escolhido, se estiver instalado, senão o primeiro instalado. `null` sem nenhum. */
  get ativo(): Tom | null {
    return tomAtivo(biblioteca.pacote?.partituras ?? {}, escolhaDoTom.atual);
  },
  /** Escolhe o tom a mostrar (lembrado neste aparelho); `emUso` é o que a tela mostrava, que vira o "anterior". */
  escolher(tom: Tom, emUso: Tom | null = tomAtivo(biblioteca.pacote?.partituras ?? {}, escolhaDoTom.atual)) {
    escolhaDoTom.escolher(tom, emUso);
  },
};
