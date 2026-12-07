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
    const compasso = this.cliquesPorCompasso;
    for (const c of cliques) {
      this.agendados.push(soarClique({ ctx, c, compasso })); // cada clique é registrado logo ao soar: se um falhar, os anteriores ainda podem ser cancelados
      this.fila.push(c);
    }
    ({ agendados: this.agendados, fila: this.fila } = podar({ agendados: this.agendados, fila: this.fila }, ctx.currentTime));
  }

  protected cancelar(): void {
    cancelarAgendados(this.agendados, this.ctx?.currentTime ?? 0);
    this.agendados = [];
  }
}
