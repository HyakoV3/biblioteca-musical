<script lang="ts">
  import { i18n } from "#lib/i18n/index.svelte";
  import BotaoInfo from "./BotaoInfo.svelte";
  import Interruptor from "./Interruptor.svelte";

  // Uma linha de cartão com um interruptor e, atrás do ⓘ, a explicação dele (fechada ao abrir o cartão). `id` liga o ⓘ, o interruptor (`aria-describedby`) e o parágrafo da ajuda.
  let { rotulo, ajuda, id, ligado, aoMudar }: { rotulo: string; ajuda: string; id: string; ligado: boolean; aoMudar: (v: boolean) => void } = $props();
  let info = $state(false);
</script>

<div class="passo-linha linha-entre contagem">
  <label class="contagem-rotulo">
    <span class="rotulo">{rotulo}</span>
    <Interruptor {ligado} descritoPor={info ? id : undefined} {aoMudar} />
  </label>
  <BotaoInfo bind:aberto={info} controla={id} rotulo={i18n.t("ajustes.explicacao", { secao: rotulo })} />
</div>
{#if info}<p class="ajuda-contagem" {id}>{ajuda}</p>{/if}

<style>
  .rotulo { font-size: 0.95rem; }
  .contagem { min-height: 2.75rem; }
  .contagem-rotulo { flex: 1; min-height: 2.75rem; display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; cursor: pointer; }
  .ajuda-contagem { margin: 0; font-size: 0.85rem; color: var(--suave); }
</style>
