<script lang="ts">
  // O aviso de uma obra de risco de direitos "alto" (o único risco que a tela mostra: nada de esconder o que importa). Fica fora do cartão de créditos, visível com ele fechado.
  import Aviso from "./Aviso.svelte";
  import type { Hino } from "./biblioteca.svelte";
  import { i18n } from "./i18n/index.svelte";

  let { hino }: { hino: Hino } = $props();
</script>

{#if hino.creditos?.risco === "alto"}<Aviso tipo="erro">{i18n.t("creditos.risco_alto_aviso")}</Aviso>{/if}
