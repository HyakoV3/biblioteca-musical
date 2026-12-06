// O que o app conta ao serviço do Android sobre o que toca (progresso, botões da notificação, texto do metrônomo). Separado de `servico.ts`, que o reexporta.
// Sem a ponte (fora do Android, ou um APK antigo) nada disto faz nada; uma falha da ponte vai para o console e nunca derruba o som.
import { ponte } from "./servicoPonte";

/**
 * Manda ao Android o progresso do hino (posição e duração, em segundos) para a barra da notificação. Chamar ao começar, pausar, saltar e mudar o andamento: entre uma chamada e outra o
 * próprio Android anda a bolinha (estado "tocando"). Sem a ponte, com um APK antigo (sem `progresso`) ou com valores que não são números, não faz nada; uma falha vai para o console.
 */
export function informarProgressoDoHino(posicaoS: number, duracaoS: number): void {
  try {
    const p = ponte();
    if (!p?.progresso || !Number.isFinite(posicaoS) || !Number.isFinite(duracaoS) || duracaoS <= 0) return;
    p.progresso(Math.round(Math.max(0, Math.min(posicaoS, duracaoS)) * 1000), Math.round(duracaoS * 1000));
  } catch (e) {
    console.warn("servico: não deu para informar o progresso do hino", e);
  }
}

/**
 * Diz ao Android se o hino que toca tem anterior e seguinte na lista (I-47): só então a notificação mostra esses botões (e o duplo toque do fone vale como "próximo").
 * Sem a ponte, com um APK antigo (sem `navegacao`) ou com falha, não faz nada.
 */
export function informarNavegacaoDoHino(anterior: boolean, proximo: boolean): void {
  try {
    ponte()?.navegacao?.(anterior, proximo);
  } catch (e) {
    console.warn("servico: não deu para informar a navegação do hino", e);
  }
}

/** Manda ao Android a segunda linha da notificação com o metrônomo (andamento e compasso, ver `textoDoMetronomo`). Mesmas regras de `informarNavegacaoDoHino`. */
export function informarTextoDoMetronomo(texto: string): void {
  try {
    ponte()?.textoDoMetronomo?.(texto);
  } catch (e) {
    console.warn("servico: não deu para informar o texto do metrônomo", e);
  }
}

