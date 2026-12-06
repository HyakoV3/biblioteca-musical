import { acrescentarParte, comPartesTocadas, type ContextoGravacao, type ParteTocada } from "./contexto";
import type { Dependencias } from "./gravacaoEmCursoDeps";

/** Anota, durante uma gravação com hino, por que partes ele passou (introdução, 1ª vez, … final), na ordem da primeira vez. */
export class PartesDaGravacao {
  private partes: ParteTocada[] = [];
  private vezFinal: number | undefined;
  private numero: number | undefined;

  /** Começa de novo para uma gravação cujo contexto de início é `inicio`; só hino gera lista. */
  zerar(inicio: ContextoGravacao | null): void {
    this.partes = [];
    this.vezFinal = undefined;
    this.numero = inicio?.origem === "hino" ? inicio.hino?.numero : undefined;
  }

  /** Anota a parte que toca agora (quando toca alguma). Chamada no começo, a cada tique do relógio e ao parar. */
  amostrar(ler: Dependencias["partesDoHino"]): void {
    if (!ler || this.numero === undefined) return;
    const { parte, numero, vezFinal } = ler();
    if (numero !== this.numero) return; // outro hino (ou parte avulsa) tocando durante a gravação não conta
    this.partes = acrescentarParte(this.partes, parte);
    if (vezFinal !== undefined) this.vezFinal = vezFinal;
  }

  /** O contexto final, com a lista de partes (quando houver). */
  aplicar(contexto: ContextoGravacao | null): ContextoGravacao | null {
    return comPartesTocadas(contexto, { partes: this.partes, vezFinal: this.vezFinal });
  }
}

export const novasPartesDaGravacao = (): PartesDaGravacao => new PartesDaGravacao();
