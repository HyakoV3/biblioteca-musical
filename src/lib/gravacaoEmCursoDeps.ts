// O que a gravação em curso precisa do resto do app (dependências reais, contexto do fone, prazo para guardar) e os tipos que ela troca com as telas. Separado de `gravacaoEmCurso.svelte.ts`.
import type { ContextoGravacao } from "./contexto";
import type { FiltroDeRuido } from "./filtroDeRuido";
import { lerContextoReal, partesDoHinoReais, type AmostraDeParte } from "./gravacaoContextoReal";
import { Gravador, motivoDoErro, type Gravacao, type MotivoDoErro } from "./gravador";
import { LIMITE_PARA_GUARDAR_MS, LimiteEstourado, comLimite, gravacoes, type MetaGravacao } from "./gravacoes";
import { metronomo } from "./metronomo.svelte";
import { reproducao } from "./reproducao.svelte";
import { aoFalharServicoDeGravacao, aoPararGravacaoPelaNotificacao, desligarServicoDeGravacao, foneConectado, ligarServicoDeGravacao } from "./servico";

const MOTIVO_DEMORA = "o armazenamento demorou demais para guardar a gravação";

/** O que `guardarComPrazo` conta: guardada dentro do prazo, ou não (por erro, ou porque demorou; nesse caso `depois` diz, mais tarde, se a escrita terminou). */
export type ResultadoDoGuardar = { guardada: true; meta: MetaGravacao } | { guardada: false; demorou: boolean; depois: Promise<MetaGravacao> };

/**
 * O ÚNICO lugar que guarda uma gravação com prazo: espera `salvando` até `ms`. O estouro do prazo é o erro próprio `LimiteEstourado` (nada de comparar o texto da mensagem), e a escrita que
 * continua depois do prazo segue em `depois`, para quem precisar saber que a gravação, afinal, foi guardada.
 */
export async function guardarComPrazo(salvando: Promise<MetaGravacao>, ms = LIMITE_PARA_GUARDAR_MS): Promise<ResultadoDoGuardar> {
  salvando.catch(() => undefined); // quem olha o resultado tardio é `depois`; sem isto, uma escrita que falha depois do prazo seria uma rejeição sem dono
  const limite = { ms, motivo: MOTIVO_DEMORA };
  try {
    return guardadaNoPrazo(await comLimite(salvando, limite));
  } catch (e) {
    return passouDoPrazo(e instanceof LimiteEstourado, salvando);
  }
}

const guardadaNoPrazo = (meta: MetaGravacao): ResultadoDoGuardar => ({ guardada: true, meta });
const passouDoPrazo = (demorou: boolean, depois: Promise<MetaGravacao>): ResultadoDoGuardar => ({ guardada: false, demorou, depois });

/** Como terminou uma gravação, para quem mostra a lista (`aoTerminar`). */
export type Resultado =
  | { tipo: "guardada"; meta: MetaGravacao }
  /** Nada chegou do microfone: não há o que guardar. */
  | { tipo: "vazia" }
  /** Não deu para guardar dentro do prazo (cota cheia, armazenamento mudo): a gravação fica à mão para ouvir e enviar. `depois` diz se a escrita ainda terminou. */
  | {
      tipo: "nao-guardada";
      gravacao: Gravacao;
      demorou: boolean;
      depois: Promise<MetaGravacao>;
      sessao: Promise<string | null> | null;
    };

export type ResultadoDeIniciar = {
  cancelada: boolean;
  erro: MotivoDoErro | null;
  filtroFalhou: FiltroDeRuido | null;
  /** O Android recusou o serviço de gravação e quem pediu exigia a proteção: a gravação NÃO começou (só vem com `exigirServico`). */
  servicoRecusou?: boolean;
};

/** Como começar: `exigirServico` só quando a gravação sai de uma tela que não é a do Gravador (o hino): sem o serviço do Android ela pararia sozinha ao trocar de aba. */
export type OpcoesDeIniciar = { exigirServico?: boolean };

