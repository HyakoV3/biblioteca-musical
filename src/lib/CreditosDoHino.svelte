<script lang="ts">
  // A atribuição e o risco de direitos de UMA obra (`hino.creditos`, docs/FORMATO.md, "Pacotes extras de hinos"): quem fez a letra, a música e a tradução, a edição, a licença e o
  // risco avaliado. Risco "alto" leva um aviso sempre visível (nada de esconder o que importa); o risco é dito em palavras, e não só em cor. Usado na ficha do hino e na tela de Créditos.
  import Aviso from "./Aviso.svelte";
  import type { Hino } from "./biblioteca.svelte";
  import { camposDaObra } from "./creditosDaObra";
  import { i18n } from "./i18n/index.svelte";
  import type { Chave } from "./i18n/pt";

  let { hino, compacto = false }: { hino: Hino; compacto?: boolean } = $props();
  const t = (c: Chave, p?: Record<string, string | number>) => i18n.t(c, p);
  const uid = $props.id();

  const c = $derived(hino.creditos);
  const campos = $derived(camposDaObra(c));
</script>

{#if c}
  <section class="obra" class:compacto aria-labelledby={compacto ? undefined : `${uid}-titulo`}>
    {#if !compacto}<h2 id={`${uid}-titulo`}>{t("creditos.obra_titulo")}</h2>{/if}
    <dl>
      {#each campos as campo (campo.rotulo)}
        <div><dt>{t(campo.rotulo)}</dt><dd>{campo.texto}</dd></div>
      {/each}
      {#if c.risco}<div><dt>{t("creditos.obra_risco")}</dt><dd>{t(`creditos.risco_${c.risco}` as Chave)}</dd></div>{/if}
    </dl>
    {#if c.risco === "alto"}<Aviso tipo="erro">{t("creditos.risco_alto_aviso")}</Aviso>{/if}
  </section>
{/if}

<style>
  .obra { margin: 1rem 0; padding: 0.8rem 0.9rem; border: var(--borda-padrao); border-radius: var(--raio); background: var(--superficie); }
  .obra.compacto { margin: 0.3rem 0 0.6rem; padding: 0.5rem 0.7rem; }
  h2 { margin: 0 0 0.4rem; font-size: 0.95rem; }
  dl { margin: 0; display: grid; gap: 0.3rem; }
  dl > div { display: grid; gap: 0.1rem; }
  dt { font-size: 0.8rem; color: var(--suave); }
  dd { margin: 0; line-height: 1.45; overflow-wrap: anywhere; }
</style>
