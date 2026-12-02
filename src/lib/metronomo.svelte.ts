// O estado do metrônomo (I-20), UM para o app todo. Fica fora do componente porque o clique NÃO para ao sair da aba nem ao abrir um hino (só quando a pessoa manda, quando o
// sistema tira o áudio ou quando um hino começa a tocar): a tela inicial é desmontada ao abrir um hino e o clique tem de seguir.
import { Metronomo } from "./metronomo";
import { aoFalharServicoDoMetronomo, aoPararMetronomoPelaNotificacao, desligarServicoDoMetronomo, ligarServicoDoMetronomo, pausarServicoDoMetronomo } from "./servico";
import { adicionarRecente, lerMetronomo, salvarMetronomo, type Recente } from "./metronomoPrefs";

/** Guarda o andamento, o compasso e os recentes (o que o estado mostra). */
const guardar = (e: { bpm: number; compasso: number; porTempo: boolean; recentes: Recente[] }): void =>
  salvarMetronomo({ bpm: e.bpm, compasso: e.compasso, porTempo: e.porTempo, recentes: e.recentes });

class EstadoMetronomo {
  private readonly nucleo = new Metronomo();
  bpm = $state(60);
  compasso = $state(4);
  /** Nos compostos: marcar só os tempos pontuados (de 3 em 3 colcheias) em vez de toda colcheia. */
  porTempo = $state(false);
  ligado = $state(false);
  /** Pausado pela notificação (I-47): o clique calou, mas a notificação fica com o botão "Tocar". Parar de vez (ou ligar de novo) apaga isto. */
  pausado = $state(false);
  recentes = $state<Recente[]>([]);
  /** O áudio não pôde iniciar neste aparelho (indisponível ou bloqueado). */
  erroAudio = $state(false);
  /** O sistema tirou o áudio (ligação, outro app com o foco) e o metrônomo parou sozinho: a tela avisa. */
  interrompido = $state(false);
  /** O Android não deixou o serviço em primeiro plano subir: o clique parou, porque sem ele não seguiria com a tela bloqueada. */
  erroServico = $state(false);
  /** Numera os pedidos: um `iniciar()` que falha só apaga o estado se nenhum pedido mais novo (nem uma parada) veio depois. */
  private tentativa = 0;
  private carregado = false;

  constructor() {
    this.nucleo.aoMudar = () => {
      this.ligado = this.nucleo.ligado;
    };
    this.nucleo.aoInterromper = () => {
      this.interrompido = true;
      this.ligado = false;
      this.pausado = false;
      desligarServicoDoMetronomo();
    };
    // O botão "Parar" da notificação e a recusa do Android (o serviço não subiu: o clique não está protegido) chegam pelo JavaScript.
    aoPararMetronomoPelaNotificacao(() => this.parar());
    aoFalharServicoDoMetronomo(() => {
      this.parar();
      this.erroServico = true;
    });
  }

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

  /** Liga. Chamar a partir de um toque. Entra na lista dos últimos usados. */
  async iniciar(): Promise<void> {
    const minha = ++this.tentativa;
    this.erroAudio = false;
    this.interrompido = false;
    this.erroServico = false;
    this.pausado = false;
    this.recentes = adicionarRecente(this.recentes, { bpm: this.bpm, compasso: this.compasso });
    guardar(this);
    try {
      await this.nucleo.iniciar();
    } catch (e) {
      if (minha === this.tentativa) this.erroAudio = true;
      console.warn("metronomo: o áudio não pôde iniciar", e);
    }
    this.ligado = this.nucleo.ligado;
    // O serviço só sobe se o clique de fato ligou (e a pessoa não parou enquanto o áudio acordava).
    if (this.ligado && minha === this.tentativa) ligarServicoDoMetronomo();
  }

  /** Para o clique. Com `pausando` (pela notificação, I-47), o serviço e a notificação ficam, com o botão "Tocar", para a pessoa voltar a tocar dali. */
  parar(pausando = false): void {
    this.tentativa++;
    this.nucleo.parar();
    this.ligado = false;
    this.pausado = pausando;
    if (pausando) pausarServicoDoMetronomo();
    else desligarServicoDoMetronomo();
  }

  /** Para e devolve o áudio ao aparelho. */
  fechar(): void {
    this.tentativa++;
    this.nucleo.fechar();
    this.ligado = false;
    this.pausado = false;
    desligarServicoDoMetronomo();
  }

  /** Posição do pêndulo (0 esquerda, 1 direita). */
  posicao(): number | null {
    return this.nucleo.posicaoPendulo();
  }

  /** O lado do clique mais recente (0 esquerda, 1 direita). */
  lado(): 0 | 1 | null {
    return this.nucleo.ladoAceso();
  }

  tempoAceso(): number | null {
    return this.nucleo.tempoAcesoAgora();
  }
}

export const metronomo = new EstadoMetronomo();
