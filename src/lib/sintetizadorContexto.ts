// O contexto de áudio do sintetizador e o relógio dele (decorrido, audível, pausa). A classe `Sintetizador` (`sintetizador.ts`) herda daqui e fica só com tocar, parar e os volumes.
import { Gravados, type InstrumentoGravado } from "./gravados";
import { LIMITE_GRAVADOS_LEVE, modoLeveLigado } from "./modoLeve";
import { chaveAtual, criarContexto } from "./saidaAudio";
import { retomarOuSuspender } from "./sintetizadorApoio";

/** Como `tocar` deve começar. */
export type Partida = {
  /** Posição, em batidas, de onde tocar (0 = do começo). */
  aPartirDe?: number;
  /** O relógio está suspenso (pausa): agenda sem retomar; quem chamou retoma depois com `continuar()`. */
  pausado?: boolean;
};

/** A chave do que vale agora: a saída e o modo de áudio, mais o modo leve (só quando ligado, para a chave de quem não o usa ficar igual à de sempre). */
const chaveDoContexto = (leve: boolean): string => (leve ? `${chaveAtual()}:leve` : chaveAtual());

export class ContextoDoSintetizador {
  protected ctx: AudioContext | null = null;
  /** A rota e o modo de áudio com que `ctx` nasceu: se a pessoa trocar de saída ou de modo, o contexto é refeito antes do próximo hino. */
  private chaveDoCtx = "";
  /** O contexto atual nasceu no modo leve? */
  private leveDoCtx = false;
  protected ondas = new Map<string, PeriodicWave>();
  /** Instrumentos gravados já carregados, um por (instrumento, voz): as amostras demoram a decodificar e se reaproveitam. */
  protected reais = new Gravados();
  /** Os gravados que estão soando no agendamento atual (para parar). */
  protected reaisAtivos: InstrumentoGravado[] = [];

  /** Fecha o contexto de uma saída que a pessoa deixou: as ondas e os instrumentos gravados nasceram nele e não servem a outro. */
  protected descartarContexto(): void {
    const velho = this.ctx;
    this.ctx = null;
    this.ondas.clear();
    this.reais.limpar();
    this.reaisAtivos = [];
    if (velho && velho.state !== "closed") void velho.close().catch(() => {});
  }

  /** O contexto em uso, refeito se a saída mudou e criado se ainda não há. */
  private contextoVigente(): AudioContext {
    const leve = modoLeveLigado();
    const chave = chaveDoContexto(leve); // ligar ou desligar o modo leve também refaz o contexto (a taxa não muda num contexto vivo)
    if (this.ctx && chave !== this.chaveDoCtx) this.descartarContexto();
    return this.ctx ?? this.abrirContexto({ chave, leve });
  }

  private abrirContexto({ chave, leve }: { chave: string; leve: boolean }): AudioContext {
    this.ctx = criarContexto({ leve });
    this.chaveDoCtx = chave;
    this.leveDoCtx = leve;
    return this.ctx;
  }

  /**
   * O contexto de áudio pronto para agendar: refeito se a saída mudou, retomado (ou, com a partida pausada, suspenso). Devolve junto quantas vozes podem carregar instrumento gravado (no modo
   * leve, `LIMITE_GRAVADOS_LEVE`; fora dele, sem limite), lido do modo com que ESTE contexto nasceu: outra chamada pode refazer o contexto durante a espera.
   */
  protected async contextoPronto(partida: Partida): Promise<{ ctx: AudioContext; limite: number | undefined }> {
    // O contexto desta chamada fica numa constante: durante a espera (até o prazo) outra chamada pode trocar ou descartar `this.ctx`, e aqui só mexemos no que é nosso.
    const meu = this.contextoVigente();
    const limite = this.leveDoCtx ? LIMITE_GRAVADOS_LEVE : undefined;
    const falha = await retomarOuSuspender(meu, partida);
    if (!falha) return { ctx: meu, limite };
    if (this.ctx === meu) this.descartarContexto(); // o contexto morto não serve a uma nova tentativa: o próximo "Tocar" cria outro
    else void meu.close().catch(() => {}); // outra chamada já trocou o contexto: só fecha o nosso, sem tocar no dela
    throw new Error("o contexto de áudio não está rodando", { cause: falha.motivo });
  }
}

export class RelogioDoSintetizador extends ContextoDoSintetizador {
  protected inicio = 0;
  /** Segundos já "tocados" antes do início do agendamento atual (quando tocar começou no meio do hino). */
  protected base = 0;
  /** O atraso de saída que valia no instante da pausa (ver `audivel`). */
  protected latenciaNaPausa = 0;

  /** Segundos tocados desde o início do hino (congela durante a pausa). */
  decorrido(): number {
    return this.ctx ? this.base + Math.max(0, this.ctx.currentTime - this.inicio) : 0;
  }

  /**
   * Como `decorrido`, mas descontando o atraso da saída de áudio do aparelho: o que se OUVE agora, e não o que já foi
   * entregue ao hardware. Serve para o karaokê não acender a sílaba antes de ela soar. Na pausa, vale o `decorrido`.
   */
  audivel(): number {
    const ctx = this.ctx;
    if (!ctx) return 0;
    const atual = Number.isFinite(ctx.outputLatency) ? Math.max(0, ctx.outputLatency) : 0;
    // Na pausa o desconto fica CONGELADO no valor de quando pausou (o relógio não anda, e zerá-lo faria o tempo e a parte destacada saltarem).
    const atraso = ctx.state === "running" ? atual : this.latenciaNaPausa;
    return Math.max(0, this.decorrido() - atraso);
  }

  async pausar() {
    const ctx = this.ctx;
    if (ctx && ctx.state === "running" && Number.isFinite(ctx.outputLatency)) this.latenciaNaPausa = Math.max(0, ctx.outputLatency);
    await ctx?.suspend();
  }

  async continuar() {
    await this.ctx?.resume();
    this.latenciaNaPausa = 0;
  }
}
