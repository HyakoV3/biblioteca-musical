// I-56, a rolagem da partitura: o que decide para onde a tela vai enquanto o karaokê destaca o compasso. As contas estão em `rolagemPartitura.ts`; aqui, o estado e as medidas.
// Nada disto é reativo: quem o usa chama `rolarSePreciso` dentro do laço de quadros (ou num quadro depois de um salto ou do zoom, pausado).

import { FOLGA_REM, alvoDaRolagem, alvoHorizontal, faixaUtil, mapaDeLinhas, precisaDecidir } from "./rolagemPartitura";
import { sistemasDosCompassos } from "./partituraDestaque";
import { pausaAcabou, zerar as esquecerRolagemManual } from "./rolagemManual";
import { revisaoDaRolagemDoApp } from "./trocaRapida";

const unidadesDeLinha = (folha: HTMLElement) => {
  const sistemas = folha.querySelectorAll("svg g.system");
  return sistemas.length ? sistemas : folha.querySelectorAll("svg g.measure");
};

/** Leva a tela à linha de agora: a linha no topo da área útil (ou ao topo da página, na linha 0), a menos que ela e a seguinte já caibam. */
function rolarVertical(folha: HTMLElement, linha: number): void {
  // Sem `g.system` no desenho, cada compasso é a própria linha.
  const el = unidadesDeLinha(folha);
  const atual = el[linha]?.getBoundingClientRect();
  if (!atual || atual.height === 0) return; // sem layout (painel escondido)
  const alvo = alvoDaRolagem({
    linha,
    atual,
    seguinte: el[linha + 1]?.getBoundingClientRect() ?? null,
    faixa: faixaUtil(),
    scrollY: window.scrollY,
    scrollMax: document.documentElement.scrollHeight - window.innerHeight,
    folga: FOLGA_REM * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16),
  });
  // Sem `behavior`: a suavidade (ou o corte seco, com "reduzir movimento") vem do CSS (movimento.css).
  if (alvo !== null) window.scrollTo({ top: alvo });
}

/** Com zoom acima de 100% o compasso pode sair da região para os lados: rola só a `.rolagem`, por compasso. */
function rolarHorizontal(folha: HTMLElement, indice: number): void {
  const regiao = folha.parentElement;
  const medida = folha.querySelectorAll("svg g.measure")[indice];
  if (!regiao || !medida) return;
  const alvo = alvoHorizontal({ compasso: medida.getBoundingClientRect(), regiao: regiao.getBoundingClientRect(), scrollLeft: regiao.scrollLeft, scrollMaxX: regiao.scrollWidth - regiao.clientWidth });
  if (alvo !== null) regiao.scrollTo({ left: alvo });
}

/** Rola o que precisa: na vertical (se há linha) e/ou na horizontal. */
function rolar(folha: HTMLElement, { indice, linha, vertical, horizontal }: { indice: number; linha: number | null; vertical: boolean; horizontal: boolean }): void {
  if (vertical && linha !== null) rolarVertical(folha, linha);
  if (horizontal) rolarHorizontal(folha, indice);
}

export class RolagemDaPartitura {
  private linhas: number[] | null = null; // a linha de música de cada compasso, montada uma vez por SVG
  private linhaAlinhada: number | null = null; // a linha a que a tela já foi levada (separada do compasso destacado: a virada de `porNota` limpa o destaque, não a rolagem)
  private compassoAlinhado: number | null = null; // o mesmo, na horizontal (por compasso)
  private pendente = false; // algo (zoom, salto, voltar à aba, SVG novo, retomar) pede para decidir de novo, mesmo na mesma linha
  private revisaoDoSalto: number | null = null;
  private revisaoDoApp = revisaoDaRolagemDoApp();
  private tocandoAntes = false;

  constructor(
    private readonly folha: () => HTMLDivElement | undefined,
    private readonly compassoAtual: () => number | null,
  ) {}

  /** O SVG foi trocado: o mapa de linhas era do DOM antigo, e a tela precisa alinhar de novo. */
  reiniciar(): void {
    this.linhas = null;
    this.desligar();
  }

  /** O karaokê saiu de cena (outra aba, desligado, sem compassos): voltar à aba, ou ligá-lo, alinha à linha de agora. */
  desligar(): void {
    this.linhaAlinhada = null;
    this.compassoAlinhado = null;
    this.pendente = true;
  }

  /** Pede para decidir de novo na próxima passada (o zoom mudou a altura das linhas). */
  pedir(): void {
    this.pendente = true;
  }

  /** Há um pedido esperando (o pausado só rola depois de um pedido). */
  get pedido(): boolean {
    return this.pendente;
  }

  /**
   * O estado do som mudou. Um salto (arrastar a barra, pausar e retomar) zera a pausa da rolagem manual e alinha na hora, tocando ou pausado; retomar leva a tela à linha de agora
   * (esperando o resto da pausa, se houver); pausar não leva a tela a lugar nenhum.
   */
  aoMudarOEstado(salto: number, tocando: boolean): void {
    const saltou = this.revisaoDoSalto !== null && salto !== this.revisaoDoSalto;
    if (saltou) {
      esquecerRolagemManual();
      this.pendente = true;
    }
    this.revisaoDoSalto = salto;
    if (tocando && !this.tocandoAntes) this.pendente = true;
    if (!tocando && this.tocandoAntes && !saltou) this.pendente = false;
    this.tocandoAntes = tocando;
  }

  /** O fim de um quadro com o hino tocando: se o app rolou a página por conta própria (aba, retomada), marca a decisão (o karaokê vence a rolagem lembrada); depois a rolagem. */
  noQuadro(): void {
    const doApp = revisaoDaRolagemDoApp();
    if (doApp !== this.revisaoDoApp) {
      this.revisaoDoApp = doApp;
      this.pendente = true;
    }
    this.rolarSePreciso(true);
  }

  /**
   * A decisão da rolagem. Só roda dentro do laço de quadros (ou num quadro depois de um salto ou do zoom, pausado), nunca no passo síncrono que a aba e a retomada
   * cancelam; custa duas comparações enquanto nada muda e só mede o layout quando há o que decidir. Tocando, espera a pausa depois de a pessoa rolar à mão e então
   * leva a tela à linha de AGORA.
   */
  rolarSePreciso(tocando: boolean): void {
    const indice = this.compassoAtual();
    const folha = this.folha();
    if (indice === null || !folha) return;
    this.linhas ??= mapaDeLinhas(sistemasDosCompassos(folha));
    const linha = this.linhas[indice] ?? null;
    const vertical = precisaDecidir({ linha, linhaAlinhada: this.linhaAlinhada, pendente: this.pendente });
    const horizontal = precisaDecidir({ linha: indice, linhaAlinhada: this.compassoAlinhado, pendente: this.pendente });
    if (!vertical && !horizontal) return;
    if (tocando && !pausaAcabou(performance.now())) return; // a próxima passada tenta de novo
    rolar(folha, { indice, linha, vertical, horizontal });
    this.linhaAlinhada = linha;
    this.compassoAlinhado = indice;
    this.pendente = false;
  }
}
