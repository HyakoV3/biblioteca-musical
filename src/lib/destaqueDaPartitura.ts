// O destaque do karaokê na partitura: o compasso que toca (uma barra dourada e, sem o tempo das notas, um fundo) e as notas que soam agora (um halo atrás de cada uma, e a luz que anda
// nas ligaduras). O destaque é desenhado ATRÁS do compasso (primeiro filho do `g.measure`, que é o N-ésimo do SVG: a ordem escrita, a mesma dos índices que o conversor emite), então vale em
// qualquer tema: as notas ficam por cima. Os elementos SVG em si são feitos em `partituraDestaque.ts`; aqui fica o que está aceso e quando limpar. Nada disto é reativo: só o DOM muda.

import type { Compassos } from "./biblioteca.svelte";
import { compassoDoPonto } from "./compassos";
import { NotasAcesas } from "./notasAcesas";
import { acesasDoPonto, indexarNotas, temNotas, type NotaDoDesenho } from "./notas";
import { criarBarra, criarRetangulo, medirCaixa } from "./partituraDestaque";

type Ponto = Parameters<typeof compassoDoPonto>[1];

export class DestaqueDaPartitura {
  /** O compasso que toca agora (a rolagem lê daqui, no laço de quadros); `null` se nenhum. */
  compassoAtual: number | null = null;
  private compassoAceso = -1; // o índice destacado agora
  private retangulo: SVGRectElement | null = null;
  private barra: SVGLineElement | null = null; // a linha dourada à esquerda do compasso que toca (como a barra da estrofe da vez na letra)
  // I-26, por nota: cada nota e pausa do SVG traz o instante em que soa dentro do compasso (`data-t` e `data-f`, ver `notas.ts`). As
  // soando agora ganham um halo dourado ATRÁS (a nota fica na cor do tema), e o retângulo do compasso vira só um fundo mais fraco.
  private indiceNotas: NotaDoDesenho<Element>[][] | null = null; // lido do SVG na primeira vez que se precisa
  private porNota = false; // o SVG traz o tempo das notas (uma partitura de um pacote antigo não traz: fica só o compasso)
  private readonly notas: NotasAcesas;

  constructor(
    private readonly folha: () => HTMLDivElement | undefined,
    reduzirMovimento: boolean,
  ) {
    this.notas = new NotasAcesas(reduzirMovimento);
  }

  /** O SVG foi trocado (outra versão, ou lido de novo): o retângulo, os halos, as curvas e o índice guardados eram do DOM antigo. */
  reiniciar(): void {
    this.retangulo = null;
    this.barra = null;
    this.compassoAceso = -1;
    this.notas.esquecer();
    this.indiceNotas = null;
    this.porNota = false;
  }

  /** Tira o destaque do compasso e das notas (as curvas e os halos). */
  limpar(): void {
    this.limparMarcas();
    this.compassoAceso = -1;
    this.notas.limpar();
  }

  /** Limpa tudo e esquece o compasso atual: o karaokê saiu de cena (outra aba, desligado, sem compassos). */
  desligar(): void {
    this.limpar();
    this.compassoAtual = null;
  }

  /** Relê onde o hino está (`ponto`) e põe o destaque do compasso e das notas nesse ponto. */
  atualizar(compassos: Compassos | null, ponto: Ponto): void {
    const folha = this.folha();
    if (!folha) return;
    // O índice das notas vem ANTES do destaque do compasso: com tempo por nota o compasso não leva o fundo.
    this.indiceNotas ??= indexarNotas(folha.querySelectorAll("svg g.measure"));
    const tem = temNotas(this.indiceNotas);
    if (tem !== this.porNota) {
      this.porNota = tem;
      this.limpar(); // trocou o jeito de mostrar o compasso: refaz do zero
    }
    this.destacar(compassoDoPonto(compassos, ponto));
    this.notas.destacar(tem ? acesasDoPonto({ compassos, ponto }, this.indiceNotas) : []);
  }

  private limparMarcas(): void {
    this.retangulo?.remove();
    this.retangulo = null;
    this.barra?.remove();
    this.barra = null;
  }

  /** Marca o compasso: o fundo (só sem o tempo das notas) e a barra dourada, ambos atrás das notas. */
  private marcarCompasso(medida: SVGGElement, caixa: DOMRect): void {
    const folga = Math.min(caixa.width, caixa.height) * 0.04;
    // O fundo (retângulo) só existe quando a partitura NÃO traz o tempo das notas (pacote antigo): lá ele é o único destaque. Com o tempo das notas,
    // o compasso é mostrado só pela barra dourada à esquerda, e o halo da nota fica sozinho (o fundo o apagava).
    let ancora: Element | null = null;
    if (!this.porNota) {
      this.retangulo = criarRetangulo(caixa, folga);
      medida.insertBefore(this.retangulo, medida.firstChild);
      ancora = this.retangulo;
    }
    this.barra = criarBarra(caixa, folga);
    medida.insertBefore(this.barra, ancora ? ancora.nextSibling : medida.firstChild); // atrás das notas: primeiro filho, ou logo depois do retângulo
  }

  private destacar(indice: number | null): void {
    const alvo = indice ?? -1;
    if (alvo === this.compassoAceso) return;
    this.limparMarcas();
    this.compassoAceso = alvo;
    this.compassoAtual = indice;
    const folha = this.folha();
    if (indice === null || !folha) return;
    const medida = folha.querySelectorAll<SVGGElement>("svg g.measure")[indice];
    const caixa = medida ? medirCaixa(medida) : null; // sem o compasso (índice fora do desenho) ou sem layout (painel escondido): não destaca
    if (!medida || !caixa || caixa.width === 0 || caixa.height === 0) return;
    this.marcarCompasso(medida, caixa);
  }
}
