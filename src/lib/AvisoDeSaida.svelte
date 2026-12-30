<script lang="ts">
  import { avisoDeSaida } from "./botaoVoltar.svelte";
  import { i18n } from "./i18n/index.svelte";

  // "Toque em voltar de novo para sair": aparece no primeiro Voltar na Biblioteca (`botaoVoltar.ts`). Sem animação, então não há o que reduzir.
</script>

{#if avisoDeSaida.visivel}
  <div class="aviso-saida" role="status">{i18n.t("voltar.sair_aviso")}</div>
{/if}

<style>
  .aviso-saida {
    position: fixed; left: 50%; transform: translateX(-50%); z-index: 50;
    bottom: calc(5rem + env(safe-area-inset-bottom, 0px)); /* acima do miniplayer (80 px) */
    max-width: min(90vw, 24rem); padding: 0.6rem 1rem; text-align: center;
    background: var(--texto); color: var(--superficie); border-radius: var(--raio);
    font-size: 0.9rem; line-height: 1.4; pointer-events: none;
  }
</style>
