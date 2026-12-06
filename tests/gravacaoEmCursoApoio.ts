import { vi } from "vitest";
import { GravacaoEmCurso, type Dependencias, type Resultado } from "../src/lib/gravacaoEmCurso.svelte";
import type { FiltroDeRuido } from "../src/lib/filtroDeRuido";
import type { Gravacao, Gravador } from "../src/lib/gravador";
import type { MetaGravacao } from "../src/lib/gravacoes";

// A gravação em curso (ARQ-003, GRV-001, AND-002) com tudo de fora trocado por falsos: o gravador, o armazenamento, o serviço do Android, a página e o relógio.
vi.stubGlobal("URL", { createObjectURL: () => "blob:falso", revokeObjectURL: vi.fn() });

export const meta = (id = "m1"): MetaGravacao => ({ id, criadaEm: 1, segundos: 2, tipo: "audio/webm", bytes: 3 });
export const gravacao = (): Gravacao => ({ url: "blob:falso", blob: new Blob([new Uint8Array(3)]), tipo: "audio/webm", bytes: 3, segundos: 2 });

export class GravadorFalso {
  tipo = "audio/webm";
  medidorAtivo = true;
  aoInterromper: (() => void) | null = null;
  aoPedaco: ((i: number, b: Blob) => void) | null = null;
  falhaAoIniciar: unknown = null;
  entregue: Gravacao | null = gravacao();
  soltou = 0;
  /** Se preenchido, é o filtro que "de fato valeu" (um neural que não carregou devolve "desligado"); senão vale o pedido. */
  aplicado: FiltroDeRuido | null = null;
  async iniciar(opcoes: { filtro?: FiltroDeRuido } = {}) {
    if (this.falhaAoIniciar) throw this.falhaAoIniciar;
    return this.aplicado ?? opcoes.filtro ?? "desligado";
  }
  async parar() {
    return this.entregue;
  }
  soltar() {
    this.soltou++;
  }
  nivel() {
    return 0;
  }
}

export function montar(sobrescrever: Partial<Dependencias> = {}) {
  const g = new GravadorFalso();
  const chamadas: string[] = [];
  let escondida = false;
  const ouvintes = { parar: null as null | (() => void), falhou: null as null | (() => void), pagina: null as null | (() => void) };
  const pedacos: [string, number][] = [];
  const armazenamento = {
    salvar: vi.fn(async () => meta()),
    abrirSessao: vi.fn(async () => "sessao-1"),
    guardarPedaco: vi.fn(async (id: string, { indice }: { indice: number }) => void pedacos.push([id, indice])),
    descartarSessao: vi.fn(async () => {}),
    recuperarSessoes: vi.fn(async () => [] as MetaGravacao[]),
  };
  let protegida = true;
  const deps: Dependencias = {
    criarGravador: () => g as unknown as Gravador,
    armazenamento,
    lerContexto: () => null,
    foneConectado: () => true,
    calarSons: () => void chamadas.push("calar"),
    servico: {
      ligar: () => (chamadas.push("ligar"), protegida),
      desligar: () => void chamadas.push("desligar"),
      aoParar: (f) => ((ouvintes.parar = f), () => (ouvintes.parar = null)),
      aoFalhar: (f) => ((ouvintes.falhou = f), () => (ouvintes.falhou = null)),
    },
    agora: () => Date.now(),
    pagina: { escondida: () => escondida, aoMudar: (f) => ((ouvintes.pagina = f), () => (ouvintes.pagina = null)) },
    ...sobrescrever,
  };
  const c = new GravacaoEmCurso(deps);
  const resultados: Resultado[] = [];
  c.aoTerminar = (r) => resultados.push(r);
  return { c, g, armazenamento, chamadas, ouvintes, pedacos, resultados, esconder: (v: boolean) => (escondida = v), semProtecao: () => (protegida = false) };
}
