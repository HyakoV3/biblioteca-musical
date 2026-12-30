// A ligação do botão Voltar do Android com a navegação do app. A regra de cada toque está em `botaoVoltar.ts`; aqui ficam o aviso na tela e o registro no Tauri.
import { goto } from "$app/navigation";
import { JANELA_PARA_SAIR_MS, acaoDoVoltar } from "./botaoVoltar";

class AvisoDeSaida {
  /** O aviso "toque de novo para sair" está na tela. */
  visivel = $state(false);
  private avisadoEm: number | null = null;
  private relogio: ReturnType<typeof setTimeout> | undefined;

  private esconder() {
    this.visivel = false;
    this.avisadoEm = null;
    clearTimeout(this.relogio);
  }

  /** Um toque no Voltar. `sair` é injetado para o teste não fechar nada. */
  aoVoltar(canGoBack: boolean, sair: () => void) {
    const acao = acaoDoVoltar({ canGoBack, naInicio: location.pathname === "/", agora: Date.now(), avisadoEm: this.avisadoEm });
    if (acao === "avisar") {
      this.avisadoEm = Date.now();
      this.visivel = true;
      clearTimeout(this.relogio);
      this.relogio = setTimeout(() => this.esconder(), JANELA_PARA_SAIR_MS);
      return;
    }
    this.esconder();
    if (acao === "voltar") history.back();
    else if (acao === "inicio") void goto("/", { replaceState: true });
    else sair();
  }

  /**
   * Registra o botão Voltar no Tauri (só no Android; no navegador e no computador o registro falha e nada muda). Registrar tira o comportamento padrão, então TODO toque passa por aqui.
   * Devolve a função que desfaz o registro.
   */
  async ligar(): Promise<() => void> {
    try {
      const { onBackButtonPress, exit } = await import("@tauri-apps/api/app");
      const ouvinte = await onBackButtonPress(({ canGoBack }) =>
        this.aoVoltar(canGoBack, () => {
          // Se o Tauri recusar a saída, solta o Voltar: o padrão do sistema fecha o app em vez de deixar a pessoa presa.
          exit(0).catch(() => void ouvinte.unregister());
        }),
      );
      return () => {
        this.esconder();
        void ouvinte.unregister();
      };
    } catch {
      return () => {};
    }
  }
}

export const avisoDeSaida = new AvisoDeSaida();
