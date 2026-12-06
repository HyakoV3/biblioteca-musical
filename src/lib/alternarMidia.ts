// Liga o botão "Tocar ou Pausar" da notificação (I-47, etapa 1) ao hino e ao metrônomo. O JavaScript decide o que alternar, porque o estado vive aqui;
// o resultado volta ao Android pelos efeitos que já sincronizam o serviço, então a notificação e o app aberto têm uma só fonte da verdade.
import { alvoDoAlternar, type AlvoDoAlternar } from "./alvoDoAlternar";
import { biblioteca } from "./biblioteca.svelte";
import { vizinhosDoHino } from "./midiaVizinhos";
import { metronomo } from "./metronomo.svelte";
import { gravacaoTocando } from "./gravacaoTocando.svelte";
import { reproducao } from "./reproducao.svelte";

/** O que fazer com cada alvo: pausa o metrônomo que toca, alterna o hino, ou volta a tocar o metrônomo pausado. */
const AO_ALTERNAR: Record<NonNullable<AlvoDoAlternar>, () => void> = {
  metronomo: () => metronomo.parar(true),
  hino: () => void reproducao.alternarAtual(),
  "metronomo-pausado": () => void metronomo.iniciar(),
};

/** Alterna o que estiver à mão: pausa o metrônomo, alterna o hino ou volta a tocar o metrônomo pausado. */
export function alternarPelaNotificacao(): void {
  if (gravacaoTocando.atual && gravacaoTocando.estado !== "parado") return gravacaoTocando.alternar(); // a gravação da lista vence: hino e metrônomo estão calados
  const alvo = alvoDoAlternar(reproducao.estado, metronomo.ligado, metronomo.pausado);
  if (alvo) AO_ALTERNAR[alvo]();
}

/** Os vizinhos do hino que toca, na ordem da lista do hinário carregado, só entre hinos com áudio (sem hinário ou sem hino tocando, nenhum). */
export const vizinhosDoHinoAtual = () => vizinhosDoHino((biblioteca.pacote?.hinario.hinos ?? []).filter((h) => h.vozes.length > 0), reproducao.atual?.numero ?? null);

/** "Anterior" e "Próximo" da notificação e do fone: toca o hino todo do vizinho (do começo). Sem vizinho (primeiro ou último da lista), não faz nada. */
export function tocarVizinhoPelaNotificacao(direcao: "anterior" | "proximo"): void {
  const hino = vizinhosDoHinoAtual()[direcao];
  if (hino && !metronomo.ligado) void reproducao.tocar(hino);
}
