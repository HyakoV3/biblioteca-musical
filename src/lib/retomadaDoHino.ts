import { tick } from "svelte";

// A rolagem de retomada do hino (I-49): depois de o SvelteKit rolar ao topo ao fim da navegação, a página rola de novo até o ponto lembrado, UMA vez.
// Na aba Partitura o desenho carrega depois (assíncrono), então a rolagem espera por ele. Tudo é cancelável ao sair da página (uma rolagem tardia
// cairia na página seguinte). `rolar` é quem de fato rola (a página sabe qual é a aba e o ponto).
export class Retomada {
  private pendente = false;
  private aguardaPartitura = false;
  private quadro = 0;
  constructor(private readonly rolar: () => void) {}

  private noProximoQuadro = () => {
    this.quadro = requestAnimationFrame(this.rolar);
  };

  /** A página montou com um lugar lembrado: arma a rolagem (e, se a aba é a Partitura, espera o desenho). */
  armar = (retomado: boolean, naPartitura: boolean) => {
    this.pendente = retomado;
    this.aguardaPartitura = retomado && naPartitura;
  };

  /** A navegação terminou: rola uma vez (outra navegação com a página montada, como hash ou `replaceState`, não rola de novo). */
  aoNavegar = () => {
    if (!this.pendente) return;
    this.pendente = false;
    void tick().then(this.noProximoQuadro);
  };

  /** O desenho da partitura chegou: reaplica a rolagem, se ela ainda era esperada. */
  aoPartituraCarregada = () => {
    if (!this.aguardaPartitura) return;
    this.aguardaPartitura = false;
    this.noProximoQuadro();
  };

  /** A pessoa trocou de aba: o que esperava a Partitura já não vale. */
  largarPartitura = () => {
    this.aguardaPartitura = false;
  };

  /** Saindo da página (ou desmontando): nada pendente nem agendado. */
  cancelar = () => {
    cancelAnimationFrame(this.quadro);
    this.pendente = false;
    this.aguardaPartitura = false;
  };
}

export const criarRetomada = (rolar: () => void) => new Retomada(rolar);
