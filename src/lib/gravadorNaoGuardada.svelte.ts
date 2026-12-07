// A gravação que NÃO pôde ser guardada (cota cheia, armazenamento indisponível) e fica na tela para a pessoa ouvir antes de perdê-la, com a sessão de recuperação dela e o aviso de erro.
import { emCurso, type Resultado } from "./gravacaoEmCurso.svelte";
import type { Gravacao } from "./gravador";
import { gravacoes, type MetaGravacao } from "./gravacoes";
import type { ListaDeGravacoes } from "./gravadorLista.svelte";

const ignorar = () => {};

export class NaoGuardadaNaTela {
  /** Só existe quando a gravação NÃO pôde ser guardada: fica na tela para a pessoa ouvir antes de perder. */
  gravacao = $state<Gravacao | null>(null);
  /** O aviso de que a gravação não pôde ser guardada. */
  erroGuardar = $state(false);
  /** A sessão de recuperação da gravação que está na tela sem ter sido guardada (some se a pessoa a descarta). */
  #sessao: Promise<string | null> | null = null;
  readonly #lista: ListaDeGravacoes;

  constructor(lista: ListaDeGravacoes) {
    this.#lista = lista;
  }

  descartar(): void {
    if (this.gravacao) URL.revokeObjectURL(this.gravacao.url);
    this.gravacao = null;
    this.#sessao = null;
    this.erroGuardar = false; // o aviso de "não pôde guardar" era sobre esta gravação
  }

  /** A PESSOA descartou a gravação que não pôde ser guardada (o botão, ou começar outra): a sessão de recuperação dela também sai, senão a gravação voltaria na próxima abertura do app. */
  descartarPorEscolha(): void {
    emCurso.esquecerSessao(this.#sessao);
    this.descartar();
  }

  /** A gravação não coube no armazenamento: fica na tela para ouvir, e a escrita atrasada, se terminar, a leva para a lista. */
  manter(r: Extract<Resultado, { tipo: "nao-guardada" }>): void {
    const nova = r.gravacao;
    this.erroGuardar = true;
    this.gravacao = nova;
    this.#sessao = r.sessao;
    void r.depois.then(
      (meta) => this.#aoGuardarDepois(nova, meta),
      ignorar,
    );
  }

  /** Se a escrita terminar depois do limite, a gravação JÁ está guardada: a lista e a contagem precisam saber (ou, se a pessoa já a descartou, ela é apagada de volta). */
  #aoGuardarDepois(nova: Gravacao, meta: MetaGravacao): void {
    console.warn("gravador: a gravação foi guardada depois do limite de espera");
    if (this.#lista.destruida) return;
    if (this.gravacao !== nova) {
      void gravacoes.apagar(meta.id).catch(ignorar);
      return;
    }
    this.#lista.inserir(meta);
    this.erroGuardar = false;
    this.descartar();
  }
}
