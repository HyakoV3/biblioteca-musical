// O `<audio>` do player das gravações (I-40): um único elemento, reaproveitado, com os ouvintes que levam o que ele diz ao estado, a URL do arquivo e a correção da duração de um WebM sem duração.
// As regras de tocar, pausar e saltar estão em `gravacaoReproducao.svelte.ts`, que estende esta classe.
import { CorrecaoDeDuracao } from "./gravacaoDuracao";
import type { MetaGravacao } from "./gravacoes";
import { EstadoDaReproducao, type Dependencias } from "./gravacaoReproducaoEstado.svelte";

/** O ouvinte que só age fora da correção da duração (nela o motor dispara eventos falsos). */
const foraDaCorrecao = (correcao: CorrecaoDeDuracao, acao: () => void) => () => {
  if (!correcao.ativa) acao();
};

/** A duração que o `<audio>` informa; sem ela (WebM sem duração, `Infinity`) vale a da gravação; `null` quando não há nenhuma das duas. */
function duracaoLida(audio: HTMLAudioElement, meta: MetaGravacao | null): number | null {
  if (Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
  return meta ? meta.segundos : null;
}

export abstract class ElementoDaReproducao extends EstadoDaReproducao {
  protected audio: HTMLAudioElement | null = null;
  #url: string | null = null;
  /** Numera os pedidos: tocar A e logo B enquanto o arquivo de A é lido descarta A. */
  protected geracao = 0;
  /** Durante o truque da duração o motor dispara `timeupdate`, `seeking`, `pause` e `ended` falsos: todos são ignorados. */
  protected readonly correcao = new CorrecaoDeDuracao();
  protected readonly dep: Dependencias;

  constructor(dep: Dependencias) {
    super();
    this.dep = dep;
  }

  /** Lê o arquivo da gravação e a toca; um pedido mais novo (`g` já não é a geração atual) a descarta no meio. */
  protected async abrir(meta: MetaGravacao, g: number): Promise<void> {
    const blob = await this.dep.blob(meta.id);
    if (g !== this.geracao) return;
    if (!blob) throw new Error("sem arquivo");
    const audio = this.elemento();
    this.#url = URL.createObjectURL(blob);
    audio.src = this.#url;
    await audio.play();
  }

  /** Pausa se toca, continua se está pausada. */
  protected pausarOuRetomar(audio: HTMLAudioElement): void {
    // Durante a correção da duração o motor dispara pause e play falsos, que são ignorados: a intenção vai direto ao estado e `aoCarregar` alinha o elemento.
    if (this.estado === "tocando") {
      this.estado = "pausado";
      audio.pause();
      return;
    }
    if (this.estado !== "pausado") return;
    this.dep.pararOutros(); // retomar durante uma gravação a capturaria
    this.estado = "tocando";
    void audio.play().catch(() => {});
  }

  private elemento(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const audio = this.dep.criarAudio();
    audio.addEventListener("loadedmetadata", () => this.aoCarregar(audio));
    audio.addEventListener("durationchange", () => {
      this.duracao = duracaoLida(audio, this.atual) ?? this.duracao;
    });
    const c = this.correcao;
    audio.addEventListener("timeupdate", foraDaCorrecao(c, () => (this.decorrido = audio.currentTime)));
    audio.addEventListener("play", foraDaCorrecao(c, () => this.atual && (this.estado = "tocando")));
    audio.addEventListener("pause", foraDaCorrecao(c, () => !audio.ended && this.estado === "tocando" && (this.estado = "pausado")));
    audio.addEventListener("ended", foraDaCorrecao(c, () => this.parar())); // terminou: o miniplayer some, como o do hino
    audio.addEventListener("error", () => {
      // O arquivo não toca (quase vazio, corrompido, formato que a WebView não decodifica).
      if (this.atual && audio.getAttribute("src")) this.parar(this.atual.id);
    });
    this.audio = audio;
    return audio;
  }

  private aoCarregar(audio: HTMLAudioElement): void {
    this.duracao = duracaoLida(audio, this.atual) ?? this.duracao;
    if (audio.duration !== Infinity) return;
    this.correcao.iniciar(audio, () => this.alinharAposCorrecao(audio));
  }

  /** A correção da duração terminou: lê a duração e alinha o elemento com a intenção (tocando ou pausado) que chegou durante ela. */
  private alinharAposCorrecao(audio: HTMLAudioElement): void {
    this.duracao = duracaoLida(audio, this.atual) ?? this.duracao;
    if (this.estado === "tocando" && audio.paused) void audio.play().catch(() => {});
    else if (this.estado === "pausado" && !audio.paused) audio.pause();
  }

  /** Solta o decodificador e a URL do arquivo (só uma URL de áudio existe por vez). */
  protected soltar(): void {
    this.correcao.cancelar();
    const audio = this.audio;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (this.#url) URL.revokeObjectURL(this.#url);
    this.#url = null;
  }
}
