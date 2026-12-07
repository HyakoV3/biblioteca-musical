// I-16, parte 2: o estado do botão de 3 estados do Player ("Marcar início" → "Marcar fim" → "Desligar repetição"). O laço em si é do motor
// (`reproducao.laco`); aqui fica só o início marcado à espera do fim e o aviso a dar. As dependências vêm de fora, para o teste trocá-las.
import { tick, untrack } from "svelte";
import type { Laco } from "./reproducaoLaco";

/** O que o botão faz ao ser tocado: marcar o início, marcar o fim ou desligar o laço. */
export type EstadoDoBotao = "inicio" | "fim" | "desligar";

/** O que o botão diz, em `role=status`, depois de um toque: início marcado, laço ligado, fim antes do início (ou curto demais) ou o motor recusou. */
export type AvisoDoLaco = "" | "inicio" | "ligado" | "fim_antes" | "nao_ligou";

export type DependenciasDoLaco = {
  /** O trecho que o motor repete agora, ou nulo. */
  trecho: () => Laco | null;
  /** O instante que se ouve, em batidas do hino (nulo se nada toca ou pausa). */
  agora: () => number | null;
  /** O trecho de `a` a `b` ajustado (ao compasso, se houver), ou nulo se não serve. */
  ajustar: (a: number, b: number) => Laco | null;
  definir: (a: number, b: number) => Promise<boolean>;
  limpar: () => Promise<void>;
};

export class MarcacaoDoLaco {
  /** O início marcado, à espera do fim (em batidas do hino), ou nulo. */
  inicio = $state<number | null>(null);
  aviso = $state<AvisoDoLaco>("");
  private readonly d: DependenciasDoLaco;

  constructor(d: DependenciasDoLaco) {
    this.d = d;
  }

  get estado(): EstadoDoBotao {
    if (this.d.trecho()) return "desligar";
    return this.inicio === null ? "inicio" : "fim";
  }

  /** O toque no botão: marca o início, marca o fim (e liga) ou desliga, conforme o estado. */
  async apertar(): Promise<void> {
    const estado = this.estado;
    this.aviso = "";
    await tick(); // o `role=status` esvazia antes do texto novo: o mesmo aviso duas vezes seguidas é lido de novo
    if (estado === "desligar") {
      this.inicio = null;
      await this.d.limpar(); // desligar à mão não tem aviso: o botão volta a "Marcar início"
      return;
    }
    const agora = this.d.agora();
    if (agora === null) return;
    if (estado === "inicio" || this.inicio === null) {
      this.inicio = agora;
      this.aviso = "inicio";
      return;
    }
    await this.marcarFim(this.inicio, agora);
  }

  /** Fim antes do início (ou trecho curtíssimo): não liga, avisa e fica em "Marcar fim", com o início guardado. */
  private async marcarFim(inicio: number, fim: number): Promise<void> {
    const trecho = this.d.ajustar(inicio, fim);
    if (!trecho) {
      this.aviso = "fim_antes";
      return;
    }
    if (await this.d.definir(trecho.a, trecho.b)) {
      this.inicio = null;
      this.aviso = "ligado";
    } else this.aviso = "nao_ligou";
  }

  /** Esquece o início marcado e o aviso (o hino parou ou trocou, ou o botão sumiu). */
  esquecer(): void {
    this.inicio = null;
    this.aviso = "";
  }
}

/**
 * Chama `aoDesligar` cada vez que `contador` (`reproducao.laco.desligadoPelaBusca`) sobe depois de agora: uma busca ou um pulo para fora do trecho
 * desligou o laço e a tela avisa. Usa `$effect`: chamar ao criar o componente.
 */
export function vigiarDesligamento(contador: () => number, aoDesligar: () => void): void {
  let visto = untrack(contador);
  $effect(() => {
    const n = contador();
    if (n === visto) return;
    visto = n;
    untrack(aoDesligar);
  });
}
