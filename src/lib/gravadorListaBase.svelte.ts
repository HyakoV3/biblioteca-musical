// O estado da lista de gravações guardadas (a aba Gravador): as gravações lidas, os avisos de erro, a janela mostrada e o que mudou durante uma leitura. A leitura, as ações (apagar, renomear, favoritar)
// e o foco ficam em `gravadorLista.svelte.ts`, que estende esta classe.
import { gravacaoTocando } from "./gravacaoTocando.svelte";
import type { MetaGravacao } from "./gravacoes";
import { PAGINA, mesclar } from "./organizar";
import { ConfirmacaoComPrazo } from "./confirmacaoComPrazo.svelte";

/** O tempo para confirmar "Apagar todas" antes de o botão voltar ao normal. */
export const ESPERA_DA_CONFIRMACAO_MS = 4000;

/**
 * O que mudou enquanto a leitura completa corria: o que foi SALVO e o que foi APAGADO desde o início dela. Ao chegar, a leitura é mesclada com isso (`mesclar`), em vez de substituir a lista
 * (senão uma gravação feita durante a leitura sumiria, e uma apagada voltaria).
 */
export type Registro = { salvas: MetaGravacao[]; apagadas: Set<string>; alteradas: Map<string, MetaGravacao> };
export const novoRegistro = (): Registro => ({ salvas: [], apagadas: new Set<string>(), alteradas: new Map<string, MetaGravacao>() });

export class EstadoDaListaDeGravacoes {
  /** Todas as gravações guardadas (só os metadados; o áudio fica no banco), da mais nova para a mais antiga. `$state.raw`: a lista é trocada por inteira, por cópia, sem um proxy por registro. */
  todas = $state.raw<MetaGravacao[]>([]);
  listaPronta = $state(false);
  /** A leitura da lista falhou: aparece o aviso com "Tentar de novo". */
  erroCarga = $state(false);
  /** Apagar ou mudar falhou. */
  erroAcao = $state(false);
  /** Quantas gravações a lista mostra (cresce de PAGINA em PAGINA com "Mostrar mais"). */
  mostrando = $state(PAGINA);
  /** A gravação que acabou de ser feita: aparece sempre, mesmo fora do filtro, até a próxima troca de filtro ou busca. */
  novaId = $state<string | null>(null);
  /** O primeiro toque em "Apagar todas" pede confirmação, que expira. */
  readonly confirmacao = new ConfirmacaoComPrazo(ESPERA_DA_CONFIRMACAO_MS);
  /** O componente foi desmontado: o que chegar depois (a leitura atrasada, a escrita atrasada de uma gravação) não pode mexer no que já não existe. */
  destruida = false;

  /** O que mudou durante a leitura em andamento; nulo fora de uma leitura. */
  protected registro: Registro | null = null;

  /** Põe uma gravação recém-guardada no topo da lista (e a marca como "nova", para ela não sumir de um filtro que não a inclui). */
  inserir(meta: MetaGravacao): void {
    this.registro?.salvas.push(meta);
    this.todas = mesclar(this.todas, { salvas: [meta], apagadas: new Set() });
    this.novaId = meta.id;
  }

  /** Tira da lista (e do que tocava e do "novo") o que já não existe. */
  remover(ids: readonly string[]): void {
    for (const id of ids) this.registro?.apagadas.add(id);
    const fora = new Set(ids);
    this.todas = this.todas.filter((m) => !fora.has(m.id));
    gravacaoTocando.pararSeFor(ids); // a que tocava e foi apagada cala (o item desmontado já não calava o som, que agora é global)
    if (this.novaId !== null && fora.has(this.novaId)) this.novaId = null;
  }

  /** Põe na lista as versões novas (nome ou estrela mudados) e as guarda para a mesclagem de uma leitura em andamento. */
  aplicar(novas: readonly MetaGravacao[]): void {
    for (const m of novas) {
      this.registro?.alteradas.set(m.id, m);
      gravacaoTocando.atualizarMeta(m); // o título do miniplayer acompanha o nome
    }
    const porId = new Map(novas.map((m) => [m.id, m]));
    this.todas = this.todas.map((m) => porId.get(m.id) ?? m);
    this.erroAcao = false;
  }

  destruir(): void {
    this.destruida = true;
    this.confirmacao.cancelar();
  }
}
