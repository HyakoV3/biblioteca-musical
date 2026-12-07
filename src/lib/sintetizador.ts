// Sintetizador simples com Web Audio: toca notas (MIDI) de várias vozes.
// Não usa gravações: tudo é gerado a partir dos eventos de nota do pacote.
// Pausar suspende o relógio do AudioContext: as notas já agendadas retomam do ponto certo.
// Para mudar instrumento, andamento ou tom no meio do hino, `tocar` reagenda tudo a partir de uma posição em batidas.
import { agendarVozes, calarFontes, carregarGravados, montarCadeia } from "./sintetizadorApoio";
import { RelogioDoSintetizador, type Partida } from "./sintetizadorContexto";
import type { Cena, Nota, Opcoes, Voz } from "./agendamento";

export { agendarNota, frequencia } from "./sintese-nota";
export { notasAPartirDe, type Nota, type Opcoes, type Voz } from "./agendamento";
export { sinteticoParaTocar } from "./sintetizadorApoio";
export type { Partida };

/** Antecedência do início, em segundos, para dar tempo de agendar todas as notas. */
const ATRASO_INICIAL = 0.1;

export class Sintetizador extends RelogioDoSintetizador {
  private mestre: GainNode | null = null;
  private ganhos: GainNode[] = [];
  private fontes: AudioScheduledSourceNode[] = [];
  /** De onde veio o som de cada voz no último `tocar`: "gravado" se o instrumento gravado carregou, "sintetizado" se não (inclusive quando a carga falhou e a voz caiu na síntese). */
  private origensAtuais: ("sintetizado" | "gravado")[] = [];

  /**
   * Agenda e começa a tocar. Devolve a duração total do hino em segundos, no andamento pedido (contando também o
   * que ficou para trás quando `aPartirDe` não é 0, para o tempo decorrido e a duração continuarem na mesma régua).
   */
  async tocar(vozes: Voz[], opcoes: Opcoes, partida: Partida = {}): Promise<number> {
    this.silenciar(); // sem suspender: um salto na barra ou uma troca de andamento refaz o agendamento com o hino tocando, e `resume()` custa ~200 ms no Android
    const ctx = await this.contextoPronto(partida);
    const { mestre, ganhos } = montarCadeia(ctx, { vozes, volumes: opcoes.volumes });
    this.mestre = mestre;
    this.ganhos = ganhos;

    const seg = 60 / Math.max(opcoes.andamento, 1); // segundos por batida
    const aPartirDe = Math.max(0, partida.aPartirDe ?? 0);
    this.base = aPartirDe * seg;
    const reais = await carregarGravados(this.reais, ctx, { vozes, opcoes, ganhos, limite: this.limiteDeGravados() });
    this.origensAtuais = reais.map((r) => (r ? "gravado" : "sintetizado"));
    this.inicio = ctx.currentTime + ATRASO_INICIAL;
    const cena: Cena = { ctx, opcoes, aPartirDe, seg, inicio: this.inicio, ondas: this.ondas };

    const fim = agendarVozes({ cena, vozes, reais, ganhos, registro: { fontes: this.fontes, reaisAtivos: this.reaisAtivos } });
    return this.base + fim;
  }

  /** O que de fato tocou em cada voz no último `tocar` (a falha de um som gravado é engolida e a voz cai na síntese: aqui se vê). */
  origens(): ("sintetizado" | "gravado")[] {
    return [...this.origensAtuais];
  }

  /** Para tudo e fecha o contexto de áudio (o `parar()` sozinho o deixa aberto, para o próximo hino). Para quem cria uma instância própria e a descarta, como o diagnóstico de som. */
  fechar(): void {
    this.silenciar();
    this.descartarContexto();
  }

  /** Ajusta o volume de uma voz enquanto toca (0 silencia). */
  volume(voz: number, valor: number) {
    const g = this.ganhos[voz];
    if (g && this.ctx) g.gain.setTargetAtTime(valor, this.ctx.currentTime, 0.015);
  }

  /** Para o hino e, com o contexto rodando, o suspende: parado, a thread de áudio não deve seguir calculando silêncio. O próximo `tocar()` o retoma (`contextoPronto`). */
  parar() {
    this.silenciar();
    const ctx = this.ctx;
    if (ctx && ctx.state === "running") void ctx.suspend().catch((e: unknown) => console.warn("não foi possível suspender o contexto de áudio", e));
  }

  /** Para as fontes, esvazia a fila dos gravados e desliga o mestre, sem tocar no estado do contexto. */
  private silenciar() {
    calarFontes(this.fontes, this.reaisAtivos);
    this.fontes = [];
    this.reaisAtivos = [];
    this.ganhos = [];
    this.mestre?.disconnect();
    this.mestre = null;
    this.latenciaNaPausa = 0;
  }
}
