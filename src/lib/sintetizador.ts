// Sintetizador simples com Web Audio: toca notas (MIDI) de várias vozes.
// Não usa gravações: tudo é gerado a partir dos eventos de nota do pacote.
// Pausar suspende o relógio do AudioContext: as notas já agendadas retomam do ponto certo.
// Para mudar instrumento, andamento ou tom no meio do hino, `tocar` reagenda tudo a partir de uma posição em batidas.
import { agendarVozes, calarFontes, carregarGravados, montarCadeia } from "./sintetizadorApoio";
import { soarClique } from "./metronomoClique";
import { RelogioDoSintetizador, type Partida } from "./sintetizadorContexto";
import type { Cena, Nota, Opcoes, Voz } from "./agendamento";
import type { InstrumentoGravado } from "./gravados";

export { agendarNota, frequencia } from "./sintese-nota";
export { notasAPartirDe, type Nota, type Opcoes, type Voz } from "./agendamento";
export { sinteticoParaTocar } from "./sintetizadorApoio";
export type { Partida };

/** Antecedência do início, em segundos, para dar tempo de agendar todas as notas. */
const ATRASO_INICIAL = 0.1;

export class Sintetizador extends RelogioDoSintetizador {
  private mestre: GainNode | null = null;
  private ganhos: GainNode[] = [];
  private fontes: AudioScheduledSourceNode[] = [];
  /** De onde veio o som de cada voz no último `tocar`: "gravado" se o instrumento gravado carregou, "sintetizado" se não (inclusive quando a carga falhou e a voz caiu na síntese). */
  private origensAtuais: ("sintetizado" | "gravado")[] = [];
  /** O pedido do último `tocar` (relógio, ajustes, início) e os gravados que ele carregou: `acrescentar` agenda mais notas nele. Nulo depois de calar. */
  private cena: Cena | null = null;
  private reaisDaCena: (InstrumentoGravado | null)[] = [];
  /** Onde, em `fontes`, começa o último bloco acrescentado: o anterior a ele já terminou e sai da lista (não segura nós parados na memória). */
  private inicioDoUltimoBloco = 0;

  /**
   * Agenda e começa a tocar. Devolve a duração total do hino em segundos, no andamento pedido (contando também o
   * que ficou para trás quando `aPartirDe` não é 0, para o tempo decorrido e a duração continuarem na mesma régua).
   */
  async tocar(vozes: Voz[], opcoes: Opcoes, partida: Partida = {}): Promise<number> {
    this.silenciar(); // sem suspender: um salto na barra ou uma troca de andamento refaz o agendamento com o hino tocando, e `resume()` custa ~200 ms no Android
    const { ctx, limite } = await this.contextoPronto(partida);
    const { mestre, ganhos } = montarCadeia(ctx, { vozes, volumes: opcoes.volumes });
    this.mestre = mestre;
    this.ganhos = ganhos;

    const seg = 60 / Math.max(opcoes.andamento, 1); // segundos por batida
    const aPartirDe = Math.max(0, partida.aPartirDe ?? 0);
    this.base = aPartirDe * seg;
    const reais = await carregarGravados(this.reais, ctx, { vozes, opcoes, ganhos, limite });
    this.origensAtuais = reais.map((r) => (r ? "gravado" : "sintetizado"));
    const contagem = Math.max(0, Math.floor(partida.contagem ?? 0));
    const comeco = ctx.currentTime + ATRASO_INICIAL;
    const passo = partida.contagemPasso && partida.contagemPasso > 0 ? partida.contagemPasso : 1; // batidas entre cliques (1,5 nos compostos)
    this.contar(ctx, { comeco, seg: seg * passo, n: contagem, parcial: partida.contagemParcial === true });
    this.inicio = comeco + contagem * passo * seg; // `decorrido()` fica em 0 durante a contagem: a barra e o karaokê esperam
    const cena: Cena = { ctx, opcoes, aPartirDe, seg, inicio: this.inicio, ondas: this.ondas };
    this.cena = cena;
    this.reaisDaCena = reais;

    const fim = agendarVozes({ cena, vozes, reais, ganhos, registro: { fontes: this.fontes, reaisAtivos: this.reaisAtivos } });
    return this.base + fim;
  }

