// O envio de uma gravação da lista (botão "Enviar" do `ItemGravacao`): o diálogo que pergunta se vai o texto do contexto, a folha de compartilhamento do sistema e os avisos de falha e de cópia.
import { compartilharGravacao, contextoFoiCopiado, nomeDoArquivo } from "./compartilhar";
import { gravacoes, type MetaGravacao } from "./gravacoes";

/** O que o envio lê do item (funções, porque a gravação, o texto e o contexto mudam com o tempo). */
export type FonteDoEnvio = {
  meta: () => MetaGravacao;
  /** O texto do contexto, que acompanha o arquivo se a pessoa quiser. */
  texto: () => string;
  temContexto: () => boolean;
  /** O título da folha de compartilhamento. */
  titulo: () => string;
  /** O item foi desmontado: o que chegar depois não mexe mais na tela. */
  destruido: () => boolean;
};

/** Abre o diálogo como modal (ação do `<dialog>`). */
export function abrirModal(el: HTMLDialogElement): void {
  el.showModal();
}

export class EnvioDaGravacao {
  enviando = $state(false);
  falhou = $state(false);
  contextoCopiado = $state(false);
  copiaFalhou = $state(false);
  /** Copiou pelo botão do card (nada foi enviado: o aviso é curto, sem o "cole na conversa" do envio). */
  copiou = $state(false);
  /** O diálogo de envio só existe no DOM enquanto está aberto (com muitas gravações, um `<dialog>` por item pesaria à toa). */
  dialogoAberto = $state(false);
  dialogo = $state<HTMLDialogElement | null>(null);
  readonly #fonte: FonteDoEnvio;

  constructor(fonte: FonteDoEnvio) {
    this.#fonte = fonte;
  }

  /** Fecha com `close()` (e não tirando o diálogo do DOM): só assim o navegador devolve o foco ao botão "Enviar". O `onclose` desmonta o diálogo. */
  fecharDialogo(): void {
    if (this.dialogo) this.dialogo.close();
    else this.dialogoAberto = false;
  }

  /** Com contexto, pergunta antes (modal): enviar com o texto do que a pessoa ouvia, ou só o áudio. Sem contexto, envia direto. */
  pedir(): void {
    if (this.enviando) return;
    if (this.#fonte.temContexto()) this.dialogoAberto = true;
    else void this.enviar(false);
  }

  /** Copia o texto do contexto para a área de transferência e mostra o aviso "copiado" (ou o de falha). */
  async copiarContexto(): Promise<void> {
    this.falhou = this.contextoCopiado = this.copiaFalhou = this.copiou = false;
    try {
      await navigator.clipboard.writeText(this.#fonte.texto());
      if (!this.#fonte.destruido()) this.copiou = true;
    } catch (e) {
      console.warn("gravador: não foi possível copiar o contexto", e);
      this.copiaFalhou = !this.#fonte.destruido();
    }
  }

  /** Abre a folha de compartilhamento do sistema com o arquivo desta gravação (lido do armazenamento só agora). */
  async enviar(comContexto: boolean): Promise<void> {
    this.fecharDialogo();
    if (this.enviando) return;
    this.enviando = true;
    this.falhou = this.contextoCopiado = this.copiaFalhou = this.copiou = false;
    const meta = this.#fonte.meta();
    const envio = { nome: nomeDoArquivo(meta.criadaEm, meta.tipo), titulo: this.#fonte.titulo(), texto: comContexto ? this.#fonte.texto() : undefined };
    try {
      const blob = await gravacoes.blob(meta.id);
      if (!blob) throw new Error("sem arquivo");
      const r = await compartilharGravacao(blob, envio);
      if (!this.#fonte.destruido()) [this.falhou, this.contextoCopiado] = [r === "erro", r === "ok" && comContexto && contextoFoiCopiado()];
    } catch (e) {
      console.warn("gravador: não foi possível enviar a gravação", e);
      this.falhou ||= !this.#fonte.destruido();
    } finally {
      this.enviando = false;
    }
  }
}
