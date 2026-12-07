<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import Cartao from "./Cartao.svelte";
  import Interruptor from "./Interruptor.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { definirModoLeve, deveSugerir, dispensarSugestao, lerModoLeve, memoriaDoAparelho } from "./modoLeve";

  // O cartão "Modo leve" de Ajustes (LEVE-08): o interruptor e, em aparelho com pouca RAM, a SUGESTÃO "Ativar modo leve?" (nunca liga sozinho; some depois de ligada ou dispensada).
  // `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();
  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);

  let aberto = $state(false);
  let pref = $state(lerModoLeve());
  const sugerir = $derived(deveSugerir({ memoria: memoriaDoAparelho(), pref }));
  const escolher = (ligado: boolean) => {
    definirModoLeve(ligado);
    pref = lerModoLeve();
  };
  const dispensar = () => {
    dispensarSugestao();
    pref = lerModoLeve();
  };
</script>

{#if sugerir}
  <Aviso>
    {t("leve.sugestao")}
    {#snippet acao()}
      <button type="button" class="botao" id="leve-ativar" onclick={() => escolher(true)}>{t("leve.ativar")}</button>
      <button type="button" class="botao" id="leve-dispensar" onclick={dispensar}>{t("leve.dispensar")}</button>
    {/snippet}
  </Aviso>
{/if}

<Cartao name="ajustes" id="cartao-leve" titulo={t("leve.titulo")} resumo={pref.ligado ? t("leve.resumo_ligado") : t("leve.resumo_desligado")} bind:aberto {aoAlternar}>
  <label class="selecionar">
    <span>{t("leve.interruptor")}</span>
    <Interruptor ligado={pref.ligado} aoMudar={escolher} />
  </label>
  <p class="meta">{t("leve.ajuda")}</p>
</Cartao>

<style>
  .selecionar { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco); min-height: var(--toque-minimo); cursor: pointer; }
  .botao { min-height: var(--toque-minimo); margin: 0.25rem 0.5rem 0 0; }
</style>
