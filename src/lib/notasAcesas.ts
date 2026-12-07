// O que está aceso nas notas que soam: um halo atrás de cada nota e a luz que anda nas ligaduras. Os elementos SVG em si são feitos em `partituraDestaque.ts` e `partituraCurva.ts`;
// aqui fica o que está aceso e quando refazer. Nada disto é reativo: só o DOM muda.

import { mesmasNotas, type Acesa, type NotaDoDesenho } from "./notas";
import { andarCurva, criarCurva, removerCurva, type CurvaAcesa } from "./partituraCurva";
import { criarHalo } from "./partituraDestaque";

/** A luz que anda nas ligaduras das notas que soam: só recria as curvas quando o conjunto muda; a luz anda a cada chamada. */
class CurvasAcesas {
  private acesas: CurvaAcesa[] = [];
  private pedidas: NotaDoDesenho<Element>[] = []; // as curvas da última chamada, mesmo as que não puderam ser desenhadas (senão uma ignorada refaria tudo a cada quadro)

  constructor(private readonly reduzirMovimento: boolean) {}

  /** Tira as curvas do desenho. */
  limpar(): void {
    for (const c of this.acesas) removerCurva(c);
    this.acesas = [];
    this.pedidas = [];
  }

  /** Esquece as curvas sem mexer no DOM (o SVG foi trocado: elas eram do desenho antigo). */
  esquecer(): void {
    this.acesas = [];
    this.pedidas = [];
  }

  destacar(curvas: Acesa<Element>[]): void {
    const mesmas = curvas.length === this.pedidas.length && curvas.every((c, i) => c.n === this.pedidas[i]);
    if (!mesmas) this.recriar(curvas);
    const passo = { local: 0, reduzirMovimento: this.reduzirMovimento };
    for (const c of this.acesas) {
      passo.local = curvas.find((x) => x.n === c.n)?.local ?? c.n.f;
      andarCurva(c, passo);
    }
  }

  private recriar(curvas: Acesa<Element>[]): void {
    this.limpar();
    this.pedidas = curvas.map((c) => c.n);
    for (const { n } of curvas) {
      const nova = criarCurva(n);
      if (nova) this.acesas.push(nova);
    }
  }
}

/** As notas que soam agora: um halo atrás de cada uma e a luz que anda nas ligaduras. Só recria o desenho quando o conjunto muda. */
export class NotasAcesas {
  private acesas: NotaDoDesenho<Element>[] = [];
  private aureolas: SVGEllipseElement[] = [];
  private readonly curvas: CurvasAcesas;

  constructor(reduzirMovimento: boolean) {
    this.curvas = new CurvasAcesas(reduzirMovimento);
  }

  /** Tira os halos e as curvas do desenho. */
  limpar(): void {
    this.curvas.limpar();
    this.limparHalos();
  }

  /** Esquece os halos e as curvas sem mexer no DOM (o SVG foi trocado: eram do desenho antigo). */
  esquecer(): void {
    this.aureolas = [];
    this.curvas.esquecer();
    this.acesas = [];
  }

  /** Põe o halo nas notas que soam agora e tira o das que pararam; a luz da ligadura anda a cada chamada. */
  destacar(acesas: Acesa<Element>[]): void {
    this.curvas.destacar(acesas.filter((a) => a.n.ligadura));
    const novas = acesas.filter((a) => !a.n.ligadura).map((a) => a.n);
    if (mesmasNotas(novas, this.acesas)) return;
    this.limparHalos();
    this.acesas = novas;
    for (const { el } of novas) {
      const halo = criarHalo(el);
      if (halo) this.aureolas.push(halo);
    }
  }

  private limparHalos(): void {
    for (const a of this.aureolas) a.remove();
    this.aureolas = [];
    this.acesas = [];
  }
}
