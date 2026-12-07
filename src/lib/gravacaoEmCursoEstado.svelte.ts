// O estado da gravação em curso (ARQ-003, GRV-001): o que a tela lê (tempo, nível, avisos), as travas de pedido e a sessão de recuperação. O ciclo de vida (iniciar, parar) está em
// `gravacaoEmCursoCiclo.svelte.ts`, que estende esta classe; a instância do app e a API pública, em `gravacaoEmCurso.svelte.ts`.
import type { ContextoGravacao } from "./contexto";
import type { FiltroDeRuido } from "./filtroDeRuido";
import type { Gravador } from "./gravador";
import { novasPartesDaGravacao, type PartesDaGravacao } from "./gravacaoPartes";
import { SessoesDeRecuperacao } from "./gravacaoSessoes";
import { dependenciasReais, type Dependencias, type Resultado } from "./gravacaoEmCursoDeps";

export abstract class EstadoDaGravacaoEmCurso {
  gravando = $state(false);
  /** Segundos gravados até agora (a tela só mostra; o tempo certo da gravação é o medido ao parar). */
  decorrido = $state(0);
  /** O medidor de som: nível de 0 a 1 que a barra mostra (sobe na hora e desce devagar). */
  nivel = $state(0);
  /** Já entrou som nesta gravação (avisa o leitor de tela uma vez). */
  ouviu = $state(false);
  /** Faz tempo demais sem som: o microfone pode estar tapado, mudo ou sem permissão de verdade. */
  semSom = $state(false);
  /**
   * "falhou" = a gravação não pôde ser guardada e a tela do Gravador já se foi; "incerta" = o armazenamento demorou demais e não se sabe se ela foi guardada (some se a escrita terminar).
   * Vive aqui, fora do componente, para a tela inicial mostrar o aviso quando a pessoa voltar a ela; some ao começar outra gravação.
   */
  perdida = $state<"falhou" | "incerta" | null>(null);
  /** Uma gravação foi guardada sem a tela do Gravador por perto (parada na tela do hino, I-49): a tela do hino mostra "Guardada · Ver no Gravador" e quem a mostra apaga este aviso. */
  guardada = $state(false);
  /** O Android recusou o serviço DEPOIS de a gravação ter começado, e ela exigia a proteção (saiu do hino): a gravação foi parada. Quem a pediu mostra o aviso, desfaz o hino e apaga este sinal. */
  servicoRecusou = $state(false);
  /** A gravação em curso exige o serviço do Android (só as que saem do hino). */
  exigirServico = false;
  /** No Android o serviço em primeiro plano (microfone) assumiu a gravação: ela segue com a tela bloqueada, em outra aba e com a tela do hino aberta. */
  protegida = false;
  /** Um pedido de microfone ou uma parada está em andamento: os toques em "Gravar" e "Parar" são ignorados até acabar (dois pedidos juntos deixavam um microfone órfão). Só esta classe escreve aqui. */
  ocupado = false;
  /** Quem mostra a lista de gravações (a tela do Gravador, quando existe) recebe aqui o resultado de cada gravação. */
  aoTerminar: ((resultado: Resultado) => void) | null = null;

  protected readonly gravador: Gravador;
  protected readonly sessoes = new SessoesDeRecuperacao(() => this.d.armazenamento);
  /** Numera os pedidos: uma resposta tardia do microfone não vale se a pessoa já mandou parar ou saiu da aba. */
  protected tentativa = 0;
  /** O contexto do instante em que a gravação começou; ao parar (lido ANTES de qualquer espera), vira o contexto guardado, com a marca de que algo mudou, se mudou. */
  protected contextoDoInicio: ContextoGravacao | null = null;
  /** O filtro de ruído que de fato valeu nesta gravação (se o escolhido não carregou, "desligado"): vai para o registro da gravação (I-48). */
  protected filtroAplicado: FiltroDeRuido = "desligado";
  /** As partes do hino por que a gravação passou (introdução e cada vez), na ordem; entram no contexto guardado ao parar. */
  protected readonly partes: PartesDaGravacao = novasPartesDaGravacao();
  protected ouvintes: (() => void)[] = [];
  private deps: Dependencias | null;

  constructor(deps?: Dependencias) {
    this.deps = deps ?? null;
    this.gravador = this.d.criarGravador();
  }

  protected get d(): Dependencias {
    return (this.deps ??= dependenciasReais());
  }

  /** Para a gravação em curso e entrega o resultado (guardada, perdida, vazia). */
  abstract parar(): Promise<void>;

  /** A aba do Gravador saiu de cena: cancela um pedido de microfone que esperava, ou para a gravação, e DEVOLVE o microfone. O que já foi gravado fica. */
  async sair(): Promise<void> {
    if (!this.gravando) {
      this.tentativa++;
      this.gravador.soltar();
      return;
    }
    await this.parar();
  }

  /**
   * A tela do Gravador foi desmontada (a pessoa abriu um hino, por exemplo). Com o serviço do Android assumindo a gravação, ela SEGUE (o aviso "Gravando · Parar" aparece na tela do hino);
   * sem ele, para e GUARDA o que foi gravado, e um pedido de microfone que ainda esperava é jogado fora quando chegar.
   */
  aoDesmontarATela(): void {
    this.aoTerminar = null;
    if (this.gravando && this.protegida) return;
    if (this.gravando) void this.parar();
    else {
      this.tentativa++;
      this.gravador.soltar();
    }
  }

  /** Na abertura da tela: toda gravação que ficou pela metade (o app caiu) vira uma gravação guardada. Devolve quantas foram recuperadas. */
  async recuperar(): Promise<number> {
    const recuperadas = await this.d.armazenamento.recuperarSessoes(await this.sessoes.emUso());
    return recuperadas.length;
  }

  /** Apaga a sessão de recuperação (e os pedaços dela). Usado quando a gravação está guardada por outro caminho, ou quando a pessoa descarta a que não pôde ser guardada. */
  esquecerSessao(sessao: Promise<string | null> | null): void {
    this.sessoes.esquecer(sessao);
  }
}
