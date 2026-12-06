// O truque da duração de um WebM sem duração (o `corrigirDuracao` do Gravador, aqui com a bandeira "ativa"): o motor só descobre o fim do arquivo ao saltar para um ponto absurdo.
// Enquanto dura, `timeupdate`, `seeking`, `pause` e `ended` são falsos e quem usa esta classe os ignora (`ativa`).

/** Pula o player para um ponto absurdo para o motor descobrir o fim de um WebM sem duração. */
const PONTO_ABSURDO = 1e101;

export class CorrecaoDeDuracao {
  /** Há uma correção em andamento. */
  ativa = false;
  /** Cancela os ouvintes da correção em andamento (o `<audio>` é reaproveitado: os de uma gravação não podem agir na seguinte). */
  #cancelar: AbortController | null = null;
  /** Um salto pedido durante a correção: o `currentTime = 0` dela o sobrescreveria, então vale só depois. */
  #saltoPendente: number | null = null;
  #audio: HTMLAudioElement | null = null;
  #aoTerminar: (() => void) | null = null;

  /** Salta para `alvo` (em segundos); durante a correção, guarda o salto para depois dela. */
  saltar(audio: HTMLAudioElement, alvo: number): void {
    if (this.ativa) this.#saltoPendente = alvo;
    else audio.currentTime = alvo;
  }

  /** Começa a correção; `aoTerminar` roda quando o player voltou ao começo (a duração já pode ser lida). */
  iniciar(audio: HTMLAudioElement, aoTerminar: () => void): void {
    if (this.ativa) return;
    this.ativa = true;
    this.#audio = audio;
    this.#aoTerminar = aoTerminar;
    const ac = (this.#cancelar = new AbortController());
    audio.addEventListener("timeupdate", () => this.#voltarAoComeco(ac), { once: true, signal: ac.signal });
    audio.currentTime = PONTO_ABSURDO;
  }

  #voltarAoComeco(ac: AbortController): void {
    if (!this.#audio) return;
    this.#audio.addEventListener("seeked", () => this.#terminar(ac), { signal: ac.signal });
    this.#audio.currentTime = 0;
  }

  #terminar(ac: AbortController): void {
    const audio = this.#audio;
    if (!audio || audio.seeking) return; // `seeking`: o `seeked` do salto ao ponto absurdo, ainda na fila: espera o da volta ao começo
    ac.abort();
    this.ativa = false;
    if (this.#saltoPendente !== null) audio.currentTime = this.#saltoPendente;
    this.#saltoPendente = null;
    this.#aoTerminar?.();
  }

  /** Abandona a correção em andamento (e o salto pendente). */
  cancelar(): void {
    this.#cancelar?.abort();
    this.#cancelar = null;
    this.#saltoPendente = null;
    this.ativa = false;
  }
}
