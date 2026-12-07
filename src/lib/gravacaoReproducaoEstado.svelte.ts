// O estado do player das gravações (I-40): o que o miniplayer, o item que toca e o serviço do Android leem. O `<audio>` está em `gravacaoReproducaoElemento.svelte.ts` e as regras de tocar e pausar,
// em `gravacaoReproducao.svelte.ts`, que estendem esta classe.
import type { MetaGravacao } from "./gravacoes";

export type EstadoDaGravacao = "parado" | "carregando" | "tocando" | "pausado";

export type Dependencias = {
  /** O arquivo de áudio da gravação (nulo se não existe mais). */
  blob: (id: string) => Promise<Blob | null>;
  criarAudio: () => HTMLAudioElement;
  /** Cala o que mais soa (hino, metrônomo, gravação em curso): só um som de cada vez. */
  pararOutros: () => void;
};

export abstract class EstadoDaReproducao {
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

  /** Para de vez e esquece a gravação (o miniplayer some). `erroId`: a gravação que não pôde ser aberta (o item mostra o aviso). */
  abstract parar(erroId?: string | null): void;

  /** Para se a gravação que toca é uma destas (apagada). */
  pararSeFor(ids: readonly string[]): void {
    if (this.atual && ids.includes(this.atual.id)) this.parar();
  }

  /** A gravação que toca foi renomeada ou favoritada: o título do miniplayer acompanha. */
  atualizarMeta(meta: MetaGravacao): void {
    if (this.atual?.id === meta.id && this.atual !== meta) this.atual = meta;
  }
}
