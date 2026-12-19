<script lang="ts">
  import BotaoInfo from "./BotaoInfo.svelte";
  import Segmentado from "./Segmentado.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { FILTROS_DE_RUIDO, type FiltroDeRuido } from "./filtroDeRuido";

  // A pílula do filtro de ruído: um grupo de escolha única, de um controle só (Desligado, Baixo, Médio, Alto), travado enquanto grava. O nome técnico do filtro escolhido e o aviso de voz falada ficam atrás da abinha do ⓘ (fora do fieldset, para o ⓘ não travar junto nem entrar no nome do grupo).
  let { filtro, gravando, aoEscolher }: { filtro: FiltroDeRuido; gravando: boolean; aoEscolher: (f: FiltroDeRuido) => void } = $props();

  let info = $state(false);

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
</script>

<div class="envolve">
  <fieldset class="ruido" id="filtro-de-ruido" disabled={gravando}>
    <legend class="meta">{t("gravador.reduzir_ruido")}</legend>
    <Segmentado nome="filtro-de-ruido" valor={filtro} opcoes={FILTROS_DE_RUIDO.map((f) => ({ valor: f, rotulo: t(`gravador.ruido_${f}`) }))} {aoEscolher} />
  </fieldset>
  <div class="aba"><BotaoInfo abinha bind:aberto={info} controla="ruido-info" rotulo={t("ajustes.explicacao", { secao: t("gravador.reduzir_ruido") })} /></div>
  {#if info}
    <div id="ruido-info" class="ruido-info">
      <p class="meta ruido-tecnico" id="ruido-tecnico">{t(`gravador.ruido_tec_${filtro}`)}</p>
      {#if filtro === "rnnoise" || filtro === "gtcrn"}<p class="meta" id="ruido-aviso">{t("gravador.ruido_aviso")}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .envolve { position: relative; margin: 0 0 0.75rem; }
  /* A pílula do filtro de ruído: 4 opções de escolha única, que quebram de linha em tela estreita. */
  .ruido { margin: 0; padding: 0; border: 0; min-width: 0; }
  .ruido legend { padding: 0; min-height: 1.5rem; display: flex; align-items: center; } /* 1.5rem: a altura da abinha, que fica na linha da legenda */
  /* A abinha do ⓘ na linha da legenda, à direita, colada na borda de cima da pílula (desce 0.0625rem, a espessura da borda, para cobri-la). */
  .aba { position: absolute; top: 0.0625rem; right: 0; display: flex; }
  .ruido-info { margin-top: 0.35rem; }
  .ruido-tecnico { margin: 0 0 0.35rem; font-size: 0.8rem; }
</style>
