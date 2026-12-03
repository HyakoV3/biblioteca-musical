import { acrescentarParte, comPartesTocadas, type ContextoGravacao, type ParteTocada } from "./contexto";
import type { Dependencias } from "./gravacaoEmCursoDeps";

/** Anota, durante uma gravação com hino, por que partes ele passou (introdução, 1ª vez, … final), na ordem da primeira vez. */
export class PartesDaGravacao {
  private partes: ParteTocada[] = [];
  private vezFinal: number | undefined;
  private doHino = false;

  /** Começa de novo para uma gravação cujo contexto de início é `inicio`; só hino gera lista. */
  zerar(inicio: ContextoGravacao | null): void {
    this.partes = [];
    this.vezFinal = undefined;
    this.doHino = inicio?.origem === "hino";
  }

  /** Anota a parte que toca agora (quando toca alguma). Chamada no começo, a cada tique do relógio e ao parar. */
  amostrar(ler: Dependencias["partesDoHino"]): void {
    if (!ler || !this.doHino) return;
    const { parte, vezFinal } = ler();
    this.partes = acrescentarParte(this.partes, parte);
    if (vezFinal !== undefined) this.vezFinal = vezFinal;
  }

  /** O contexto final, com a lista de partes (quando houver). */
  aplicar(contexto: ContextoGravacao | null): ContextoGravacao | null {
    return comPartesTocadas(contexto, this.partes, this.vezFinal);
  }
}

export const novasPartesDaGravacao = (): PartesDaGravacao => new PartesDaGravacao();
