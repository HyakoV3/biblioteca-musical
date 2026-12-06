// O gesto de arrastar o botão de troca rápida: TOQUE LONGO (parado sobre o botão) e só depois o arrasto. Antes disso o gesto é de quem toca ou rola a página: o toque curto continua
// sendo um clique e a rolagem não é disputada (o `touch-action` só é desligado depois do toque longo). Pointer Events com captura; a regra do tempo e da tolerância mora em
// `posicaoTroca.ts` (pura). Aqui só há o que depende do DOM. Usado como ação do Svelte: `use:arrastavel={{ ... }}`.
import { pxPorRem } from "./espacoLivre";
import { faseDoToque, TOQUE_LONGO_MS, type Ponto } from "./posicaoTroca";

export type OpcoesArrasto = {
  /** O toque longo se completou e o arrasto começou. */
  aoComecar: () => void;
  /** O dedo andou: o canto de cima à esquerda do botão, em rem. */
  aoMover: (p: Ponto) => void;
  /** O dedo foi solto no ponto dado (rem). */
  aoSoltar: (p: Ponto) => void;
  /** O gesto foi interrompido (cancelado pelo sistema ou captura perdida): o botão volta para onde estava. */
  aoCancelar: () => void;
};

class Arrasto {
  private id: number | null = null;
  private ativo = false;
  private t0 = 0;
  private origem: Ponto = { x: 0, y: 0 };
  private recuo: Ponto = { x: 0, y: 0 };
  private ultimo: Ponto = { x: 0, y: 0 };
  private espera = 0;
  private cliqueSuprimido = false;

  constructor(
    private no: HTMLElement,
    public o: OpcoesArrasto,
  ) {}

  aoPressionar = (e: PointerEvent) => {
    if (this.id !== null || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    this.cliqueSuprimido = false;
    this.id = e.pointerId;
    this.t0 = performance.now();
    this.origem = this.ultimo = { x: e.clientX, y: e.clientY };
    this.no.setPointerCapture(e.pointerId);
    this.espera = window.setTimeout(this.ativar, TOQUE_LONGO_MS);
  };

  aoMovimentar = (e: PointerEvent) => {
    if (e.pointerId !== this.id) return;
    this.ultimo = { x: e.clientX, y: e.clientY };
    if (this.ativo) return this.o.aoMover(this.canto());
    const desloc = Math.hypot(this.ultimo.x - this.origem.x, this.ultimo.y - this.origem.y) / pxPorRem();
    if (faseDoToque(performance.now() - this.t0, desloc) === "cancelado") this.encerrar();
  };

  aoSoltar = (e: PointerEvent) => {
    if (e.pointerId !== this.id) return;
    const arrastou = this.ativo;
    const canto = this.canto();
    this.encerrar();
    if (!arrastou) return;
    this.cliqueSuprimido = true; // o clique que o navegador dispara ao soltar não deve trocar de tela
    this.o.aoSoltar(canto);
  };

  /** O sistema tomou o gesto (pointercancel) ou a captura se perdeu: abandona sem encaixar. */
  aoInterromper = (e: PointerEvent) => {
    if (e.pointerId !== this.id) return;
    const arrastava = this.ativo;
    this.encerrar();
    if (arrastava) this.o.aoCancelar();
  };

  /** Impede a rolagem (e o menu de contexto do toque longo) só enquanto se arrasta. */
  impedirSeArrastando = (e: Event) => {
    if (this.ativo) e.preventDefault();
  };

  atualizar = (novas: OpcoesArrasto) => {
    this.o = novas;
  };

  aoClicar = (e: Event) => {
    if (!this.cliqueSuprimido) return;
    this.cliqueSuprimido = false;
    e.stopPropagation();
    e.preventDefault();
  };

  private ativar = () => {
    if (this.id === null) return;
    const r = this.no.getBoundingClientRect();
    this.recuo = { x: this.ultimo.x - r.left, y: this.ultimo.y - r.top };
    this.ativo = true;
    this.no.style.touchAction = "none";
    navigator.vibrate?.(20);
    this.o.aoComecar();
    this.o.aoMover(this.canto());
  };

  private canto(): Ponto {
    const rem = pxPorRem();
    return { x: (this.ultimo.x - this.recuo.x) / rem, y: (this.ultimo.y - this.recuo.y) / rem };
  }

  /** Volta ao estado de repouso (sem arrasto, sem captura, sem espera). */
  encerrar() {
    window.clearTimeout(this.espera);
    if (this.id !== null && this.no.hasPointerCapture?.(this.id)) this.no.releasePointerCapture(this.id);
    this.id = null;
    this.ativo = false;
    this.no.style.touchAction = "";
  }
}

type Ouvinte = [string, EventListener, AddEventListenerOptions | boolean];

function ouvintesDe(a: Arrasto): Ouvinte[] {
  return [
    ["pointerdown", a.aoPressionar as EventListener, false],
    ["pointermove", a.aoMovimentar as EventListener, false],
    ["pointerup", a.aoSoltar as EventListener, false],
    ["pointercancel", a.aoInterromper as EventListener, false],
    ["lostpointercapture", a.aoInterromper as EventListener, false],
    ["touchmove", a.impedirSeArrastando, { passive: false }],
    ["contextmenu", a.impedirSeArrastando, false],
    ["click", a.aoClicar, true],
  ];
}

/** Ação do Svelte: liga o gesto de toque longo + arrasto ao elemento. */
export function arrastavel(no: HTMLElement, opcoes: OpcoesArrasto) {
  const a = new Arrasto(no, opcoes);
  const ouvintes = ouvintesDe(a);
  for (const [nome, f, op] of ouvintes) no.addEventListener(nome, f, op);
  const desligar = () => {
    a.encerrar();
    for (const [nome, f, op] of ouvintes) no.removeEventListener(nome, f, op);
  };
  return { update: a.atualizar, destroy: desligar };
}
