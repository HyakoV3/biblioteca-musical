// O microfone do Gravador: pede o fluxo, abre o medidor de nível e, se a pessoa escolheu um filtro neural, põe o filtro entre o microfone e o gravador.
// Quem grava de fato (o MediaRecorder, os pedaços, o arquivo) é o `Gravador`, que estende esta classe.

import { TAXA_NEURAL, ehNeural, type FiltroDeRuido } from "./filtroDeRuido";
import { ligarFiltroNeural, desligarNos, type NosDoFiltro } from "./filtroNeuralNoGravador";
import { gravacaoCancelada, gravacaoSemSuporte } from "./gravadorErros";
import { MedidorDoGravador } from "./medidorDoGravador";

/** O caminho do som até o gravador: o fluxo que ele grava e o filtro que de fato foi aplicado. */
export type CaminhoDoSom = { aGravar: MediaStream; aplicado: FiltroDeRuido };

/** Sem `getUserMedia` ou sem `MediaRecorder` (WebView sem a API): não dá para gravar. */
export function exigirSuporteAGravacao(): void {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw gravacaoSemSuporte();
}

/** Sem efeitos de voz (cancelamento de eco e ganho automático desligados); a supressão de ruído só é a do Android quando a pessoa a escolheu. */
const restricoesDoMicrofone = (filtro: FiltroDeRuido): MediaStreamConstraints => ({
  audio: { echoCancellation: false, noiseSuppression: filtro === "android", autoGainControl: false, channelCount: 1 },
});

export class CapturaDoMicrofone {
  protected fluxo: MediaStream | null = null;
  protected readonly medidor = new MedidorDoGravador();
  /** O filtro neural no caminho do microfone (fonte, filtro, mistura e destino), quando há: o gravador grava a saída do destino. */
  protected nos: NosDoFiltro | null = null;

  /**
   * O medidor está funcionando (há analisador e o contexto de áudio está rodando). Sem ele, `nivel()` devolve sempre 0, e quem usa NÃO deve tirar
   * disso a conclusão de que "não há som": o aviso de "sem som" só vale com o medidor ativo.
   */
  get medidorAtivo(): boolean {
    return this.medidor.ativo;
  }

  /** O nível do microfone agora, de 0 a 1 (0 se o medidor não está disponível). */
  nivel(): number {
    return this.medidor.nivel();
  }

  /** Abre o medidor e pede o microfone (sem efeitos de voz, para o som sair fiel). */
  protected async abrirMicrofone(filtro: FiltroDeRuido): Promise<MediaStream> {
    // O contexto do medidor nasce AGORA, no toque (o navegador só deixa o áudio iniciar depois de um gesto), e não depois da espera pela permissão.
    this.medidor.abrir(ehNeural(filtro) ? TAXA_NEURAL : undefined);
    this.fluxo = await navigator.mediaDevices.getUserMedia(restricoesDoMicrofone(filtro));
    return this.fluxo;
  }

  /** Monta o caminho do som: o microfone direto, ou a saída do filtro neural (se não deu para ligá-lo, a gravação segue sem filtro). */
  protected async ligarCaminho(mic: MediaStream, filtro: FiltroDeRuido): Promise<CaminhoDoSom> {
    const filtrado = ehNeural(filtro) ? await this.ligarFiltro(filtro, mic) : null;
    if (!this.nos) this.medidor.ligarNoFluxo(mic);
    if (filtrado) return { aGravar: filtrado, aplicado: filtro };
    return { aGravar: mic, aplicado: ehNeural(filtro) ? "desligado" : filtro };
  }

  /** Põe o filtro neural entre o microfone e o gravador. Devolve o fluxo filtrado, ou nulo se não deu: aí a gravação segue sem filtro. O medidor passa a ler a mistura do filtro com o original. */
  private async ligarFiltro(qual: "rnnoise" | "gtcrn", mic: MediaStream): Promise<MediaStream | null> {
    const ctx = this.medidor.contexto;
    // `soltar` durante a carga troca o fluxo ou o contexto: o filtro então não fica ligado.
    const nos = await ligarFiltroNeural(ctx, { mic: this.fluxo, qual, valido: () => this.fluxo === mic && this.medidor.contexto === ctx });
    if (nos) {
      this.nos = nos;
      this.medidor.ligarEm(nos.soma); // a mistura (I-51): o que vai ser gravado
    }
    if (this.fluxo !== mic) throw gravacaoCancelada(); // `soltar` aconteceu enquanto o filtro carregava
    return nos ? nos.destino.stream : null;
  }

  /** Devolve o microfone ao aparelho (apaga o ícone de gravação do Android), desliga o filtro e a mistura e fecha o medidor. */
  protected soltarCaptura(): void {
    this.fluxo?.getTracks().forEach((t) => t.stop());
    this.fluxo = null;
    if (this.nos) desligarNos(this.nos);
    this.nos = null;
    this.medidor.fechar();
  }
}
