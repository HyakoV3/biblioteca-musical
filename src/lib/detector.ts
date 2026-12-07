// A parte PURA de "Qual nota é essa?" (I-35): da leitura bruta do detector (frequência, clareza e volume de cada janela de som) até a nota que a tela mostra. Sem microfone e sem tela,
// para se testar no Vitest com sons sintéticos. `pitchy` (método de McLeod) acha a frequência; aqui ficam os filtros por cima: corte por clareza e volume, mediana de ~200 ms
// (vibrato, ruído), regra de oitava (um salto de uma oitava só vale se persistir), histerese do nome e o congelamento da última nota por ~1 s depois que o som acaba.
import { centsEntre, leituraComHisterese, LA_PADRAO, type Leitura } from "./afinador";
import { CONFIRMAR_SALTO, CONGELAR_MS, JANELA_MEDIANA_MS, SALTO_DE_OITAVA_CENTS, leituraValida, medianaDas, type Bruta } from "./detectorBase";

export * from "./detectorBase";
export { Medidor } from "./detectorMedidor";

export type Estado =
  | { tipo: "silencio" }
  /** `repetida`: a leitura é a MESMA de antes (um quadro suspeito de erro de oitava foi descartado); quem suaviza segura o valor em vez de andar. */
  | { tipo: "nota"; leitura: Leitura; freq: number; repetida?: true }
  /** O som acabou há menos de `CONGELAR_MS`: a última nota segue na tela, esmaecida (sempre a mesma leitura de antes). */
  | { tipo: "congelada"; leitura: Leitura; freq: number; repetida: true };

/** Junta as leituras no tempo. `entrar(agora, leitura)` com `agora` em ms (qualquer relógio crescente) devolve o que a tela mostra. */
export class Estabilizador {
  private recentes: { t: number; f: number }[] = [];
  private nota: number | null = null;
  private ultima: { leitura: Leitura; freq: number; t: number } | null = null;
  private candidata = 0;

  constructor(private readonly la: number = LA_PADRAO) {}

  reiniciar(): void {
    this.recentes = [];
    this.nota = null;
    this.ultima = null;
    this.candidata = 0;
  }

  entrar(agora: number, bruta: Bruta | null): Estado {
    const viva = leituraValida(bruta) ? this.lerNota(agora, bruta) : null;
    return viva ?? this.congelarOuCalar(agora);
  }

  /** Uma leitura boa: a nota nova, a repetição da de antes (quadro suspeito de erro de oitava) ou nulo, para cair no congelamento. */
  private lerNota(agora: number, bruta: Bruta): Estado | null {
    // Poda ANTES de filtrar: depois de uma pausa (entre 200 ms e o fim do congelamento) as leituras velhas não podem decidir se a nota nova é "erro de oitava".
    this.recentes = this.recentes.filter((r) => agora - r.t <= JANELA_MEDIANA_MS);
    const f = this.filtrarOitava(bruta.freq);
    if (f !== null) return this.aceitar(agora, f);
    // Um quadro suspeito de erro de oitava: segue a nota de antes (viva, não esmaecida) e adia o `t` do último som bom para o congelamento não começar à toa.
    if (!this.ultima) return null;
    this.ultima.t = agora;
    return { tipo: "nota", leitura: this.ultima.leitura, freq: this.ultima.freq, repetida: true };
  }

  private aceitar(agora: number, f: number): Estado | null {
    this.recentes.push({ t: agora, f });
    const freq = medianaDas(this.recentes);
    const leitura = freq === null ? null : leituraComHisterese(freq, { atual: this.nota, la: this.la });
    if (freq === null || !leitura) return null;
    this.nota = leitura.midi;
    this.ultima = { leitura, freq, t: agora };
    return { tipo: "nota", leitura, freq };
  }

  /** Sem nota viva: a última segue esmaecida por `CONGELAR_MS`; depois disso, silêncio. */
  private congelarOuCalar(agora: number): Estado {
    if (this.ultima && agora - this.ultima.t <= CONGELAR_MS) return { tipo: "congelada", leitura: this.ultima.leitura, freq: this.ultima.freq, repetida: true };
    this.recentes = [];
    this.nota = null;
    this.ultima = null; // `candidata` fica como está (só `reiniciar` a zera)
    return { tipo: "silencio" };
  }

  /** Uma leitura uma oitava (ou mais) fora da mediana só entra depois de `CONFIRMAR_SALTO` seguidas: o MPM às vezes erra de oitava num quadro. */
  private filtrarOitava(f: number): number | null {
    const m = medianaDas(this.recentes);
    if (m === null || Math.abs(centsEntre(f, m)) < SALTO_DE_OITAVA_CENTS) {
      this.candidata = 0;
      return f;
    }
    this.candidata++;
    if (this.candidata >= CONFIRMAR_SALTO) {
      this.candidata = 0;
      this.recentes = []; // a nota mudou de verdade: a mediana antiga não vale mais
      return f;
    }
    return null;
  }
}

/** Um estabilizador novo (quem o usa sem depender da classe concreta). */
export const criarEstabilizador = (): Estabilizador => new Estabilizador();
