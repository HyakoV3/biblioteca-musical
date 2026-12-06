// O player das gravações (I-40): um único `<audio>` fora de qualquer item, para o som seguir ao trocar de aba, filtrar a lista ou desmontar o item. O miniplayer, o item que toca e o serviço
// do Android leem o estado daqui. Esta classe não conhece o resto do app (recebe o que precisa em `Dependencias`); a instância do app, com as ligações reais, está em `gravacaoTocando.svelte.ts`.
import { CorrecaoDeDuracao } from "./gravacaoDuracao";
import type { MetaGravacao } from "./gravacoes";

export type EstadoDaGravacao = "parado" | "carregando" | "tocando" | "pausado";

export type Dependencias = {
  /** O arquivo de áudio da gravação (nulo se não existe mais). */
  blob: (id: string) => Promise<Blob | null>;
  criarAudio: () => HTMLAudioElement;
  /** Cala o que mais soa (hino, metrônomo, gravação em curso): só um som de cada vez. */
  pararOutros: () => void;
};

/** O ouvinte que só age fora da correção da duração (nela o motor dispara eventos falsos). */
const foraDaCorrecao = (correcao: CorrecaoDeDuracao, acao: () => void) => () => {
  if (!correcao.ativa) acao();
};

/** A duração que o `<audio>` informa; sem ela (WebM sem duração, `Infinity`) vale a da gravação; `null` quando não há nenhuma das duas. */
function duracaoLida(audio: HTMLAudioElement, meta: MetaGravacao | null): number | null {
  if (Number.isFinite(audio.duration) && audio.duration > 0) return audio.duration;
  return meta ? meta.segundos : null;
}

export class ReproducaoDeGravacao {
  /** A gravação que toca (ou está pausada ou carregando); nula parada. */
  atual = $state<MetaGravacao | null>(null);
  estado = $state<EstadoDaGravacao>("parado");
  decorrido = $state(0);
  /** Em segundos; enquanto o WebM não informa a duração (`Infinity`), vale `meta.segundos`. Nunca é infinita. */
  duracao = $state(0);
  /** O id da gravação que não pôde ser aberta: o item mostra o aviso e devolve o botão "Ouvir". */
  erroId = $state<string | null>(null);
  /** Sobe a cada salto (`irPara`): o serviço do Android reenvia a posição à notificação. */
  revisao = $state(0);

  #audio: HTMLAudioElement | null = null;
  #url: string | null = null;
  /** Numera os pedidos: tocar A e logo B enquanto o arquivo de A é lido descarta A. */
  #geracao = 0;
  /** Durante o truque da duração o motor dispara `timeupdate`, `seeking`, `pause` e `ended` falsos: todos são ignorados. */
  readonly #correcao = new CorrecaoDeDuracao();
  readonly #dep: Dependencias;

  constructor(dep: Dependencias) {
    this.#dep = dep;
  }

  /** Toca esta gravação do começo (ou, se já é a atual, alterna pausar e continuar). */
  async alternarOuTocar(meta: MetaGravacao): Promise<void> {
    if (this.atual?.id === meta.id && this.estado !== "parado") return this.alternar();
    return this.tocar(meta);
  }

