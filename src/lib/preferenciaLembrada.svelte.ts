// Uma escolha entre textos fixos (ex.: notação, numeração das oitavas), lembrada neste aparelho e reativa (`$state`). Ver `armazenamento.ts`.
import { gravarTexto, lerTexto } from "./armazenamento";

/** `atual` começa com o valor guardado em `chave` (ou `padrao`); ao mudar, ignora valor que `vale` recusa e grava o resto. */
class PreferenciaLembrada<T extends string> {
  readonly #chave: string;
  readonly #vale: (x: unknown) => x is T;
  #atual: T;

  constructor(chave: string, vale: (x: unknown) => x is T, padrao: T) {
    this.#chave = chave;
    this.#vale = vale;
    this.#atual = $state(lerTexto(chave, vale, padrao));
  }

  get atual(): T {
    return this.#atual;
  }

  set atual(v: T) {
    if (!this.#vale(v)) return;
    this.#atual = v;
    gravarTexto(this.#chave, v);
  }
}

export const preferenciaLembrada = <T extends string>(chave: string, vale: (x: unknown) => x is T, padrao: T) => new PreferenciaLembrada(chave, vale, padrao);
