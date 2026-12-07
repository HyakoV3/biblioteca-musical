// O lado de LEITURA do metrônomo (I-20): o andamento, o compasso, se está ligado e onde está a bolinha no instante visível. O controle (ligar, parar, agendar) fica em `Metronomo`.
import { BPM_PADRAO, COMPASSO_PADRAO, type Clique } from "./metronomoAgenda";
import { atrasoDeSaida } from "./metronomoClique";
import { ladoDoClique, posicaoDoPendulo, progressoNoCompasso, tempoAceso } from "./metronomoPosicao";

/** O estado que o metrônomo expõe (andamento, compasso, ligado) e quantos cliques tem um compasso. */
export class EstadoDoMetronomo {
  protected ctx: AudioContext | null = null;
  protected fila: Clique[] = [];
  protected _bpm = BPM_PADRAO;
  protected _compasso: number = COMPASSO_PADRAO;
  protected _ligado = false;
  /** Só nos compostos (6, 9 e 12): marcar só os tempos pontuados (de 3 em 3 colcheias) em vez de toda colcheia. */
  protected _porTempo = false;

  get ligado(): boolean {
    return this._ligado;
  }
  get bpm(): number {
    return this._bpm;
  }
  get compasso(): number {
    return this._compasso;
  }
  get porTempo(): boolean {
    return this._porTempo;
  }
  /** De quantas em quantas colcheias soa um clique: 3 com "só os tempos" num composto, senão 1. */
  protected get grupo(): 1 | 3 {
    return this._porTempo && this._compasso % 3 === 0 && this._compasso >= 6 ? 3 : 1;
  }
  /** Quantos cliques (marcas) tem um compasso agora: o compasso todo, ou um terço dele com "só os tempos". */
  get cliquesPorCompasso(): number {
    return this._compasso / this.grupo;
  }
}

/** A leitura da posição (bolinha, pêndulo, lado, tempo aceso) no instante visível. */
export class LeituraDoMetronomo extends EstadoDoMetronomo {
  /** Posição da bolinha (0 a 1) no instante visível, ou null se não está tocando. */
  progresso(): number | null {
    const agora = this.instanteVisivel();
    return agora === null ? null : progressoNoCompasso(this.fila, { agora, bpm: this._bpm / this.grupo, compasso: this.cliquesPorCompasso });
  }

  /** Posição do pêndulo (0 esquerda, 1 direita) no instante visível, ou null se não está tocando. */
  posicaoPendulo(): number | null {
    const agora = this.instanteVisivel();
    return agora === null ? null : posicaoDoPendulo(this.fila, { agora, bpm: this._bpm / this.grupo });
  }

  /** O lado do clique mais recente (0 esquerda, 1 direita), ou null se não está tocando. */
  ladoAceso(): 0 | 1 | null {
    const agora = this.instanteVisivel();
    return agora === null ? null : ladoDoClique(this.fila, agora);
  }

  /** O tempo (0 = forte) aceso agora, ou null se não está tocando. */
  tempoAcesoAgora(): number | null {
    const agora = this.instanteVisivel();
    return agora === null ? null : tempoAceso(this.fila, agora);
  }

  /** O relógio de áudio menos a latência de saída, ou null se não está tocando. */
  private instanteVisivel(): number | null {
    const ctx = this.ctx;
    if (!ctx || !this._ligado) return null;
    return ctx.currentTime - atrasoDeSaida(ctx);
  }
}
