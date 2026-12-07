// Instrumentos gravados (smplr/Soundfont) já carregados, um por (instrumento, voz): as amostras demoram a decodificar e se reaproveitam.
// Cada um decodifica SÓ as notas que o hino usa naquela voz (cada nota inteira, decodificada, pesa ~0,6 MB): sem isso eram as 57 do arquivo, ~34 MB por voz.
import type { Soundfont } from "smplr";
import { REALISTAS, urlDoRealista, type RealistaId } from "./realista";
import { armazenamentoDoSmplr } from "./sons/armazenamento";

/** O que `carregar` precisa: o contexto, o instrumento, a voz, o ganho da voz (destino) e as notas que o hino usa. */
export type PedidoGravado = { ctx: AudioContext; id: RealistaId; voz: number; destino: GainNode; notas: readonly number[] };

export type InstrumentoGravado = ReturnType<typeof Soundfont>;

type Carregado = { inst: InstrumentoGravado; saida: GainNode; notas: ReadonlySet<number> };

/** As notas MIDI distintas (já arredondadas) de um conjunto de alturas, em ordem. */
export const notasDistintas = (midis: Iterable<number>): number[] => [...new Set([...midis].filter(Number.isFinite).map((m) => Math.round(m)))].sort((a, b) => a - b);

/** O smplr (~75 KB minificado) só é baixado do pacote do app na primeira vez que um instrumento gravado é pedido (LEVE-05b); quem só usa a síntese não o carrega. */
let smplr: Promise<typeof import("smplr")> | undefined;
const carregarSmplr = () => (smplr ??= import("smplr").catch((e) => ((smplr = undefined), Promise.reject(e))));

export class Gravados {
  private porVoz = new Map<string, Carregado>();
  /** A última carga de cada voz: as chamadas da MESMA voz andam uma de cada vez (senão uma soltaria o instrumento que a outra ainda espera, e a voz ficaria muda). */
  private fila = new Map<number, Promise<unknown>>();

  /**
   * Instrumento gravado pronto para tocar, ligado ao volume da voz, com ao menos as `notas` carregadas. Cada (instrumento, voz) tem o seu.
   * Se o hino (ou o tom) pede nota que o carregado não tem, o instrumento é solto e refeito com as notas novas; se a voz trocou de
   * instrumento, o antigo dela é solto. Se o carregamento falhar, esquece o instrumento para tentar de novo.
   */
  carregar(pedido: PedidoGravado): Promise<InstrumentoGravado> {
    const { voz } = pedido;
    const minha = (this.fila.get(voz) ?? Promise.resolve()).catch(() => {}).then(() => this.carregarAgora(pedido));
    this.fila.set(voz, minha);
    const limpar = () => void (this.fila.get(voz) === minha && this.fila.delete(voz));
    minha.then(limpar, limpar);
    return minha;
  }

  private async carregarAgora({ ctx, id, voz, destino, notas }: PedidoGravado): Promise<InstrumentoGravado> {
    const { Soundfont } = await carregarSmplr(); // antes de tocar no mapa: daqui até o `await r.inst.ready` nada mais espera
    this.soltarOutrosDaVoz(voz, id);
    const chave = `${id}#${voz}`;
    const antigo = this.porVoz.get(chave);
    if (antigo && !notas.every((n) => antigo.notas.has(n))) this.soltar(chave);
    const r = this.porVoz.get(chave) ?? criarCarregado(Soundfont, { ctx, id, notas });
    this.porVoz.set(chave, r);
    try {
      await r.inst.ready;
    } catch (e) {
      if (this.porVoz.get(chave) === r) this.soltar(chave); // só o que falhou: `limpar()` ou outra carga podem ter trocado o da chave
      throw e;
    }
    r.saida.disconnect();
    r.saida.connect(destino);
    return r.inst;
  }

  /** Esquece tudo (o contexto em que nasceram foi fechado, ou o pacote de sons saiu). */
  limpar(): void {
    for (const chave of [...this.porVoz.keys()]) this.soltar(chave);
  }

  /** Solta o instrumento (para as notas, esvazia a fila e libera as amostras) e tira do mapa. */
  private soltar(chave: string): void {
    const r = this.porVoz.get(chave);
    this.porVoz.delete(chave);
    if (!r) return;
    try {
      r.inst.dispose();
    } catch {
      /* já solto ou contexto fechado: nada a fazer */
    }
    r.saida.disconnect();
  }

  /** A voz deixou o instrumento que tinha: solta os dela que não são o `id` atual. */
  private soltarOutrosDaVoz(voz: number, id: RealistaId): void {
    for (const chave of [...this.porVoz.keys()]) if (chave.endsWith(`#${voz}`) && chave !== `${id}#${voz}`) this.soltar(chave);
  }
}

/** Cria o instrumento do `id` ligado a uma saída própria, com só as `notas` pedidas. */
function criarCarregado(Soundfont: typeof import("smplr").Soundfont, { ctx, id, notas }: { ctx: AudioContext; id: RealistaId; notas: readonly number[] }): Carregado {
  const saida = ctx.createGain();
  saida.gain.value = REALISTAS[id].ganho; // iguala o volume ao da síntese equivalente
  // `nearest`: uma nota que ficou de fora (fora do arquivo do instrumento, por exemplo) toca a mais próxima, em vez de calar.
  const notesToLoad = { notes: [...notas], fallback: "nearest" as const };
  const inst = Soundfont(ctx, { instrumentUrl: urlDoRealista(id), storage: armazenamentoDoSmplr, destination: saida, volume: 100, notesToLoad });
  return { inst, saida, notas: new Set(notas) };
}
