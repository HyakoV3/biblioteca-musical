<script lang="ts">
  import Aviso from "./Aviso.svelte";
  import Cartao from "./Cartao.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { NIVEIS_IDS, NIVEL_PADRAO, deveSugerir, dispensarSugestao, lerPref, memoriaDoAparelho, type Nivel } from "./modoLeve";
  import { escolherNivel, ressincronizar } from "./qualidadeSom.svelte";
  import Segmentado from "./Segmentado.svelte";

  // O cartão "Qualidade do som" de Ajustes (I-69, antes o "modo leve"): um seletor de 4 níveis (Levíssimo, Leve, Médio, Alto) e, em aparelho com RAM muito baixa, a SUGESTÃO "Usar Levíssimo?"
  // (nunca muda sozinho; some depois de escolhida ou dispensada). `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes). O id `cartao-leve` é do e2e.
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();
  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);

  let aberto = $state(false);
  ressincronizar();
  let pref = $state(lerPref());
  const nivel = $derived<Nivel>(pref.nivel ?? NIVEL_PADRAO);
  const sugerir = $derived(deveSugerir({ memoria: memoriaDoAparelho(), pref }));
  const escolher = (n: Nivel) => {
    escolherNivel(n);
    pref = lerPref();
  };
  const dispensar = () => {
    dispensarSugestao();
    pref = lerPref();
  };
</script>

{#if sugerir}
  <Aviso>
    {t("leve.sugestao")}
    {#snippet acao()}
      <button type="button" class="botao" id="leve-ativar" onclick={() => escolher("levissimo")}>{t("leve.ativar")}</button>
      <button type="button" class="botao" id="leve-dispensar" onclick={dispensar}>{t("leve.dispensar")}</button>
    {/snippet}
  </Aviso>
{/if}

<Cartao name="ajustes" id="cartao-leve" titulo={t("leve.titulo")} resumo={t("leve.resumo", { nivel: t(`leve.nivel.${nivel}`) })} bind:aberto {aoAlternar}>
  <p class="rotulo-grupo" id="rotulo-nivel-som">{t("leve.grupo")}</p>
  <fieldset class="grupo-segmentado" aria-labelledby="rotulo-nivel-som">
    <Segmentado nome="nivel-som" valor={nivel} opcoes={NIVEIS_IDS.map((id) => ({ valor: id, rotulo: t(`leve.nivel.${id}`) }))} aoEscolher={escolher} />
  </fieldset>
  <p class="meta" id="leve-descricao">{t(`leve.desc.${nivel}`)}</p>
  <p class="meta">{t("leve.ajuda")}</p>
</Cartao>

<style>
  .botao { min-height: var(--toque-minimo); margin: 0.25rem 0.5rem 0 0; }
</style>
