// O player das gravações (I-40): um único `<audio>` fora de qualquer item, para o som seguir ao trocar de aba, filtrar a lista ou desmontar o item. O miniplayer, o item que toca e o serviço
// do Android leem o estado daqui. Esta classe não conhece o resto do app (recebe o que precisa em `Dependencias`); a instância do app, com as ligações reais, está em `gravacaoTocando.svelte.ts`.
import type { MetaGravacao } from "./gravacoes";

export type EstadoDaGravacao = "parado" | "carregando" | "tocando" | "pausado";

export type Dependencias = {
  /** O arquivo de áudio da gravação (nulo se não existe mais). */
  blob: (id: string) => Promise<Blob | null>;
  criarAudio: () => HTMLAudioElement;
  /** Cala o que mais soa (hino, metrônomo, gravação em curso): só um som de cada vez. */
  pararOutros: () => void;
};

/** Pula o player para um ponto absurdo para o motor descobrir o fim de um WebM sem duração (o truque de `corrigirDuracao`, aqui com a bandeira "corrigindo"). */
const PONTO_ABSURDO = 1e101;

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
  #corrigindo = false;
  /** Cancela os ouvintes da correção em andamento (o `<audio>` é reaproveitado: os de uma gravação não podem agir na seguinte). */
  #cancelarCorrecao: AbortController | null = null;
  /** Um salto pedido durante a correção da duração: o `currentTime = 0` dela o sobrescreveria, então vale só depois. */
  #saltoPendente: number | null = null;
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
      this.#soltar();
      this.atual = null;
      this.estado = "parado";
      this.erroId = meta.id;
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
    } else if (this.estado === "pausado") {
      this.#dep.pararOutros(); // retomar durante uma gravação a capturaria
      this.estado = "tocando";
      void audio.play().catch(() => {});
    }
  }

  irPara(segundos: number): void {
    if (!this.#audio || !this.atual) return;
    const alvo = Math.max(0, Math.min(segundos, this.duracao));
    if (this.#corrigindo) this.#saltoPendente = alvo;
    else this.#audio.currentTime = alvo;
    this.decorrido = alvo;
    this.revisao++;
  }

  /** Para de vez e esquece a gravação (o miniplayer some). */
  parar(): void {
    this.#geracao++;
    this.#soltar();
    this.atual = null;
    this.estado = "parado";
    this.decorrido = 0;
    this.duracao = 0;
    this.erroId = null;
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
    audio.addEventListener("durationchange", () => this.#medirDuracao(audio));
    audio.addEventListener("timeupdate", () => {
      if (!this.#corrigindo) this.decorrido = audio.currentTime;
    });
    audio.addEventListener("play", () => {
      if (!this.#corrigindo && this.atual) this.estado = "tocando";
    });
    audio.addEventListener("pause", () => {
      if (!this.#corrigindo && !audio.ended && this.estado === "tocando") this.estado = "pausado";
    });
    audio.addEventListener("ended", () => {
      if (!this.#corrigindo) this.parar(); // terminou: o miniplayer some, como o do hino
    });
    audio.addEventListener("error", () => this.#aoFalhar());
    this.#audio = audio;
    return audio;
  }

  #medirDuracao(audio: HTMLAudioElement): void {
    if (Number.isFinite(audio.duration) && audio.duration > 0) this.duracao = audio.duration;
    else if (this.atual) this.duracao = this.atual.segundos;
  }

  #aoCarregar(audio: HTMLAudioElement): void {
    this.#medirDuracao(audio);
    if (audio.duration !== Infinity || this.#corrigindo) return;
    this.#corrigindo = true;
    const ac = (this.#cancelarCorrecao = new AbortController());
    const { signal } = ac;
    const voltou = () => {
      if (audio.seeking) return; // o `seeked` do salto ao ponto absurdo, ainda na fila: espera o da volta ao começo
      ac.abort();
      this.#corrigindo = false;
      this.#medirDuracao(audio);
      if (this.#saltoPendente !== null) audio.currentTime = this.#saltoPendente;
      this.#saltoPendente = null;
      if (this.estado === "tocando" && audio.paused) void audio.play().catch(() => {});
      else if (this.estado === "pausado" && !audio.paused) audio.pause();
    };
    const volta = () => {
      audio.addEventListener("seeked", voltou, { signal });
      audio.currentTime = 0;
    };
    audio.addEventListener("timeupdate", volta, { once: true, signal });
    audio.currentTime = PONTO_ABSURDO;
  }

  /** O arquivo não toca (quase vazio, corrompido, formato que a WebView não decodifica). */
  #aoFalhar(): void {
    const meta = this.atual;
    if (!meta || !this.#audio?.getAttribute("src")) return;
    this.#geracao++;
    this.#soltar();
    this.atual = null;
    this.estado = "parado";
    this.erroId = meta.id;
  }

  /** Solta o decodificador e a URL do arquivo (só uma URL de áudio existe por vez). */
  #soltar(): void {
    this.#cancelarCorrecao?.abort();
    this.#cancelarCorrecao = null;
    this.#saltoPendente = null;
    this.#corrigindo = false;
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
