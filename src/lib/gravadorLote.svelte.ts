// As ações em lote da lista de gravações (I-39): o modo "Selecionar", apagar e favoritar várias, e o diálogo "Liberar espaço". O estado da lista (`ListaDeGravacoes`) segue sendo dela; aqui só se
// escolhe o que mexer e se pede a ela. A confirmação de apagar vem de um diálogo com a quantidade e o espaço (sem o prazo de 4 s das gravações avulsas).
import { tick } from "svelte";
import { gravacoes } from "./gravacoes";
import type { ListaDeGravacoes } from "./gravadorLista.svelte";
import { focarVizinhoOuTitulo } from "./gravadorFoco";

export class LoteDeGravacoes {
  selecionando = $state(false);
  /** Os ids marcados. Pode guardar um id que o filtro escondeu ou que já foi apagado: quem usa cruza com a lista de agora. `$state.raw`: o conjunto é trocado por cópia. */
  selecionadas = $state.raw<ReadonlySet<string>>(new Set());
  /** O diálogo de "apagar as marcadas" está aberto. */
  confirmando = $state(false);
  /** O diálogo de "Liberar espaço" está aberto. */
  liberando = $state(false);
  /** Uma ação em lote está gravando (os botões do diálogo ficam parados). */
  ocupado = $state(false);

  readonly #lista: ListaDeGravacoes;

  constructor(lista: ListaDeGravacoes) {
    this.#lista = lista;
  }

  entrar(): void {
    this.selecionando = true;
  }

  sair(): void {
    this.selecionando = false;
    this.selecionadas = new Set();
  }

  alternar(id: string): void {
    const novo = new Set(this.selecionadas);
    if (!novo.delete(id)) novo.add(id);
    this.selecionadas = novo;
  }

  /** Marca exatamente estes ids ("Selecionar as filtradas") ou, com a lista vazia, nenhum. */
  marcar(ids: readonly string[]): void {
    this.selecionadas = new Set(ids);
  }

  /** Esc sai do modo de seleção (com um diálogo aberto, o Esc é dele). */
  aoTeclar = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.isComposing) return;
    if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable], dialog")) return; // o Esc de um campo (limpar a busca) ou de um diálogo é dele
    if (e.key === "Escape" && this.selecionando && !this.confirmando && !this.liberando) this.sair();
  };

  /** Apaga várias numa transação só. Devolve se deu certo; o foco vai ao título da lista. */
  async apagar(ids: readonly string[]): Promise<boolean> {
    if (ids.length === 0) return true;
    this.ocupado = true;
    try {
      await gravacoes.apagarVarias(ids);
      this.#lista.remover(ids);
      this.#lista.erroAcao = false;
      return true;
    } catch (e) {
      console.warn("gravador: não foi possível apagar várias", e);
      this.#lista.erroAcao = true;
      return false;
    } finally {
      this.ocupado = false;
    }
  }

  /** O diálogo de "apagar as marcadas" confirmou: apaga e sai da seleção. */
  async apagarMarcadas(ids: readonly string[]): Promise<void> {
    if (!(await this.apagar(ids))) return;
    this.confirmando = false;
    this.sair();
    await tick(); // o diálogo e o botão que o abriu saem do DOM: só então o foco pode ir ao título da lista
    focarVizinhoOuTitulo(undefined);
  }

  /** Favorita (ou tira a estrela de) várias numa transação só e sai da seleção. Quem já não existia sai da lista. */
  async favoritar(ids: readonly string[], favorita: boolean): Promise<boolean> {
    if (ids.length === 0 || this.ocupado) return true;
    this.ocupado = true;
    const mudancas = { favorita };
    try {
      const feitas = await gravacoes.atualizarVarias(ids, mudancas);
      const vivas = new Set(feitas.map((m) => m.id));
      this.#lista.aplicar(feitas);
      this.#lista.remover(ids.filter((id) => !vivas.has(id)));
      this.sair();
      return true;
    } catch (e) {
      console.warn("gravador: não foi possível alterar várias", e);
      this.#lista.erroAcao = true;
      return false;
    } finally {
      this.ocupado = false;
    }
  }
}
