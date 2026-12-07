// O controle do download (aborto, relógio de "nenhum dado" e prazo total), separado de `baixar.ts`.
import { ErroPacote } from "./extrair";

/** Monta o aborto, a corrida contra o tempo estourado e o relógio de "nenhum dado" (já armado, esperando a primeira resposta). */
export function criarControle({ semDadosMs, limite, totalMs }: { semDadosMs: number; limite: number; totalMs?: number }): Controle {
  const aborto = new AbortController();
  let relogio: ReturnType<typeof setTimeout> | undefined;
  let comResposta = false; // a mensagem diz se o servidor nunca respondeu ou se respondeu e parou de mandar dados
  const estouro = criarEstouro(aborto.signal, () => (comResposta ? `sem dados por ${semDadosMs / 1000} s` : `sem resposta do servidor em ${semDadosMs / 1000} s`));
  const armar = () => {
    clearTimeout(relogio);
    relogio = setTimeout(() => aborto.abort(), semDadosMs);
  };
  armar();
  const total = totalMs === undefined ? undefined : setTimeout(() => aborto.abort(), totalMs);
  return {
    limite,
    signal: aborto.signal,
    estouro,
    armar,
    aoResponder: () => {
      comResposta = true;
    },
    encerrar: () => {
      clearTimeout(relogio);
      clearTimeout(total);
      aborto.abort(); // solta a conexão em qualquer saída (erro de HTTP, tamanho recusado...); depois de um download completo não tem efeito
    },
  };
}

/** Rejeita quando o tempo estoura: serve de corrida contra `fetch` e `read`, que podem nunca responder. */
function criarEstouro(signal: AbortSignal, motivo: () => string): Promise<never> {
  const estouro = new Promise<never>((_, rejeitar) => {
    signal.addEventListener("abort", () => rejeitar(new ErroPacote("rede", motivo())));
  });
  estouro.catch(() => {}); // sem ninguém esperando, a rejeição não pode virar erro solto
  return estouro;
}

/** O que `baixarZip` entrega ao download: o sinal de aborto, a corrida contra o tempo estourado e os ganchos do relógio. */
export interface Controle {
  /** Teto do download, em bytes. */
  limite: number;
  signal: AbortSignal;
  estouro: Promise<never>;
  armar: () => void;
  aoResponder: () => void;
  encerrar: () => void;
}
