<script lang="ts">
  import Cartao from "./Cartao.svelte";
  import { IDIOMAS, i18n, type Idioma } from "./i18n/index.svelte";

  // O cartão "Idioma" de Ajustes: só o idioma da interface (os nomes das notas e a numeração das oitavas ficam no cartão "Notas e oitavas", I-65).
  // `aoAlternar` avisa quando a PESSOA abre ou fecha o cartão (o acordeão de Ajustes).
  let { aberto = $bindable(false), aoAlternar }: { aberto?: boolean; aoAlternar: (aberto: boolean) => void } = $props();

  const t = (c: Parameters<typeof i18n.t>[0], p?: Record<string, string | number>) => i18n.t(c, p);
</script>

<Cartao name="ajustes" id="cartao-idioma" titulo={t("ajustes.idioma")} resumo={IDIOMAS[i18n.idioma].nome} bind:aberto {aoAlternar}>
  <select
    aria-label={t("ajustes.idioma")}
    value={i18n.idioma}
    onchange={(e) => (i18n.idioma = e.currentTarget.value as Idioma)}
  >
    <!-- Cada nome está na própria língua: o lang faz o leitor de tela pronunciar certo. -->
    {#each Object.entries(IDIOMAS) as [id, l]}<option value={id} lang={id}>{l.nome}</option>{/each}
  </select>
</Cartao>

<style>
  select {
    width: 100%; box-sizing: border-box; /* ocupa toda a largura, como as opções de aparência */
    min-height: var(--toque); font-size: 1rem; padding: 0 0.6rem; border-radius: var(--raio);
    border: var(--borda-padrao); background: var(--superficie); color: var(--texto);
  }
</style>
