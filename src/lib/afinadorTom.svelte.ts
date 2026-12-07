// O som de referência da aba Afinador (I-13): o tom sustentado, o temporizador que o para sozinho e o estado que a tela mostra (o que toca, quanto falta, erro).
import { criarContagem, type Limite } from "./contagem";
import { criarTom } from "./tom";

export class TomDoAfinador {
  private readonly tom = criarTom();
  /** O que está soando: o Lá 440, a nota escolhida, ou nada. */
  tocando = $state<"la" | "nota" | null>(null);
  /** Segundos que faltam para o tom parar sozinho, ou nulo sem contagem (até parar, ou nada tocando). */
  restante = $state<number | null>(null);
  /** O último tom parou por causa do temporizador: o leitor de tela é avisado (a tela já voltou ao botão de tocar). */
  encerrou = $state(false);
  /** O áudio não pôde iniciar (indisponível ou bloqueado neste aparelho): a tela avisa, em vez de o botão voltar sem explicação. */
  erroAudio = $state(false);
  /** O TEMPO escolhido (até parar, 10, 20 ou 30 s), lembrado neste aparelho. */
  limite = $state<Limite>(0);
  /** Numera os pedidos de som: uma falha só apaga o estado se nenhum pedido mais novo (nem uma parada) veio depois dela. */
  private tentativa = 0;
  private readonly contagem = criarContagem(
    (r) => (this.restante = r),
    () => {
      this.encerrou = true;
      this.parar();
    },
  );

  parar(): void {
    this.tentativa++;
    this.contagem.cancelar();
    this.tom.parar();
    this.tocando = null;
  }

  /** Sai de cena: para o som e DEVOLVE o áudio ao aparelho (fecha o contexto; ligar de novo cria outro). */
  sair(): void {
    this.tentativa++;
    this.contagem.cancelar();
    this.tom.fechar();
    this.tocando = null;
  }

  /** Devolve o áudio ao aparelho sem mexer no estado da tela (a tela está sendo fechada). */
  fechar(): void {
    this.contagem.cancelar();
    this.tom.fechar();
  }

  /** Mudar o tempo com o tom soando vale a partir de agora ("até parar" cancela a contagem). */
  aplicarLimite(): void {
    if (this.tocando) this.contagem.iniciar(this.limite);
  }

  /** Pede o som. Nunca rejeita: uma falha vai para o console e para a tela, e só apaga o estado se este ainda é o pedido mais novo. */
  async soar(qual: "la" | "nota", freq: number): Promise<void> {
    const minha = ++this.tentativa;
    this.erroAudio = false;
    this.encerrou = false;
    this.contagem.cancelar(); // a contagem da nota anterior não pode terminar no meio da troca
    this.tocando = qual;
    try {
      await this.tom.tocar(freq);
      if (minha === this.tentativa) this.contagem.iniciar(this.limite); // a contagem começa quando o tom começa de fato, e recomeça a cada nota nova
    } catch (e) {
      console.warn("afinador: não foi possível tocar o tom", e);
      if (minha !== this.tentativa) return;
      this.tom.parar(); // uma troca de nota que falha não deixa a nota antiga soando com a tela em "parado"
      this.tocando = null;
      this.erroAudio = true;
    }
  }
}
