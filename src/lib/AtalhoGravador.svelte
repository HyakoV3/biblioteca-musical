<script lang="ts">
  import { goto } from "$app/navigation";
  import Icone from "./Icone.svelte";
  import { i18n } from "./i18n/index.svelte";
  import { inicio } from "./inicio.svelte";

  // O botão "Gravador" na tela do hino (I-49, fase 1): leva à tela inicial já na aba Gravador. Chegar ao Gravador nunca para uma gravação, então não avisa nada.
  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  function ir() {
    const anterior = inicio.aba;
    inicio.aba = "gravador";
    // Se a navegação falhar, a pessoa continua no hino: a aba da tela inicial volta ao que era.
    goto("/").catch(() => {
      inicio.aba = anterior;
    });
  }
</script>

<button id="ir-ao-gravador" class="botao atalho" onclick={ir} aria-label={t("hino.ir_gravador_aria")} title={t("hino.ir_gravador_aria")}>
  <Icone nome="microfone" tamanho={20} />
  <span>{t("hino.ir_gravador")}</span>
</button>

<style>
  .atalho { display: inline-flex; align-items: center; justify-content: center; gap: var(--espaco); min-height: var(--toque-minimo); margin-bottom: var(--espaco-g); }
</style>
