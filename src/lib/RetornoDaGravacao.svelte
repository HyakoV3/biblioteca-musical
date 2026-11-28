<script lang="ts">
  import { onDestroy } from "svelte";
  import Aviso from "./Aviso.svelte";
  import { emCurso } from "./gravacaoEmCurso.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { irAoGravador } from "./irAoGravador";

  // O retorno ao parar fora da aba Gravador (I-49, fase 2): "Guardada · Ver no Gravador", e o aviso de uma gravação perdida (que antes só aparecia na tela inicial). Sem isto, gravar na tela do hino terminava em silêncio.
  // A região de status fica sempre na tela (só o texto muda), porque o leitor de tela só anuncia de forma confiável o que muda dentro de uma região que já existia.
  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  onDestroy(() => (emCurso.guardada = false)); // o retorno é desta visita ao hino: não reaparece em outro
</script>

<p class="so-leitor" role="status">{emCurso.guardada ? t("gravarhino.guardada_anuncio") : ""}</p>
{#if emCurso.guardada}
  <Aviso tipo="sucesso">
    <span id="gravacao-guardada">{t("gravarhino.guardada")}</span>
    {#snippet acao()}
      <span class="botoes">
        <button class="botao" onclick={irAoGravador}>{t("gravarhino.ver_no_gravador")}</button>
        <button class="botao" onclick={() => (emCurso.guardada = false)}>{t("gravador.fechar_aviso")}</button>
      </span>
    {/snippet}
  </Aviso>
{/if}
{#if emCurso.perdida}
  <Aviso tipo="erro">
    <span id="gravacao-perdida">{t(emCurso.perdida === "incerta" ? "gravador.perdida_incerta" : "gravador.perdida")}</span>
    {#snippet acao()}
      <button class="botao" onclick={() => (emCurso.perdida = null)}>{t("gravador.fechar_aviso")}</button>
    {/snippet}
  </Aviso>
{/if}

<style>
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco); justify-content: flex-end; }
</style>
