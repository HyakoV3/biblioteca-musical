// A lista de gravações guardadas (a aba Gravador): ler tudo, apagar, renomear/favoritar e "Apagar todas", com o foco devolvido a um lugar sensato. A tela só mostra isto.
// O estado (as gravações, os erros, a janela) é de `EstadoDaListaDeGravacoes`.
import { tick } from "svelte";
import { apagarCopiasEnviadas } from "./compartilhar";
import { gravacaoTocando } from "./gravacaoTocando.svelte";
import { gravacoes, type MetaGravacao, type Mudancas } from "./gravacoes";
import { focarVizinhoOuTitulo, itemTemOFoco, recuperarFoco, vizinhoNaOrdem } from "./gravadorFoco";
import { EstadoDaListaDeGravacoes, novoRegistro } from "./gravadorListaBase.svelte";
import { PAGINA, mesclar } from "./organizar";
import { LoteDeGravacoes } from "./gravadorLote.svelte";

export { ESPERA_DA_CONFIRMACAO_MS } from "./gravadorListaBase.svelte";

export class ListaDeGravacoes extends EstadoDaListaDeGravacoes {
  readonly lote = new LoteDeGravacoes(this); // as ações em lote (selecionar, apagar e favoritar várias)
  /** Numera as leituras: "Apagar todas" ou uma leitura mais nova descarta a anterior. */
  #carga = 0;
  /** Os ids na ordem da tela (destaques e janela), para saber para onde o foco vai. */
  readonly #ordem: () => string[];

  constructor(ordem: () => string[]) {
    super();
    this.#ordem = ordem;
  }

  /** Lê todos os metadados de uma vez e os mescla com o que mudou durante a leitura. */
  async carregarTudo(): Promise<void> {
    const minha = ++this.#carga;
    const meu = (this.registro = novoRegistro());
    try {
      const lidas = await gravacoes.listarTodas();
      if (this.destruida || minha !== this.#carga) return; // "Apagar todas" ou uma leitura mais nova aconteceu no meio: esta é do passado
      this.todas = mesclar(lidas, meu);
      this.erroCarga = false;
    } catch (e) {
      console.warn("gravador: não foi possível ler as gravações", e);
      if (minha === this.#carga) this.erroCarga = true;
    } finally {
      if (minha === this.#carga) [this.registro, this.listaPronta] = [null, true];
    }
  }

  /** Muda o nome ou a estrela de uma gravação. Se ela já não existe (apagada em outro lugar), sai da lista. Devolve se deu certo. */
  async atualizarUma(id: string, mudancas: Mudancas): Promise<boolean> {
    // O foco não pode se perder quando a mudança TIRA o item da lista (tirar a estrela com o filtro "Favoritas"), nem quando o MOVE (da janela para o destaque: o navegador tira o foco
    // de um nó movido): vai ao item seguinte, ao próprio item ou, sem nenhum, ao título.
    const vizinho = vizinhoNaOrdem(this.#ordem(), id);
    const tinhaFoco = itemTemOFoco(id);
    const focoAntes = { vizinho, tinhaFoco };
    try {
      const novo = await gravacoes.atualizar(id, mudancas);
      if (novo) this.aplicar([novo]);
      else this.remover([id]); // apagada em outro lugar: sai da lista como em `apagarUma`
      await recuperarFoco(id, focoAntes);
      return true;
    } catch (e) {
      console.warn("gravador: não foi possível salvar a alteração", e);
      return false;
    }
  }

  async apagarUma(id: string): Promise<void> {
    // Para onde vai o foco: o item seguinte da tela (ou o anterior); sem nenhum, o título da lista.
    const vizinho = vizinhoNaOrdem(this.#ordem(), id);
    try {
      await gravacoes.apagar(id);
      this.remover([id]);
      this.erroAcao = false;
      await tick();
      focarVizinhoOuTitulo(vizinho);
    } catch (e) {
      console.warn("gravador: não foi possível apagar", e);
      this.erroAcao = true;
    }
  }

  /** O primeiro toque pede confirmação (que expira); o segundo apaga tudo. */
  async apagarTodas(): Promise<void> {
    if (!this.confirmacao.pedida) {
      this.confirmacao.pedir();
      return;
    }
    this.confirmacao.cancelar();
    try {
      await gravacoes.apagarTodas();
      // As cópias que o "Enviar" deixou no cache do Android também saem. Se alguma não sair, as gravações do app já foram apagadas: fica só o registro no console.
      if (!apagarCopiasEnviadas()) console.warn("gravador: não consegui apagar todas as cópias enviadas do cache do aparelho");
      this.#zerar();
    } catch (e) {
      console.warn("gravador: não foi possível apagar tudo", e);
      this.erroAcao = true;
    }
  }

  /** Tudo apagado: uma leitura em andamento é descartada (traria gravações que já não existem); se apagar falhar, ela segue. */
  #zerar(): void {
    this.#carga++;
    this.registro = null;
    this.todas = [];
    this.listaPronta = true; // sabemos o que há: nada
    gravacaoTocando.parar();
    this.lote.sair();
    this.novaId = null;
    this.mostrando = PAGINA;
    this.erroAcao = this.erroCarga = false;
  }
}
