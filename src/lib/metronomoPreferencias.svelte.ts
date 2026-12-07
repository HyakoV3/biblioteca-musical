// As preferências do metrônomo (I-20): o andamento, o compasso e os recentes (o que fica guardado), e as mudanças que o núcleo confirma. `metronomo.svelte.ts` herda daqui.
import type { Metronomo } from "./metronomo";
import { adicionarRecente, lerMetronomo, salvarMetronomo, type Recente } from "./metronomoPrefs";

/** Guarda o andamento, o compasso e os recentes (o que o estado mostra). */
export const guardar = (e: { bpm: number; compasso: number; porTempo: boolean; recentes: Recente[] }): void =>
  salvarMetronomo({ bpm: e.bpm, compasso: e.compasso, porTempo: e.porTempo, recentes: e.recentes });

/** O andamento, o compasso e os recentes (o que fica guardado), e as mudanças que o núcleo confirma. */
export class PreferenciasDoMetronomo {
  bpm = $state(60);
  compasso = $state(4);
  /** Nos compostos: marcar só os tempos pontuados (de 3 em 3 colcheias) em vez de toda colcheia. */
  porTempo = $state(false);
  recentes = $state<Recente[]>([]);
  private carregado = false;

  constructor(protected readonly nucleo: Metronomo) {}

  /** Lê o que ficou guardado (só no navegador, uma vez). */
  carregar(): void {
    if (this.carregado || typeof localStorage === "undefined") return;
    this.carregado = true;
    const p = lerMetronomo();
    this.bpm = p.bpm;
    this.compasso = p.compasso;
    this.porTempo = p.porTempo;
    this.recentes = p.recentes;
    this.nucleo.definirBpm(p.bpm);
    this.nucleo.definirCompasso(p.compasso);
    this.nucleo.definirPorTempo(p.porTempo);
  }

  mudarPorTempo(porTempo: boolean): void {
    this.nucleo.definirPorTempo(porTempo);
    this.porTempo = this.nucleo.porTempo;
    guardar(this);
  }

  /** Quantas marcas (bolinhas) tem um compasso agora. */
  get cliquesPorCompasso(): number {
    return this.nucleo.cliquesPorCompasso;
  }

  mudarBpm(bpm: number): void {
    this.nucleo.definirBpm(bpm);
    this.bpm = this.nucleo.bpm;
    guardar(this);
  }

  mudarCompasso(compasso: number): void {
    this.nucleo.definirCompasso(compasso);
    this.compasso = this.nucleo.compasso;
    guardar(this);
  }

  /** Usa um item da lista: troca na hora o andamento e o compasso (ligado, segue tocando no novo). */
  usar(r: Recente): void {
    this.mudarCompasso(r.compasso);
    this.mudarBpm(r.bpm);
    this.recentes = adicionarRecente(this.recentes, { bpm: this.bpm, compasso: this.compasso });
    guardar(this);
  }

}
