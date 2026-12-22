<script lang="ts">
  import BotaoInfo from "./BotaoInfo.svelte";
  import Cartao from "./Cartao.svelte";
  import LinhaComInfo from "./LinhaComInfo.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { NOTACOES, NUMERACOES, nomeDaNota, numeroDaOitava } from "./notacao";
  import { notacao } from "./notacao.svelte";
  import { oitavas } from "./oitavas.svelte";
  import { opcoesComAutomatico } from "./opcoesSegmentadas";

  // O cartão "Notas e oitavas" de Ajustes (I-65): a escrita musical do Afinador e da tonalidade dos hinos (os nomes das notas e a numeração das oitavas), à parte do idioma da interface.
  // Começa fechado e não é lembrado; `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
  let aberto = $state(false);
  let infoOitavas = $state(false);
  // O resumo do cartão fechado mostra a escrita EM USO ("Dó, Ré, Mi · Dó4" ou "C, D, E · C3"): com o Automático, a do idioma.
  const nota = (classe: number) => nomeDaNota(classe, i18n.idioma, notacao.atual);
  const resumo = $derived(`${nota(0)}, ${nota(2)}, ${nota(4)} · ${nota(0)}${numeroDaOitava(4, oitavas.atual)}`);
</script>

<Cartao name="ajustes" id="cartao-notas" titulo={t("ajustes.notas_oitavas")} {resumo} bind:aberto {aoAlternar}>
  <!-- Os nomes das notas (Afinador e tonalidade dos hinos): em sílabas (Dó, Ré, Mi… e Si♭), em letras (C, D, E… e B♭) ou automático (segue o idioma; a linha de baixo diz isso). -->
  <p class="rotulo-grupo" id="rotulo-notas">{t("ajustes.notas")}</p>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-notas" aria-describedby="nota-notas-auto-curto">
    <Segmentado nome="notacao" valor={notacao.atual} opcoes={opcoesComAutomatico(NOTACOES, (id) => t(`notacao.${id}`), "auto")} aoEscolher={(id) => (notacao.atual = id)} />
  </fieldset>
  <LinhaComInfo curto={t("ajustes.notas_auto_curto")} completo={t("ajustes.notas_auto")} id="nota-notas-auto" />
  <!-- A numeração das oitavas (Afinador): na científica o Dó central é o Dó4 e os 440 Hz são o Lá4; nos teclados Yamaha o Dó central é o Dó3 e os 440 Hz são o Lá3. A nota é a mesma. -->
  <div class="linha-info">
    <p class="rotulo-grupo" id="rotulo-oitavas">{t("ajustes.oitavas")}</p>
    <BotaoInfo bind:aberto={infoOitavas} controla="nota-oitavas" rotulo={t("ajustes.explicacao", { secao: t("ajustes.oitavas") })} />
  </div>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-oitavas" aria-describedby={infoOitavas ? "nota-oitavas" : undefined}>
    <Segmentado nome="oitavas" valor={oitavas.atual} opcoes={NUMERACOES.map((id) => ({ valor: id, rotulo: t(`oitavas.${id}`), subtitulo: t(`oitavas.${id}_sub`) }))} aoEscolher={(id) => (oitavas.atual = id)} />
  </fieldset>
  {#if infoOitavas}<p class="meta" id="nota-oitavas">{t("ajustes.oitavas_nota")}</p>{/if}
</Cartao>

<style>
  /* O primeiro rótulo do cartão encosta no título (o resto do .rotulo-grupo e o .grupo-segmentado vêm de comum.css). */
  .rotulo-grupo:first-of-type { margin-top: 0.4rem; }
  /* O rótulo com o ⓘ à direita; o ⓘ tem margem negativa e não aumenta a linha. */
  .linha-info { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
</style>