  /** I-68: `n` cliques, um por batida, antes do hino, no mesmo relógio dele. Entram em `fontes`: Parar os cala junto. */
  private contar(ctx: AudioContext, { comeco, seg, n, parcial }: { comeco: number; seg: number; n: number; parcial: boolean }): void {
    // O compasso do clique é sempre 4 (simples): o timbre não depende de quantos cliques a contagem tem. Só o 1º clique de uma contagem inteira é o forte; na parcial, todos são fracos (`indice` a partir de 1).
    for (let i = 0; i < n; i++) this.fontes.push(soarClique({ ctx, c: { tempo: comeco + i * seg, indice: parcial ? i + 1 : i, n: i + 1 }, compasso: 4 }).osc);
  }

  /**
   * I-16 (laço): agenda mais notas no MESMO agendamento do último `tocar` (mesma cadeia de ganhos, mesmos ajustes, mesmo relógio), sem calar nada
   * do que já soa. As notas de `vozes` (em batidas, a partir de 0) entram a partir da batida `deslocamento` do hino, na régua do `tocar`: a emenda
   * com o que já estava agendado é exata. As vozes vêm na mesma ordem do `tocar`. Sem `tocar` ativo (parado), não faz nada.
   */
  acrescentar(vozes: Voz[], deslocamento: number): void {
    const cena = this.cena;
    if (!cena) return;
    this.fontes = this.fontes.slice(this.inicioDoUltimoBloco);
    this.inicioDoUltimoBloco = this.fontes.length;
    const adiante: Cena = { ...cena, aPartirDe: 0, inicio: cena.inicio + (deslocamento - cena.aPartirDe) * cena.seg };
    // Os gravados são os do `tocar` (já carregados e já em `reaisAtivos`): o registro deles aqui é descartado para não duplicar.
    const registro = { fontes: this.fontes, reaisAtivos: [] };
    agendarVozes({ cena: adiante, vozes, reais: this.reaisDaCena, ganhos: this.ganhos, registro });
  }

  /** O que de fato tocou em cada voz no último `tocar` (a falha de um som gravado é engolida e a voz cai na síntese: aqui se vê). */
  origens(): ("sintetizado" | "gravado")[] {
    return [...this.origensAtuais];
  }

  /** Para tudo e fecha o contexto de áudio (o `parar()` sozinho o deixa aberto, para o próximo hino). Para quem cria uma instância própria e a descarta, como o diagnóstico de som. */
  fechar(): void {
    this.silenciar();
    this.descartarContexto();
  }

  /** Ajusta o volume de uma voz enquanto toca (0 silencia). */
  volume(voz: number, valor: number) {
    const g = this.ganhos[voz];
    if (g && this.ctx) g.gain.setTargetAtTime(valor, this.ctx.currentTime, 0.015);
  }

  /** Para o hino e, com o contexto rodando, o suspende: parado, a thread de áudio não deve seguir calculando silêncio. O próximo `tocar()` o retoma (`contextoPronto`). */
  parar() {
    this.silenciar();
    const ctx = this.ctx;
    if (ctx && ctx.state === "running") void ctx.suspend().catch((e: unknown) => console.warn("não foi possível suspender o contexto de áudio", e));
  }

  /** Para as fontes, esvazia a fila dos gravados e desliga o mestre, sem tocar no estado do contexto. */
  private silenciar() {
    calarFontes(this.fontes, this.reaisAtivos);
    this.fontes = [];
    this.inicioDoUltimoBloco = 0;
    this.cena = null;
    this.reaisDaCena = [];
    this.reaisAtivos = [];
    this.ganhos = [];
    this.mestre?.disconnect();
    this.mestre = null;
    this.latenciaNaPausa = 0;
  }
}
