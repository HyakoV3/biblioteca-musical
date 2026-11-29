/**
 * A confirmação "toque de novo para apagar": `pendente` fica ligada por 4 s e some sozinha, mas NÃO enquanto o foco está no botão (A11Y-010):
 * quem usa teclado ou leitor de tela precisa de tempo para ouvir o aviso. Ao sair do botão, a contagem recomeça do zero.
 */
export class Confirmacao {
  pendente = $state(false);
  #id: ReturnType<typeof setTimeout> | null = null;
  #comFoco = false;

  /** Liga a confirmação e começa a contar. */
  armar() {
    this.pendente = true;
    this.#agendar();
  }

  /** Desliga a confirmação e para a contagem (apagou, ou o item saiu de cena). */
  cancelar() {
    this.pendente = false;
    this.#parar();
  }

  /** O foco entrou no botão: só o foco de TECLADO (`:focus-visible`) para a contagem. Mouse e toque também focam o botão antes do clique, e aí a confirmação nunca expiraria. */
  aoFocar = (e: FocusEvent) => {
    if ((e.currentTarget as HTMLElement).matches(":focus-visible")) this.pausar();
  };

  /** Para a contagem (o foco do teclado está no botão). */
  pausar = () => {
    this.#comFoco = true;
    this.#parar();
  };

  /** O foco saiu do botão: a contagem recomeça, se a confirmação ainda está pendente. */
  retomar = () => {
    this.#comFoco = false;
    this.#agendar();
  };

  #agendar() {
    this.#parar();
    if (this.pendente && !this.#comFoco) this.#id = setTimeout(() => this.cancelar(), 4000);
  }

  #parar() {
    if (this.#id !== null) clearTimeout(this.#id);
    this.#id = null;
  }
}