  async tocar(meta: MetaGravacao): Promise<void> {
    this.#dep.pararOutros();
    const g = ++this.#geracao;
    this.#soltar();
    this.atual = meta;
    this.estado = "carregando";
    this.erroId = null;
    this.decorrido = 0;
    this.duracao = meta.segundos;
    try {
      const blob = await this.#dep.blob(meta.id);
      if (g !== this.#geracao) return;
      if (!blob) throw new Error("sem arquivo");
      const audio = this.#elemento();
      this.#url = URL.createObjectURL(blob);
      audio.src = this.#url;
      await audio.play();
    } catch (e) {
      if (g !== this.#geracao) return;
      if (e instanceof DOMException && e.name === "AbortError") return; // o `play()` foi interrompido por uma troca de `src`: a troca cuida do resto
      console.warn("gravador: não foi possível abrir a gravação", e);
      this.parar(meta.id);
    }
  }

  /** Pausa se toca, continua se está pausada; enquanto carrega, cancela o carregamento (o toque não se perde). */
  alternar(): void {
    const audio = this.#audio;
    if (this.estado === "carregando") return this.parar();
    if (!audio || !this.atual) return;
    // Durante a correção da duração o motor dispara pause e play falsos, que são ignorados: a intenção vai direto ao estado e `#aoVoltar` alinha o elemento.
    if (this.estado === "tocando") {
      this.estado = "pausado";
      audio.pause();
      return;
    }
    if (this.estado !== "pausado") return;
    this.#dep.pararOutros(); // retomar durante uma gravação a capturaria
    this.estado = "tocando";
    void audio.play().catch(() => {});
  }

  irPara(segundos: number): void {
    if (!this.#audio || !this.atual) return;
    const alvo = Math.max(0, Math.min(segundos, this.duracao));
    this.#correcao.saltar(this.#audio, alvo);
    this.decorrido = alvo;
    this.revisao++;
  }

  /** Para de vez e esquece a gravação (o miniplayer some). `erroId`: a gravação que não pôde ser aberta (o item mostra o aviso). */
  parar(erroId: string | null = null): void {
    this.#geracao++;
    this.#soltar();
    this.atual = null;
    this.estado = "parado";
    this.decorrido = 0;
    this.duracao = 0;
    this.erroId = erroId;
  }

  /** Para se a gravação que toca é uma destas (apagada). */
  pararSeFor(ids: readonly string[]): void {
    if (this.atual && ids.includes(this.atual.id)) this.parar();
  }

  /** A gravação que toca foi renomeada ou favoritada: o título do miniplayer acompanha. */
  atualizarMeta(meta: MetaGravacao): void {
    if (this.atual?.id === meta.id && this.atual !== meta) this.atual = meta;
  }

  #elemento(): HTMLAudioElement {
    if (this.#audio) return this.#audio;
    const audio = this.#dep.criarAudio();
    audio.addEventListener("loadedmetadata", () => this.#aoCarregar(audio));
    audio.addEventListener("durationchange", () => {
      this.duracao = duracaoLida(audio, this.atual) ?? this.duracao;
    });
    const c = this.#correcao;
    audio.addEventListener("timeupdate", foraDaCorrecao(c, () => (this.decorrido = audio.currentTime)));
    audio.addEventListener("play", foraDaCorrecao(c, () => this.atual && (this.estado = "tocando")));
    audio.addEventListener("pause", foraDaCorrecao(c, () => !audio.ended && this.estado === "tocando" && (this.estado = "pausado")));
    audio.addEventListener("ended", foraDaCorrecao(c, () => this.parar())); // terminou: o miniplayer some, como o do hino
    audio.addEventListener("error", () => {
      // O arquivo não toca (quase vazio, corrompido, formato que a WebView não decodifica).
      if (this.atual && audio.getAttribute("src")) this.parar(this.atual.id);
    });
    this.#audio = audio;
    return audio;
  }

  #aoCarregar(audio: HTMLAudioElement): void {
    this.duracao = duracaoLida(audio, this.atual) ?? this.duracao;
    if (audio.duration !== Infinity) return;
    this.#correcao.iniciar(audio, () => {
      this.duracao = duracaoLida(audio, this.atual) ?? this.duracao;
      if (this.estado === "tocando" && audio.paused) void audio.play().catch(() => {});
      else if (this.estado === "pausado" && !audio.paused) audio.pause();
    });
  }

  /** Solta o decodificador e a URL do arquivo (só uma URL de áudio existe por vez). */
  #soltar(): void {
    this.#correcao.cancelar();
    const audio = this.#audio;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    if (this.#url) URL.revokeObjectURL(this.#url);
    this.#url = null;
  }
}
