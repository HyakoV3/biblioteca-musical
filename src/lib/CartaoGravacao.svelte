<script lang="ts">
  import Cartao from "./Cartao.svelte";
  import { avisoGuardada } from "./avisoGuardada.svelte";
  import Interruptor from "./Interruptor.svelte";
  import { i18n } from "./i18n/index.svelte";

  // O cartão "Gravação" de Ajustes: por ora só liga ou desliga o aviso "Gravação guardada" da tela do hino. `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aoAlternar }: { aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0]) => i18n.t(c);
  let aberto = $state(false);
</script>

<Cartao name="ajustes" id="cartao-gravacao" titulo={t("ajustes.gravacao")} resumo={avisoGuardada.ligado ? t("ajustes.aviso_guardada_ligado") : t("ajustes.aviso_guardada_desligado")} bind:aberto aoAlternar={aoAlternar}>
  <label class="selecionar">
    <span>{t("ajustes.aviso_guardada")}</span>
    <Interruptor ligado={avisoGuardada.ligado} aoMudar={(v) => avisoGuardada.definir(v)} />
  </label>
  <p class="meta">{t("ajustes.aviso_guardada_ajuda")}</p>
</Cartao>

<style>
  .selecionar { display: flex; align-items: center; justify-content: space-between; gap: var(--espaco); min-height: 2.75rem; cursor: pointer; }
</style>
