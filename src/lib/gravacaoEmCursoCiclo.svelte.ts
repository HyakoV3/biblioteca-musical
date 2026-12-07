// A gravação em curso, UMA para o app todo (ARQ-003, GRV-001). O ciclo de vida da gravação (pedir o microfone, o relógio e o medidor, parar, guardar, recuperar) mora aqui, e não no componente
// `Gravador.svelte`: a tela inicial é desmontada ao abrir um hino, e, com o serviço do Android assumindo a gravação, ela TEM de seguir (como o clique do metrônomo, que também vive fora da tela).
// O componente só mostra o estado e, quando existe, recebe o resultado em `aoTerminar` (para pôr a gravação nova na lista). Sem componente por perto, o resultado vira o aviso `perdida`.
import { marcarMudanca } from "./contexto";
import type { FiltroDeRuido } from "./filtroDeRuido";
import { guardarGravacao } from "./gravacaoSessoes";
import { ligarOuvintes, pedirMicrofone } from "./gravacaoMicrofone";
import { Medicao } from "./gravacaoMedicao";
import { EstadoDaGravacaoEmCurso } from "./gravacaoEmCursoEstado.svelte";
import { entregarResultado, servicoRecusado, type Dependencias, type OpcoesDeIniciar, type Resultado, type ResultadoDeIniciar } from "./gravacaoEmCursoDeps";

const RESULTADO_VAZIO: Resultado = { tipo: "vazia" };

export class GravacaoEmCurso extends EstadoDaGravacaoEmCurso {
  private readonly medicao: Medicao;

  constructor(deps?: Dependencias) {
    super(deps);
    this.medicao = new Medicao(this, this.gravador, () => this.d.agora(), () => this.partes.amostrar(this.d.partesDoHino));
    // A gravação parou sozinha (o sistema tirou o microfone, o gravador falhou): guarda o que já foi gravado, em vez de a tela seguir "gravando".
    this.gravador.aoInterromper = () => {
      if (this.gravando) void this.parar();
    };
  }

  /** Os toques em "Gravar" e "Parar": ignorados enquanto um pedido ou uma parada está em andamento. Devolve o resultado do início, ou nulo se parou ou se ignorou o toque. */
  async alternar(filtro: FiltroDeRuido, opcoes: OpcoesDeIniciar = {}): Promise<ResultadoDeIniciar | null> {
    if (this.ocupado) return null;
    this.ocupado = true;
    try {
      if (this.gravando) {
        await this.parar();
        return null;
      }
      return await this.iniciar(filtro, opcoes);
    } finally {
      this.ocupado = false;
    }
  }

  /**
   * O Parar de fora do Gravador (o Parar do hino, a faixa "Gravando · Parar"): com a gravação em curso, para com a mesma trava do `alternar` (um toque em "Gravar" durante o fechamento do arquivo não começa outra gravação em cima);
   * com o pedido de microfone ainda esperando (o aviso de permissão do Android), cancela o pedido, e quem pediu desfaz o que começou (`cancelada`).
   */
  async pararPorFora(): Promise<void> {
    if (this.ocupado) {
      if (!this.gravando) this.tentativa++; // um pedido de microfone esperando: a resposta tardia não vale (`iniciar` devolve `cancelada`)
      return; // se já há uma parada em andamento, ela basta
    }
    if (!this.gravando) return;
    this.ocupado = true;
    try {
      await this.parar();
    } finally {
      this.ocupado = false;
    }
  }

  async iniciar(filtro: FiltroDeRuido, opcoes: OpcoesDeIniciar = {}): Promise<ResultadoDeIniciar> {
    const d = this.d;
    const minha = ++this.tentativa;
    this.perdida = null;
    this.guardada = false;
    this.servicoRecusou = false;
    if (!d.foneConectado()) d.calarSons();
    const pedido = await pedirMicrofone(this.gravador, { filtro, aindaVale: () => minha === this.tentativa });
    if ("erro" in pedido) return pedido.erro;
    if (minha !== this.tentativa) {
      this.gravador.soltar(); // a pessoa já saiu ou mandou parar enquanto o aparelho liberava o microfone
      return { cancelada: true, erro: null, filtroFalhou: null };
    }
    const protegida = d.servico.ligar();
    if (servicoRecusado(d, { ...opcoes, protegida })) {
      this.gravador.soltar(); // sem a proteção do Android a gravação pararia sozinha ao trocar de aba: devolve o microfone e não começa
      return { cancelada: false, erro: null, filtroFalhou: null, servicoRecusou: true };
    }
    // O microfone chegou e a pessoa ainda quer gravar: liga o estado, a medição, a sessão de recuperação e os ouvintes.
    this.contextoDoInicio = d.lerContexto();
    this.filtroAplicado = pedido.filtroFalhou ? "desligado" : filtro;
    this.partes.zerar(this.contextoDoInicio);
    this.partes.amostrar(this.d.partesDoHino);
    this.gravando = true;
    this.protegida = protegida;
    this.exigirServico = opcoes.exigirServico === true;
    this.medicao.iniciar();
    this.sessoes.abrir(this.gravador, { contexto: this.contextoDoInicio, filtro: this.filtroAplicado });
    this.ouvintes.push(...ligarOuvintes(d, this));
    return { cancelada: false, erro: null, filtroFalhou: pedido.filtroFalhou };
  }

  async parar(): Promise<void> {
    if (!this.gravando) return; // outra parada já está em andamento
    this.partes.amostrar(this.d.partesDoHino);
    const contexto = this.partes.aplicar(marcarMudanca(this.contextoDoInicio, this.d.lerContexto())); // antes de qualquer espera: o que mudar enquanto o arquivo fecha não conta
    const filtro = this.filtroAplicado; // idem: um `iniciar` que termine enquanto o arquivo fecha não pode trocar o filtro desta gravação
    // O lado síncrono da parada: tira a gravação de cena (relógio, estado, serviço, ouvintes); a sessão de recuperação dela passa a "fechando".
    const sessao = this.sessoes.fechar();
    this.tentativa++;
    this.medicao.parar();
    this.gravando = this.protegida = this.exigirServico = false;
    this.d.servico.desligar();
    for (const desfazer of this.ouvintes.splice(0)) desfazer();
    const nova = await this.gravador.parar();
    this.gravador.aoPedaco = null;
    if (!nova) this.sessoes.esquecer(sessao); // nada chegou: não há o que recuperar
    entregarResultado(this, nova ? await guardarGravacao(this.d, { sessoes: this.sessoes, nova, contexto, filtro, sessao }) : RESULTADO_VAZIO);
  }
}
