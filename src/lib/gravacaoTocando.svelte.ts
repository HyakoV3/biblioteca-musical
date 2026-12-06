// A instância do player das gravações (I-40) com as ligações reais do app. A classe e as regras estão em `gravacaoReproducao.svelte.ts`.
import { emCurso } from "./gravacaoEmCurso.svelte";
import { ReproducaoDeGravacao } from "./gravacaoReproducao.svelte";
import { gravacoes, type MetaGravacao } from "./gravacoes";
import { i18n } from "./i18n/index.svelte";
import { nomeDaGravacao } from "./organizar";
import { metronomo } from "./metronomo.svelte";
import { reproducao } from "./reproducao.svelte";

export type { EstadoDaGravacao } from "./gravacaoReproducao.svelte";

export const gravacaoTocando = new ReproducaoDeGravacao({
  blob: (id) => gravacoes.blob(id),
  criarAudio: () => new Audio(),
  // Um som de cada vez: o hino e o metrônomo calam e uma gravação em andamento PARA e é guardada (o alto-falante entraria nela).
  pararOutros: () => {
    reproducao.parar();
    metronomo.parar();
    void emCurso.pararPorFora(); // respeita o lock da parada e cancela um pedido de microfone que esperava
  },
});

/** O título da gravação que toca (o nome da pessoa ou o padrão), derivado na hora: renomear muda o do miniplayer e o da notificação. */
export function tituloDaGravacao(meta: MetaGravacao): string {
  return nomeDaGravacao(meta, { t: (c, p) => i18n.t(c as Parameters<typeof i18n.t>[0], p), idioma: i18n.idioma });
}