/** O que a gravação precisa do resto do app; os testes trocam por falsos. */
export type Dependencias = {
  criarGravador: () => Gravador;
  armazenamento: Pick<typeof gravacoes, "salvar" | "abrirSessao" | "guardarPedaco" | "descartarSessao" | "recuperarSessoes">;
  lerContexto: () => ContextoGravacao | null;
  /** Qual parte do hino toca agora ("intro" ou o número da vez; nulo se nada toca) e qual vez é o final do hino, se ele tem final. Ausente nos falsos dos testes: nada a observar. */
  partesDoHino?: () => AmostraDeParte;
  foneConectado: () => boolean;
  /** Sem fone, um som de cada vez: o hino e o metrônomo calam antes de gravar (o alto-falante entraria no microfone). */
  calarSons: () => void;
  servico: {
    ligar: () => boolean;
    desligar: () => void;
    aoParar: (quando: () => void) => () => void;
    aoFalhar: (quando: () => void) => () => void;
    /** Este aparelho tem o serviço de gravação (a ponte do Android com o método novo)? Sem ele (navegador, desktop, APK antigo) não há o que recusar. Ausente nos falsos dos testes: vale `false`. */
    existe?: () => boolean;
  };
  agora: () => number;
  pagina: {
    escondida: () => boolean;
    aoMudar: (quando: () => void) => () => void;
  };
};

/** Este aparelho tem o serviço de gravação do Android (a ponte `window.BmServico` com `iniciarGravacao`)? Sem ele (navegador, desktop, APK antigo) a gravação nunca é "protegida", e isso não é recusa. */
export const servicoDeGravacaoExiste = (): boolean => typeof (globalThis as { BmServico?: { iniciarGravacao?: unknown } }).BmServico?.iniciarGravacao === "function";

const paginaEscondida = () => typeof document !== "undefined" && document.hidden;

function aoMudarAPagina(quando: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", quando);
  return () => document.removeEventListener("visibilitychange", quando);
}

export const dependenciasReais = (): Dependencias => ({
  criarGravador: () => new Gravador(),
  armazenamento: gravacoes,
  lerContexto: lerContextoReal,
  partesDoHino: partesDoHinoReais,
  foneConectado,
  calarSons: () => {
    reproducao.parar();
    metronomo.parar(); // o clique do alto-falante entraria na gravação
  },
  servico: {
    ligar: ligarServicoDeGravacao,
    desligar: desligarServicoDeGravacao,
    aoParar: aoPararGravacaoPelaNotificacao,
    aoFalhar: aoFalharServicoDeGravacao,
    existe: servicoDeGravacaoExiste,
  },
  agora: () => performance.now(),
  pagina: { escondida: paginaEscondida, aoMudar: aoMudarAPagina },
});

/** `exigirServico` (gravar a partir do hino): no Android o serviço TEM de ter assumido a gravação. Recusado = a exigência existe, o serviço existe neste aparelho e não assumiu (solta o que ligou). */
export function servicoRecusado(d: Dependencias, estado: OpcoesDeIniciar & { protegida: boolean }): boolean {
  if (!estado.exigirServico || estado.protegida || !d.servico.existe?.()) return false;
  d.servico.desligar();
  return true;
}

/** Quem recebe o resultado de uma gravação: a tela do Gravador (`aoTerminar`) ou, sem ela, o aviso `perdida`. */
export type DestinoDoResultado = {
  aoTerminar: ((resultado: Resultado) => void) | null;
  perdida: "falhou" | "incerta" | null;
  guardada: boolean;
};

/** Entrega o resultado à tela do Gravador. Sem ela (a pessoa está em outra tela, como a do hino), o que foi guardado vira `guardada` e o que não foi vira o aviso `perdida`. */
export function entregarResultado(destino: DestinoDoResultado, resultado: Resultado): void {
  if (destino.aoTerminar) return destino.aoTerminar(resultado);
  if (resultado.tipo === "guardada") destino.guardada = true;
  if (resultado.tipo === "nao-guardada") marcarComoPerdida(destino, resultado);
}

/** Sem tela para ouvir a gravação que não foi guardada: vira o aviso `perdida` ("incerta" se só demorou: a escrita ainda pode terminar bem). */
function marcarComoPerdida(destino: DestinoDoResultado, resultado: Extract<Resultado, { tipo: "nao-guardada" }>): void {
  URL.revokeObjectURL(resultado.gravacao.url); // ninguém vai ouvir esta gravação na tela
  destino.perdida = resultado.demorou ? "incerta" : "falhou";
  resultado.depois.then(
    () => {
      if (destino.perdida === "incerta") destino.perdida = null; // a escrita terminou bem
    },
    () => {
      destino.perdida = "falhou";
    },
  );
}
