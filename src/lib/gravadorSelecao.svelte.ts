// A seleção do modo "Selecionar" da lista de gravações: quais ids estão marcados. As ações sobre eles (apagar, favoritar) ficam em `LoteDeGravacoes`, que estende esta classe.

export class SelecaoDeGravacoes {
  selecionando = $state(false);
  /** Os ids marcados. Pode guardar um id que o filtro escondeu ou que já foi apagado: quem usa cruza com a lista de agora. `$state.raw`: o conjunto é trocado por cópia. */
  selecionadas = $state.raw<ReadonlySet<string>>(new Set());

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
}
