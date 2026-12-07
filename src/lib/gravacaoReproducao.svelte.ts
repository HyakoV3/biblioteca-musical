// O player das gravações (I-40): um único `<audio>` fora de qualquer item, para o som seguir ao trocar de aba, filtrar a lista ou desmontar o item. O miniplayer, o item que toca e o serviço
// do Android leem o estado daqui. Esta classe não conhece o resto do app (recebe o que precisa em `Dependencias`); a instância do app, com as ligações reais, está em `gravacaoTocando.svelte.ts`.
// O estado está em `gravacaoReproducaoEstado.svelte.ts` e o `<audio>`, em `gravacaoReproducaoElemento.svelte.ts`.
import type { MetaGravacao } from "./gravacoes";
import { ElementoDaReproducao } from "./gravacaoReproducaoElemento.svelte";

export type { EstadoDaGravacao, Dependencias } from "./gravacaoReproducaoEstado.svelte";

export class ReproducaoDeGravacao extends ElementoDaReproducao {
  /** Toca esta gravação do começo (ou, se já é a atual, alterna pausar e continuar). */
  async alternarOuTocar(meta: MetaGravacao): Promise<void> {
    if (this.atual?.id === meta.id && this.estado !== "parado") return this.alternar();
    return this.tocar(meta);
  }

  async tocar(meta: MetaGravacao): Promise<void> {
    this.dep.pararOutros();
    const g = ++this.geracao;
    this.soltar();
    this.atual = meta;
    this.estado = "carregando";
    this.erroId = null;
    this.decorrido = 0;
    this.duracao = meta.segundos;
    try {
      await this.abrir(meta, g);
    } catch (e) {
      if (g !== this.geracao) return;
      if (e instanceof DOMException && e.name === "AbortError") return; // o `play()` foi interrompido por uma troca de `src`: a troca cuida do resto
      console.warn("gravador: não foi possível abrir a gravação", e);
      this.parar(meta.id);
    }
  }

  /** Pausa se toca, continua se está pausada; enquanto carrega, cancela o carregamento (o toque não se perde). */
  alternar(): void {
    const audio = this.audio;
    if (this.estado === "carregando") return this.parar();
    if (!audio || !this.atual) return;
    this.pausarOuRetomar(audio);
  }

  irPara(segundos: number): void {
    if (!this.audio || !this.atual) return;
    const alvo = Math.max(0, Math.min(segundos, this.duracao));
    this.correcao.saltar(this.audio, alvo);
    this.decorrido = alvo;
    this.revisao++;
  }

  parar(erroId: string | null = null): void {
    this.geracao++;
    this.soltar();
    this.atual = null;
    this.estado = "parado";
    this.decorrido = 0;
    this.duracao = 0;
    this.erroId = erroId;
  }
}
