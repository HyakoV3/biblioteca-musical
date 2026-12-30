/**
 * O botão Voltar do Android (e o gesto de voltar): o que fazer a cada toque.
 *
 * Antes, o app deixava o padrão do sistema: voltava no histórico da WebView e, sem histórico, FECHAVA o app. Isso fechava o app sem querer quando uma tela era aberta direto
 * (app restaurado, por exemplo) ou na Biblioteca depois de um "voltar" que usou `replaceState`. Agora:
 *  - com histórico: volta uma tela, como sempre;
 *  - sem histórico e fora da Biblioteca: vai para a Biblioteca (nunca fecha o app de uma tela de dentro);
 *  - na Biblioteca: o primeiro toque só avisa ("toque de novo para sair"); o segundo, dentro da janela, sai.
 */

/** Tempo, em milissegundos, para o segundo toque valer como "sair". */
export const JANELA_PARA_SAIR_MS = 2000;

export type AcaoDoVoltar = "voltar" | "inicio" | "avisar" | "sair";

export type SituacaoDoVoltar = {
  /** A WebView tem para onde voltar (`canGoBack` do Android). */
  canGoBack: boolean;
  /** A tela de agora é a Biblioteca (a raiz do app). */
  naInicio: boolean;
  /** O relógio de agora (`Date.now()`), em milissegundos. */
  agora: number;
  /** Quando o aviso de "toque de novo para sair" foi mostrado; `null` se não foi (ou já passou). */
  avisadoEm: number | null;
};

export function acaoDoVoltar({ canGoBack, naInicio, agora, avisadoEm }: SituacaoDoVoltar): AcaoDoVoltar {
  if (canGoBack) return "voltar";
  if (!naInicio) return "inicio";
  return avisadoEm !== null && agora - avisadoEm <= JANELA_PARA_SAIR_MS ? "sair" : "avisar";
}
