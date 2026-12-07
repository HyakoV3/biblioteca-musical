// O medidor de nível do gravador: um `AudioContext` só para escutar o microfone (não toca nada), com o analisador e o buffer de amostras.

import { nivelDeRms, rmsDeAmostras } from "./nivelDeSom";

/** O que o `globalThis` pode ter de áudio: o nome padrão e o com prefixo (WebViews e Safari antigos). */
type GlobalDeAudio = { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };

const IGNORAR = (): void => {}; // o `resume()` pode ser recusado: o medidor só não mede

/** O contexto de áudio do medidor (a 48 kHz, se pedido: os filtros neurais precisam), ou nulo se o aparelho não tem Web Audio. */
function novoContexto(taxa?: number): AudioContext | null {
  const g = globalThis as GlobalDeAudio;
  const Contexto = g.AudioContext ?? g.webkitAudioContext; // WebViews e Safari antigos só têm o nome com prefixo
  if (!Contexto) return null;
  return taxa ? new Contexto({ sampleRate: taxa }) : new Contexto();
}

const novasAmostras = (n: number): Float32Array<ArrayBuffer> => Float32Array.from({ length: n }, () => 0);

export class MedidorDoGravador {
  contexto: AudioContext | null = null;
  private analisador: AnalyserNode | null = null;
  private amostras: Float32Array<ArrayBuffer> | null = null;

  /**
   * O medidor está funcionando (há analisador e o contexto de áudio está rodando). Sem ele, `nivel()` devolve sempre 0, e quem usa NÃO deve tirar
   * disso a conclusão de que "não há som": o aviso de "sem som" só vale com o medidor ativo.
   */
  get ativo(): boolean {
    return this.analisador !== null && this.contexto?.state === "running";
  }

  /** O nível do microfone agora, de 0 a 1 (0 se o medidor não está disponível). */
  nivel(): number {
    if (!this.analisador || !this.amostras) return 0;
    try {
      this.analisador.getFloatTimeDomainData(this.amostras);
      return nivelDeRms(rmsDeAmostras(this.amostras));
    } catch {
      return 0;
    }
  }

  abrir(taxa?: number): void {
    try {
      this.contexto = novoContexto(taxa);
      void this.contexto?.resume().catch(IGNORAR);
    } catch {
      this.contexto = null; // sem medidor, a gravação segue igual
    }
  }

  ligarNoFluxo(fluxo: MediaStream): void {
    if (!this.contexto) return;
    try {
      // Só escuta: a fonte NÃO vai para a saída (senão o microfone tocaria no alto-falante).
      this.ligarEm(this.contexto.createMediaStreamSource(fluxo));
    } catch {
      this.esquecerAnalisador();
    }
  }

  /** O medidor lê a saída de `origem` (o microfone, ou o filtro neural: assim a barra mostra o que vai ser gravado). Não vai para a saída. */
  ligarEm(origem: AudioNode): void {
    if (!this.contexto) return;
    try {
      this.analisador = this.contexto.createAnalyser();
      this.analisador.fftSize = 1024;
      this.amostras = novasAmostras(this.analisador.fftSize);
      origem.connect(this.analisador);
    } catch {
      this.esquecerAnalisador();
    }
  }

  /** Esquece o analisador e fecha o contexto. */
  fechar(): void {
    this.esquecerAnalisador();
    if (this.contexto) this.contexto.onstatechange = null;
    void this.contexto?.close().catch(() => {});
    this.contexto = null;
  }

  private esquecerAnalisador(): void {
    this.analisador = null;
    this.amostras = null;
  }
}
