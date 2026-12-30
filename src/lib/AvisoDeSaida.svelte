<script lang="ts">
  import { avisoDeSaida } from "./botaoVoltar.svelte";
  import { i18n } from "./i18n/index.svelte";

  // "Toque em voltar de novo para sair": aparece no primeiro Voltar na Biblioteca (`botaoVoltar.ts`). O contêiner `role="status"` fica sempre no DOM e só o texto entra e sai:
  // uma região viva que já nasce com o texto não é anunciada pelo leitor de tela. Sem animação, então não há o que reduzir.
</script>

<div class="regiao" role="status">
  {#if avisoDeSaida.visivel}<span class="aviso-saida">{i18n.t("voltar.sair_aviso")}</span>{/if}
</div>

<style>
  .regiao {
    position: fixed; inset-inline: 0; z-index: 50; display: flex; justify-content: center; pointer-events: none;
    bottom: calc(5rem + env(safe-area-inset-bottom, 0px)); /* acima do miniplayer (80 px) */
  }
  .aviso-saida {
    max-width: min(90vw, 24rem); padding: 0.6rem 1rem; text-align: center;
    background: var(--texto); color: var(--superficie); border-radius: var(--raio);
    font-size: 0.9rem; line-height: 1.4;
  }
</style>
