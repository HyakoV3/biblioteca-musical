// A escuta de "Qual nota é essa?" (I-35): abre o microfone, acalma a nota e a bola, e solta o microfone ao parar, ao perdê-lo ou depois de 2 minutos sem som. O estado que a tela mostra
// (a nota, os cents calmos, a zona, o erro) fica aqui; `ouvindo` e o "um som de cada vez" ficam com o componente (`QualNota.svelte`), que passa o `dono`.
import { erroDeEscuta, zonaDeAfinacao, type Zona } from "./afinador";
import { criarCalma, type CalmaDaNota } from "./calmaDaNota";
import type { Bruta, Estado } from "./detector";
import { criarEscuta, type Escuta } from "./escuta";
import { emCurso } from "./gravacaoEmCurso.svelte";
import { gravacaoTocando } from "./gravacaoTocando.svelte";
import { metronomo } from "./metronomo.svelte";
import { devePararMetronomoAoOuvir } from "./metronomoAoOuvir";
import { reproducao } from "./reproducao.svelte";
import { foneConectado } from "./servico";
import type { Suave } from "./suavizador";

const SEM_SOM_MAX_MS = 120_000;

/** O que a escuta pede ao componente: mudar `ouvindo` e calar o tom de referência. */
export type DonoDaEscuta = { definirOuvindo: (ouvindo: boolean) => void; aoComecar: () => void };

export class EscutaDaNota {
  estado = $state<Estado>({ tipo: "silencio" });
  suave = $state<Suave | null>(null);
  /** A zona da faixa (I-50), com histerese, do valor CALMO (o da palavra), nunca do que move a bola. Nula sem leitura. */
  zona = $state<Zona | null>(null);
  erro = $state<"negada" | "sem_microfone" | "falhou" | "gravando" | null>(null);
  /** O metrônomo parou porque a escuta ligou sem fone (a tela avisa; some ao parar de ouvir). */
  metronomoParou = $state(false);
  private ultimoSom = 0;
  private tentativa = 0;

  constructor(
    private readonly dono: DonoDaEscuta,
    /** O microfone, e a leitura calma (qual nota é, a posição da bola e o número, I-41). */
    private readonly escuta: Escuta = criarEscuta(),
    private readonly calma: CalmaDaNota = criarCalma(),
  ) {}

  parar(): void {
    this.tentativa++;
    this.escuta.parar();
    this.calma.reiniciar();
    this.estado = { tipo: "silencio" };
    this.suave = null;
    this.zona = null;
    this.metronomoParou = false;
    this.dono.definirOuvindo(false);
  }

  /** Só solta o microfone (ao fechar a tela), sem mexer no estado. */
  soltar(): void {
    this.escuta.parar();
  }

  /** Uma leitura bruta do detector: acalma a nota e a bola, e solta o microfone se ficou 2 minutos sem som. */
  private receber(bruta: Bruta | null): void {
    const agora = performance.now();
    ({ estado: this.estado, suave: this.suave } = this.calma.entrar(agora, bruta));
    this.zona = this.estado.tipo === "silencio" || !this.suave ? null : zonaDeAfinacao(this.suave.mostrado, this.zona);
    if (this.estado.tipo !== "silencio") this.ultimoSom = agora;
    else if (agora - this.ultimoSom > SEM_SOM_MAX_MS) this.parar(); // esquecida ligada: solta o microfone
  }

  /** Zera o que a escuta anterior deixou e abre o estado de "ouvindo". */
  private preparar(): void {
    reproducao.parar();
    gravacaoTocando.parar();
    this.dono.aoComecar();
    this.calma.reiniciar();
    this.ultimoSom = performance.now();
    this.dono.definirOuvindo(true);
  }

  /**
   * O microfone abriu (e esta ainda é a escuta da vez): começa o relógio dos 2 min (que não conta o pedido de permissão) e, SEM fone, o metrônomo para (o clique entraria no microfone; não volta sozinho ao parar de
   * ouvir; com fone, segue). Só roda DEPOIS de o microfone abrir: se a permissão for negada ou o microfone falhar, a escuta nunca começou e o metrônomo continua como estava (parar antes o deixaria parado, sem o
   * aviso, que some junto com o `parar()` do erro).
   */
  private aoAbrirOMicrofone(minha: number): void {
    if (minha !== this.tentativa) return;
    this.ultimoSom = performance.now();
    this.metronomoParou = devePararMetronomoAoOuvir({ metronomoLigado: metronomo.ligado, temFone: foneConectado() });
    if (this.metronomoParou) metronomo.parar();
  }

  /** O sistema tirou o microfone: não fica "ouvindo" sem ouvir. */
  private perdeuOMicrofone(minha: number): void {
    if (minha !== this.tentativa) return;
    this.parar();
    this.erro = "falhou";
  }

  async iniciar(): Promise<void> {
    if (emCurso.gravando) {
      this.erro = "gravando"; // dois microfones abertos ao mesmo tempo esbarram no WebView: na v1 não se ouve enquanto grava
      return;
    }
    const minha = ++this.tentativa;
    this.erro = null;
    this.preparar();
    try {
      await this.escuta.iniciar((b) => this.receber(b), () => this.perdeuOMicrofone(minha));
      this.aoAbrirOMicrofone(minha);
    } catch (e) {
      console.warn("afinador: não foi possível ouvir", e);
      if (minha !== this.tentativa) return;
      this.parar();
      this.erro = erroDeEscuta(e);
    }
  }
}
