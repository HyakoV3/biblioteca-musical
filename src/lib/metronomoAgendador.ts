// O agendador do metrônomo (I-20): o que olha adiante e agenda os cliques no relógio de áudio, o que cancela os agendados e o que recomeça a contagem. A classe `Metronomo`
// (`metronomo.ts`) herda daqui e fica só com o controle (ligar, parar, mudar andamento e compasso).
import { JANELA, JANELA_ESCONDIDA, agendar, novoEstado, type Clique } from "./metronomoAgenda";
import { cancelarAgendados, soarClique, type Agendado } from "./metronomoClique";
import { LeituraDoMetronomo } from "./metronomoLeitura";
import { podar } from "./metronomoPoda";
import { Vigia } from "./metronomoVigia";
import { criarContexto } from "./saidaAudio";

export type OpcoesMetronomo = {
  /** Cria o contexto de áudio (um falso nos testes). */
  contexto?: () => AudioContext;
  /** A página está escondida? Escondida, a janela de agendamento é maior. */
  escondida?: () => boolean;
};

export class AgendadorDoMetronomo extends LeituraDoMetronomo {
  private estado = novoEstado();
  private agendados: Agendado[] = [];
  protected readonly vigia = new Vigia(() => this.olharAdiante());

  constructor(private readonly opcoes: OpcoesMetronomo = {}) {
    super();
  }

  /** O contexto de áudio em uso, criando um novo se ainda não há ou se o anterior foi fechado. */
  protected contextoAberto(): AudioContext {
    if (!this.ctx || this.ctx.state === "closed") this.ctx = (this.opcoes.contexto ?? criarContexto)();
    return this.ctx;
  }

  protected recomecar(): void {
    this.cancelar();
    this.fila = [];
    this.estado = novoEstado();
  }

  /** Os cliques que caem na janela de agora (escondida, a janela é maior); guarda o estado da agenda para a próxima olhada. */
  private cliquesDaJanela(ctx: AudioContext): Clique[] {
    const escondida = this.opcoes.escondida?.() ?? (typeof document !== "undefined" && document.hidden);
    const janela = escondida ? JANELA_ESCONDIDA : JANELA;
    const { cliques, estado } = agendar(this.estado, { bpm: this._bpm, compasso: this._compasso, grupo: this.grupo, agora: ctx.currentTime, janela });
    this.estado = estado;
    return cliques;
  }

  protected olharAdiante(): void {
    const ctx = this.ctx;
    if (!ctx || !this._ligado) return;
    const cliques = this.cliquesDaJanela(ctx);
    cliques.forEach((c) => this.soarUm(ctx, c)); // em ordem, um de cada vez
    ({ agendados: this.agendados, fila: this.fila } = podar({ agendados: this.agendados, fila: this.fila }, ctx.currentTime));
  }

  /** Soa um clique e o registra logo: se um falhar depois, os anteriores ainda podem ser cancelados. */
  private soarUm(ctx: AudioContext, c: Clique): void {
    this.agendados.push(soarClique({ ctx, c, compasso: this.cliquesPorCompasso }));
    this.fila.push(c);
  }

  protected cancelar(): void {
    cancelarAgendados(this.agendados, this.ctx?.currentTime ?? 0);
    this.agendados = [];
  }
}
